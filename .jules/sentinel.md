## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2026-01-21 - [HIGH] XSS via Unsanitized HTML in Guide
**Vulnerability:** User-provided content (blog posts) was rendered using `dangerouslySetInnerHTML` without sanitization.
**Learning:** Even if data is currently hardcoded, using `dangerouslySetInnerHTML` creates a latent vulnerability that becomes critical once data sources move to a database (e.g. Firestore).
**Prevention:** Always wrap `dangerouslySetInnerHTML` content in a robust sanitization utility like `DOMPurify` and restrict dangerous tags like `iframe` to trusted domains (e.g. YouTube) using hooks.
