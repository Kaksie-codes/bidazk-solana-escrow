# Colour

## Should Bidazk keep #009444? No: shift it.

`#009444` is a mid, fully saturated green (HSL hue 148°). As the brief notes, Bumpa's green sits very close to it, and both brands sell to Nigerian merchants, so the shared colour costs recognition. It also fails WCAG AA for white body text (3.95:1), which forces a second green for every button.

**New Bidazk Green: `#00844A`.** It moves about 5° cooler (toward emerald) and one step deeper. The change is small enough that existing pages still feel like Bidazk, and it does three jobs:

1. **Its own green.** Cooler and deeper than `#009444` and the Bumpa green it resembles. Check it side by side against Bumpa's current assets before launch. Pairing it with Market Amber and the Fraunces wordmark makes it more distinct still.
2. **One green for buttons.** White text on `#00844A` is 4.77:1, so it passes AA at any size. No separate "button green".
3. **Better with amber.** Deeper green against `#FFB60A` gives a clearer two-colour signature.

The brief proposed `#007A38` for small text. This system's `green-600` (`#046F3E`, 6.27:1 on white) does that job and stays on the new hue.

**Which green, where**

| Green | Hex | Use for | Never for |
|---|---|---|---|
| `green-500` Bidazk Green | `#00844A` | Primary button fills, brand blocks, logo, live dot, active tab underline | Text on light backgrounds (4.49:1 on the band, under AA) |
| `green-600` Deep Green | `#046F3E` | Links, green text, success text, button hover, focus ring | Large brand blocks (too dark and heavy) |
| `green-700` | `#005830` | Pressed buttons, green text on mint or amber | n/a |
| `green-400` | `#32B36E` | The mark and live dot on ink | Anything on white |
| `#009444` (retired) | `#009444` | Matching old assets only | New work |

## Palette

| Name | Token | Hex | RGB | HSL | Role |
|---|---|---|---|---|---|
| Bidazk Green | `green-500` | `#00844A` | 0, 132, 74 | 154°, 100%, 26% | Primary buttons, brand blocks, logo, live signals |
| Deep Green | `green-600` | `#046F3E` | 4, 111, 62 | 153°, 93%, 23% | Links, green text, button hover |
| Market Amber | `amber-500` | `#FFB60A` | 255, 182, 10 | 42°, 100%, 52% | One accent band per page, highlights, attention |
| Ink | `neutral-900` | `#202021` | 32, 32, 33 | 240°, 2%, 13% | Footer, dark sections, strongest text |
| Charcoal | `neutral-800` | `#292929` | 41, 41, 41 | 0°, 0%, 16% | Headings, primary text |
| Slate | `neutral-700` | `#454545` | 69, 69, 69 | 0°, 0%, 27% | Body and secondary text |
| Paper | `neutral-0` | `#FFFFFF` | 255, 255, 255 | 0°, 0%, 100% | Page background |
| Band | `neutral-50` | `#F8F8F8` | 248, 248, 248 | 0°, 0%, 97% | Alternating section band |
| Line | `neutral-100` | `#F2F2F2` | 242, 242, 242 | 0°, 0%, 95% | Borders, dividers, sunken fills |
| Mint | `tint-mint` | `#EAF6EF` | 234, 246, 239 | 145°, 40%, 94% | Buyer and escrow cards, success |
| Cream | `tint-cream` | `#FFF8E7` | 255, 248, 231 | 42°, 100%, 95% | Restock, alerts |
| Sky | `tint-sky` | `#F0F7FF` | 240, 247, 255 | 212°, 100%, 97% | Shop tools, POS |
| Rose | `tint-rose` | `#FBEAEE` | 251, 234, 238 | 346°, 68%, 95% | Store link, social |
| Blush | `tint-blush` | `#FCEAE9` | 252, 234, 233 | 3°, 76%, 95% | Secondary pastel card |
| Agent Purple | `agent` | `#6D3BEB` | 109, 59, 235 | 257°, 81%, 58% | Anything the Sales Agent does |
| Alert Red | `danger` | `#B91C1C` | 185, 28, 28 | 0°, 74%, 42% | Unmet demand, errors |

