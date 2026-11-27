# Bidazk brand brief

Paste everything below the line into ChatGPT or Claude.

---

You are a senior brand and product designer. Create a complete **brand guideline and design system** for **Bidazk**, using the brief below. Give exact colour codes, ready-to-use logo files and usable code.

## 1. What Bidazk is

Bidazk is a **reverse marketplace for physical goods in Nigeria**, starting in Lagos.

- **Buyers ask:** a buyer posts what they want ("iPhone 8 Plus, 64GB, under ₦240,000, within 10 km of Ikeja").
- **Shops bid:** nearby shops that actually have it in stock compete with offers on price, distance and delivery time. The buyer picks one.
- **Escrow holds the money:** the payment waits in escrow, a Solana smart contract, until the buyer confirms the item arrived. That solves Nigeria's trust problem in online trade: buyers fear paying first, shops fear fake transfer alerts. A missed delivery deadline refunds the buyer automatically, and disputes go to a referee. Users only ever see naira. The blockchain is invisible plumbing.

It has three audiences and three businesses that feed each other:

| Audience | What they get | Why it matters |
|---|---|---|
| **Buyers** | Real prices without searching or haggling, and protection from scams through escrow | Demand |
| **Shops** (small Nigerian retailers, many offline-first) | **Free tools**: an offline point-of-sale (POS), stock list, receipts, their own store link to share on WhatsApp, restock alerts, and a **Sales Agent** that bids for them even while the shop is closed | Supply, and the stock data that makes matching work |
| **Brands and importers** | Anonymised, aggregated reports on **unmet demand**: what people asked for, where, at what budget, and whether any shop had it | Revenue from data |

**Stage:** early. The escrow works today on Solana devnet, built for a hackathon. The shop tools and marketplace are designed and next to build.

## 2. Personality and voice

- **Trustworthy, but not a bank.** Clear and calm, never corporate.
- **Local and proud.** Built for how Nigeria actually trades: WhatsApp, POS, network cuts, Computer Village, Balogun market.
- **Energetic, competitive and fair.** Shops competing for you is the core idea.
- **Plain-spoken.** Short sentences, no jargon, no crypto hype. We say "naira", never "tokens".
- **Avoid:** crypto clichés (coins, cubes, chains, neon, rockets), generic "fintech blue", stock photos of handshakes.

Tagline in use: **"Buyers ask. Shops bid. Escrow holds the money."**

## 3. Current identity, to evolve rather than throw away

- **Wordmark:** "Bidazk" set in **Fraunces** (a warm variable serif) at about 700 weight, followed by a green full stop: **Bidazk.**
- **Typefaces:**
  - **Fraunces** for display headlines
  - **Archivo** for UI and body text
  - **IBM Plex Mono** for small labels, prices and figures
- **Style:** a white page, light grey section bands, soft pastel cards for features, one confident green, one amber accent band, and a charcoal footer. Product UI mock-ups and photos of real products, not illustrations of people.

## 4. Colour palette to build the system from

Use these exact colours as the base. Give each one a name and a role, and build full scales where noted.

| Hex | Proposed role |
|---|---|
| `#009444` | **Primary brand green**: primary buttons, brand blocks, links, "live" signals |
| `#FFB60A` | **Accent amber**: one accent band per page, highlights, attention states |
| `#202021` | **Ink**: darkest surfaces (footer, dark sections), strongest text |
| `#292929` | **Charcoal**: headings and primary text |
| `#454545` | **Slate**: body text and secondary text |
| `#FFFFFF` | Page background |
| `#F8F8F8` | Alternating section band |
| `#F2F2F2` | Borders, dividers, sunken fills (inputs, chips) |
| `#EAF6EF` (and the near-identical `#EBF6F0`) | **Mint tint**: buyer and escrow card backgrounds, success fills |
| `#FFF8E7` | **Cream tint**: amber-related cards, restock and alerts |
| `#F0F7FF` | **Sky tint**: shop tools and POS cards |
| `#FBEAEE` | **Rose tint**: store link and social cards |
| `#FCEAE9` | **Blush tint**: secondary pastel card |

Signal colours already used in the product: **agent purple** `#6D3BEB` (anything the automated Sales Agent does), **alert red** `#B91C1C` (unmet demand, errors). Success uses the brand green.

**Constraints:**
- **Accessibility:** white text on `#009444` is about **3.9:1**. That passes for large or bold text only, not WCAG AA for normal text. Propose a darker green (around `#007A38`) for small text and links on white, and say which green to use where. Check every text and background pair against WCAG AA, and list the contrast ratios.
- **Distinctiveness:** `#009444` is very close to another Nigerian commerce brand's green (Bumpa). Advise whether to keep it or shift the hue slightly so Bidazk is recognisably its own, and if you shift it, give the adjusted value and its scale.

## 5. What to deliver

1. **Logo system** (the most important part)
   - **Logomark:** a simple symbol that works at 16px as a favicon and as a WhatsApp profile picture. Ideas to explore, not to copy literally:
     - a "B" or speech bubble that doubles as a price tag
     - the idea of an offer coming *to* you (an arrow or bid inward)
     - a shield or lock hinting at protected payment
     - a stylised market-stall awning

     Give **3 distinct concepts** with the reasoning for each, then recommend one.
   - **Wordmark:** "Bidazk", evolved from the current Fraunces wordmark with the green full stop, or a stronger custom alternative. Explain the choice.
   - **Lockups:** horizontal (mark plus wordmark), stacked, mark only.
   - **Versions:** full colour, one colour (green), black, and white reversed on green and on ink.
   - Clear space, minimum sizes, and do's and don'ts.
   - **Provide every logo as clean, valid SVG code** I can paste into a file, with a `viewBox`, no embedded raster images, and text converted to paths where possible, or stated clearly if it relies on a font.
2. **Colour system**
   - Named colours with hex, RGB and HSL.
   - 50–900 scales for green, amber and neutrals.
   - Semantic tokens: `bg/canvas`, `bg/band`, `surface`, `text/primary`, `text/secondary`, `border`, `action/primary`, `action/primary-hover`, `accent`, `success`, `warning`, `danger`, `agent`.
   - Contrast ratios for each text and background pair.
3. **Typography:** the type scale (display, h1–h3, body, small, mono label) with sizes, weights, line heights and letter-spacing, for web.
4. **UI components:** buttons (primary, secondary, ghost, on-green, on-dark), chips and tabs, cards (white and pastel tint), form inputs, price display (₦ with tabular figures), status badges ("Live", "Designed", "Agent"), and a toast.
5. **Code**
   - **CSS custom properties** (`:root { --color-... }`) for every token
   - a **Tailwind `theme.extend`** block
6. **Imagery and iconography rules:** product photos on clean backgrounds; UI mock-ups inside device frames; a simple 2px rounded line icon style.
7. **A one-page summary** at the end, with the palette, type and logo lockups on a single sheet.

Use Nigerian naira (₦) in every example. Keep the guideline practical: a solo developer will implement it directly in a Next.js site.
