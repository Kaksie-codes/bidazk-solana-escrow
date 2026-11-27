//! Bidazk escrow on Solana.
//!
//! A buyer locks payment for one deal with one seller. The money can only ever
//! leave the vault to that deal's buyer or that deal's seller. Time settles the
//! deal when either side goes silent; the arbiter settles it only when the buyer
//! disputes.
//!
//! Same rules as the Stellar/Soroban version (see DESIGN.md). What changes is
//! the account model:
//! - `Config` PDA ["config"]: the arbiter, the settlement mint, the deal counter.
//!   Fixed at `initialize`, so no caller can point the program at another token.
//! - `Deal` PDA ["deal", id]: one account per deal, paid for by the buyer.
//! - Vault token account PDA ["vault"]: holds every escrowed token. Its
//!   authority is the config PDA, so only this program can move money out, and
//!   every payout checks the destination against the parties stored in the deal.

use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

declare_id!("BjJzLDgxscRjh77V11NXFHspBt1HDgRY9nygrCoXqmsJ");

/// Bounds on the windows a buyer may choose. The minimum is short so the
/// time-based paths can be shown live; production would raise the inspection
/// minimum to at least 24 hours.
pub const MIN_WINDOW_SECS: i64 = 60;
pub const MAX_DELIVERY_SECS: i64 = 30 * 24 * 60 * 60;
pub const MAX_INSPECTION_SECS: i64 = 14 * 24 * 60 * 60;

pub const CONFIG_SEED: &[u8] = b"config";
pub const VAULT_SEED: &[u8] = b"vault";
pub const DEAL_SEED: &[u8] = b"deal";

#[program]
pub mod bidazk_escrow {
    use super::*;

    /// One-time setup: fixes the arbiter and the settlement mint, and creates
    /// the vault.
    pub fn initialize(ctx: Context<Initialize>, arbiter: Pubkey) -> Result<()> {
        ctx.accounts.config.set_inner(Config {
            arbiter,
            mint: ctx.accounts.mint.key(),
            next_id: 0,
            bump: ctx.bumps.config,
            vault_bump: ctx.bumps.vault,
        });
        Ok(())
    }

