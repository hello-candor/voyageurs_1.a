## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Keyboard Navigation & State Robustness]
**Learning:** When implementing keyboard navigation (e.g., arrow keys) for modal components, always use `e.preventDefault()` to prevent unwanted page scrolling. Additionally, ensure state updates in event listeners handle potential `null` or edge-case states to avoid runtime crashes during rapid interaction.
**Action:** Use functional state updates with defensive null-checks and `e.preventDefault()` in all global keyboard listeners.
