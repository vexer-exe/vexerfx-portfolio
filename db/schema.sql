-- VEXERFX Portfolio Database Schema (Neon Serverless Postgres)

CREATE TABLE IF NOT EXISTS site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  theme JSONB NOT NULL,
  videos JSONB NOT NULL DEFAULT '{}'::jsonb,
  extra_works JSONB NOT NULL DEFAULT '[]'::jsonb,
  invoices JSONB NOT NULL DEFAULT '[]'::jsonb,
  deliveries JSONB NOT NULL DEFAULT '[]'::jsonb,
  upi_id TEXT NOT NULL DEFAULT 'vexerfx@upi',
  available_for_work BOOLEAN NOT NULL DEFAULT true,
  status_text TEXT NOT NULL DEFAULT 'Currently High on Creativity',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT DEFAULT '',
  services TEXT[] NOT NULL DEFAULT '{}',
  preferred_date TEXT DEFAULT '',
  about TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
