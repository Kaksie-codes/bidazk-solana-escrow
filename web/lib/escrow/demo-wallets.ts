/* Wallets for the public demo.

   Buyers: visitors should not need a wallet extension, so each browser gets
   its own throwaway buyer keypair, funded by our demo bank (/api/fund) and
   kept in localStorage. The public devnet faucet rate-limits by IP, so a room
   of people on one Wi-Fi would hit errors; the bank does not.

   The shop: every purchase goes to one fixed shop, so the presenter's screen
   sees every order in the room. Only its public address ships in the bundle.
   The presenter imports the secret once by opening a private link
   (#shopkey=…); the fragment never reaches the server, and the page removes
   it from the address bar straight away.

   In production people sign with their own wallet and no secret key ever
   touches page storage. */

import { Keypair } from "@solana/web3.js";
import { DEMO_ARBITER_SECRET, SHOP_ADDRESS } from "./config";
import { createSolanaEscrow } from "./solana";
import type { EscrowService } from "./types";

export type DemoWallets = {
  buyer: string;
  /* Always the demo shop's address. */
  seller: string;
  /* True only in the presenter's browser, which holds the shop's key. */
  isShop: boolean;
  arbiter: string;
  escrow: EscrowService;
};

const BUYER_KEY = "bidazk-sol-demo-buyer-v1";
const SHOP_KEY = "bidazk-sol-shop-key-v1";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Private mode: this lasts for this visit only. */
  }
}

/* Secrets are stored as base64 of the 64-byte Solana secret key. */
function fromSecret(secret: string | null): Keypair | null {
  if (!secret) return null;
  try {
    const raw = Uint8Array.from(atob(secret), (c) => c.charCodeAt(0));
    return raw.length === 64 ? Keypair.fromSecretKey(raw) : null;
  } catch {
    return null;
  }
}

function toSecret(kp: Keypair): string {
  return btoa(String.fromCharCode(...kp.secretKey));
}

/* Valid only if it is the secret for the demo shop's address. */
function shopKeypair(secret: string | null): Keypair | null {
  const kp = fromSecret(secret);
  return kp && kp.publicKey.toBase58() === SHOP_ADDRESS ? kp : null;
}

/* Reads #shopkey=… from the address bar, stores it if it is the real shop
   key, and strips it from the URL either way. Returns whether a key was
   accepted, so the page can say so. */
export function importShopKeyFromUrl(): "imported" | "rejected" | "none" {
  const match = /(?:^#|&)shopkey=([^&]+)/.exec(window.location.hash);
  if (!match) return "none";
  const secret = decodeURIComponent(match[1]);
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  if (!shopKeypair(secret)) return "rejected";
  write(SHOP_KEY, secret);
  return "imported";
}

/* Browser only: call from an effect, never during render. */
export function loadDemoWallets(freshBuyer = false): DemoWallets {
  let buyer = freshBuyer ? null : fromSecret(read(BUYER_KEY));
  if (!buyer) {
    buyer = Keypair.generate();
    write(BUYER_KEY, toSecret(buyer));
  }
  const shop = shopKeypair(read(SHOP_KEY));
  const arbiter = fromSecret(DEMO_ARBITER_SECRET)!;
  return {
    buyer: buyer.publicKey.toBase58(),
    seller: SHOP_ADDRESS,
    isShop: shop !== null,
    arbiter: arbiter.publicKey.toBase58(),
    escrow: createSolanaEscrow(shop ? [buyer, shop, arbiter] : [buyer, arbiter]),
  };
}

/* Asks the demo bank for Demo Dollars (dUSD) plus a little SOL for fees. */
export async function fundFromBank(address: string): Promise<void> {
  const res = await fetch("/api/fund", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ address }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `The demo bank failed (${res.status}). Try again in a moment.`);
  }
}
