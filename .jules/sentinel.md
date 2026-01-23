## 2025-05-22 - [CRITICAL] Hardcoded Firebase API Key
**Vulnerability:** A real Firebase API key was hardcoded as a default value in `firebaseConfig.ts`.
**Learning:** Default values in environment variable helper functions can easily become a place where secrets are accidentally committed.
**Prevention:** Never use real secrets as default values in `getEnvVar` or similar utility functions. Always use empty strings or placeholders and document the required environment variables in README.md.

## 2025-05-24 - [HIGH] XSS Vulnerability via dangerouslySetInnerHTML
**Vulnerability:** Raw HTML content was being rendered in `EssentialsToolkit.tsx` using `dangerouslySetInnerHTML` without any prior sanitization.
**Learning:** Even if data is currently hardcoded, using dangerous rendering patterns without a sanitization layer creates a vulnerability that can be exploited if the data source ever becomes dynamic or external.
**Prevention:** Always use a sanitization library like DOMPurify when rendering raw HTML. Implement global hooks for high-risk tags like `iframe` to enforce domain restrictions (e.g., YouTube-only).

## 2025-05-24 - [MEDIUM] Error Details Leakage in Gemini Proxy
**Vulnerability:** The Gemini proxy endpoint was returning raw `error.message` and `error.toString()` to the client in its error responses.
**Learning:** Returning detailed error messages from server-side handlers can leak internal application state, API structures, or dependency information to potential attackers.
**Prevention:** Always catch errors in API handlers and return generic, user-friendly messages to the client while logging the full details only on the server.
