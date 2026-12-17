-- VetIntake Pro: Cloudflare D1 Live Clinic Queue Upgrade Schema
-- Designed for minimal PII retention with automatic 48-hour expiration purge.

CREATE TABLE IF NOT EXISTS clinics (
  clinic_id TEXT PRIMARY KEY,
  clinic_name TEXT NOT NULL,
  clinic_phone TEXT NOT NULL DEFAULT '',
  staff_pin_hash TEXT NOT NULL,
  kiosk_lock_enabled INTEGER NOT NULL DEFAULT 1,
  kiosk_reset_seconds INTEGER NOT NULL DEFAULT 8,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS intake_submissions (
  id TEXT PRIMARY KEY,
  clinic_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('new', 'reviewed', 'archived')) DEFAULT 'new',
  has_red_flag INTEGER NOT NULL DEFAULT 0,
  pet_name TEXT NOT NULL,
  owner_last_name TEXT DEFAULT '',
  species TEXT NOT NULL CHECK (species IN ('dog', 'cat')),
  preferred_language TEXT NOT NULL CHECK (preferred_language IN ('en', 'es')) DEFAULT 'en',
  payload_json TEXT NOT NULL,
  FOREIGN KEY (clinic_id) REFERENCES clinics(clinic_id) ON DELETE CASCADE
);

-- Fast inbox sorting: clinic + active status + red flag priority + newest first
CREATE INDEX IF NOT EXISTS idx_intakes_clinic_status_priority
  ON intake_submissions (clinic_id, status, has_red_flag DESC, created_at DESC);

-- Indexed 48-hour auto-purge sweep (run via Cloudflare Cron Trigger: DELETE FROM intake_submissions WHERE expires_at <= datetime('now'))
CREATE INDEX IF NOT EXISTS idx_intakes_expires_at
  ON intake_submissions (expires_at);