    /// Buyer locks `amount` for `seller` against catalog `item`. The seller has
    /// `delivery_window` seconds to mark delivery; after that the buyer has
    /// `inspection_period` seconds to dispute.
    pub fn create(
        ctx: Context<CreateDeal>,
        seller: Pubkey,
        item: u32,
        amount: u64,
        delivery_window: i64,
        inspection_period: i64,
    ) -> Result<()> {
        let buyer = ctx.accounts.buyer.key();
        let config = &mut ctx.accounts.config;

        require!(amount > 0, EscrowError::InvalidAmount);
        require_keys_neq!(buyer, seller, EscrowError::SameParty);
        require!(
            buyer != config.arbiter && seller != config.arbiter,
            EscrowError::ArbiterIsParty
        );
        require!(
            (MIN_WINDOW_SECS..=MAX_DELIVERY_SECS).contains(&delivery_window),
            EscrowError::InvalidDeliveryWindow
        );
        require!(
            (MIN_WINDOW_SECS..=MAX_INSPECTION_SECS).contains(&inspection_period),
            EscrowError::InvalidInspectionWindow
        );

        let now = Clock::get()?.unix_timestamp;
        let id = config.next_id;
        config.next_id = id.checked_add(1).ok_or(EscrowError::Overflow)?;

        ctx.accounts.deal.set_inner(Deal {
            id,
            buyer,
            seller,
            item,
            amount,
            status: Status::Funded,
            created_at: now,
            delivery_deadline: now
                .checked_add(delivery_window)
                .ok_or(EscrowError::Overflow)?,
            inspection_period,
            delivered_at: 0,
            buyer_refund: 0,
            bump: ctx.bumps.deal,
        });

        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.key(),
                Transfer {
                    from: ctx.accounts.buyer_token.to_account_info(),
                    to: ctx.accounts.vault.to_account_info(),
                    authority: ctx.accounts.buyer.to_account_info(),
                },
            ),
            amount,
        )?;

        emit!(DealCreated { deal_id: id, buyer, seller, item, amount });
        Ok(())
    }

    /// Seller declares the item handed over. Closes the buyer's refund path and
    /// starts the inspection window.
    pub fn mark_delivered(ctx: Context<SellerOnly>) -> Result<()> {
        let deal = &mut ctx.accounts.deal;
        deal.expect(&[Status::Funded])?;

        let now = Clock::get()?.unix_timestamp;
        require!(now <= deal.delivery_deadline, EscrowError::DeliveryDeadlinePassed);

        deal.delivered_at = now;
        deal.transition(Status::Delivered);
        Ok(())
    }

    /// Buyer is satisfied. Final: the seller is paid and nothing reverses it.
    pub fn confirm(ctx: Context<Confirm>) -> Result<()> {
        let deal = &mut ctx.accounts.deal;
        deal.expect(&[Status::Funded, Status::Delivered])?;
        deal.transition(Status::Released);
        let amount = deal.amount;

        pay(
            &ctx.accounts.config,
            &ctx.accounts.vault,
            &ctx.accounts.seller_token,
            &ctx.accounts.token_program,
            amount,
        )
    }

    /// Buyer rejects the delivery while the inspection window is open. Freezes
    /// the money until the arbiter resolves it.
    pub fn dispute(ctx: Context<BuyerOnly>) -> Result<()> {
        let deal = &mut ctx.accounts.deal;
        deal.expect(&[Status::Delivered])?;
        require!(
            Clock::get()?.unix_timestamp < deal.inspection_end()?,
            EscrowError::InspectionOver
        );
        deal.transition(Status::Disputed);
        Ok(())
    }

    /// Anyone may call: pays the seller once the inspection window closes with
    /// no dispute. Protects the seller from a buyer who goes silent.
    pub fn claim_release(ctx: Context<ClaimRelease>) -> Result<()> {
        let deal = &mut ctx.accounts.deal;
        deal.expect(&[Status::Delivered])?;
        require!(
            Clock::get()?.unix_timestamp >= deal.inspection_end()?,
            EscrowError::InspectionNotOver
        );
        deal.transition(Status::Released);
        let amount = deal.amount;

        pay(
            &ctx.accounts.config,
            &ctx.accounts.vault,
            &ctx.accounts.seller_token,
            &ctx.accounts.token_program,
            amount,
        )
    }

    /// Anyone may call: refunds the buyer once the delivery deadline passes with
    /// no delivery. Protects the buyer from a seller who goes silent.
    pub fn claim_refund(ctx: Context<ClaimRefund>) -> Result<()> {
        let deal = &mut ctx.accounts.deal;
        deal.expect(&[Status::Funded])?;
        require!(
            Clock::get()?.unix_timestamp > deal.delivery_deadline,
            EscrowError::DeliveryDeadlineNotPassed
        );
        deal.buyer_refund = deal.amount;
        deal.transition(Status::Refunded);
        let amount = deal.amount;

        pay(
            &ctx.accounts.config,
            &ctx.accounts.vault,
            &ctx.accounts.buyer_token,
            &ctx.accounts.token_program,
            amount,
        )
    }

    /// Seller cannot fulfil (out of stock, wrong listing). Refunds the buyer
    /// immediately.
    pub fn cancel(ctx: Context<Cancel>) -> Result<()> {
        let deal = &mut ctx.accounts.deal;
        deal.expect(&[Status::Funded])?;
        deal.buyer_refund = deal.amount;
        deal.transition(Status::Cancelled);
        let amount = deal.amount;

        pay(
            &ctx.accounts.config,
            &ctx.accounts.vault,
            &ctx.accounts.buyer_token,
            &ctx.accounts.token_program,
            amount,
        )
    }

    /// Arbiter settles a dispute by splitting the money between this deal's
    /// buyer and seller. There is no way to send it anywhere else.
    pub fn resolve(ctx: Context<Resolve>, buyer_share: u64) -> Result<()> {
        let deal = &mut ctx.accounts.deal;
        deal.expect(&[Status::Disputed])?;
        require!(buyer_share <= deal.amount, EscrowError::InvalidShare);

        deal.buyer_refund = buyer_share;
        deal.transition(Status::Resolved);
        let seller_share = deal.amount - buyer_share;

        pay(
            &ctx.accounts.config,
            &ctx.accounts.vault,
            &ctx.accounts.buyer_token,
            &ctx.accounts.token_program,
            buyer_share,
        )?;
        pay(
            &ctx.accounts.config,
            &ctx.accounts.vault,
            &ctx.accounts.seller_token,
            &ctx.accounts.token_program,
            seller_share,
        )
    }
}

