-- ============================================================
-- 🐾 Paws-Check — Supabase Database Schema
-- ============================================================
-- Run this in your Supabase SQL Editor (https://app.supabase.com)
-- Go to: SQL Editor → New Query → Paste this → Click "Run"
-- ============================================================


-- ============================================================
-- 1. PETS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS pets (
  id            TEXT PRIMARY KEY DEFAULT ('pet_' || gen_random_uuid()::text),
  name          TEXT NOT NULL,
  species       TEXT NOT NULL CHECK (species IN ('Dog', 'Cat')),
  breed         TEXT NOT NULL DEFAULT 'Mixed Breed',
  age           INTEGER NOT NULL DEFAULT 1,
  history       TEXT DEFAULT '',
  avatar        TEXT DEFAULT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-update timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER pets_updated_at
  BEFORE UPDATE ON pets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- 2. HEALTH LOGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS health_logs (
  id                  TEXT PRIMARY KEY DEFAULT ('log_' || gen_random_uuid()::text),
  pet_id              TEXT NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
  risk_score          INTEGER NOT NULL DEFAULT 0,
  status              TEXT NOT NULL CHECK (status IN ('Healthy', 'Monitor', 'Urgent', 'Uncertain')),
  condition           TEXT DEFAULT '',
  confidence          REAL DEFAULT 0.0,
  detected_symptoms   JSONB DEFAULT '[]'::jsonb,
  explanation         TEXT DEFAULT '',
  recommendation      TEXT DEFAULT '',
  home_care_advice    TEXT DEFAULT NULL,
  timestamp           BIGINT NOT NULL DEFAULT (EXTRACT(EPOCH FROM now()) * 1000)::BIGINT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_health_logs_pet_id ON health_logs(pet_id);
CREATE INDEX idx_health_logs_timestamp ON health_logs(timestamp DESC);


-- ============================================================
-- 3. JOURNAL ENTRIES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS journal_entries (
  id            TEXT PRIMARY KEY DEFAULT ('journal_' || gen_random_uuid()::text),
  pet_id        TEXT REFERENCES pets(id) ON DELETE SET NULL,
  date          TIMESTAMPTZ NOT NULL DEFAULT now(),
  appetite      TEXT NOT NULL CHECK (appetite IN ('Normal', 'Low', 'None')),
  energy        TEXT NOT NULL CHECK (energy IN ('High', 'Normal', 'Lethargic')),
  stool         TEXT NOT NULL CHECK (stool IN ('Normal', 'Soft', 'Diarrhea', 'Constipated')),
  notes         TEXT DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_journal_pet_id ON journal_entries(pet_id);
CREATE INDEX idx_journal_date ON journal_entries(date DESC);


-- ============================================================
-- 4. PREFERRED VET CLINICS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS preferred_clinics (
  id            TEXT PRIMARY KEY DEFAULT 'preferred_clinic_1',
  name          TEXT NOT NULL,
  phone         TEXT NOT NULL,
  address       TEXT NOT NULL,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- ============================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================
-- Enable RLS on all tables
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE preferred_clinics ENABLE ROW LEVEL SECURITY;

-- For this demo, allow full access when using the anon key.
-- In production, restrict these with auth.uid() checks.

CREATE POLICY "Allow full access to pets"
  ON pets FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow full access to health_logs"
  ON health_logs FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow full access to journal_entries"
  ON journal_entries FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow full access to preferred_clinics"
  ON preferred_clinics FOR ALL
  USING (true)
  WITH CHECK (true);


-- ============================================================
-- 6. SEED DATA (Optional)
-- ============================================================
INSERT INTO pets (id, name, species, breed, age, history, avatar)
VALUES (
  'pet_1',
  'Max',
  'Dog',
  'Pug',
  3,
  'Healthy, up to date on vaccinations. No known allergies.',
  'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&q=80&w=400'
) ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- Done! Your database is ready for Paws-Check 🐾
-- ============================================================
