/* Wallets for the public demo.

   Every browser gets two throwaway keypairs, kept in localStorage and funded
   by our demo bank (/api/fund), so nobody needs a wallet extension:
   - a buyer wallet, holding Demo Dollars to spend;
   - a shop wallet of its own, so anyone can open "I'm selling", share their
     shop link (/demo?shop=<address>) and receive orders.

   A buyer pays the shop whose link they opened. With no link, they pay the
   demo shop (SHOP_ADDRESS), which a presenter runs by importing its key once
   through a private link (#shopkey=…); the fragment never reaches the
   server, and the page removes it from the address bar straight away.

   Each shop key stays in the browser that made it, so nobody can act for
   someone else's shop. In production people sign with their own wallet and
   no secret key ever touches page storage. */

import { Keypair, PublicKey } from "@solana/web3.js";
import { DEMO_ARBITER_SECRET, SHOP_ADDRESS } from "./config";
import { createSolanaEscrow } from "./solana";
import type { EscrowService } from "./types";

export type DemoWallets = {
  buyer: string;
  /* The shop this browser buys from: the one in the link, or the demo shop. */
  seller: string;
  /* This browser's own shop, which it can act for under "I'm selling". */
  shop: string;
  /* True when this browser runs the demo shop (the presenter). */
  isDemoShop: boolean;
  arbiter: string;
  escrow: EscrowService;
};

const BUYER_KEY = "bidazk-sol-demo-buyer-v1";
/* The demo shop's key, only in the presenter's browser. */
const SHOP_KEY = "bidazk-sol-shop-key-v1";
/* This browser's own shop. */
const OWN_SHOP_KEY = "bidazk-sol-demo-own-shop-v1";
/* The shop this browser last opened a link for. */
const TARGET_KEY = "bidazk-sol-demo-target-v1";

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

function validAddress(a: string | null): string | null {
  if (!a) return null;
  try {
    return new PublicKey(a).toBase58();
  } catch {
    return null;
  }
}

/* The shop to buy from: a ?shop= link wins and is remembered, so moving
   around the demo keeps buying from the same shop. */
function targetShop(fresh: boolean): string {
  const fromLink = validAddress(new URLSearchParams(window.location.search).get("shop"));
  if (fromLink) {
    write(TARGET_KEY, fromLink);
    return fromLink;
  }
  return (!fresh && validAddress(read(TARGET_KEY))) || SHOP_ADDRESS;
}

/* True when the address bar carries a shop link: the visitor came to buy. */
export function arrivedWithShopLink(): boolean {
  return validAddress(new URLSearchParams(window.location.search).get("shop")) !== null;
}

function loadKey(key: string, fresh: boolean): Keypair {
  let kp = fresh ? null : fromSecret(read(key));
  if (!kp) {
    kp = Keypair.generate();
    write(key, toSecret(kp));
  }
  return kp;
}

/* Browser only: call from an effect, never during render. fresh replaces
   the buyer and the browser's own shop with new ones. */
export function loadDemoWallets(fresh = false): DemoWallets {
  const buyer = loadKey(BUYER_KEY, fresh);
  const demoShop = shopKeypair(read(SHOP_KEY));
  const shop = demoShop ?? loadKey(OWN_SHOP_KEY, fresh);
  const arbiter = fromSecret(DEMO_ARBITER_SECRET)!;
  return {
    buyer: buyer.publicKey.toBase58(),
    seller: targetShop(fresh),
    shop: shop.publicKey.toBase58(),
    isDemoShop: demoShop !== null,
    arbiter: arbiter.publicKey.toBase58(),
    escrow: createSolanaEscrow([buyer, shop, arbiter]),
  };
}

/* Asks the demo bank for a little SOL for fees and, for a buyer, Demo
   Dollars (dUSD) to spend. A shop only needs the SOL. */
export async function fundFromBank(address: string, purpose: "buyer" | "shop" = "buyer"): Promise<void> {
  const ask = () =>
    fetch("/api/fund", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ address, purpose }),
    });
  let res = await ask();
  /* The network hiccuped (not a limit or a bad address): one quiet retry. */
  if (res.status >= 500) {
    await new Promise((r) => setTimeout(r, 2500));
    res = await ask();
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `The demo bank failed (${res.status}). Try again in a moment.`);
  }
}
