# Sentinel Security Journal

This journal tracks critical security learnings for this repository. Only add entries for critical security learnings.

## 2025-02-15 - Input Length Validation (ReDoS Prevention) & Error Information Disclosure Fixes
**Vulnerability:**
1. Missing input length limits on the API route endpoint `/api/transcript` (POST body `url` field) meant attackers could send extremely large inputs. This can lead to ReDoS (Regular Expression Denial of Service) since `extractVideoId` executes multiple regex matches (one of which has a backtracking pattern `(?:.*&)?`).
2. Detailed error message disclosure. When an upstream fetch or dependency failed, the API route returned the raw `error.message` of any unexpected error to the user/client via HTTP response, exposing internal paths, package internals, or environment information.

**Learning:**
The application previously lacked general length limit validations on its API handlers and passed raw/unvalidated strings directly into regex engines. It also prioritized debugging ease over secure error boundaries, exposing raw system/upstream error objects directly to clients.

**Prevention:**
1. Always enforce maximum length boundaries on all text inputs (e.g., 2048 characters for URLs) at the API and client boundary layers before any regex or library parsing is performed.
2. Ensure strict error boundary sanitization. Map all unexpected internal exceptions (non-expected library errors) to clean, generic, secure messages (e.g., "An unexpected error occurred while fetching the transcript. Please try again.") and only log detailed exceptions securely on the server-side.
