## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Unique ARIA Labels and Playwright Strict Mode]
**Learning:** Using generic ARIA labels (e.g., "Close AI Chat") for multiple identical-looking buttons in a component (like a toggle and a close button) can cause failures in automated testing tools like Playwright that enforce strict mode. It also makes it harder for screen reader users to distinguish between different "close" actions.
**Action:** Always use specific ARIA labels for distinct actions (e.g., "Close chat window") and verify that they are unique within the view to ensure both accessibility and testability.
