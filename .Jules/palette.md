## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Gallery Keyboard Navigation & Accessibility]
**Learning:** Standard UI components like image galleries often lack keyboard navigation (Arrow keys, Escape) by default in custom implementations. Adding global keyboard listeners when a modal is open significantly improves the "delight" factor for power users and meets basic accessibility expectations. Additionally, when using multiple `aria-label` attributes on the same element (often due to component prop drilling and local overrides), Vite/React builds may trigger warnings or errors; always ensure single, descriptive labels.
**Action:** When implementing modal/lightbox views, always include a `useEffect` for keyboard listeners (`Escape`, `Arrows`) and verify that interactive `div`s have `role="button"` and `tabIndex={0}`.
