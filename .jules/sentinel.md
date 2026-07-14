# Sentinel's Journal - Critical Security Learnings

## 2025-02-17 - Information Exposure in Error Messages & Missing Input Size Validation
**Vulnerability:** Exposing raw internal and third-party error messages (CWE-209) directly to the API consumer, combined with a lack of input string length validation.
**Learning:** The `youtube-transcript` package or metadata fetching process can fail due to private APIs, network errors, or upstream rate limits. Throwing raw, unhandled exception messages (`error.message`) back to the frontend exposes technical implementation details, internal request URLs, and server internals to end users. Additionally, missing input length checks on the URL parameter allows arbitrary large payloads, risking a Denial of Service (DoS).
**Prevention:** Always catch and log raw error messages securely on the server, returning a safe, generic message to the client on generic failures. Furthermore, enforce strict validation constraints such as standard maximum length (e.g., 2048 characters) on user-provided strings.
