# Bidazk brand and design system

Bidazk is a reverse marketplace for physical goods in Lagos. **Buyers ask. Shops bid. Escrow holds the money.** A buyer posts what they want, nearby shops that have it compete on price, distance and delivery time, and the payment waits in escrow until the buyer confirms the item arrived.

This system is built for one developer shipping a Next.js site. Start here, then:

1. **Logo**: the mark, wordmark, lockups and every SVG file.
2. **Colour**: palette, scales, semantic tokens and every contrast ratio.
3. **Typography**: the type scale for web.
4. **Imagery and icons**: photos, device frames, the 2px line icons.
5. **Code**: `bidazk-tokens.css`, the Tailwind config and the Next.js font setup, ready to paste.
6. **Components** (Components tab): buttons, chips, tabs, cards, inputs, price, badges, toast and the bid row, each with live preview and rules.
7. **Brand sheet**: everything on one page (the BrandSheet card, plus PNG and PDF in Assets).

## The five decisions that matter most

1. **The green moves to `#00844A`.** The old `#009444` sits too close to Bumpa and fails AA for white text (3.95:1). Bidazk Green is cooler and one step deeper, and white text on it passes at any size (4.77:1). Details in Colour.
2. **500 fills, 600 writes.** `green-500` is for fills: buttons, brand blocks, the logo. Any green *text* on a light background uses `green-600` (`#046F3E`), which passes on every surface in the system.
3. **Amber always carries ink.** `#FFB60A` with `#202021` text (9.26:1). Never white on amber (1.76:1). One amber band per page.
4. **The mark is the Ask Tag**: a speech bubble that is also a price tag. A buyer's question becomes a price. The tag's punched hole echoes the green full stop in the wordmark.
5. **Every price is naira in IBM Plex Mono with tabular figures**: `₦235,000`. Never NGN, tokens or crypto amounts in the UI.

## Personality

| We are | So we | We are not |
|---|---|---|
| Trustworthy, not a bank | Speak clearly and calmly, show the money's status at every step | Corporate, legalistic, "fintech blue" |
| Local and proud | Name real places and habits: Computer Village, Balogun, WhatsApp, POS, network cuts | Generic "emerging markets" stock imagery |
| Energetic and fair | Show shops competing for the buyer, put prices side by side | Hype, countdown pressure, fake scarcity |
| Plain-spoken | Short sentences, everyday words, naira | Crypto talk: tokens, chains, wallets, "Web3" |

## Voice: write it like this

- **Lead with the money and the next step.** "₦235,000 is in escrow. Tunde Phones has until 6 pm to deliver."
- **Short sentences, active voice.** "Shops near you will bid." not "Bids will be submitted by vendors in your vicinity."
- **Say naira, write ₦.** "₦240,000", never "NGN 240,000", "240k" or "240,000 tokens".
- **The blockchain stays invisible.** Say "escrow" and "your money is held safely". Do not say Solana, smart contract or devnet in buyer or shop UI. Investor and developer pages may name them.
- **Sentence case everywhere**: buttons, headings, tabs. Verb-first buttons: "Post a request", "Accept bid", "Confirm delivery".
- **Be honest about stage.** Use the Live badge only for what works today (escrow on devnet) and Designed for what is planned (shop tools, marketplace).

| Instead of | Write |
|---|---|
| Transaction successfully initiated | Your ₦235,000 is in escrow. |
| Insufficient liquidity in vendor pool | No shop has this yet. We'll tell you when one does. |
| Connect wallet | Pay with card or bank transfer |
| Leverage our AI-powered agent | Your Sales Agent bids for you while the shop is closed. |
| Dispute resolution process | Something wrong? A referee will look at it. |

## Visual foundations in one paragraph

A white page (`bg-canvas`) with light grey bands (`bg-band`) alternating between sections. Headlines in Fraunces, everything else in Archivo, prices and small labels in IBM Plex Mono. Feature cards in soft pastel tints (mint for buyers and escrow, sky for shop tools, cream for restock, rose for store links); data cards in white with a soft shadow. One confident green for action and brand, one amber band per page for emphasis, a charcoal-ink footer. Product photos on clean backgrounds and real UI in device frames. No illustrations of people, no handshakes, no coins, cubes, chains, neon or rockets.

## Rules a component must follow

- Text colours come from `text-*` tokens only. All pass 4.5:1 on every light surface and tint (lowest: `text-muted` on blush, 5.76:1).
- Interactive borders use `border-control` (3:1 or better). `border` (`#F2F2F2`) is decorative.
- Focus is a 2px `focus-ring` outline with 2px offset (white on green and ink).
- Status never relies on colour alone: badges carry a word, the best bid carries a label and an outline, selected chips change lightness.
- Touch targets are at least 44px tall. Inputs are 48px.
- Agent purple (`agent`) appears only on things the Sales Agent did. Red (`danger`) only for errors and unmet demand.
