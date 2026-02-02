## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Keyboard Navigation and Interactive Feedbacks]
**Learning:** Accessibility is a cornerstone of good UX. Implementing "Skip to Content" links and standardizing `focus-visible` rings across all interactive elements (buttons, links, toggles) ensures a consistent and inclusive experience for keyboard users. Matching `title` and `aria-label` on toggles provides both visual and screen reader clarity.
**Action:** Always include a `focus-visible` ring using the project's primary accent color (`med-terracotta`) for all new interactive components to maintain high-contrast keyboard navigation.
