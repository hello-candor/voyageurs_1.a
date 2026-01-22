## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Global Accessibility Enhancements]
**Learning:** Skip links and keyboard navigation in modals (like galleries) significantly improve the "feel" of accessibility for keyboard users. In a split-architecture app (Marketing vs. Dashboard), these patterns must be applied consistently across both entry points.
**Action:** Always include a skip link targeting `#main-content` in main layout components and ensure custom lightbox/modal components listen for `Arrow` and `Escape` keys.
