## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-23 - [HIGH] Gemini API Key Exposure in Client Bundle
**Vulnerability:** The Gemini API key was injected into the client bundle via Vite's `define` configuration and used directly in frontend services.
**Learning:** Even if secrets are stored in `.env` files, they can be easily exposed if the build tool is configured to inject them into the client bundle.
**Prevention:** Always use server-side proxies for sensitive API integrations. Avoid using Vite's `define` to inject secrets.
