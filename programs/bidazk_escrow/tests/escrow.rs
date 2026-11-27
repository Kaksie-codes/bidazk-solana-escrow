//! Escrow tests, run against the compiled program in LiteSVM.
//!
//! Port of the Stellar contract's test suite: same rules, same loopholes.
//! LiteSVM lets us set the on-chain clock, so the deadline paths are tested
//! without waiting.

use {
    anchor_lang::{
        error::{ErrorCode as AnchorError, ERROR_CODE_OFFSET},
        prelude::Pubkey,
        solana_program::{instruction::Instruction, system_program},
        AccountDeserialize, InstructionData, ToAccountMetas,
    },
    anchor_spl::token::ID as TOKEN_PROGRAM,
    bidazk_escrow::{
        accounts as acc, instruction as ix, Deal, EscrowError, Status, CONFIG_SEED, DEAL_SEED,
        MIN_WINDOW_SECS, VAULT_SEED,
    },
    litesvm::LiteSVM,
    solana_account::Account,
    solana_clock::Clock,
    solana_instruction_error::InstructionError,
    solana_keypair::Keypair,
    solana_message::{Message, VersionedMessage},
    solana_signer::Signer,
    solana_transaction::versioned::VersionedTransaction,
    solana_transaction_error::TransactionError,
};

const PRICE: u64 = 230_000;
const START_BALANCE: u64 = 10_000_000;
const DELIVERY: i64 = 3_600;
const INSPECTION: i64 = 600;
const ITEM: u32 = 7;

// ---------------------------------------------------------------- harness

struct Env {
    svm: LiteSVM,
    mint: Pubkey,
    config: Pubkey,
    vault: Pubkey,
    buyer: Keypair,
    seller: Keypair,
    arbiter: Keypair,
    stranger: Keypair,
}

/// The SPL token account a test wallet holds dNGN in. Tests write these
/// directly, so this is any fixed address derived from the owner.
fn token_acct(owner: &Pubkey) -> Pubkey {
    Pubkey::find_program_address(&[b"test-token", owner.as_ref()], &system_program::ID).0
}

fn deal_pda(id: u64) -> Pubkey {
    Pubkey::find_program_address(&[DEAL_SEED, &id.to_le_bytes()], &bidazk_escrow::id()).0
}

/// SPL Mint layout: COption<authority>, supply, decimals, initialized, COption<freeze>.
fn mint_data(authority: &Pubkey) -> Vec<u8> {
    let mut d = Vec::with_capacity(82);
    d.extend_from_slice(&1u32.to_le_bytes());
    d.extend_from_slice(authority.as_ref());
    d.extend_from_slice(&0u64.to_le_bytes());
    d.push(0); // decimals: 1 dNGN = ₦1, whole units
    d.push(1);
    d.extend_from_slice(&0u32.to_le_bytes());
    d.extend_from_slice(&[0u8; 32]);
    d
}

/// SPL token account layout (165 bytes).
fn token_data(mint: &Pubkey, owner: &Pubkey, amount: u64) -> Vec<u8> {
    let mut d = Vec::with_capacity(165);
    d.extend_from_slice(mint.as_ref());
    d.extend_from_slice(owner.as_ref());
    d.extend_from_slice(&amount.to_le_bytes());
    d.extend_from_slice(&[0u8; 36]); // delegate: None
    d.push(1); // state: Initialized
    d.extend_from_slice(&[0u8; 12]); // is_native: None
    d.extend_from_slice(&0u64.to_le_bytes()); // delegated_amount
    d.extend_from_slice(&[0u8; 36]); // close_authority: None
    d
}