Tints: `tint-mint` is the same value as `green-50`, and `tint-cream` is the same as `amber-50`. The near-identical `#EBF6F0` is merged into `#EAF6EF`, so use one value. `agent-subtle` (`#EFEAFD`) and `danger-subtle` (`#FEF2F1`) are new fills for badges and messages.

## Proportion

Roughly **70% white and band, 15% ink and charcoal text, 10% green, 5% amber and tints**. The amber band appears once per page. Pastel tints are for cards, never full-width sections.

## Scales

Green and amber are built in OKLCH around the brand values (`green-500`, `amber-500`), so steps look evenly spaced. Neutrals keep the existing greys at 0, 50, 100, 700, 800 and 900.

### Green

| Step | Hex | RGB | HSL | vs white | vs ink |
|---|---|---|---|---|---|
| green-50 | `#EAF6EF` | 234, 246, 239 | 145°, 40%, 94% | 1.11 | 14.67 |
| green-100 | `#D5F5DE` | 213, 245, 222 | 137°, 62%, 90% | 1.17 | 13.91 |
| green-200 | `#AFE9C2` | 175, 233, 194 | 140°, 57%, 80% | 1.38 | 11.83 |
| green-300 | `#7AD59C` | 122, 213, 156 | 142°, 52%, 66% | 1.78 | 9.17 |
| green-400 | `#32B36E` | 50, 179, 110 | 148°, 56%, 45% | 2.69 | 6.05 |
| green-500 | `#00844A` | 0, 132, 74 | 154°, 100%, 26% | 4.77 | 3.41 |
| green-600 | `#046F3E` | 4, 111, 62 | 153°, 93%, 23% | 6.27 | 2.60 |
| green-700 | `#005830` | 0, 88, 48 | 153°, 100%, 17% | 8.61 | 1.89 |
| green-800 | `#014323` | 1, 67, 35 | 151°, 97%, 13% | 11.49 | 1.42 |
| green-900 | `#012E17` | 1, 46, 23 | 149°, 96%, 9% | 14.95 | 1.09 |

### Amber

| Step | Hex | RGB | HSL | vs white | vs ink |
|---|---|---|---|---|---|
| amber-50 | `#FFF8E7` | 255, 248, 231 | 42°, 100%, 95% | 1.06 | 15.37 |
| amber-100 | `#FEF1DB` | 254, 241, 219 | 38°, 95%, 93% | 1.12 | 14.59 |
| amber-200 | `#FFE4BA` | 255, 228, 186 | 37°, 100%, 86% | 1.23 | 13.22 |
| amber-300 | `#FFD38E` | 255, 211, 142 | 37°, 100%, 78% | 1.40 | 11.60 |
| amber-400 | `#FFC45E` | 255, 196, 94 | 38°, 100%, 68% | 1.58 | 10.32 |
| amber-500 | `#FFB60A` | 255, 182, 10 | 42°, 100%, 52% | 1.76 | 9.26 |
| amber-600 | `#E69515` | 230, 149, 21 | 37°, 83%, 49% | 2.42 | 6.72 |
| amber-700 | `#B77610` | 183, 118, 16 | 37°, 84%, 39% | 3.74 | 4.35 |
| amber-800 | `#895709` | 137, 87, 9 | 37°, 88%, 29% | 6.12 | 2.66 |
| amber-900 | `#633F0C` | 99, 63, 12 | 35°, 78%, 22% | 9.35 | 1.74 |

### Neutral

| Step | Hex | RGB | HSL | vs white | vs ink |
|---|---|---|---|---|---|
| neutral-0 | `#FFFFFF` | 255, 255, 255 | 0°, 0%, 100% | 1.00 | 16.28 |
| neutral-50 | `#F8F8F8` | 248, 248, 248 | 0°, 0%, 97% | 1.06 | 15.33 |
| neutral-100 | `#F2F2F2` | 242, 242, 242 | 0°, 0%, 95% | 1.12 | 14.54 |
| neutral-200 | `#E4E4E4` | 228, 228, 228 | 0°, 0%, 89% | 1.27 | 12.80 |
| neutral-300 | `#CFCFCF` | 207, 207, 207 | 0°, 0%, 81% | 1.56 | 10.45 |
| neutral-400 | `#8A8A8A` | 138, 138, 138 | 0°, 0%, 54% | 3.45 | 4.72 |
| neutral-500 | `#737373` | 115, 115, 115 | 0°, 0%, 45% | 4.74 | 3.43 |
| neutral-600 | `#5C5C5C` | 92, 92, 92 | 0°, 0%, 36% | 6.69 | 2.43 |
| neutral-700 | `#454545` | 69, 69, 69 | 0°, 0%, 27% | 9.59 | 1.70 |
| neutral-800 | `#292929` | 41, 41, 41 | 0°, 0%, 16% | 14.55 | 1.12 |
| neutral-900 | `#202021` | 32, 32, 33 | 240°, 2%, 13% | 16.28 | 1.00 |

