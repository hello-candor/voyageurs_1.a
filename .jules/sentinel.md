## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-23 - [HIGH] Client-side API Key Exposure & Information Leakage
**Vulnerability:** Gemini API key was injected into the client bundle via `vite.config.ts` and used directly in the frontend. Proxy was also leaking detailed error messages.
**Learning:** Even when a proxy exists, if the build tool is configured to inject secrets into `process.env` or similar globals, they will be exposed in the frontend bundle. Additionally, SDK response objects often contain methods (like `.text()`) that are lost during JSON serialization.
**Prevention:** Use server-side proxies for all AI calls. Remove any secret injection from build configurations (`vite.config.ts`). Explicitly serialize necessary SDK response properties before returning from the proxy.
