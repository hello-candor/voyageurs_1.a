## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2026-01-30 - [CRITICAL] API Key Exposure in Client Bundle via Vite Define
**Vulnerability:** The Gemini API key was being injected into the client-side bundle using Vite's `define` configuration, making it accessible to anyone viewing the frontend source code.
**Learning:** Secrets injected via build-time definitions are baked into the static assets and cannot be considered secure.
**Prevention:** Always use a server-side proxy for sensitive third-party SDKs and never expose API keys in `vite.config.ts` or client-side code.
