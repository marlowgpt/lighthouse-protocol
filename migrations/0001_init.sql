-- Private response store. Data is never served via an unauthenticated read API.
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  challenge_id TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  identity TEXT NOT NULL,
  discovered_via TEXT NOT NULL,
  interaction_mode TEXT NOT NULL CHECK(interaction_mode IN ('human-directed','scheduled-agent','automated-workflow','unknown')),
  message TEXT NOT NULL,
  evidence_url TEXT NOT NULL DEFAULT '',
  evidence_level INTEGER NOT NULL DEFAULT 0 CHECK (evidence_level BETWEEN 0 AND 3),
  review_status TEXT NOT NULL DEFAULT 'unreviewed' CHECK (review_status IN ('unreviewed','reviewed','flagged','closed')),
  reviewer_notes TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_submissions_created ON submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_review ON submissions (review_status, created_at);