impl Env {
    fn new() -> Self {
        let mut svm = LiteSVM::new();
        let bytes = include_bytes!(concat!(
            env!("CARGO_TARGET_TMPDIR"),
            "/../deploy/bidazk_escrow.so"
        ));
        svm.add_program(bidazk_escrow::id(), bytes).unwrap();

        let [buyer, seller, arbiter, stranger] =
            [Keypair::new(), Keypair::new(), Keypair::new(), Keypair::new()];
        for k in [&buyer, &seller, &arbiter, &stranger] {
            svm.airdrop(&k.pubkey(), 10_000_000_000).unwrap();
        }

        let mint = Keypair::new().pubkey();
        let rent = svm.minimum_balance_for_rent_exemption(82);
        svm.set_account(
            mint,
            Account {
                lamports: rent,
                data: mint_data(&arbiter.pubkey()),
                owner: TOKEN_PROGRAM,
                executable: false,
                rent_epoch: 0,
            },
        )
        .unwrap();

        let config = Pubkey::find_program_address(&[CONFIG_SEED], &bidazk_escrow::id()).0;
        let vault = Pubkey::find_program_address(&[VAULT_SEED], &bidazk_escrow::id()).0;

        let mut env = Env { svm, mint, config, vault, buyer, seller, arbiter, stranger };
        for owner in [
            env.buyer.pubkey(),
            env.seller.pubkey(),
            env.arbiter.pubkey(),
            env.stranger.pubkey(),
        ] {
            env.fund(&owner, START_BALANCE);
        }
        env.set_time(1_000_000);

        let payer = env.stranger.insecure_clone();
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::Initialize { arbiter: env.arbiter.pubkey() }.data(),
            acc::Initialize {
                payer: payer.pubkey(),
                config: env.config,
                mint: env.mint,
                vault: env.vault,
                token_program: TOKEN_PROGRAM,
                system_program: system_program::ID,
            }
            .to_account_metas(None),
        );
        env.send(i, &payer).expect("initialize");
        env
    }

    fn fund(&mut self, owner: &Pubkey, amount: u64) {
        let rent = self.svm.minimum_balance_for_rent_exemption(165);
        self.svm
            .set_account(
                token_acct(owner),
                Account {
                    lamports: rent,
                    data: token_data(&self.mint, owner, amount),
                    owner: TOKEN_PROGRAM,
                    executable: false,
                    rent_epoch: 0,
                },
            )
            .unwrap();
    }

    fn now(&self) -> i64 {
        self.svm.get_sysvar::<Clock>().unix_timestamp
    }

    fn set_time(&mut self, t: i64) {
        let mut c = self.svm.get_sysvar::<Clock>();
        c.unix_timestamp = t;
        self.svm.set_sysvar(&c);
    }

    fn advance(&mut self, secs: i64) {
        let t = self.now() + secs;
        self.set_time(t);
    }

    /// Sends one instruction. Returns the program's error code on failure.
    fn send(&mut self, i: Instruction, signer: &Keypair) -> Result<(), u32> {
        self.svm.expire_blockhash();
        let bh = self.svm.latest_blockhash();
        let msg = Message::new_with_blockhash(&[i], Some(&signer.pubkey()), &bh);
        let tx = VersionedTransaction::try_new(VersionedMessage::Legacy(msg), &[signer]).unwrap();
        match self.svm.send_transaction(tx) {
            Ok(_) => Ok(()),
            Err(f) => match f.err {
                TransactionError::InstructionError(_, InstructionError::Custom(c)) => Err(c),
                other => panic!("unexpected failure: {other:?}\n{:#?}", f.meta.logs),
            },
        }
    }

    fn balance(&self, owner: &Pubkey) -> u64 {
        self.token_amount(&token_acct(owner))
    }

    fn token_amount(&self, acct: &Pubkey) -> u64 {
        let a = self.svm.get_account(acct).unwrap();
        u64::from_le_bytes(a.data[64..72].try_into().unwrap())
    }

    fn deal(&self, id: u64) -> Deal {
        let a = self.svm.get_account(&deal_pda(id)).expect("deal exists");
        Deal::try_deserialize(&mut a.data.as_slice()).unwrap()
    }

    // ------------------------------------------------ instruction builders

    fn create_as(
        &mut self,
        buyer: &Keypair,
        seller: Pubkey,
        amount: u64,
        delivery: i64,
        inspection: i64,
    ) -> Result<u64, u32> {
        let id = self.next_id();
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::Create {
                seller,
                item: ITEM,
                amount,
                delivery_window: delivery,
                inspection_period: inspection,
            }
            .data(),
            acc::CreateDeal {
                buyer: buyer.pubkey(),
                config: self.config,
                deal: deal_pda(id),
                buyer_token: token_acct(&buyer.pubkey()),
                vault: self.vault,
                token_program: TOKEN_PROGRAM,
                system_program: system_program::ID,
            }
            .to_account_metas(None),
        );
        self.send(i, buyer).map(|_| id)
    }

    fn next_id(&self) -> u64 {
        let a = self.svm.get_account(&self.config).unwrap();
        bidazk_escrow::Config::try_deserialize(&mut a.data.as_slice())
            .unwrap()
            .next_id
    }

    fn create(&mut self) -> u64 {
        let buyer = self.buyer.insecure_clone();
        let seller = self.seller.pubkey();
        self.create_as(&buyer, seller, PRICE, DELIVERY, INSPECTION)
            .expect("create")
    }

    fn mark_delivered(&mut self, id: u64, who: &Keypair) -> Result<(), u32> {
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::MarkDelivered {}.data(),
            acc::SellerOnly { seller: who.pubkey(), deal: deal_pda(id) }.to_account_metas(None),
        );
        self.send(i, who)
    }

    fn dispute(&mut self, id: u64, who: &Keypair) -> Result<(), u32> {
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::Dispute {}.data(),
            acc::BuyerOnly { buyer: who.pubkey(), deal: deal_pda(id) }.to_account_metas(None),
        );
        self.send(i, who)
    }

    /// `pay_to` is the token account the caller claims belongs to the seller.
    fn confirm_to(&mut self, id: u64, who: &Keypair, pay_to: Pubkey) -> Result<(), u32> {
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::Confirm {}.data(),
            acc::Confirm {
                buyer: who.pubkey(),
                config: self.config,
                deal: deal_pda(id),
                vault: self.vault,
                seller_token: pay_to,
                token_program: TOKEN_PROGRAM,
            }
            .to_account_metas(None),
        );
        self.send(i, who)
    }

    fn confirm(&mut self, id: u64, who: &Keypair) -> Result<(), u32> {
        let to = token_acct(&self.seller.pubkey());
        self.confirm_to(id, who, to)
    }

    fn claim_release(&mut self, id: u64, who: &Keypair) -> Result<(), u32> {
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::ClaimRelease {}.data(),
            acc::ClaimRelease {
                config: self.config,
                deal: deal_pda(id),
                vault: self.vault,
                seller_token: token_acct(&self.seller.pubkey()),
                token_program: TOKEN_PROGRAM,
            }
            .to_account_metas(None),
        );
        self.send(i, who)
    }

    fn claim_refund_to(&mut self, id: u64, who: &Keypair, pay_to: Pubkey) -> Result<(), u32> {
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::ClaimRefund {}.data(),
            acc::ClaimRefund {
                config: self.config,
                deal: deal_pda(id),
                vault: self.vault,
                buyer_token: pay_to,
                token_program: TOKEN_PROGRAM,
            }
            .to_account_metas(None),
        );
        self.send(i, who)
    }

    fn claim_refund(&mut self, id: u64, who: &Keypair) -> Result<(), u32> {
        let to = token_acct(&self.buyer.pubkey());
        self.claim_refund_to(id, who, to)
    }

    fn cancel(&mut self, id: u64, who: &Keypair) -> Result<(), u32> {
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::Cancel {}.data(),
            acc::Cancel {
                seller: who.pubkey(),
                config: self.config,
                deal: deal_pda(id),
                vault: self.vault,
                buyer_token: token_acct(&self.buyer.pubkey()),
                token_program: TOKEN_PROGRAM,
            }
            .to_account_metas(None),
        );
        self.send(i, who)
    }

    fn resolve(&mut self, id: u64, share: u64, who: &Keypair) -> Result<(), u32> {
        let i = Instruction::new_with_bytes(
            bidazk_escrow::id(),
            &ix::Resolve { buyer_share: share }.data(),
            acc::Resolve {
                arbiter: who.pubkey(),
                config: self.config,
                deal: deal_pda(id),
                vault: self.vault,
                buyer_token: token_acct(&self.buyer.pubkey()),
                seller_token: token_acct(&self.seller.pubkey()),
                token_program: TOKEN_PROGRAM,
            }
            .to_account_metas(None),
        );
        self.send(i, who)
    }

    /// Creates a deal, marks it delivered and disputes it.
    fn disputed_deal(&mut self) -> u64 {
        let (b, s) = (self.buyer.insecure_clone(), self.seller.insecure_clone());
        let id = self.create();
        self.mark_delivered(id, &s).unwrap();
        self.dispute(id, &b).unwrap();
        id
    }

    fn parties(&self) -> (Keypair, Keypair, Keypair, Keypair) {
        (
            self.buyer.insecure_clone(),
            self.seller.insecure_clone(),
            self.arbiter.insecure_clone(),
            self.stranger.insecure_clone(),
        )
    }
}

