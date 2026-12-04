-- BewerbFlow PostgreSQL Schema (EU Frankfurt / GDPR-ready)
-- Supports Candidate Vaults, OCR-parsed Certificates, AutoAzubi Lead Batches, and Application Bundles.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  password_hash TEXT,
  auth_provider TEXT NOT NULL DEFAULT 'credentials' CHECK (auth_provider IN ('credentials', 'google', 'demo')),
  google_sub TEXT UNIQUE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  plan TEXT NOT NULL DEFAULT 'starter' CHECK (plan IN ('starter', 'pro', 'coach')),
  locale TEXT NOT NULL DEFAULT 'de',
  daily_send_cap INTEGER NOT NULL DEFAULT 25,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS candidate_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  birth_date TEXT,
  birth_place TEXT,
  nationality TEXT,
  address TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  driving_license TEXT,
  target_profession TEXT NOT NULL,
  german_cert TEXT,
  vocational_diploma TEXT,
  active_continuation TEXT,
  internship TEXT,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  languages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vault_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('diploma', 'transcript', 'language_cert', 'internship', 'work_photo', 'portrait', 'other')),
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  storage_key TEXT NOT NULL,
  caption TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  include_in_bundle BOOLEAN NOT NULL DEFAULT TRUE,
  ocr_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  verified_by_user BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  company TEXT NOT NULL,
  job_title TEXT NOT NULL,
  email TEXT DEFAULT '',
  street TEXT DEFAULT '',
  plz TEXT DEFAULT '',
  city TEXT DEFAULT '',
  contact TEXT DEFAULT '',
  salutation TEXT NOT NULL DEFAULT 'Sehr geehrte Damen und Herren,',
  website TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  source_portal TEXT DEFAULT 'AutoAzubi',
  specialty_note TEXT DEFAULT '',
  extracted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES candidate_profiles(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'queued', 'sent', 'replied', 'interview', 'rejected')),
  custom_subject TEXT NOT NULL,
  custom_salutation TEXT NOT NULL,
  custom_paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
  custom_closing TEXT NOT NULL,
  bundle_storage_key TEXT,
  bundle_size_bytes INTEGER,
  scheduled_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  provider_message_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vault_docs_profile_order ON vault_documents(profile_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_leads_user_company ON leads(user_id, company);
CREATE INDEX IF NOT EXISTS idx_apps_status_scheduled ON applications(status, scheduled_at);
