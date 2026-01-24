## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-23 - [HIGH] Gemini API Key Leak via Vite Define
**Vulnerability:** The `GEMINI_API_KEY` was being injected into the client-side bundle via the `define` block in `vite.config.ts`, making it accessible in the browser console.
**Learning:** Transitioning to a server-side proxy is the correct fix, but the SDK's `.text` getter must be manually serialized as it's lost during JSON transmission.
**Prevention:** Always use a proxy for sensitive AI API calls and verify that build-time 'defines' do not accidentally leak environment variables intended for server-side use only.