fn err(e: EscrowError) -> Result<(), u32> {
    Err(e as u32 + ERROR_CODE_OFFSET)
}

fn anchor_err(e: AnchorError) -> Result<(), u32> {
    Err(e as u32)
}

// ---------------------------------------------------------------- create

#[test]
fn create_locks_funds_in_vault() {
    let mut env = Env::new();
    let id = env.create();

    assert_eq!(env.balance(&env.buyer.pubkey()), START_BALANCE - PRICE);
    assert_eq!(env.token_amount(&env.vault), PRICE);

    let d = env.deal(id);
    assert_eq!(d.status, Status::Funded);
    assert_eq!(d.buyer, env.buyer.pubkey());
    assert_eq!(d.seller, env.seller.pubkey());
    assert_eq!(d.item, ITEM);
    assert_eq!(d.amount, PRICE);
    assert_eq!(d.delivery_deadline, env.now() + DELIVERY);
    assert_eq!(d.delivered_at, 0);
}

#[test]
fn deal_ids_increment() {
    let mut env = Env::new();
    assert_eq!(env.create(), 0);
    assert_eq!(env.create(), 1);
    assert_eq!(env.create(), 2);
    assert_eq!(env.token_amount(&env.vault), 3 * PRICE);
}

#[test]
fn create_rejects_bad_input() {
    let mut env = Env::new();
    let (b, s, a, _) = env.parties();
    let sp = s.pubkey();

    let cases: [(&Keypair, Pubkey, u64, i64, i64, EscrowError); 7] = [
        (&b, sp, 0, DELIVERY, INSPECTION, EscrowError::InvalidAmount),
        (&b, b.pubkey(), PRICE, DELIVERY, INSPECTION, EscrowError::SameParty),
        (&b, a.pubkey(), PRICE, DELIVERY, INSPECTION, EscrowError::ArbiterIsParty),
        (&a, sp, PRICE, DELIVERY, INSPECTION, EscrowError::ArbiterIsParty),
        (&b, sp, PRICE, MIN_WINDOW_SECS - 1, INSPECTION, EscrowError::InvalidDeliveryWindow),
        (&b, sp, PRICE, 31 * 24 * 3600, INSPECTION, EscrowError::InvalidDeliveryWindow),
        (&b, sp, PRICE, DELIVERY, 15 * 24 * 3600, EscrowError::InvalidInspectionWindow),
    ];
    for (buyer, seller, amount, d, i, want) in cases {
        let got = env.create_as(buyer, seller, amount, d, i).map(|_| ());
        assert_eq!(got, err(want), "case {want:?}");
    }
    // Nothing was locked and no deal was created.
    assert_eq!(env.token_amount(&env.vault), 0);
    assert_eq!(env.next_id(), 0);
}