## Semantic tokens

Components use these, never raw scale steps. Names use `-` where the brief used `/`: `bg/canvas` becomes `bg-canvas`, and in CSS `--color-bg-canvas`.

| Token | Points to | Value | Use |
|---|---|---|---|
| `bg-canvas` | `neutral-0` | `#FFFFFF` | Page background. |
| `bg-band` | `neutral-50` | `#F8F8F8` | Alternating section band. |
| `bg-sunken` | `neutral-100` | `#F2F2F2` | Inputs, chips, wells. |
| `bg-dark` | `neutral-900` | `#202021` | Footer and dark sections. |
| `surface` | `neutral-0` | `#FFFFFF` | Cards and sheets on the band. |
| `text-primary` | `neutral-800` | `#292929` | Headings and primary text. 14.55:1 on white. |
| `text-strong` | `neutral-900` | `#202021` | Display text, prices. 16.28:1 on white. |
| `text-secondary` | `neutral-700` | `#454545` | Body copy and secondary text. 9.59:1 on white, 8.26:1 on blush. |
| `text-muted` | `neutral-600` | `#5C5C5C` | Helper text, placeholders, timestamps. 5.76:1 or better on every light surface. |
| `text-on-green` | `neutral-0` | `#FFFFFF` | Text on action-primary. 4.77:1. |
| `text-on-dark` | `neutral-0` | `#FFFFFF` | Text on ink. 16.28:1. |
| `text-on-dark-muted` | `neutral-300` | `#CFCFCF` | Secondary text on ink. 10.45:1. |
| `text-on-accent` | `neutral-900` | `#202021` | Text on amber. 9.26:1. |
| `text-link` | `green-600` | `#046F3E` | Links and green text on light surfaces. 6.27:1 on white. |
| `border` | `neutral-100` | `#F2F2F2` | Dividers and card outlines (decorative). |
| `border-strong` | `neutral-200` | `#E4E4E4` | Card outlines that must be visible on the band. |
| `border-control` | `neutral-400` | `#8A8A8A` | Input, checkbox and select borders. 3:1 or better. |
| `action-primary` | `green-500` | `#00844A` | Primary button fill, brand blocks. |
| `action-primary-hover` | `green-600` | `#046F3E` | Primary button hover. |
| `action-primary-pressed` | `green-700` | `#005830` | Primary button pressed. |
| `accent` | `amber-500` | `#FFB60A` | Accent band, highlights, attention. Ink text only. |
| `accent-hover` | `amber-600` | `#E69515` | Hover on amber buttons. |
| `accent-subtle` | `amber-50` | `#FFF8E7` | Cream fill for alert cards. |
| `success` | `green-600` | `#046F3E` | Success text and icons. |
| `success-subtle` | `green-50` | `#EAF6EF` | Success fill (mint). |
| `warning` | `amber-800` | `#895709` | Warning text and icons on light surfaces. |
| `warning-subtle` | `amber-50` | `#FFF8E7` | Warning fill (cream). |
| `live` | `green-500` | `#00844A` | Live dot and Live badge. |
| `focus-ring` | `green-600` | `#046F3E` | 2px keyboard focus ring with 2px offset. |

## Contrast

WCAG 2.2 contrast ratios, computed from the hex values. ✓ = passes AA for normal text (4.5:1). L = passes for large text (24px, or 18.66px bold) and for icons and borders (3:1). ✗ = fails.

### Every text colour on every light background

