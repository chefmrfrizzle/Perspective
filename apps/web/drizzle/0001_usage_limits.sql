CREATE TABLE IF NOT EXISTS usage_windows (
  user_hash TEXT NOT NULL,
  window_kind TEXT NOT NULL,
  window_key TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  reserved_micro_usd INTEGER NOT NULL DEFAULT 0,
  actual_micro_usd INTEGER NOT NULL DEFAULT 0,
  input_chars INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_hash, window_kind, window_key)
);

CREATE INDEX IF NOT EXISTS idx_usage_windows_updated_at
ON usage_windows(updated_at);

PRAGMA optimize;
