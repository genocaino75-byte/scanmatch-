import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type JobApplication = {
  id: string;
  job_title: string;
  company_name: string;
  status: 'to_apply' | 'applied' | 'interview';
  match_score: number;
  job_description: string | null;
  resume_text: string | null;
  cover_letter: string | null;
  created_at: string;
  updated_at: string;
};

export type ScanKeyword = {
  id: string;
  application_id: string;
  keyword: string;
  keyword_type: 'hard' | 'soft' | 'formatting';
  is_matched: boolean;
  suggestion: string | null;
};
