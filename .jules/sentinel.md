## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-24 - [CRITICAL] Gemini API Key Leak via Build Config
**Vulnerability:** The Gemini API key was injected into the client bundle using Vite's `define` configuration, making it accessible via `process.env` in the browser.
**Learning:** Using `define` to expose environment variables to the client is dangerous if those variables contain secrets. Client-side SDK initialization also requires the key to be present in the browser.
**Prevention:** Avoid using Vite's `define` for secrets. Always use a server-side proxy for sensitive API integrations to keep keys on the server and enable request validation/throttling.
