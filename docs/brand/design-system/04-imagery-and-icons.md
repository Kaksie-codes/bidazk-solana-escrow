# Imagery and icons

## Product photography

Show the actual thing being bought, the way a buyer would want to see it before paying.

- **Clean backgrounds:** white (`#FFFFFF`) or the band (`#F8F8F8`), or a single pastel tint matched to the section (mint, sky, cream, rose). No gradients, no busy surfaces.
- **One product, centred, soft natural shadow.** Shot straight on or at a slight three-quarter angle. Leave 10–15% padding around the product.
- **Real goods from real categories:** phones, laptops, generators, fridges, fabric bolts, phone accessories, provisions. Show local models people actually buy (iPhone 8 Plus, Tecno, Infinix), not only flagships.
- **Square crops (1:1) for product cards, 4:3 for feature panels.** Export WebP, 1200px on the long side, under 150 KB. Use `next/image` with `sizes`.
- **Market context is allowed, people's faces are not the subject.** A wide shot of Computer Village or a Balogun stall can open a section, as long as the goods and stalls are the subject.
- **Never:** handshakes, people pointing at screens, smiling stock models, coins, padlocks with chains, glowing circuit boards, neon, rockets.

## UI mock-ups in device frames

The product is the hero. Show real screens with real naira values.

- **Frame:** a simple phone outline in `ink` (`#202021`), corner radius `radius-xl` (24px) on the outer frame, 10px bezel, no notch detail, no reflections. Shadow: `shadow-pop`.
- **Android-first.** Draw a generic, slim-bezel Android phone rather than an iPhone. It matches most Bidazk users.
- **Screens use this system:** real copy ("iPhone 8 Plus, 64GB · ₦235,000 · 2.1 km"), Lagos places, real-looking shop names.
- **Layout:** one phone, or two overlapping by 20%, on a tint card or a green brand block. Keep the phone upright; tilt at most 6°.
- **Shop tools** (POS, stock list, receipts) can show a small tablet or a printed receipt next to the phone.

## Icons

16 starter icons in Assets → Icons: `request`, `bid-tag`, `escrow`, `shop`, `delivery`, `location`, `receipt`, `stock`, `agent`, `naira`, `check`, `alert`, `share`, `offline`, `bell`, `pos`.

**Style: simple 2px rounded line icons.**

| Property | Value |
|---|---|
| Grid | 24 × 24, 2px padding (live area 20 × 20) |
| Stroke | 2px, `stroke-linecap="round"`, `stroke-linejoin="round"` |
| Fill | none (only tiny dots, drawn as round-capped zero-length lines) |
| Corners | rounded, 2px radius on rectangles |
| Colour | `currentColor`, so icons take the text colour |
| Sizes | 16px in chips and meta lines, 20px in buttons, 24px standalone. Scale the whole icon; keep the 2px stroke at 24px |

- Icons sit to the left of their label with `space-2` (8px) gap.
- Icon-only buttons need an `aria-label`. Decorative icons get `aria-hidden="true"`.
- Colour by meaning: `text-primary` by default, `agent` for Sales Agent actions, `danger` for errors, `success` for done states.
- To extend the set, [Lucide](https://lucide.dev) uses the same 24px, 2px round style (ISC licence). Check each new icon against the do-not list: no coins, chains, cubes, rockets.

The icon SVGs use `currentColor`, so in the Assets view they show black. In code they inherit the colour of their parent.