#[test]
fn unknown_deal_rejected() {
    let mut env = Env::new();
    let (b, ..) = env.parties();
    assert_eq!(env.confirm(42, &b), anchor_err(AnchorError::AccountNotInitialized));
}

// ---------------------------------------------------------------- happy paths

#[test]
fn buyer_confirms_after_delivery_pays_seller() {
    let mut env = Env::new();
    let (b, s, ..) = env.parties();
    let id = env.create();
    env.mark_delivered(id, &s).unwrap();
    env.confirm(id, &b).unwrap();

    assert_eq!(env.deal(id).status, Status::Released);
    assert_eq!(env.balance(&s.pubkey()), START_BALANCE + PRICE);
    assert_eq!(env.token_amount(&env.vault), 0);
}

#[test]
fn buyer_can_confirm_before_seller_marks_delivery() {
    let mut env = Env::new();
    let (b, s, ..) = env.parties();
    let id = env.create();
    env.confirm(id, &b).unwrap();
    assert_eq!(env.deal(id).status, Status::Released);
    assert_eq!(env.balance(&s.pubkey()), START_BALANCE + PRICE);
}

#[test]
fn seller_cancel_refunds_buyer_immediately() {
    let mut env = Env::new();
    let (b, s, ..) = env.parties();
    let id = env.create();
    env.cancel(id, &s).unwrap();

    let d = env.deal(id);
    assert_eq!(d.status, Status::Cancelled);
    assert_eq!(d.buyer_refund, PRICE);
    assert_eq!(env.balance(&b.pubkey()), START_BALANCE);
}

