/* The Solana adapter for the escrow port.

   Every escrow rule is enforced by the on-chain program. Nothing here decides
   who may do what; it only builds, signs and sends instructions, and turns the
   program's answers into the port's types.

   Instructions are built straight from the IDL (discriminators and account
   order), so the only dependency is web3.js. */

import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  createAssociatedTokenAccountIdempotentInstruction,
  getAssociatedTokenAddressSync,
} from "@solana/spl-token";
import idl from "./idl.json";
import { MINT_ADDRESS, PROGRAM_ID, RPC_URL, explorerUrl } from "./config";
import {
  EscrowRuleError,
  type CreateDealInput,
  type Deal,
  type DealStatus,
  type EscrowService,
  type Receipt,
} from "./types";

const PROGRAM = new PublicKey(PROGRAM_ID);
const MINT = new PublicKey(MINT_ADDRESS);
const CONFIG = PublicKey.findProgramAddressSync([bytes("config")], PROGRAM)[0];
const VAULT = PublicKey.findProgramAddressSync([bytes("vault")], PROGRAM)[0];

/* Account sizes, discriminator included (8 + InitSpace in lib.rs). Every
   program-owned account of DEAL_SIZE is a deal. */
const DEAL_SIZE = 134;
const PAGE = 50;

/* Program error codes (6000 + index of EscrowError) and the Anchor checks the
   demo can hit, as sentences. The program is the authority; these only
   translate its numeric codes. */
const RULES: Record<number, string> = {
  6000: "The amount must be more than zero.",
  6001: "Buyer and seller cannot be the same wallet.",
  6002: "The referee cannot be a buyer or seller.",
  6003: "Delivery window must be between 1 minute and 30 days.",
  6004: "Inspection window must be between 1 minute and 14 days.",
  6005: "That action is not allowed in the deal's current state.",
  6006: "The delivery deadline has passed. Delivery can no longer be marked.",
  6007: "The delivery deadline has not passed yet. The seller may still deliver.",
  6008: "The inspection window has closed. Disputes are no longer accepted.",
  6009: "The inspection window is still open. The buyer may still dispute.",
  6010: "The buyer's share must be between zero and the deal amount.",
  6011: "Only this deal's buyer can do that.",
  6012: "Only this deal's seller can do that.",
  6013: "Only the referee can do that.",
  3012: "That deal does not exist.",
  2015: "Money can only go to this deal's own buyer or seller.",
};

const STATUSES: DealStatus[] = [
  "Funded",
  "Delivered",
  "Disputed",
  "Released",
  "Refunded",
  "Cancelled",
  "Resolved",
];

// ---------------------------------------------------------------- encoding

function bytes(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

function u64(n: bigint): Uint8Array {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setBigUint64(0, n, true);
  return b;
}

function i64(n: bigint): Uint8Array {
  const b = new Uint8Array(8);
  new DataView(b.buffer).setBigInt64(0, n, true);
  return b;
}

function u32(n: number): Uint8Array {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n, true);
  return b;
}

function concat(...parts: Uint8Array[]): Buffer {
  return Buffer.concat(parts.map((p) => Buffer.from(p)));
}

function discriminator(name: string): Uint8Array {
  const ix = idl.instructions.find((i) => i.name === name);
  if (!ix) throw new Error(`Instruction ${name} missing from the IDL`);
  return Uint8Array.from(ix.discriminator);
}

function dealPda(id: bigint): PublicKey {
  return PublicKey.findProgramAddressSync([bytes("deal"), u64(id)], PROGRAM)[0];
}

function ata(owner: PublicKey): PublicKey {
  return getAssociatedTokenAddressSync(MINT, owner);
}

/* Borsh layout of `Deal` in lib.rs, after the 8-byte discriminator. */
function decodeDeal(data: Uint8Array): Deal {
  const v = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const key = (at: number) => new PublicKey(data.subarray(at, at + 32)).toBase58();
  return {
    id: v.getBigUint64(8, true),
    buyer: key(16),
    seller: key(48),
    itemId: v.getUint32(80, true),
    amount: v.getBigUint64(84, true),
    status: STATUSES[data[92]],
    createdAt: Number(v.getBigInt64(93, true)),
    deliveryDeadline: Number(v.getBigInt64(101, true)),
    inspectionPeriod: Number(v.getBigInt64(109, true)),
    deliveredAt: Number(v.getBigInt64(117, true)),
    buyerRefund: v.getBigUint64(125, true),
  };
}

