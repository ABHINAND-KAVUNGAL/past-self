# Decision integrity protocol v3

Authenticated GET /api/decisions/:id/integrity returns the stored fingerprint, verification status and (for v3 records) the exact JSON payload used for verification. The SHA-256 digest is computed over UTF-8 JSON.stringify(payload). Array entries are ordered by ID. Prospective fields are included; retrospective outcomes and review annotations are excluded.

Statuses: unsealed, legacy_unverified, verified, mismatch. Older fingerprints are not silently upgraded. A matching digest detects changes relative to a stored hash; it does not protect against an administrator who can rewrite both. Save an independent copy of the fingerprint for stronger evidence.

The endpoint is owner-only and non-cacheable. Payloads may contain private reasoning; do not share them inadvertently.
