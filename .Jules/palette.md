## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Keyboard Navigation and Shortcut Hints]
**Learning:** For interactive components like lightboxes or carousels, adding global keyboard listeners (Escape, Arrows) significantly improves the desktop experience. Pairing these with `title` attributes that explicitly mention the shortcut (e.g., "Next (→)") makes the functionality discoverable and provides a visual tooltip for mouse users.
**Action:** When adding keyboard navigation, always include a corresponding `title` hint on the visual controls and use `e.preventDefault()` on arrow keys to prevent background page scroll.
