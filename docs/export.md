# Portable decision archive

While signed in, visit /api/export to download your own decision records and their integrity snapshots. This export excludes passwords, session tokens and chat history. It contains private journal content; store it securely.

Run node scripts/verify-export.cjs past-self-decisions.json offline. The tool checks the exported prospective snapshot against its included fingerprint, not the entire archive or retrospective fields. Preserve the original fingerprint independently to detect malicious replacement of both snapshot and hash. Legacy records are reported as unverified. This is not a full database backup or an encrypted export.
