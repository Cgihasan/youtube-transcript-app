# Sentinel Security Journal

This journal tracks critical security learnings and rules discovered for this project.
Each entry must document unique patterns or constraints to prevent security issues.

## 2025-02-15 - Information Disclosure via Verbose Server Error Messages & DoS Protection
**Vulnerability:** Raw exception messages from failed API requests (like fetching transcripts) were sent directly to the client, leading to Information Disclosure of internal logic/dependencies. In addition, the endpoint lacked input length limits, posing a potential Regular Expression Denial of Service (ReDoS) or resource exhaustion vulnerability on extremely large inputs.
**Learning:** Returning un-sanitized error objects or strings directly from third-party libraries (e.g. `youtube-transcript` or raw `fetch`) exposes internal operational details, stack traces, or upstream endpoint details. Input length validation must also be enforced early to protect downstream regex matches.
**Prevention:** Always log detailed error contexts on the server-side console, but return a pre-determined, safe, and generic error message to the client. Validate the maximum expected length of user-provided strings before processing them through regular expression matching.