/// Moves `amount` out of the vault, signed by the config PDA. Callers have
/// already written the new status, so a deal can never pay out twice.
fn pay<'info>(
    config: &Account<'info, Config>,
    vault: &Account<'info, TokenAccount>,
    to: &Account<'info, TokenAccount>,
    token_program: &Program<'info, Token>,
    amount: u64,
) -> Result<()> {
    if amount == 0 {
        return Ok(());
    }
    let seeds: &[&[u8]] = &[CONFIG_SEED, &[config.bump]];
    token::transfer(
        CpiContext::new_with_signer(
            token_program.key(),
            Transfer {
                from: vault.to_account_info(),
                to: to.to_account_info(),
                authority: config.to_account_info(),
            },
            &[seeds],
        ),
        amount,
    )
}

// ---------------------------------------------------------------- state

#[account]
#[derive(InitSpace)]
pub struct Config {
    pub arbiter: Pubkey,
    pub mint: Pubkey,
    pub next_id: u64,
    pub bump: u8,
    pub vault_bump: u8,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, Debug, InitSpace)]
pub enum Status {
    /// Buyer has paid into escrow; seller has not marked delivery.
    Funded,
    /// Seller says the item was handed over; the inspection window is running.
    Delivered,
    /// Buyer rejected the delivery inside the window; only the arbiter settles it.
    Disputed,
    /// Terminal: seller was paid in full.
    Released,
    /// Terminal: buyer refunded because the seller missed the delivery deadline.
    Refunded,
    /// Terminal: seller cancelled before delivery; buyer refunded.
    Cancelled,
    /// Terminal: arbiter split the money between buyer and seller.
    Resolved,
}

#[account]
#[derive(InitSpace)]
pub struct Deal {
    pub id: u64,
    pub buyer: Pubkey,
    pub seller: Pubkey,
    /// Catalog reference. Opaque to the program; it lets both apps show the
    /// same item without trusting each other's local storage.
    pub item: u32,
    pub amount: u64,
    pub status: Status,
    pub created_at: i64,
    pub delivery_deadline: i64,
    pub inspection_period: i64,
    /// Zero until the seller marks delivery.
    pub delivered_at: i64,
    /// What the buyer got back when the deal closed. The seller got the rest.
    pub buyer_refund: u64,
    pub bump: u8,
}

impl Deal {
    fn expect(&self, allowed: &[Status]) -> Result<()> {
        require!(allowed.contains(&self.status), EscrowError::InvalidState);
        Ok(())
    }

    fn inspection_end(&self) -> Result<i64> {
        self.delivered_at
            .checked_add(self.inspection_period)
            .ok_or_else(|| error!(EscrowError::Overflow))
    }

    fn transition(&mut self, status: Status) {
        self.status = status;
        emit!(StatusChanged {
            deal_id: self.id,
            status,
            buyer_refund: self.buyer_refund,
        });
    }
}

// ---------------------------------------------------------------- accounts

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(
        init,
        payer = payer,
        space = 8 + Config::INIT_SPACE,
        seeds = [CONFIG_SEED],
        bump,
    )]
    pub config: Account<'info, Config>,
    pub mint: Account<'info, Mint>,
    #[account(
        init,
        payer = payer,
        seeds = [VAULT_SEED],
        bump,
        token::mint = mint,
        token::authority = config,
    )]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CreateDeal<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(mut, seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(
        init,
        payer = buyer,
        space = 8 + Deal::INIT_SPACE,
        seeds = [DEAL_SEED, config.next_id.to_le_bytes().as_ref()],
        bump,
    )]
    pub deal: Account<'info, Deal>,
    #[account(
        mut,
        token::mint = config.mint,
        token::authority = buyer,
    )]
    pub buyer_token: Account<'info, TokenAccount>,
    #[account(mut, seeds = [VAULT_SEED], bump = config.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct SellerOnly<'info> {
    pub seller: Signer<'info>,
    #[account(mut, has_one = seller @ EscrowError::NotSeller)]
    pub deal: Account<'info, Deal>,
}

