-- PAST SELF Relational Database Schema

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  avatar TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 2. Sessions (Server-side Session Store)
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- 3. Password Reset Tokens
CREATE TABLE IF NOT EXISTS password_resets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_password_resets_token ON password_resets(token);

-- 4. Decisions
CREATE TABLE IF NOT EXISTS decisions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  context TEXT NOT NULL,
  reasoning TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('ACTIVE', 'LOCKED', 'REVIEWED', 'ARCHIVED')),
  category TEXT NOT NULL,
  decision_date TEXT NOT NULL,
  review_date TEXT NOT NULL,
  locked_at TEXT,
  immutable_hash TEXT,
  tags_json TEXT DEFAULT '[]',
  is_demo INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_decisions_user ON decisions(user_id);
CREATE INDEX IF NOT EXISTS idx_decisions_status ON decisions(status);
CREATE INDEX IF NOT EXISTS idx_decisions_review_date ON decisions(review_date);

-- 5. Assumptions
CREATE TABLE IF NOT EXISTS assumptions (
  id TEXT PRIMARY KEY,
  decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  confidence INTEGER NOT NULL CHECK(confidence >= 0 AND confidence <= 100),
  importance TEXT NOT NULL CHECK(importance IN ('critical', 'high', 'medium', 'low')),
  evidence TEXT,
  status TEXT DEFAULT 'untested' CHECK(status IN ('untested', 'validated', 'invalidated')),
  review_notes TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_assumptions_decision ON assumptions(decision_id);

-- 6. Alternatives
CREATE TABLE IF NOT EXISTS alternatives (
  id TEXT PRIMARY KEY,
  decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  rejection_reason TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_alternatives_decision ON alternatives(decision_id);

-- 7. Risks (Pre-Mortem & Identified Hazards)
CREATE TABLE IF NOT EXISTS risks (
  id TEXT PRIMARY KEY,
  decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  mitigation TEXT,
  severity TEXT DEFAULT 'medium',
  likelihood TEXT DEFAULT 'medium',
  is_pre_mortem INTEGER DEFAULT 1,
  materialized INTEGER DEFAULT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_risks_decision ON risks(decision_id);

-- 8. Predictions
CREATE TABLE IF NOT EXISTS predictions (
  id TEXT PRIMARY KEY,
  decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  confidence INTEGER NOT NULL CHECK(confidence >= 0 AND confidence <= 100),
  expected_date TEXT NOT NULL,
  expected_outcome TEXT NOT NULL,
  actual_outcome TEXT,
  was_correct INTEGER DEFAULT NULL,
  reviewed_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_predictions_decision ON predictions(decision_id);
CREATE INDEX IF NOT EXISTS idx_predictions_was_correct ON predictions(was_correct);

-- 9. Outcomes (Post-Review Reality)
CREATE TABLE IF NOT EXISTS outcomes (
  id TEXT PRIMARY KEY,
  decision_id TEXT UNIQUE NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  actual_result TEXT NOT NULL,
  unexpected_events TEXT,
  lessons TEXT NOT NULL,
  decision_quality_reflection TEXT,
  outcome_quality_assessment TEXT NOT NULL CHECK(outcome_quality_assessment IN ('favorable', 'unfavorable', 'mixed')),
  prediction_accuracy_rate REAL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_outcomes_decision ON outcomes(decision_id);

-- 10. Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  scheduled_for TEXT NOT NULL,
  completed_at TEXT,
  status TEXT NOT NULL CHECK(status IN ('SCHEDULED', 'COMPLETED', 'OVERDUE')),
  notes TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reviews_decision ON reviews(decision_id);

-- 11. Timeline Events
CREATE TABLE IF NOT EXISTS timeline_events (
  id TEXT PRIMARY KEY,
  decision_id TEXT NOT NULL REFERENCES decisions(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_timeline_decision ON timeline_events(decision_id);

-- 12. Journal Messages (Interrogations & Global Queries)
CREATE TABLE IF NOT EXISTS journal_messages (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  decision_id TEXT REFERENCES decisions(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK(role IN ('USER', 'ASSISTANT')),
  content TEXT NOT NULL,
  epistemic_type TEXT DEFAULT 'RECORDED',
  sources_json TEXT DEFAULT '[]',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_journal_user ON journal_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_journal_decision ON journal_messages(decision_id);
