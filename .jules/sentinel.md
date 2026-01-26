## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-23 - [CRITICAL] Client-side API Key Exposure via Vite Define
**Vulnerability:** The Gemini API key was injected into the client bundle using Vite's `define` configuration, making it visible in the browser's source and network traffic.
**Learning:** Shimming `process.env` in Vite for frontend use is a common but dangerous pattern that can easily leak secrets if not carefully scoped.
**Prevention:** Always use a server-side proxy or serverless function to interact with sensitive APIs. Never inject raw API keys into the client-side environment, even via shims.
