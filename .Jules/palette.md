## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - Enhancing Keyboard Navigation & Accessibility
**Learning:** Standardizing focus indicators and providing 'Skip to content' links significantly improves the experience for keyboard-only users, which is often overlooked in highly visual, design-heavy landing pages. Duplicate ARIA labels can silently trigger build-time warnings that indicate underlying accessibility issues.
**Action:** Always include a 'Skip to content' link in main layouts and ensure every interactive element has a high-contrast 'focus-visible' state that matches the design system's theme color.
