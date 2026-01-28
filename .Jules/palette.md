## 2025-05-14 - [Accessibility and Build Integrity]
**Learning:** Micro-UX improvements like ARIA labels and form associations are critical for accessibility. However, maintaining build integrity is paramount; a truncated or broken file can prevent the app from loading entirely, which is the ultimate bad UX. Always verify builds after manual file reconstructions.
**Action:** Use Playwright to verify both presence and correct attributes (like `aria-label` or `for`/`id` matching) to ensure UX touches are actually applied and functional.

## 2025-05-15 - [Aria-Label Duplication and Build Failures]
**Learning:** Duplicating `aria-label` attributes on the same element is not just a validation error; in modern build pipelines (like Vite + PostCSS/Tailwind configurations with strict linting), it can trigger a "Duplicate attribute" error during production builds, even if it seems harmless in development.
**Action:** Ensure each interactive element has unique and singular ARIA attributes. Verify by running the full build script (`pnpm run build`) before finalizing changes.
