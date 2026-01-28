## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2026-05-20 - [Keyboard Interactivity and Visual Focus]
**Learning:** High-end UI components like lightboxes or galleries feel broken to keyboard users if they lack standard expected interactions (Escape to close, Arrows to navigate). Additionally, standardizing focus indicators across the app using `focus-visible` ensures accessibility without compromising the aesthetic for mouse users.
**Action:** Always implement global keydown listeners for modal-like components and ensure `focus-visible` ring styles are present on all interactive elements.
