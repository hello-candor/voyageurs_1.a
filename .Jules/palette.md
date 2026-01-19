## 2025-05-15 - [Icon-Only Button Accessibility]
**Learning:** Icon-only buttons (like gallery controls, trash icons, or theme toggles) are common in this design system but often lack `aria-label` or descriptive text, making them inaccessible to screen readers.
**Action:** Always provide `aria-label` for icon-only buttons. Use dynamic labels for toggles (e.g., "Switch to light mode" vs "Switch to dark mode") and use `aria-busy` in the base `Button` component when `isLoading` is true.
