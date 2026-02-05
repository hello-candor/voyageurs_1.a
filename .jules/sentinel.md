## 2024-10-24 - Firebase API Key Leak
**Vulnerability:** Hardcoded Firebase API key in `firebaseConfig.ts`.
**Learning:** Keys were directly committed in source.
**Prevention:** Use environment variables and `.env` files.

## 2025-01-24 - Gemini API Key Leak via Vite Define
**Vulnerability:** Gemini API key was injected into the client bundle using Vite's `define` configuration and used directly on the frontend.
**Learning:** Using `define` or `import.meta.env.VITE_*` exposes secrets in the plain text build artifacts, accessible to any user via the browser console or network tab.
**Prevention:** Always use server-side proxies for third-party AI SDKs to keep API keys on the server. Implement model validation and error sanitization on the proxy to prevent unauthorized usage and information leakage.