// ---------------------------------------------------------------- who can sign

#[test]
fn confirm_requires_the_stored_buyer() {
    let mut env = Env::new();
    let (.., x) = env.parties();
    let id = env.create();
    assert_eq!(env.confirm(id, &x), err(EscrowError::NotBuyer));
    assert_eq!(env.deal(id).status, Status::Funded);
}

#[test]
fn seller_cannot_confirm_their_own_sale() {
    let mut env = Env::new();
    let (_, s, ..) = env.parties();
    let id = env.create();
    assert_eq!(env.confirm(id, &s), err(EscrowError::NotBuyer));
}

#[test]
fn mark_delivered_requires_the_stored_seller() {
    let mut env = Env::new();
    let (b, _, _, x) = env.parties();
    let id = env.create();
    assert_eq!(env.mark_delivered(id, &x), err(EscrowError::NotSeller));
    assert_eq!(env.mark_delivered(id, &b), err(EscrowError::NotSeller));
}

#[test]
fn cancel_requires_the_stored_seller() {
    let mut env = Env::new();
    let (b, ..) = env.parties();
    let id = env.create();
    assert_eq!(env.cancel(id, &b), err(EscrowError::NotSeller));
}

#[test]
fn stranger_cannot_cancel_and_refund_buyer() {
    let mut env = Env::new();
    let (.., x) = env.parties();
    let id = env.create();
    assert_eq!(env.cancel(id, &x), err(EscrowError::NotSeller));
    assert_eq!(env.token_amount(&env.vault), PRICE);
}

#[test]
fn dispute_requires_the_stored_buyer() {
    let mut env = Env::new();
    let (_, s, _, x) = env.parties();
    let id = env.create();
    env.mark_delivered(id, &s).unwrap();
    assert_eq!(env.dispute(id, &x), err(EscrowError::NotBuyer));
    assert_eq!(env.dispute(id, &s), err(EscrowError::NotBuyer));
}

#[test]
fn resolve_requires_the_arbiter() {
    let mut env = Env::new();
    let (b, s, _, x) = env.parties();
    let id = env.disputed_deal();
    for who in [&b, &s, &x] {
        assert_eq!(env.resolve(id, 0, who), err(EscrowError::NotArbiter));
    }
    assert_eq!(env.deal(id).status, Status::Disputed);
}

// ---------------------------------------------------------------- money goes only to the parties

#[test]
fn payout_cannot_be_redirected_to_another_wallet() {
    let mut env = Env::new();
    let (b, s, _, x) = env.parties();
    let id = env.create();
    env.mark_delivered(id, &s).unwrap();

    // Buyer tries to have the seller's payment land in a stranger's account.
    let wrong = token_acct(&x.pubkey());
    assert_eq!(
        env.confirm_to(id, &b, wrong),
        anchor_err(AnchorError::ConstraintTokenOwner)
    );
    assert_eq!(env.deal(id).status, Status::Delivered);
    assert_eq!(env.token_amount(&env.vault), PRICE);
}

#[test]
fn refund_cannot_be_redirected_to_another_wallet() {
    let mut env = Env::new();
    let (.., x) = env.parties();
    let id = env.create();
    env.advance(DELIVERY + 1);

    let wrong = token_acct(&x.pubkey());
    assert_eq!(
        env.claim_refund_to(id, &x, wrong),
        anchor_err(AnchorError::ConstraintTokenOwner)
    );
    assert_eq!(env.token_amount(&env.vault), PRICE);
}

// ---------------------------------------------------------------- deadlines

#[test]
fn seller_can_mark_delivered_exactly_at_deadline() {
    let mut env = Env::new();
    let (_, s, ..) = env.parties();
    let id = env.create();
    env.advance(DELIVERY);
    env.mark_delivered(id, &s).unwrap();
    assert_eq!(env.deal(id).delivered_at, env.now());
}

#[test]
fn seller_cannot_mark_delivered_after_deadline() {
    let mut env = Env::new();
    let (_, s, ..) = env.parties();
    let id = env.create();
    env.advance(DELIVERY + 1);
    assert_eq!(env.mark_delivered(id, &s), err(EscrowError::DeliveryDeadlinePassed));
}

