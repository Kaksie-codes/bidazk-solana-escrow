# Toast
A short, dark message that confirms what just happened. It sits bottom-centre on mobile, bottom-right on desktop.

- Ink fill, white text, `shadow-pop`, `radius-md`. The icon carries the tone: `green-300` for success, lavender for agent actions, light red for errors. The text, not the colour, says what happened.
- Lead with the fact and the money: "₦235,000 is in escrow." Add one line of what happens next.
- One optional action in `amber-500` (9.26:1 on ink). Stay 5 seconds, or until dismissed if there is an action. Use `role="status"`; errors use `role="alert"`.
