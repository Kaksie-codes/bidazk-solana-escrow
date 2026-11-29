# Bidazk: escrow for a reverse marketplace, on Solana

**Buyers ask. Shops bid. Escrow holds the money.**

Bidazk is a reverse marketplace for physical goods in Nigeria. A buyer posts
what they want, nearby shops bid to supply it, and the buyer's payment waits
in a Solana program until the item arrives. This repository holds the Anchor
escrow program, its tests, and the web app that drives it on devnet.

Submission for the **Dev3Pack Global Hackathon**, 27 – 29 November 2026.

| | |
|---|---|
| Live demo (two phones, real devnet transactions) | **[bidazk-solana.vercel.app/demo](https://bidazk-solana.vercel.app/demo)** · site: [bidazk-solana.vercel.app](https://bidazk-solana.vercel.app) |
| Demo video (2:56) | **[youtu.be/6t72hoO9fB8](https://youtu.be/6t72hoO9fB8)** |
| Escrow program on devnet | [`BjJzLDgxscRjh77V11NXFHspBt1HDgRY9nygrCoXqmsJ`](https://explorer.solana.com/address/BjJzLDgxscRjh77V11NXFHspBt1HDgRY9nygrCoXqmsJ?cluster=devnet) |
| Escrow vault (every open deal's money) | [`DDJNnd…kWyct`](https://explorer.solana.com/address/DDJNndkH8dUrACi5q3w7iJMpEF2GzaRe2vQrLBjkWyct?cluster=devnet) |
| Demo Dollars (dUSD) token | [`DMk1YJ…m8UGd`](https://explorer.solana.com/address/DMk1YJzjqnJeo7Sppg3tSMqdMeWihYUGwJPVjcYm8UGd?cluster=devnet) |

## The problem

Online trade in Nigeria runs on trust nobody has. Buyers scroll endlessly
through shopping sites to find the right product, then fear paying first and
getting the wrong item or nothing. Shops fear delivering first and never being
paid: fake transfer alerts are a known scam. An escrow fixes that only if the
escrow itself cannot be bent, by the buyer, the shop, or the platform running
it. So Bidazk's escrow is a program with public rules, not a company bank
account.

## Try it in two minutes

1. Open the live demo and tap **Create test wallets**. A demo bank gives your
   browser a Solana wallet holding $10,000 in Demo Dollars (dUSD), plus a
   little devnet SOL for fees. No extension, no sign-up.
2. Search for something ("iphone"), accept a bid, and pay into escrow.
3. Every step has a **View on ledger** link to the real transaction on
   Solana Explorer. Watch the vault's balance go up when you pay and down when
   the deal settles.

On a second phone the presenter runs the shop: orders arrive on their screen,
and they mark them delivered.

## How the escrow works

Each deal moves through a small state machine. Every transition checks who
signed, what state the deal is in, and what the on-chain clock says.

```
create (buyer) ──▶ FUNDED ──mark_delivered (shop, before deadline)──▶ DELIVERED
                     │                                                    │
                     ├─ cancel (shop) ─────────────▶ CANCELLED (refund)  ├─ confirm (buyer) ───────▶ RELEASED
                     ├─ deadline passed (anyone) ──▶ REFUNDED            ├─ window ends (anyone) ──▶ RELEASED
                     └─ confirm (buyer) ───────────▶ RELEASED            └─ dispute (buyer) ──▶ DISPUTED
                                                                                                  │
                                                                         resolve (referee) ──▶ RESOLVED
```

Guarantees, each covered by tests:

- **Money only goes to that deal's buyer or that deal's shop.** No instruction
  takes a destination; payouts are checked against the parties stored in the
  deal, so a caller cannot redirect them to another wallet.
- **A deal pays out at most once.** State is written before any transfer, and
  settled deals reject every action.
- **Money is never stuck.** A silent shop is beaten by the delivery deadline;
  a silent buyer by the inspection window. Anyone may trigger those claims,
  and the money still goes only to the stored party.
- **Only the right person can act.** The stored buyer confirms or disputes;
  the stored shop marks delivery or cancels.
- **The referee is boxed in.** It can only touch disputed deals, and only
  split the money between that buyer and that shop. A stolen referee key
  cannot pay itself.

## How it uses Solana

The rules came from an earlier Soroban version (see below). The account model
was designed for Solana from scratch:

| Piece | How |
|---|---|
| One account per deal | PDA at `["deal", id]`, created and paid for by the buyer |
| Program settings | `Config` PDA at `["config"]`: referee, settlement mint, deal counter. Set once by `initialize`, so nobody can later point the program at another token |
| Where the money sits | A token account PDA at `["vault"]` whose authority is the config PDA. Only the program can sign for it |
| Settlement currency | An SPL token. The demo uses **Demo Dollars (dUSD)**, which we minted on devnet, with 0 decimals so 1 dUSD = $1 and prices need no conversion. On mainnet the same program holds USDC. The token launched as Demo Naira (dNGN), and Solana Explorer still shows that name in its on-chain metadata; the mint and program are unchanged |
| Deadlines | The `Clock` sysvar's `unix_timestamp` |
| Access control | Anchor `has_one` checks against the stored buyer, shop and referee, plus `token::authority` checks on every payout account |
| Events | `DealCreated` and `StatusChanged` on every transition |
| Interface | The IDL is published on-chain, so explorers decode every instruction |

Design notes live in comments in
[`programs/bidazk_escrow/src/lib.rs`](programs/bidazk_escrow/src/lib.rs).

### Tests

36 tests in [`programs/bidazk_escrow/tests/escrow.rs`](programs/bidazk_escrow/tests/escrow.rs)
run the compiled program in [LiteSVM](https://github.com/LiteSVM/litesvm).
LiteSVM can set the on-chain clock, so every deadline path is tested exactly
at, before and after its boundary without waiting. Beyond the rules above,
they cover a payout or refund aimed at the wrong wallet, and attempts to run
`initialize` a second time.

## The web app

The pages talk to one interface, `EscrowService`
([`web/lib/escrow/types.ts`](web/lib/escrow/types.ts)), and never to Solana
directly. [`web/lib/escrow/solana.ts`](web/lib/escrow/solana.ts) implements it
by building instructions straight from the IDL, with only `@solana/web3.js`
and `@solana/spl-token` as dependencies.

- **Demo bank** ([`web/app/api/fund/route.ts`](web/app/api/fund/route.ts)): a
  server route that mints dUSD to a visitor and sends a little devnet SOL for
  fees. The devnet faucet rate-limits by IP, which breaks a demo in a room
  where everyone shares one Wi-Fi network. The bank's key lives only in the
  server environment.
- **Live figures** ([`web/app/live-stats.tsx`](web/app/live-stats.tsx)): reads
  the program for deals created, money held in escrow now, and deals settled.
  Built, but not on the landing page for now.

## Repository layout

```
programs/bidazk_escrow/   Anchor program (Rust) and its LiteSVM tests
web/                      Next.js site: landing, how it works, pitch, live demo
scripts/                  One-time devnet setup (initialize the program)
DEVNET.md                 Every devnet address, and what each one is
HACKATHON_RULES.md        The event's rules and our checklist
```

## Run it yourself

Requirements: Rust, the Solana CLI and Anchor 1.2 (on Windows, inside WSL),
plus Node 20+ and pnpm.

```bash
# Program
anchor build
cargo test                     # 36 tests, about 15 seconds after the first build

# Web app, against the live devnet program
cd web
pnpm install
echo "BANK_SECRET=<base64 of a 64-byte keypair that is the dUSD mint authority>" > .env.local
# Optional, recommended: a private devnet RPC (e.g. Helius) instead of the
# rate-limited public one
echo "NEXT_PUBLIC_RPC_URL=https://devnet.helius-rpc.com/?api-key=<key>" >> .env.local
pnpm dev
```

Without `BANK_SECRET` the site runs but cannot fund new wallets. To use your
own deployment instead of ours, deploy the program, run
`scripts/init-devnet.mjs`, and update the addresses in
[`web/lib/escrow/config.ts`](web/lib/escrow/config.ts).

## Built before vs. during the hackathon

As the rules require, here is exactly what existed before 27 November 2026.

**Before the hackathon** (from our earlier Stellar version of this demo):

- The web app's design and screens: search, product and order pages, order
  timeline, referee console, landing page, and the how-it-works and pitch
  pages' structure.
- The escrow rules and their design (deadlines, two-party referee, pay out
  once), first implemented as a Soroban contract on Stellar.

**During the hackathon** (27 – 29 November 2026):

- The Solana escrow program in Anchor: account model, PDAs, vault, token
  transfers, events, and all 36 LiteSVM tests.
- Demo Dollars (dUSD, launched as Demo Naira) on devnet, and the demo bank
  route that funds visitors.
- The Solana adapter (`web/lib/escrow/solana.ts`) and the Solana wallet
  handling, replacing the Stellar ones.
- The live on-chain figures component and the example requests wired into
  the demo.
- All Solana content on the site: the how-it-works, pitch and demo pages, and
  the brands and importers section.
- Reliability for a live room: transactions confirmed by polling their
  status (so a rate-limited RPC never reports a false failure or retries a
  purchase twice), batched and backed-off ledger reads, and demo bank limits
  sized for many phones on one Wi-Fi.
- The site's design pass: brand fonts and labels, the agent and brands
  sections, product scenes and the roadmap content.
- Devnet deployment on Vercel, this README, and the demo video.

## Honest limits

- **Devnet only.** The money is free test money; the rules are the real ones.
- **The program is upgradeable.** The deployer holds the upgrade key, as the
  explorer shows. Before real money, the key moves to a multisig or the
  program is made immutable.
- **`initialize` is first-come.** Anyone could have called it before us; we
  ran it straight after deploying. On mainnet it would also require the
  program's upgrade authority to sign.
- **Demo keys are demo keys.** Visitors get throwaway wallets stored in the
  browser, and the referee's devnet key is public on purpose so anyone can
  try the referee console. In production, people sign with their own wallets
  and the referee key never leaves Bidazk.
- **Delivery is not yet proven on-chain.** The inspection window and disputes
  cover it today; a handover PIN is next.

## What is next

Phantom and Solana Mobile wallet sign-in, Solana Pay QR codes for in-store
payment into escrow, a naira stablecoin from a licensed issuer for
settlement, and the marketplace itself: requests, merchant bids and the
Sales Agent feeding straight into `create`.
