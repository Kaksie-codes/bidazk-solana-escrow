/* Devnet deployment of the escrow program in ../../../programs/bidazk_escrow.
   Addresses are listed in ../../../DEVNET.md.

   EVERYTHING HERE IS DEVNET. Devnet coins have no value. */

export const CLUSTER = "devnet";
export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL ?? "https://api.devnet.solana.com";

export const PROGRAM_ID = "BjJzLDgxscRjh77V11NXFHspBt1HDgRY9nygrCoXqmsJ";

/* Demo Dollar: our devnet stablecoin, 0 decimals, 1 token = $1, so prices
   need no conversion. On mainnet the same program holds USDC or another
   dollar stablecoin. The mint is fixed in the program's config at
   initialize, so no caller can swap in another token.

   This is the same mint that launched as "Demo Naira (dNGN)": the site now
   prices in dollars and relabels it, with no redeploy. Its on-chain metadata
   (what Solana Explorer shows) still carries the old name and symbol until
   the mint's metadata is updated. */
export const MINT_ADDRESS = "DMk1YJzjqnJeo7Sppg3tSMqdMeWihYUGwJPVjcYm8UGd";
export const TOKEN_SYMBOL = "dUSD";
export const TOKEN_DECIMALS = 0;

/* The one shop every demo purchase goes to. Only its public address ships;
   the presenter's browser imports the secret once through a private link
   (see demo-wallets.ts), so nobody else can act as the shop. */
export const SHOP_ADDRESS = "Cdrt7eXUDhm35yVPV31q5dfAVJsVoZQjZEQRyjxsH5Qk";

/* PUBLIC ON PURPOSE. This devnet key is the arbiter of the demo program and
   nothing else, so visitors can play the referee role. Anyone can read it
   from the bundle; the worst they can do is settle demo disputes paid in
   worthless demo dollars. Production's arbiter is a Bidazk-held key and never ships
   to a browser. Base64 of the 64-byte Solana secret key. */
export const DEMO_ARBITER_SECRET =
  "YPeqgKeJm0buuDhFr6VdDRNg6j6dzdtHWR61SAuW/oXU0ljeZO+ATHmh8Yx16HyRDDx653RjxYGKldfqhUBpuw==";

/* Public link to the demo video (YouTube or Loom). Null hides every
   "Watch the demo" button, so none of them is ever dead. */
export const DEMO_VIDEO_URL: string | null = "https://youtu.be/6t72hoO9fB8";

export function explorerUrl(kind: "tx" | "address", id: string): string {
  return `https://explorer.solana.com/${kind}/${id}?cluster=${CLUSTER}`;
}
