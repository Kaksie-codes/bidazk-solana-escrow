# Logo

The logo is two parts: the **Ask Tag** mark and the **Bidazk.** wordmark. Every file is in Assets → Logos as clean SVG: a `viewBox`, no raster images, and all text converted to outlines, so nothing depends on an installed font.

## Three mark concepts

All three were drawn on a 64px grid and tested at 16px (Assets → Logo concepts).

### 1. Ask Tag (recommended)
A speech bubble whose right side comes to a point like a price tag, with a punched hole at the point. The bubble's tail sits bottom-left.

- **Why it fits:** it tells the whole product in one shape. A buyer asks (the bubble); shops answer with a price (the tag). The bubble also reads as WhatsApp-native chat, which is how Lagos trades.
- **Small sizes:** one solid shape with one hole. It holds up at 16px as a favicon and fills a round WhatsApp avatar.
- **System tie:** the round hole is the same idea as the green full stop in the wordmark, so mark and wordmark share a detail.

### 2. Incoming Bid
A heavy "B" whose two counters are left-pointing triangles: offers arriving at you.

- **Why it fits:** monogram plus the idea of bids coming inward.
- **Why not:** at 16px the triangles fill in and it reads as a plain B or a media "rewind" button. It says "B", not "marketplace with escrow".

### 3. Market Stall
A scalloped awning over a counter: the shopfront of Balogun or Computer Village.

- **Why it fits:** local, warm, about real shops.
- **Why not:** it speaks to shops only, not buyers or escrow, and awning icons are common across e-commerce. At 16px the scallops blur.

**Recommendation: Ask Tag.** It is the only concept that covers buyers, shops and price in one shape and survives at favicon size.

## Wordmark

**Evolved, not replaced.** "Bidazk" stays in Fraunces Bold with the green full stop: "Bidazk." The serif is warm and human next to the grotesque fintech wordmarks around it, and people already know it. What changed:

- Letters converted to outlines from Fraunces Bold, with tracking tightened by 1.2%, so the word holds together at large sizes.
- The full stop is now a drawn circle, a little larger than the font's own period, sized to match the tag hole in the mark. In colour versions it is Bidazk Green.
- Wordmark ink is `ink` (`#202021`).

A fully custom wordmark is not worth it at this stage. Revisit after launch if the brand needs to own every letter. The best place to start is the `k`.

## Lockups

| Lockup | Use | Files |
|---|---|---|
| Horizontal | Default. Site header, documents, email, POS receipts | `bidazk-horizontal-*.svg` |
| Stacked | Square spaces: social posts, splash screens, merch | `bidazk-stacked-*.svg` |
| Mark only | Favicon, app icon, WhatsApp avatar, small UI | `bidazk-mark-*.svg`, `bidazk-favicon.svg`, `bidazk-avatar-*.svg` |
| Wordmark only | Where the mark already appears nearby, or in running text headers | `bidazk-wordmark-*.svg` |

In the horizontal lockup the mark is 96 units tall and the tag points toward the name. The gap between them is 26 units (about a quarter of the mark).

## Colour versions

| Version | Mark | Wordmark | Full stop | Use on |
|---|---|---|---|---|
| `full-colour` | `green-500` | `ink` | `green-500` | White, `bg-band`, light tints. The default. |
| `green` | `green-500` | `green-500` | `green-500` | One-colour print, embroidery, stamps |
| `black` | `ink` | `ink` | `ink` | Receipts, fax, newspaper, black-only print |
| `white` | white | white | white | Photos and any dark ground (transparent file) |
| `reversed-on-green` | white | white | white | Green brand blocks (file includes the green field) |
| `reversed-on-ink` | `green-400` | white | `green-400` | Footer and dark sections (file includes the ink field) |

On ink the green steps up to `green-400` (`#32B36E`, 6.05:1) because `green-500` looks dull there (3.41:1). The `white` files show as blank tiles in Assets: they are white on transparent.

## Clear space

Keep clear space on every side equal to **x**, the height of the wordmark's lowercase "a". In the SVG files x is 48 units, which is half the mark's height in the horizontal lockup. For the mark alone, clear space is a quarter of its width. Nothing goes inside it: text, edges of photos, other logos.

## Minimum sizes

| Lockup | Screen | Print |
|---|---|---|
| Horizontal | 96px wide | 25 mm wide |
| Stacked | 64px wide | 18 mm wide |
| Wordmark | 72px wide | 20 mm wide |
| Mark | 20px | 6 mm |
| Favicon file | 16px (use `bidazk-favicon.svg`, drawn on a 16px grid with a larger hole) | n/a |

## WhatsApp and social avatars

Use `bidazk-avatar-whatsapp.svg`: the green mark on white. **Do not** put a white mark on a green circle. That is WhatsApp's own icon, and in a chat list Bidazk would look like the app itself. The alternative is `bidazk-avatar-ink.svg` (green mark on ink). Both keep the mark inside the centre 70%, so a circular crop never clips it.

## Do

- Use the supplied files. Change size, never proportions.
- Use `full-colour` on white and light grounds, `reversed-on-ink` in the footer.
- Give the logo its clear space and put it top-left in headers.
- Use the mark alone only where "Bidazk" is already written nearby or the space is square and small.

## Don't

- Don't retype the wordmark in Fraunces. Use the outlined SVG.
- Don't recolour the full stop amber, purple or red, or drop it.
- Don't put the mark in a circle, add shadows, gradients, outlines or 3D.
- Don't rotate the tag, flip it or add a coin, chain or lock to it.
- Don't place the full-colour logo on amber, tints busier than the band, or photos. Use `black` on amber and `white` on photos.
- Don't use the retired green `#009444` in new artwork.

## SVG code

Mark, full colour (64 × 64):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Bidazk"><path fill="#00844A" fill-rule="evenodd" d="M14 6H40Q42.2 6 43.6 7.7L57 25.3Q59 28 57 30.7L43.6 48.3Q42.2 50 40 50H24L8.2 59Q6 60.2 6 57.7V14A8 8 0 0 1 14 6ZM49 28A5 5 0 1 0 39 28A5 5 0 1 0 49 28Z"/></svg>
```

Favicon (16 × 16 grid, larger hole for small sizes). Save as `app/icon.svg` in Next.js:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fill="#00844A" fill-rule="evenodd" d="M3.2 1.5H10Q10.6 1.5 10.9 1.9L14.6 6.9Q15.1 7.5 14.6 8.1L10.9 13.1Q10.6 13.5 10 13.5H6.2L2.1 15.6Q1 16.1 1 14.9V3.7A2.2 2.2 0 0 1 3.2 1.5ZM12.7 7.5A1.7 1.7 0 1 0 9.3 7.5A1.7 1.7 0 1 0 12.7 7.5Z"/></svg>
```

The single-colour mark recolours with CSS if you replace `fill="#00844A"` with `fill="currentColor"` and set `color` on a parent. The full horizontal lockup, with the outlined wordmark, is in the Code section. Every other version downloads from Assets.
