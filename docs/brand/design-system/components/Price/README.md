# Price
Every amount is naira, in IBM Plex Mono with tabular figures, so columns of bids line up digit for digit.

- Format: `₦` + whole naira with comma thousands, no space, no kobo: `₦235,000`. Use `Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })`, which outputs `₦235,000`.
- Sizes: `price-lg` (28px/600) for the winning bid and totals, `price` (18px/500) in rows and cards.
- Colour: `text-strong`. Savings note in `success` (`green-600`). An old price is `text-muted` with a line-through.
- Never write "NGN" in the UI, never "tokens", never a crypto amount. Load the `latin-ext` font subset, or `₦` falls back to another font.
