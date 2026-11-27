# Card
Cards hold one idea: a request, a bid, a feature. White cards carry data; pastel cards explain features.

| Card | Class | Use |
|---|---|---|
| White | `bz-card` | Data: requests, orders, stock. `shadow-card`, `border` outline. Best on `bg-band`. |
| Mint | `bz-card--mint` | Buyers and escrow, success. |
| Sky | `bz-card--sky` | Shop tools and POS. |
| Cream | `bz-card--cream` | Restock, alerts, anything amber. |
| Rose | `bz-card--rose` | Store link and social. |
| Blush | `bz-card--blush` | Spare pastel when a row needs a fifth colour. |

- Pastel cards take no shadow and no border. Never put a pastel card on another pastel.
- All text tokens pass AA on every tint (lowest: `text-muted` on blush, 5.76:1). Green text on tints is `text-link` (`green-600`), never `green-500`.
- Padding `space-6` desktop, `space-4` mobile. Radius `radius-lg`. The icon tile is white, 40px, `radius-md`.
