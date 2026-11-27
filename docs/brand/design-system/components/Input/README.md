# Input
Text fields for requests, budgets and checkout. 48px tall so thumbs hit them on cheap Android phones.

- Field: white fill, 1px `border-control` (3.45:1 on white), `radius-md`. Focus: `focus-ring` border plus a 3px `green-100` halo.
- Label above, always visible (`label` style). Helper text below in `text-muted`. Placeholder is an example, never the label.
- Money fields put a `₦` prefix in IBM Plex Mono and use tabular figures. Format with commas as the user types: `240,000`. Use `inputmode="numeric"`.
- Error: `danger` border and message. Say what to do: "Enter all 11 digits, like 0803 123 4567."
