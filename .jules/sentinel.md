# Sentinel Security Journal 🛡️

This journal logs critical security-related learnings, vulnerability patterns, and solutions identified in this codebase.

## 2025-07-17 - Regular Expression Denial of Service (ReDoS) & Resource Exhaustion Mitigation
**Vulnerability:** The application was processing user-supplied YouTube URLs on the server-side without checking the length of the input. Since extraction uses multiple un-anchored regular expressions with greedy matching (e.g. `.*`), supplying extremely long payloads could lead to heavy backtracking, high CPU utilization (ReDoS), or memory exhaustion.
**Learning:** Raw input must always be validated and restricted to the minimum required length as early as possible in the request lifecycle, before any intensive operations (such as regex evaluation, parsing, or DB queries) are performed.
**Prevention:** Enforce strict maximum length limits on user input text parameters (e.g. maximum of 2048 characters for URLs, as standard web browsers support a maximum of 2048 characters).
