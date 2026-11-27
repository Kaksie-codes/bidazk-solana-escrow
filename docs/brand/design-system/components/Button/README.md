# Button
One primary button per view, for the thing the screen is for: "Post a request", "Accept bid", "Confirm delivery".

| Variant | Class | Use |
|---|---|---|
| Primary | `bz-btn--primary` | Main action. White on `action-primary` (4.77:1), hover `action-primary-hover`, pressed `action-primary-pressed`. |
| Secondary | `bz-btn--secondary` | Second action beside a primary. White fill, `border-control` outline. |
| Ghost | `bz-btn--ghost` | Low-weight actions in lists and cards. `text-link` green. |
| Accent | `bz-btn--accent` | Only inside the amber band or a restock alert. Ink text, never white. |
| On green | `bz-btn--on-green` | On a green brand block. White fill, `green-700` text. |
| On dark | `bz-btn--on-dark` | On ink sections and the footer. Outline in `neutral-300`. A primary button also works on ink. |

- Sizes: `bz-btn--sm` 36px, default 44px (minimum touch target), `bz-btn--lg` 52px for hero actions.
- Labels: verb first, sentence case, 1 to 3 words. Put the amount in money actions: "Release ₦235,000".
- Disabled uses `neutral-100` fill with `neutral-600` text, so it stays readable; explain why nearby.
- Focus: 2px `focus-ring` outline with 2px offset; white ring on green and ink.
