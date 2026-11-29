/* The demo bank: gives a visitor's throwaway buyer wallet Demo Dollars to spend and
   a little devnet SOL for fees, in one transaction.

   Why not the public faucet: devnet's faucet rate-limits by IP, and a room of
   people on one Wi-Fi shares an IP. The bank is the demo token's mint authority and
   holds a SOL float, so it funds everyone.

   The bank key lives only in the server environment (BANK_SECRET, base64 of
   the 64-byte secret key) and never reaches a browser. */

import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  createMintToInstruction,
  getAssociatedTokenAddressSync,
} from "@solana/spl-token";
import { MINT_ADDRESS } from "@/lib/escrow/config";

export const runtime = "nodejs";

/* The bank runs on the server, so it cannot use NEXT_PUBLIC_RPC_URL: that
   key is locked to the site's domain, and a server request carries no
   browser origin, so the RPC refuses it. BANK_RPC_URL can point at an
   unrestricted, server-only endpoint; without it the bank uses the public
   devnet RPC, which is plenty for one or two calls per new visitor. */
const BANK_RPC_URL = process.env.BANK_RPC_URL ?? "https://api.devnet.solana.com";

/* The demo token has 0 decimals and 1 token = $1, so these are dollars. */
const DEMO_USD_GRANT = BigInt(10_000); // $10,000 of Demo Dollars
const DEMO_USD_TOP_UP_BELOW = BigInt(1_000);
/* Each deal account costs the buyer ~0.002 SOL rent plus fees, so this covers
   several purchases. */
const SOL_GRANT = 0.02 * LAMPORTS_PER_SOL;
const SOL_TOP_UP_BELOW = 0.01 * LAMPORTS_PER_SOL;

/* Best effort only: serverless instances do not share memory. The worst
   case is draining worthless devnet SOL from the bank.

   Sized for a live demo: a whole room on one Wi-Fi shares one IP address,
   so the per-IP allowance has room for a crowd. Each wallet is limited on
   its own (one press is enough; already-funded wallets cost nothing), and a
   global cap protects the bank's SOL float from a script. */
const WINDOW_MS = 10 * 60 * 1000;
/* Each visitor funds two wallets: a buyer and their own shop. */
const MAX_PER_IP = 120;
const MAX_PER_WALLET = 3;
const MAX_TOTAL = 800;
const recent = new Map<string, number[]>();

function overLimit(key: string, max: number): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(key, hits);
  return hits.length > max;
}

/* Waits for the bank's transaction by polling its status over HTTP, which
   survives the RPC rate-limiting a request; a websocket confirmation does not. */
async function landed(connection: Connection, signature: string): Promise<boolean> {
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, i === 0 ? 700 : 2000));
    try {
      const s = (await connection.getSignatureStatuses([signature])).value[0];
      if (s?.err) return false;
      if (s?.confirmationStatus === "confirmed" || s?.confirmationStatus === "finalized") return true;
    } catch {
      /* Rate-limited for a moment: ask again. */
    }
  }
  return false;
}

function bankKeypair(): Keypair {
  const secret = process.env.BANK_SECRET;
  if (!secret) throw new Error("BANK_SECRET is not set");
  return Keypair.fromSecretKey(Buffer.from(secret, "base64"));
}

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  let owner: PublicKey;
  /* A shop wallet only needs SOL for fees; it earns its Demo Dollars. */
  let shopOnly = false;
  try {
    const { address, purpose } = (await req.json()) as { address?: string; purpose?: string };
    owner = new PublicKey(String(address));
    shopOnly = purpose === "shop";
  } catch {
    return fail(400, "That is not a valid Solana address.");
  }

  if (overLimit(`wallet:${owner.toBase58()}`, MAX_PER_WALLET) || overLimit(`ip:${ip}`, MAX_PER_IP) || overLimit("all", MAX_TOTAL)) {
    return fail(429, "The demo bank is busy. Wait a minute and try again.");
  }

  let bank: Keypair;
  try {
    bank = bankKeypair();
  } catch {
    return fail(500, "The demo bank is not configured.");
  }

  const connection = new Connection(BANK_RPC_URL, "confirmed");
  const mint = new PublicKey(MINT_ADDRESS);
  const ata = getAssociatedTokenAddressSync(mint, owner);

  /* A busy RPC can refuse this read. Say so plainly instead of crashing
     with a bare 500. */
  let lamports: number;
  let tokenBalance: bigint;
  try {
    [lamports, tokenBalance] = await Promise.all([
      connection.getBalance(owner),
      connection
        .getTokenAccountBalance(ata)
        .then((r) => BigInt(r.value.amount))
        .catch(() => BigInt(0)),
    ]);
  } catch (err) {
    console.error("demo bank could not read balances", err);
    return fail(503, "Solana devnet is busy right now. Try again in a few seconds.");
  }

  const tx = new Transaction();
  if (lamports < SOL_TOP_UP_BELOW) {
    tx.add(SystemProgram.transfer({ fromPubkey: bank.publicKey, toPubkey: owner, lamports: SOL_GRANT }));
  }
  if (!shopOnly && tokenBalance < DEMO_USD_TOP_UP_BELOW) {
    tx.add(
      createAssociatedTokenAccountIdempotentInstruction(bank.publicKey, ata, owner, mint),
      createMintToInstruction(mint, ata, bank.publicKey, DEMO_USD_GRANT),
    );
  }
  if (tx.instructions.length === 0) {
    return Response.json({ funded: false, reason: "already funded" });
  }

  try {
    const { blockhash } = await connection.getLatestBlockhash();
    tx.feePayer = bank.publicKey;
    tx.recentBlockhash = blockhash;
    tx.sign(bank);
    const signature = await connection.sendRawTransaction(tx.serialize());
    if (!(await landed(connection, signature))) {
      return fail(502, "The demo bank sent your money but devnet has not confirmed it yet. Wait a moment and tap again.");
    }
    return Response.json({ funded: true, signature });
  } catch (err) {
    console.error("demo bank failed", err);
    return fail(502, "The demo bank could not reach Solana devnet. Try again in a moment.");
  }
}
