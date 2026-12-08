# PAST SELF

An experimental self-hosted decision journal for recording reasoning before outcomes are known, reviewing predictions and comparing confidence with observed results.

## Quick start (disposable local instance)

Requires Node.js 24 and npm. Use synthetic data only; this is not a security-audited production service.

```sh
git clone https://github.com/ABHINAND-KAVUNGAL/past-self.git
cd past-self
git switch open-source-readiness
npm ci
npm run db:seed
npm run dev
```

Open http://localhost:3000. Sign in as demo@pastself.io with Password123! only on this disposable instance. Do not expose the seeded instance publicly. The seed uses past_self.db in the checkout; never run it against a database containing real data.

## Reviewer workflow

Create a decision with reasoning, assumptions, alternatives, risks and a dated prediction. Lock it, ask about recorded risks, ask about an unrelated fact, then record a retrospective outcome. Review calibration and download your archive in Settings.

The default AI provider is a deterministic heuristic, not a hosted LLM. Generated suggestions require human review; epistemic labels are not guarantees of factual accuracy. The app uses Next.js, TypeScript and SQLite.

## Verification

With the disposable development server running:

```sh
node test-backend-suite.js
```

Separately run npx tsc --noEmit and npm run build. CI performs installation, type checking, build and synthetic integration tests. See [Actions](https://github.com/ABHINAND-KAVUNGAL/past-self/actions).

## Experimental interfaces

- [Decision integrity protocol](docs/integrity.md): owner-only verification endpoint; fingerprints are tamper-evident relative to a trusted copy, not immutable storage.
- [Portable archive](docs/export.md): unencrypted decision export and offline snapshot verification.
- GET /api/decisions/:id/analysis: deterministic review prompts and missing-evidence checks.

## Known limitations

Password recovery is disabled until secure delivery is implemented. Do not use sensitive personal data pending independent security review. Dependency security, production deployment, backup/restore and AI evaluation require further work. The archive excludes chat history. No adoption or security certification is claimed.

## Contributing and licensing

See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [ROADMAP.md](ROADMAP.md). This review branch includes an MIT license pending maintainer confirmation of rights. The default branch has not yet received these changes.