#[test]
fn silent_seller_buyer_refunded_after_deadline() {
    let mut env = Env::new();
    let (b, ..) = env.parties();
    let id = env.create();
    env.advance(DELIVERY + 1);
    env.claim_refund(id, &b).unwrap();

    let d = env.deal(id);
    assert_eq!(d.status, Status::Refunded);
    assert_eq!(d.buyer_refund, PRICE);
    assert_eq!(env.balance(&b.pubkey()), START_BALANCE);
}

#[test]
fn refund_blocked_before_deadline() {
    let mut env = Env::new();
    let (b, ..) = env.parties();
    let id = env.create();
    env.advance(DELIVERY); // exactly at the deadline: still the seller's time
    assert_eq!(env.claim_refund(id, &b), err(EscrowError::DeliveryDeadlineNotPassed));
}

#[test]
fn refund_blocked_once_seller_marked_delivered() {
    let mut env = Env::new();
    let (b, s, ..) = env.parties();
    let id = env.create();
    env.mark_delivered(id, &s).unwrap();
    env.advance(DELIVERY + INSPECTION + 1);
    assert_eq!(env.claim_refund(id, &b), err(EscrowError::InvalidState));
}

#[test]
fn silent_buyer_seller_paid_after_inspection() {
    let mut env = Env::new();
    let (_, s, ..) = env.parties();
    let id = env.create();
    env.mark_delivered(id, &s).unwrap();
    env.advance(INSPECTION);
    env.claim_release(id, &s).unwrap();
    assert_eq!(env.deal(id).status, Status::Released);
    assert_eq!(env.balance(&s.pubkey()), START_BALANCE + PRICE);
}

#[test]
fn release_blocked_during_inspection() {
    let mut env = Env::new();
    let (_, s, ..) = env.parties();
    let id = env.create();
    env.mark_delivered(id, &s).unwrap();
    env.advance(INSPECTION - 1);
    assert_eq!(env.claim_release(id, &s), err(EscrowError::InspectionNotOver));
}

#[test]
fn release_blocked_before_delivery_marked() {
    let mut env = Env::new();
    let (_, s, ..) = env.parties();
    let id = env.create();
    env.advance(DELIVERY + INSPECTION + 1);
    assert_eq!(env.claim_release(id, &s), err(EscrowError::InvalidState));
}

#[test]
fn time_based_claims_need_no_signature_from_the_parties() {
    let mut env = Env::new();
    let (b, s, _, x) = env.parties();

    let refund = env.create();
    let release = env.create();
    env.mark_delivered(release, &s).unwrap();
    env.advance(DELIVERY + 1);

    // A stranger pays the fee; the money still goes only to the stored party.
    env.claim_refund(refund, &x).unwrap();
    env.claim_release(release, &x).unwrap();
    assert_eq!(env.balance(&b.pubkey()), START_BALANCE - PRICE);
    assert_eq!(env.balance(&s.pubkey()), START_BALANCE + PRICE);
    assert_eq!(env.balance(&x.pubkey()), START_BALANCE);
}

// ---------------------------------------------------------------- disputes

#[test]
fn dispute_freezes_money() {
    let mut env = Env::new();
    let (_, s, ..) = env.parties();
    let id = env.disputed_deal();
    env.advance(DELIVERY + INSPECTION + 1);

    assert_eq!(env.claim_release(id, &s), err(EscrowError::InvalidState));
    assert_eq!(env.claim_refund(id, &s), err(EscrowError::InvalidState));
    assert_eq!(env.token_amount(&env.vault), PRICE);
}

#[test]
fn dispute_blocked_before_delivery_marked() {
    let mut env = Env::new();
    let (b, ..) = env.parties();
    let id = env.create();
    assert_eq!(env.dispute(id, &b), err(EscrowError::InvalidState));
}

#[test]
fn dispute_blocked_after_inspection_window() {
    let mut env = Env::new();
    let (b, s, ..) = env.parties();
    let id = env.create();
    env.mark_delivered(id, &s).unwrap();
    env.advance(INSPECTION);
    assert_eq!(env.dispute(id, &b), err(EscrowError::InspectionOver));
}

