/* Devnet deployment of the escrow program in ../../../programs/bidazk_escrow.
   Addresses are listed in ../../../DEVNET.md.

   EVERYTHING HERE IS DEVNET. Devnet coins have no value. */

export const CLUSTER = "devnet";
export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL ?? "https://api.devnet.solana.com";

export const PROGRAM_ID = "BjJzLDgxscRjh77V11NXFHspBt1HDgRY9nygrCoXqmsJ";

/* Demo Naira (dNGN): our devnet stablecoin, 0 decimals, 1 dNGN = ₦1, so
   prices need no conversion. On mainnet the same program would hold a real
   naira stablecoin from a licensed issuer, or USDC. The mint is fixed in the program's
   config at initialize, so no caller can swap in another token. */
export const MINT_ADDRESS = "DMk1YJzjqnJeo7Sppg3tSMqdMeWihYUGwJPVjcYm8UGd";
export const TOKEN_SYMBOL = "dNGN";
export const TOKEN_DECIMALS = 0;

/* The one shop every demo purchase goes to. Only its public address ships;
   the presenter's browser imports the secret once through a private link
   (see demo-wallets.ts), so nobody else can act as the shop. */
export const SHOP_ADDRESS = "Cdrt7eXUDhm35yVPV31q5dfAVJsVoZQjZEQRyjxsH5Qk";

/* PUBLIC ON PURPOSE. This devnet key is the arbiter of the demo program and
   nothing else, so visitors can play the referee role. Anyone can read it
   from the bundle; the worst they can do is settle demo disputes paid in
   worthless dNGN. Production's arbiter is a Bidazk-held key and never ships
   to a browser. Base64 of the 64-byte Solana secret key. */
export const DEMO_ARBITER_SECRET =
  "YPeqgKeJm0buuDhFr6VdDRNg6j6dzdtHWR61SAuW/oXU0ljeZO+ATHmh8Yx16HyRDDx653RjxYGKldfqhUBpuw==";

/* Public link to the demo video (YouTube or Loom). Null hides every
   "Watch the demo" button, so none of them is ever dead. */
export const DEMO_VIDEO_URL: string | null = null;

export function explorerUrl(kind: "tx" | "address", id: string): string {
  return `https://explorer.solana.com/${kind}/${id}?cluster=${CLUSTER}`;
}
