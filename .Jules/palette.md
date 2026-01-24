## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Keyboard Navigation and Focus States]
**Learning:** Skip-to-Content links and consistent focus indicators (focus-visible) are essential for keyboard users to navigate complex layouts and identify interactive elements. Interactive visual cues (like scroll indicators) must be semantic buttons to be discoverable by assistive tech.
**Action:** Always include a Skip Link in main layouts and ensure the `Button` component enforces focus rings via `focus-visible:ring-2`.
