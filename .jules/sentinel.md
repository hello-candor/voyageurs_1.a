## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-22 - [HIGH] Client-side Gemini API Key Exposure
**Vulnerability:** The Gemini API key was being injected into the client bundle via Vite's `define` configuration and used directly in the browser.
**Learning:** Even when a server-side proxy exists, developers may continue to use direct client-side SDK calls if they are easier to implement or if the transition was incomplete.
**Prevention:** Remove all client-side injection of sensitive keys and strictly enforce the use of server-side proxies for all AI interactions. Ensure that the proxy correctly serializes SDK class properties/getters (like `.text`) into plain JSON.
