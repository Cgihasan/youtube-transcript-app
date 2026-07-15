# Sentinel Security Journal 🛡️

This journal logs critical security-related findings, vulnerabilities resolved, and best practices unique to this repository.

## 2025-02-17 - [Input Length Validation and Safe Errors in Transcript Route]
**Vulnerability:** Lack of maximum input validation length on the `url` query parameter in `/api/transcript`, risking ReDoS or buffer exhaustion (DoS). In addition, raw error messages from the third-party upstream client `youtube-transcript` were returned directly to the client, leading to potential information leakage/internal endpoint exposure.
**Learning:** External user inputs should always have hard upper bounds on length even if we don't store them in a database, and external API error details must be sanitized before displaying to users.
**Prevention:** Always restrict inputs using safe boundaries (e.g. max URL length of 2048 characters) and sanitize catches to return safe, generic messages.
