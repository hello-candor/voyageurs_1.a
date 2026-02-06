## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-24 - [CRITICAL] Secret leakage via Vite Build-Time Injection
**Vulnerability:** The `GEMINI_API_KEY` was being injected into the client-side bundle using Vite's `define` configuration, making it visible to anyone who inspected the production JS files.
**Learning:** Build-time variable substitution (like Vite's `define` or Webpack's `DefinePlugin`) is not a secure way to handle secrets, as it performs a literal text replacement in the source code.
**Prevention:** Transition all sensitive API integrations to a server-side proxy. Restrict allowed models and sanitize error responses on the server to prevent information leakage and unauthorized usage.