/* Simulation runs before anything is sent, so a broken rule shows up here
   with the program's error code in the logs or the message. */
function ruleError(err: unknown): EscrowRuleError | null {
  const e = err as { message?: string; logs?: string[]; transactionLogs?: string[] };
  const text = [e?.message ?? String(err), ...(e?.logs ?? e?.transactionLogs ?? [])].join("\n");
  const code =
    Number(/Error Number: (\d+)/.exec(text)?.[1] ?? 0) ||
    parseInt(/custom program error: (0x[0-9a-f]+)/i.exec(text)?.[1] ?? "0", 16);
  return RULES[code] ? new EscrowRuleError(code, RULES[code]) : null;
}

// ---------------------------------------------------------------- stats

export type EscrowStats = {
  /* Every deal ever created: the program's own counter. */
  dealsCreated: number;
  /* dNGN in the vault right now, i.e. held for open deals. */
  heldNow: bigint;
  /* Deals that reached a final state, and the dNGN they moved. */
  settled: number;
  settledVolume: bigint;
  vaultAddress: string;
};

/* Read-only figures for the landing page, straight from the chain. */
export async function fetchEscrowStats(): Promise<EscrowStats> {
  const connection = new Connection(RPC_URL, "confirmed");
  const [config, vault, accounts] = await Promise.all([
    connection.getAccountInfo(CONFIG),
    connection.getTokenAccountBalance(VAULT),
    connection.getProgramAccounts(PROGRAM, { filters: [{ dataSize: DEAL_SIZE }] }),
  ]);
  const deals = accounts.map((a) => decodeDeal(a.account.data));
  const done = deals.filter((d) => !["Funded", "Delivered", "Disputed"].includes(d.status));
  return {
    dealsCreated: config
      ? Number(new DataView(config.data.buffer, config.data.byteOffset).getBigUint64(72, true))
      : deals.length,
    heldNow: BigInt(vault.value.amount),
    settled: done.length,
    settledVolume: done.reduce((sum, d) => sum + d.amount, BigInt(0)),
    vaultAddress: VAULT.toBase58(),
  };
}

// ---------------------------------------------------------------- adapter