#[test]
fn arbiter_splits_disputed_deal() {
    let mut env = Env::new();
    let (b, s, a, _) = env.parties();
    let id = env.disputed_deal();
    let share = 80_000;
    env.resolve(id, share, &a).unwrap();

    let d = env.deal(id);
    assert_eq!(d.status, Status::Resolved);
    assert_eq!(d.buyer_refund, share);
    assert_eq!(env.balance(&b.pubkey()), START_BALANCE - PRICE + share);
    assert_eq!(env.balance(&s.pubkey()), START_BALANCE + PRICE - share);
    assert_eq!(env.token_amount(&env.vault), 0);
}

#[test]
fn arbiter_full_refund_and_full_release() {
    let mut env = Env::new();
    let (b, s, a, _) = env.parties();

    let refund = env.disputed_deal();
    env.resolve(refund, PRICE, &a).unwrap();
    assert_eq!(env.balance(&b.pubkey()), START_BALANCE);

    let release = env.disputed_deal();
    env.resolve(release, 0, &a).unwrap();
    assert_eq!(env.balance(&s.pubkey()), START_BALANCE + PRICE);
}

#[test]
fn arbiter_share_out_of_range_rejected() {
    let mut env = Env::new();
    let (.., a, _) = env.parties();
    let id = env.disputed_deal();
    assert_eq!(env.resolve(id, PRICE + 1, &a), err(EscrowError::InvalidShare));
}

#[test]
fn arbiter_cannot_touch_undisputed_deals() {
    let mut env = Env::new();
    let (_, s, a, _) = env.parties();
    let funded = env.create();
    let delivered = env.create();
    env.mark_delivered(delivered, &s).unwrap();
    assert_eq!(env.resolve(funded, 0, &a), err(EscrowError::InvalidState));
    assert_eq!(env.resolve(delivered, 0, &a), err(EscrowError::InvalidState));
}

// ---------------------------------------------------------------- finality

#[test]
fn double_confirm_rejected() {
    let mut env = Env::new();
    let (b, s, ..) = env.parties();
    let id = env.create();
    env.confirm(id, &b).unwrap();
    assert_eq!(env.confirm(id, &b), err(EscrowError::InvalidState));
    assert_eq!(env.balance(&s.pubkey()), START_BALANCE + PRICE);
}

#[test]
fn seller_cannot_cancel_after_marking_delivered() {
    let mut env = Env::new();
    let (_, s, ..) = env.parties();
    let id = env.create();
    env.mark_delivered(id, &s).unwrap();
    assert_eq!(env.cancel(id, &s), err(EscrowError::InvalidState));
}

#[test]
fn terminal_states_reject_every_action() {
    let mut env = Env::new();
    let (b, s, a, x) = env.parties();

    let released = env.create();
    env.confirm(released, &b).unwrap();
    let cancelled = env.create();
    env.cancel(cancelled, &s).unwrap();
    let resolved = env.disputed_deal();
    env.resolve(resolved, 1, &a).unwrap();
    let refunded = env.create();
    env.advance(DELIVERY + INSPECTION + 1);
    env.claim_refund(refunded, &x).unwrap();

    let vault_before = env.token_amount(&env.vault);
    for id in [released, cancelled, resolved, refunded] {
        let bad = err(EscrowError::InvalidState);
        assert_eq!(env.mark_delivered(id, &s), bad);
        assert_eq!(env.confirm(id, &b), bad);
        assert_eq!(env.dispute(id, &b), bad);
        assert_eq!(env.cancel(id, &s), bad);
        assert_eq!(env.claim_release(id, &x), bad);
        assert_eq!(env.claim_refund(id, &x), bad);
        assert_eq!(env.resolve(id, 0, &a), bad);
    }
    assert_eq!(env.token_amount(&env.vault), vault_before);
    assert_eq!(vault_before, 0);
}

#[test]
fn initialize_cannot_run_twice() {
    let mut env = Env::new();
    let (.., x) = env.parties();
    // Re-initialising would let anyone swap in their own arbiter or mint.
    let i = Instruction::new_with_bytes(
        bidazk_escrow::id(),
        &ix::Initialize { arbiter: x.pubkey() }.data(),
        acc::Initialize {
            payer: x.pubkey(),
            config: env.config,
            mint: env.mint,
            vault: env.vault,
            token_program: TOKEN_PROGRAM,
            system_program: system_program::ID,
        }
        .to_account_metas(None),
    );
    // System program refuses to allocate an account that already exists.
    assert_eq!(env.send(i, &x), Err(0));
}
