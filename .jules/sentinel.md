# Sentinel Journal

## 2025-05-22 - [XSS Protection and Build Integrity]
**Vulnerability:** Use of `dangerouslySetInnerHTML` with unsanitized content and hardcoded API keys.
**Learning:** The application had a centralized sanitization utility (`sanitizeHtml`) that was not being utilized, even though it was already in the codebase. Additionally, a corrupted file (`ExpenseTracker.tsx`) prevented build verification, highlighting the importance of build integrity for security audits.
**Prevention:** Always wrap `dangerouslySetInnerHTML` with a sanitization utility. Ensure CI/CD or build checks are passing before security assessments. Remove default hardcoded API keys from configuration files and rely on environment variables.
