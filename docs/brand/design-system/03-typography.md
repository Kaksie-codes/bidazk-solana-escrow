# Typography

Three families, each with one job.

| Family | Job | Weights to load | Source |
|---|---|---|---|
| **Fraunces** | Display headlines (display, h1, h2) and the wordmark | 600, 700 (variable, `opsz` axis on) | Google Fonts, SIL OFL |
| **Archivo** | All UI and body text, h3 and below | 400, 500, 600, 700 (variable) | Google Fonts, SIL OFL |
| **IBM Plex Mono** | Prices, figures, small uppercase labels | 400, 500, 600 | Google Fonts, SIL OFL |

**Load the `latin-ext` subset for all three.** The naira sign `₦` (U+20A6) is only in `latin-ext`. Without it, `₦` falls back to a system font and looks wrong next to the figures.

## Type scale (web)

Base 16px. Sizes in px, with the rem value for a 16px root.

| Style | Family | Size | Line height | Weight | Letter-spacing | Mobile (< 640px) | Use |
|---|---|---|---|---|---|---|---|
| `display` | Fraunces | 56px / 3.5rem | 60px (1.07) | 700 | -0.02em | 40px / 44px | Hero headline, once per page |
| `h1` | Fraunces | 40px / 2.5rem | 44px (1.1) | 700 | -0.015em | 32px / 36px | Page title |
| `h2` | Fraunces | 32px / 2rem | 38px (1.19) | 600 | -0.01em | 26px / 32px | Section title |
| `h3` | Archivo | 22px / 1.375rem | 28px (1.27) | 600 | -0.005em | same | Card title, sub-section |
| `body-lg` | Archivo | 18px / 1.125rem | 28px (1.56) | 400 | 0 | same | Lead paragraph |
| `body` | Archivo | 16px / 1rem | 24px (1.5) | 400 | 0 | same | Default text |
| `label` | Archivo | 15px / 0.9375rem | 20px (1.33) | 600 | 0 | same | Buttons, tabs, form labels |
| `small` | Archivo | 14px / 0.875rem | 20px (1.43) | 400 | 0 | same | Helper text, meta, captions |
| `price-lg` | Plex Mono | 28px / 1.75rem | 32px (1.14) | 600 | -0.01em | same | Winning bid, totals |
| `price` | Plex Mono | 18px / 1.125rem | 24px (1.33) | 500 | 0 | same | Bid rows, cards |
| `mono-label` | Plex Mono | 12px / 0.75rem | 16px (1.33) | 500 | +0.06em, uppercase | same | Eyebrows, badges |

## Rules

- **Fraunces stops at h2.** Below that, Fraunces gets fussy at small sizes; use Archivo 600.
- Keep `font-optical-sizing: auto` on Fraunces so large headlines get its display cut.
- Headlines in `text-strong` (ink). Body in `text-secondary` (slate). Muted meta in `text-muted`.
- Line length: 60 to 75 characters for body text (`max-width: 65ch`).
- **Numbers:** prices always Plex Mono with `font-variant-numeric: tabular-nums`. Counts in running text stay in Archivo.
- No italics for emphasis in UI; use weight 600. No all-caps except `mono-label`.
- Don't letter-space Archivo body text. Don't set Plex Mono paragraphs.

## Headline examples

- Display: "Buyers ask. Shops bid."
- h1: "Real prices from real shops"
- h2: "Escrow holds the money"
- h3: "iPhone 8 Plus, 64GB"
- Price: "₦235,000"
- Mono label: "ESCROW · LIVE"
