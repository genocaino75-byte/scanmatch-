/*
# Initial Schema for ScanMatch AI

1. New Tables
- `job_applications` - tracks job applications in Kanban stages
  - id (uuid, primary key)
  - job_title (text, not null)
  - company_name (text, not null)
  - status (text, not null) - 'to_apply', 'applied', 'interview'
  - match_score (integer, default 0) - ATS match percentage
  - job_description (text, nullable)
  - resume_text (text, nullable)
  - created_at (timestamp)
  - updated_at (timestamp)

- `scan_keywords` - extracted keywords from scans
  - id (uuid, primary key)
  - application_id (uuid, foreign key to job_applications)
  - keyword (text, not null)
  - keyword_type (text, not null) - 'hard', 'soft', 'formatting'
  - is_matched (boolean, default false)
  - suggestion (text, nullable)
  - created_at (timestamp)

2. Security
- Enable RLS on all tables
- Allow anon + authenticated CRUD (single-tenant, no auth required)
*/

CREATE TABLE IF NOT EXISTS job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_title text NOT NULL,
  company_name text NOT NULL,
  status text NOT NULL DEFAULT 'to_apply' CHECK (status IN ('to_apply', 'applied', 'interview')),
  match_score integer NOT NULL DEFAULT 0,
  job_description text,
  resume_text text,
  cover_letter text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_applications" ON job_applications;
CREATE POLICY "anon_select_applications" ON job_applications FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_applications" ON job_applications;
CREATE POLICY "anon_insert_applications" ON job_applications FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_applications" ON job_applications;
CREATE POLICY "anon_update_applications" ON job_applications FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_applications" ON job_applications;
CREATE POLICY "anon_delete_applications" ON job_applications FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS scan_keywords (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES job_applications(id) ON DELETE CASCADE,
  keyword text NOT NULL,
  keyword_type text NOT NULL DEFAULT 'hard' CHECK (keyword_type IN ('hard', 'soft', 'formatting')),
  is_matched boolean NOT NULL DEFAULT false,
  suggestion text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scan_keywords ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_keywords" ON scan_keywords;
CREATE POLICY "anon_select_keywords" ON scan_keywords FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_keywords" ON scan_keywords;
CREATE POLICY "anon_insert_keywords" ON scan_keywords FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_keywords" ON scan_keywords;
CREATE POLICY "anon_update_keywords" ON scan_keywords FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_keywords" ON scan_keywords;
CREATE POLICY "anon_delete_keywords" ON scan_keywords FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_keywords_application ON scan_keywords(application_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON job_applications(status);