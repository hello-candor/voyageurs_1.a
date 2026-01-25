## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2026-01-25 - [Gallery Lightbox Keyboard Navigation]
**Learning:** Adding keyboard navigation (Escape, ArrowLeft, ArrowRight) to lightbox modals significantly improves UX for power users and accessibility. Standardizing on a single 'aria-label' per element is crucial to avoid build-time warnings and potential screen reader confusion in React environments where duplicate props might be silently overridden or causing issues.
**Action:** Always implement keyboard listeners in a useEffect hook with proper cleanup for any modal-like interface. Ensure only one aria-label is provided to custom button components that spread their props.
