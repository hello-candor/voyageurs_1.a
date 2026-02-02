## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-23 - [CRITICAL] Exposed Gemini API Key via Vite Define
**Vulnerability:** The Gemini API key was injected into the client bundle using Vite's `define` feature and accessed via `process.env.API_KEY` in the browser.
**Learning:** Even if a proxy exists, developers may continue using direct SDK calls if the client-side environment is polyfilled with the secret. This "shadow exposure" bypasses the security benefits of the proxy.
**Prevention:** Always use server-side proxies for sensitive API calls. Remove all build-time secret injections (like Vite's `define`) once a proxy is implemented to force the use of the secure path.
