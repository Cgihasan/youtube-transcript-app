## 2025-02-23 - ReDoS via Input Validation & Error Leakage in YouTube API
**Vulnerability:** The application was vulnerable to Regular Expression Denial of Service (ReDoS) and general Denial of Service (DoS) because there was no length limitation on user-provided YouTube URLs. Additionally, raw internal errors were being returned directly to the frontend client in case of transcription errors, potentially exposing stack traces, network details, or package internals.
**Learning:** Not placing a strict length cap on input values processed by complex regular expressions (like those used in video ID matching) allows attackers to submit massive payloads that consume CPU cycles and memory. In parallel, directly echoing caught error messages (`error.message`) to the client exposes system details.
**Prevention:**
1. Always enforce strict length constraints at the gateway/entry point (e.g. 2048 characters maximum for URLs).
2. Never return raw exception details to public-facing API routes; instead, log verbose details to secure server-side logs and return generic, sanitised error responses to the client.
