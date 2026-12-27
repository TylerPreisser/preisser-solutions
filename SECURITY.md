# Security Policy

## Reporting a vulnerability

Please email **tyler@preissersolutions.com** with a description and steps to reproduce. Do not open a public issue for a suspected vulnerability. You will receive an acknowledgement and a follow-up once the report has been reviewed.

The same contact is published at `/.well-known/security.txt` on https://preissersolutions.com.

## Controls in place

- HTTPS only, with HSTS (one year, `max-age=31536000`).
- Connections negotiate hybrid post-quantum key exchange (X25519MLKEM768, ML-KEM per NIST FIPS 203) over TLS 1.3. The public statement of the build standard is at https://preissersolutions.com/security.
- Response headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and a Content-Security-Policy in report-only mode.
- Every `status >= 400` response (including missing static assets and unknown routes) returns `Cache-Control: no-store`.
- `/api/contact` enforces same-origin `Origin`/`Referer`/`Sec-Fetch-Site` checks, a 128 KB streaming body cap, honeypot filtering, strict single-address `reply_to` validation, HTML escaping, and an 8-second upstream timeout.
- `/mcp` enforces a 64 KB streaming body cap, strict JSON-RPC 2.0 validation, `Allow` headers on `405`, and `Cache-Control: no-store` on all POST and error responses.
- Credentials live exclusively in Cloudflare's encrypted secret store, never in this repository.
