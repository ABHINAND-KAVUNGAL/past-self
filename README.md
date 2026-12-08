# PAST SELF

> Experimental, independently maintained project. Use synthetic data only until security review is complete. SHA-256 fingerprints are not independent proof of immutability; AI classifications are not guarantees of accuracy. The default provider is a local heuristic, not a hosted LLM. CI is configured; passing results must be verified. Demo credentials are for disposable local instances only.


> **An AI Decision Journal that freezes convictions at the moment of choice, eliminates hindsight bias, and lets you interrogate your past reasoning.**

Designed with an Apple-inspired editorial aesthetic: pure white, near-black, restrained typography, and generous whitespace. Zero SaaS clutter, zero decorative blobs.

---

## ✦ Core Philosophy

Traditional journals record what happened *after* the fact, vulnerable to hindsight bias and revisionist memory. **PAST SELF** introduces an immutable decision lifecycle:

$$\text{Write} \longrightarrow \text{Understand} \longrightarrow \text{Lock} \longrightarrow \text{Live} \longrightarrow \text{Return} \longrightarrow \text{Reflect}$$

1. **Write Naturally**: Capture the dilemma in freeform prose.
2. **Understand**: Deconstruct the decision into context, reasoning, baseline premises, considered alternatives, and prospective failure modes (pre-mortems).
3. **Lock**: Cryptographically seal the reasoning with a SHA-256 fingerprint. From this moment onward, original convictions are permanently frozen.
4. **Live**: Step away while real-world events unfold over weeks, months, or years.
5. **Return**: Interrogate your past self through verified primary sources. The AI reconstructs only what was recorded at lock time.
6. **Reflect**: Conduct honest retrospective outcome reviews. Distinguish **Decision Quality** from **Outcome Quality** and calibrate your probabilistic judgment.

---

## ✦ Epistemic Integrity

The Past Self intelligence layer enforces a strict tri-state epistemic model:

* **`RECORDED`**: Directly quotes verified text, explicit premises, and stated probabilities from the locked snapshot.
* **`AI_INTERPRETATION`**: Bounded analytical commentary, clearly demarcated so inferences are never confused with user statements.
* **`UNKNOWN`**: When asked about facts, circumstances, or events that were never documented, the system refuses to fabricate:
  > *"I don't have that recorded. At the time Decision #[num] was locked, you did not record any information regarding [topic]. To protect historical fidelity, I can only report facts you explicitly recorded."*

---

## ✦ Key Features

- **End-to-End Authentication**:
  - Secure email + password signup, login, and logout.
  - Persistent 7-day session store via HTTP-only, `sameSite: 'lax'` cookies.
  - Password hashing via OWASP-recommended `node:crypto.scryptSync` with 128-bit random salts and constant-time comparison (`timingSafeEqual`).
  - Password recovery is disabled pending verified delivery.
  - Next.js Edge Middleware route guards protecting `/dashboard`, `/decisions/*`, `/insights`, `/search`, and `/settings`.

- **Strict Cross-User Isolation**:
  - All database queries derive `user_id` strictly from the server-side session token (`WHERE user_id = ?`).
  - Cross-user reads and writes return strict `404 Not Found`.

- **Relational Database**:
  - SQLite with WAL mode (`PRAGMA journal_mode = WAL;`) and cascading foreign keys (`PRAGMA foreign_keys = ON;`).
  - 12 normalized tables: `users`, `sessions`, `password_resets`, `decisions`, `assumptions`, `alternatives`, `risks`, `predictions`, `outcomes`, `reviews`, `timeline_events`, `journal_messages`.

- **Prediction Calibration & Brier Score**:
  - Empirical calibration curve comparing stated confidence against verified reality.
  - Mathematical Brier score calculations:
    $$\text{Brier} = \frac{1}{N}\sum_{i=1}^N (p_i - o_i)^2$$
  - Calibration buckets (0–20%, 21–40%, 41–60%, 61–80%, 81–100%) tracking overconfidence and underconfidence.

- **Outcome Retrospectives & 2×2 Epistemic Matrix**:
  - Separates process quality from outcome luck (e.g. *Good Decision + Bad Outcome* vs. *Bad Decision + Good Outcome*).
  - Premise validation tracking (which baseline assumptions proved wrong).

- **Full-Text Server Search**:
  - Queries across titles, reasoning, assumptions, alternatives, predictions, and lessons.

---

## ✦ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router, Server Actions, Route Handlers, Edge Middleware)
- **Language**: TypeScript (Strict Mode)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with custom SF Pro typographic clamps and Apple design tokens
- **Database**: Relational SQLite (`node:sqlite`) with WAL mode / PostgreSQL ready
- **Icons**: [Lucide React](https://lucide.dev/)
- **Security**: Node Crypto `scrypt`, HTTP-only secure cookie sessions

---

## ✦ Getting Started

### 1. Prerequisites

- Node.js 22.13+ (Node 24 recommended)
- npm, pnpm, or yarn

### 2. Installation

```bash
git clone https://github.com/ABHINAND-KAVUNGAL/past-self.git
cd past-self
npm install
```

### 3. Environment Setup

```bash
cp .env.example .env.local
```

Default `.env.local`:
```bash
DATABASE_PATH="./past_self.db"
SESSION_SECRET="generate-a-secure-random-32-byte-hex-string"
AI_PROVIDER="local_heuristic"
```

### 4. Database Setup & Seeding

```bash
# Initialize schema and seed realistic demo decisions
npm run db:seed
```

Default demo credentials:
- **Email**: `demo@pastself.io`
- **Password**: `Password123!`

### 5. Running the Application

```bash
# Development server
npm run dev

# Production build and run
npm run build
npm run start
```

Visit [http://localhost:3000](http://localhost:3000).

---

## ✦ Verification & Testing

Run the automated integration test suite (17 end-to-end test cases):

```bash
node test-backend-suite.js
```

Tests verify:
1. Unauthenticated route rejection
2. Edge middleware redirects
3. Password hashing & credential validation
4. Session creation & cookie issuance
5. Decision creation and SHA-256 cryptographic locking
6. Grounded Past Self interrogation (`RECORDED` vs `UNKNOWN`)
7. Outcome retrospective recording and Brier calibration
8. Decision archiving
9. Aggregated dashboard metrics
10. Server-side search
11. Strict cross-user data isolation
12. Password recovery fails closed without exposing tokens
13. Server-side session invalidation on logout
14. Canonical route availability

---

## ✦ License

[MIT License](LICENSE). See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), and [ROADMAP.md](ROADMAP.md).
