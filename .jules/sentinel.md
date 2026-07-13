## 2025-02-14 - ReDoS Prevention in URL Extraction
**Vulnerability:** Regular Expression Denial of Service (ReDoS) from parsing nested/untrusted URL query parameter matching using complex quantifiers.
**Learning:** Rather than relying on custom regexes to isolate path segments or query parameters (which often lead to heavy backtracking hazards on long un-matched inputs), utilizing native `URL` parsing is highly efficient, robust, and completely immune to backtracking ReDoS.
**Prevention:** Use JavaScript's native `new URL()` parser to extract components (such as query strings via `URLSearchParams` or path parts via `pathname.split('/')`), and only apply simple, exact-match regexes on isolated individual query values or segment IDs (e.g. `/^[a-zA-Z0-9_-]{11}$/`).
