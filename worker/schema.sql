-- ARCLIGHT-NEON — Cloudflare D1 Authoritative G Coin Ledger Schema (Priority #3)
-- Parameterized double-entry ledger ready for Cloudflare Worker + D1 deployment.

CREATE TABLE IF NOT EXISTS pilots (
  pilot_id TEXT PRIMARY KEY,
  callsign TEXT NOT NULL DEFAULT 'Vanguard',
  secret_hash TEXT,
  banked_g INTEGER NOT NULL DEFAULT 0 CHECK (banked_g >= 0),
  total_earned_g INTEGER NOT NULL DEFAULT 0 CHECK (total_earned_g >= 0),
  banks_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS gcoin_ledger (
  nonce TEXT PRIMARY KEY,
  pilot_id TEXT NOT NULL,
  entry_kind TEXT NOT NULL CHECK (entry_kind IN ('bank_claim', 'upgrade_spend', 'bounty_reward')),
  delta_g INTEGER NOT NULL,
  station_id TEXT,
  elapsed_sec REAL,
  max_speed_mps INTEGER,
  checkpoints_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (pilot_id) REFERENCES pilots(pilot_id)
);

CREATE TABLE IF NOT EXISTS pilot_upgrades (
  pilot_id TEXT NOT NULL,
  upgrade_id TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 0 CHECK (level >= 0 AND level <= 3),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (pilot_id, upgrade_id),
  FOREIGN KEY (pilot_id) REFERENCES pilots(pilot_id)
);

CREATE INDEX IF NOT EXISTS idx_ledger_pilot_created ON gcoin_ledger(pilot_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pilots_leaderboard ON pilots(total_earned_g DESC);
