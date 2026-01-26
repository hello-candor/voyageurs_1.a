## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Interactive Elements and Semantic HTML]
**Learning:** Replacing non-semantic interactive elements (like  with ) with semantic elements (like ) significantly improves default keyboard accessibility and screen reader support without requiring custom focus management.
**Action:** Always prefer semantic HTML elements for interactive components; use Tailwind's  to provide clear visual cues for keyboard users while maintaining aesthetic cleaniness for mouse users.

## 2025-05-15 - [Interactive Elements and Semantic HTML]
**Learning:** Replacing non-semantic interactive elements (like `div` with `onClick`) with semantic elements (like `button`) significantly improves default keyboard accessibility and screen reader support without requiring custom focus management.
**Action:** Always prefer semantic HTML elements for interactive components; use Tailwind's `focus-visible` to provide clear visual cues for keyboard users while maintaining aesthetic cleaniness for mouse users.
