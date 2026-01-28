## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-23 - [CRITICAL] API Key Injection via Vite `define`
**Vulnerability:** The `GEMINI_API_KEY` was being injected into the client-side bundle via the `define` property in `vite.config.ts`, making it accessible to any user via `process.env.API_KEY` in the browser.
**Learning:** Using `define` in Vite to pass environment variables to the client is dangerous for secrets. Even if not prefixed with `VITE_`, `define` will explicitly replace strings in the source code.
**Prevention:** Always use a server-side proxy for sensitive API calls. Remove any `define` blocks that handle secrets. Ensure the proxy itself does not leak detailed error messages that might reveal configuration or logic.