#[derive(Accounts)]
pub struct BuyerOnly<'info> {
    pub buyer: Signer<'info>,
    #[account(mut, has_one = buyer @ EscrowError::NotBuyer)]
    pub deal: Account<'info, Deal>,
}

#[derive(Accounts)]
pub struct Confirm<'info> {
    pub buyer: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(mut, has_one = buyer @ EscrowError::NotBuyer)]
    pub deal: Account<'info, Deal>,
    #[account(mut, seeds = [VAULT_SEED], bump = config.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = config.mint, token::authority = deal.seller)]
    pub seller_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ClaimRelease<'info> {
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(mut)]
    pub deal: Account<'info, Deal>,
    #[account(mut, seeds = [VAULT_SEED], bump = config.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = config.mint, token::authority = deal.seller)]
    pub seller_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ClaimRefund<'info> {
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(mut)]
    pub deal: Account<'info, Deal>,
    #[account(mut, seeds = [VAULT_SEED], bump = config.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = config.mint, token::authority = deal.buyer)]
    pub buyer_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct Cancel<'info> {
    pub seller: Signer<'info>,
    #[account(seeds = [CONFIG_SEED], bump = config.bump)]
    pub config: Account<'info, Config>,
    #[account(mut, has_one = seller @ EscrowError::NotSeller)]
    pub deal: Account<'info, Deal>,
    #[account(mut, seeds = [VAULT_SEED], bump = config.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = config.mint, token::authority = deal.buyer)]
    pub buyer_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct Resolve<'info> {
    pub arbiter: Signer<'info>,
    #[account(
        seeds = [CONFIG_SEED],
        bump = config.bump,
        has_one = arbiter @ EscrowError::NotArbiter,
    )]
    pub config: Account<'info, Config>,
    #[account(mut)]
    pub deal: Account<'info, Deal>,
    #[account(mut, seeds = [VAULT_SEED], bump = config.vault_bump)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, token::mint = config.mint, token::authority = deal.buyer)]
    pub buyer_token: Account<'info, TokenAccount>,
    #[account(mut, token::mint = config.mint, token::authority = deal.seller)]
    pub seller_token: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

// ---------------------------------------------------------------- events

#[event]
pub struct DealCreated {
    pub deal_id: u64,
    pub buyer: Pubkey,
    pub seller: Pubkey,
    pub item: u32,
    pub amount: u64,
}

#[event]
pub struct StatusChanged {
    pub deal_id: u64,
    pub status: Status,
    pub buyer_refund: u64,
}

// ---------------------------------------------------------------- errors

#[error_code]
pub enum EscrowError {
    #[msg("Amount must be greater than zero")]
    InvalidAmount,
    #[msg("Buyer and seller must be different wallets")]
    SameParty,
    #[msg("The arbiter cannot be a party to a deal")]
    ArbiterIsParty,
    #[msg("Delivery window is out of bounds")]
    InvalidDeliveryWindow,
    #[msg("Inspection window is out of bounds")]
    InvalidInspectionWindow,
    #[msg("This action is not allowed in the deal's current state")]
    InvalidState,
    #[msg("The delivery deadline has passed")]
    DeliveryDeadlinePassed,
    #[msg("The delivery deadline has not passed yet")]
    DeliveryDeadlineNotPassed,
    #[msg("The inspection window is over")]
    InspectionOver,
    #[msg("The inspection window is still open")]
    InspectionNotOver,
    #[msg("Buyer share cannot exceed the deal amount")]
    InvalidShare,
    #[msg("Only this deal's buyer can do this")]
    NotBuyer,
    #[msg("Only this deal's seller can do this")]
    NotSeller,
    #[msg("Only the arbiter can do this")]
    NotArbiter,
    #[msg("Arithmetic overflow")]
    Overflow,
}
