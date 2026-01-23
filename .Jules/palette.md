## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2026-05-20 - [Global Keyboard Accessibility]
**Learning:** Landing pages and application shells often lack basic keyboard navigation aids like "Skip to Content" links and visible focus states for custom interactive elements (like motion pills). Adding these globally via base components and top-level layouts significantly improves the UX for power users and those with accessibility needs without impacting the visual design for mouse users.
**Action:** Always check the root application layout and base button/input components for `focus-visible` styles and a skip-to-content mechanism when starting UX work on a new repository.
