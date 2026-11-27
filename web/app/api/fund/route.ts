/* The demo bank: gives a visitor's throwaway buyer wallet dNGN to spend and
   a little devnet SOL for fees, in one transaction.

   Why not the public faucet: devnet's faucet rate-limits by IP, and a room of
   people on one Wi-Fi shares an IP. The bank is the dNGN mint authority and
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
import { MINT_ADDRESS, RPC_URL } from "@/lib/escrow/config";

export const runtime = "nodejs";

const DNGN_GRANT = BigInt(10_000_000); // ₦10,000,000 of Demo Naira
const DNGN_TOP_UP_BELOW = BigInt(1_000_000);
/* Each deal account costs the buyer ~0.002 SOL rent plus fees, so this covers
   several purchases. */
const SOL_GRANT = 0.02 * LAMPORTS_PER_SOL;
const SOL_TOP_UP_BELOW = 0.01 * LAMPORTS_PER_SOL;

/* Best effort only: serverless instances do not share memory. It stops one
   browser hammering the button, not a determined attacker, and the worst case
   is draining worthless devnet SOL from the bank. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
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
  if (rateLimited(ip)) return fail(429, "Too many requests. Wait a few minutes and try again.");

  let owner: PublicKey;
  try {
    const { address } = (await req.json()) as { address?: string };
    owner = new PublicKey(String(address));
  } catch {
    return fail(400, "That is not a valid Solana address.");
  }

  let bank: Keypair;
  try {
    bank = bankKeypair();
  } catch {
    return fail(500, "The demo bank is not configured.");
  }

  const connection = new Connection(RPC_URL, "confirmed");
  const mint = new PublicKey(MINT_ADDRESS);
  const ata = getAssociatedTokenAddressSync(mint, owner);

  const [lamports, tokenBalance] = await Promise.all([
    connection.getBalance(owner),
    connection
      .getTokenAccountBalance(ata)
      .then((r) => BigInt(r.value.amount))
      .catch(() => BigInt(0)),
  ]);

  const tx = new Transaction();
  if (lamports < SOL_TOP_UP_BELOW) {
    tx.add(SystemProgram.transfer({ fromPubkey: bank.publicKey, toPubkey: owner, lamports: SOL_GRANT }));
  }
  if (tokenBalance < DNGN_TOP_UP_BELOW) {
    tx.add(
      createAssociatedTokenAccountIdempotentInstruction(bank.publicKey, ata, owner, mint),
      createMintToInstruction(mint, ata, bank.publicKey, DNGN_GRANT),
    );
  }
  if (tx.instructions.length === 0) {
    return Response.json({ funded: false, reason: "already funded" });
  }

  try {
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
    tx.feePayer = bank.publicKey;
    tx.recentBlockhash = blockhash;
    tx.sign(bank);
    const signature = await connection.sendRawTransaction(tx.serialize());
    await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight }, "confirmed");
    return Response.json({ funded: true, signature });
  } catch (err) {
    console.error("demo bank failed", err);
    return fail(502, "The demo bank could not reach Solana devnet. Try again in a moment.");
  }
}