export function createSolanaEscrow(signers: Keypair[]): EscrowService {
  const connection = new Connection(RPC_URL, "confirmed");
  const byAddress = new Map(signers.map((k) => [k.publicKey.toBase58(), k]));

  function signerFor(as: string): Keypair {
    const kp = byAddress.get(as);
    if (!kp) throw new Error(`No wallet available for ${as}`);
    return kp;
  }

  async function send(as: string, ixs: TransactionInstruction[]): Promise<Receipt> {
    const signer = signerFor(as);
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
    const tx = new Transaction({ feePayer: signer.publicKey, blockhash, lastValidBlockHeight });
    tx.add(...ixs);
    tx.sign(signer);
    let sig: string;
    try {
      sig = await connection.sendRawTransaction(tx.serialize());
      const res = await connection.confirmTransaction(
        { signature: sig, blockhash, lastValidBlockHeight },
        "confirmed",
      );
      if (res.value.err) {
        /* The clock can move between simulation and execution, e.g. a
           deadline passing, so a rule can still fail on-chain. */
        const logs = (await connection.getTransaction(sig, { maxSupportedTransactionVersion: 0 }))
          ?.meta?.logMessages;
        throw Object.assign(new Error(JSON.stringify(res.value.err)), { logs });
      }
    } catch (err) {
      throw ruleError(err) ?? err;
    }
    return { id: sig, url: explorerUrl("tx", sig) };
  }

  function ix(name: string, keys: [PublicKey, boolean, boolean][], args: Uint8Array[] = []) {
    return new TransactionInstruction({
      programId: PROGRAM,
      keys: keys.map(([pubkey, isSigner, isWritable]) => ({ pubkey, isSigner, isWritable })),
      data: concat(discriminator(name), ...args),
    });
  }

  /* Payouts go to the party's associated token account. Creating it is
     idempotent, so it is prepended to every instruction that pays out. */
  function ensureAta(payer: PublicKey, owner: PublicKey) {
    return createAssociatedTokenAccountIdempotentInstruction(payer, ata(owner), owner, MINT);
  }

  async function loadDeal(id: bigint): Promise<Deal> {
    const info = await connection.getAccountInfo(dealPda(id));
    if (!info) throw new EscrowRuleError(3012, RULES[3012]);
    return decodeDeal(info.data);
  }

  async function nextId(): Promise<bigint> {
    const info = await connection.getAccountInfo(CONFIG);
    if (!info) throw new Error("Escrow program is not initialized");
    /* Config: disc(8) arbiter(32) mint(32) next_id(u64) */
    return new DataView(info.data.buffer, info.data.byteOffset).getBigUint64(72, true);
  }

  /* Settlement instructions: buyer/seller token accounts are derived from the
     deal's stored parties, never from the caller, and the program rejects any
     other destination anyway. */
  async function settle(
    id: bigint,
    as: string,
    name: string,
    signerRole: "buyer" | "seller" | "arbiter" | null,
    pays: ("buyer" | "seller")[],
    args: Uint8Array[] = [],
  ): Promise<Receipt> {
    const deal = await loadDeal(id);
    const actor = signerFor(as).publicKey;
    const buyer = new PublicKey(deal.buyer);
    const seller = new PublicKey(deal.seller);
    const owners = { buyer, seller };

    const keys: [PublicKey, boolean, boolean][] = [];
    if (signerRole) keys.push([actor, true, false]);
    keys.push([CONFIG, false, false], [dealPda(id), false, true], [VAULT, false, true]);
    for (const p of pays) keys.push([ata(owners[p]), false, true]);
    keys.push([TOKEN_PROGRAM_ID, false, false]);

    const pre = pays.map((p) => ensureAta(actor, owners[p]));
    return send(as, [...pre, ix(name, keys, args)]);
  }

  /* mark_delivered and dispute touch no money: signer + deal only. */
  function stateOnly(id: bigint, as: string, name: string) {
    const actor = signerFor(as).publicKey;
    return send(as, [ix(name, [[actor, true, false], [dealPda(id), false, true]])]);
  }

  return {
    async create(input: CreateDealInput) {
      const buyer = signerFor(input.buyer).publicKey;
      const seller = new PublicKey(input.seller);
      /* The deal's address is derived from the shared counter. If another
         visitor creates a deal at the same moment, ours fails the seeds check
         and we retry with the next id. */
      for (let attempt = 0; ; attempt++) {
        const id = await nextId();
        const create = ix(
          "create",
          [
            [buyer, true, true],
            [CONFIG, false, true],
            [dealPda(id), false, true],
            [ata(buyer), false, true],
            [VAULT, false, true],
            [TOKEN_PROGRAM_ID, false, false],
            [SystemProgram.programId, false, false],
          ],
          [
            seller.toBytes(),
            u32(input.itemId),
            u64(input.amount),
            i64(BigInt(input.deliveryWindowSecs)),
            i64(BigInt(input.inspectionSecs)),
          ],
        );
        try {
          const receipt = await send(input.buyer, [create]);
          return { dealId: id, receipt };
        } catch (err) {
          if (err instanceof EscrowRuleError || attempt >= 2 || (await nextId()) === id) throw err;
        }
      }
    },

    markDelivered: (id, as) => stateOnly(id, as, "mark_delivered"),
    dispute: (id, as) => stateOnly(id, as, "dispute"),
    confirm: (id, as) => settle(id, as, "confirm", "buyer", ["seller"]),
    cancel: (id, as) => settle(id, as, "cancel", "seller", ["buyer"]),
    claimRelease: (id, as) => settle(id, as, "claim_release", null, ["seller"]),
    claimRefund: (id, as) => settle(id, as, "claim_refund", null, ["buyer"]),
    resolve: (id, share, as) =>
      settle(id, as, "resolve", "arbiter", ["buyer", "seller"], [u64(share)]),

    /* The newest page only. The demo program is shared by every visitor, and
       nobody needs deals from before the last fifty. */
    async listDeals() {
      const accounts = await connection.getProgramAccounts(PROGRAM, {
        filters: [{ dataSize: DEAL_SIZE }],
      });
      return accounts
        .map((a) => decodeDeal(a.account.data))
        .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
        .slice(-PAGE);
    },

    /* dNGN balance: the vault is itself a token account; a wallet holds dNGN
       in its associated token account, which does not exist until funded. */
    async balanceOf(address: string) {
      const account = address === VAULT.toBase58() ? VAULT : ata(new PublicKey(address));
      try {
        const res = await connection.getTokenAccountBalance(account);
        return BigInt(res.value.amount);
      } catch {
        return BigInt(0);
      }
    },

    escrowAddress: () => VAULT.toBase58(),
  };
}