| Text colour | white | band | sunken | mint | cream | sky | rose | blush | amber |
|---|---|---|---|---|---|---|---|---|---|
| text-strong (ink) `#202021` | 16.28 ✓ | 15.33 ✓ | 14.54 ✓ | 14.67 ✓ | 15.37 ✓ | 15.08 ✓ | 14.04 ✓ | 14.02 ✓ | 9.26 ✓ |
| text-primary (charcoal) `#292929` | 14.55 ✓ | 13.70 ✓ | 13.00 ✓ | 13.11 ✓ | 13.74 ✓ | 13.48 ✓ | 12.54 ✓ | 12.53 ✓ | 8.28 ✓ |
| text-secondary (slate) `#454545` | 9.59 ✓ | 9.03 ✓ | 8.56 ✓ | 8.64 ✓ | 9.06 ✓ | 8.88 ✓ | 8.27 ✓ | 8.26 ✓ | 5.45 ✓ |
| text-muted (neutral-600) `#5C5C5C` | 6.69 ✓ | 6.30 ✓ | 5.97 ✓ | 6.03 ✓ | 6.32 ✓ | 6.19 ✓ | 5.77 ✓ | 5.76 ✓ | 3.80 L |
| text-link (green-600) `#046F3E` | 6.27 ✓ | 5.91 ✓ | 5.60 ✓ | 5.65 ✓ | 5.92 ✓ | 5.81 ✓ | 5.41 ✓ | 5.40 ✓ | 3.57 L |
| green-500 as text `#00844A` | 4.77 ✓ | 4.49 L | 4.26 L | 4.30 L | 4.51 ✓ | 4.42 L | 4.12 L | 4.11 L | 2.72 ✗ |
| warning (amber-800) `#895709` | 6.12 ✓ | 5.76 ✓ | 5.47 ✓ | 5.52 ✓ | 5.78 ✓ | 5.67 ✓ | 5.28 ✓ | 5.27 ✓ | 3.48 L |
| agent `#6D3BEB` | 6.04 ✓ | 5.69 ✓ | 5.40 ✓ | 5.45 ✓ | 5.71 ✓ | 5.60 ✓ | 5.21 ✓ | 5.20 ✓ | 3.44 L |
| danger `#B91C1C` | 6.47 ✓ | 6.09 ✓ | 5.78 ✓ | 5.83 ✓ | 6.11 ✓ | 5.99 ✓ | 5.58 ✓ | 5.57 ✓ | 3.68 L |

| Pair | Ratio | Verdict |
|---|---|---|
| White on green-500 (primary button) | 4.77:1 | AA, all text |
| White on green-600 (button hover) | 6.27:1 | AA, all text |
| White on green-700 (pressed) | 8.61:1 | AA, all text |
| White on legacy #009444 | 3.95:1 | Large text, icons and borders only |
| White on amber-500 | 1.76:1 | Fails: do not use |
| Ink on amber-500 | 9.26:1 | AA, all text |
| Green-700 on amber-500 | 4.90:1 | AA, all text |
| Agent on agent-subtle | 5.14:1 | AA, all text |
| Danger on danger-subtle | 5.91:1 | AA, all text |
| White on ink | 16.28:1 | AA, all text |
| Neutral-300 on ink | 10.45:1 | AA, all text |
| Green-300 on ink | 9.17:1 | AA, all text |
| Green-400 on ink (non-text) | 6.05:1 | AA, all text |
| Amber-500 on ink | 9.26:1 | AA, all text |
| White on agent | 6.04:1 | AA, all text |
| White on danger | 6.47:1 | AA, all text |
| Ink on green-500 | 3.41:1 | Large text, icons and borders only |
| Control border neutral-400 on white | 3.45:1 | Large text, icons and borders only |
| Control border neutral-400 on sunken | 3.08:1 | Large text, icons and borders only |
| Focus ring green-600 on white | 6.27:1 | AA, all text |

### What this means in practice

- **Green text is always `green-600`.** `green-500` text fails on the band, sunken fills and four of five tints.
- **Nothing coloured goes on amber except ink, charcoal, slate or `green-700`.** Muted grey, `green-600`, agent and danger text all fall under 4.5:1 there.
- **On ink:** white, `neutral-300`, `green-300` and `amber-500` for text. `green-400` for the mark and dots.
- **Control borders** (`neutral-400`) pass the 3:1 non-text rule on white and on sunken fills.
