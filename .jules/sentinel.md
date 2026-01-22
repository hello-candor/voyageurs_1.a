## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2026-01-22 - [HIGH] Hardcoded Credentials and Insecure Secret Access
**Vulnerability:** The host login service had a hardcoded password ('BRYAN') and insecure fallback logic. Additionally, the app accessed Gemini API keys via `process.env` in the browser, which is both insecure and prone to failure in Vite projects.
**Learning:** Prototype code often contains "convenience" backdoors or hardcoded secrets that can accidentally leak into production. Client-side access to environment variables requires a consistent helper to handle Vite's `import.meta.env` vs Node's `process.env`.
**Prevention:** Centralize all environment variable access into a robust utility (`utils/env.ts`) and strictly prohibit hardcoded strings in authentication logic. Use `VITE_` prefixes for client-bound secrets only when absolutely necessary, and prefer proxying sensitive API calls.
