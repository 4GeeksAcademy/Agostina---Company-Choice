export interface CandidateInput {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  linkedin_url: string | null;
  cv_url: string | null;
  experience_years: number;
}

export interface Candidate extends CandidateInput {
  id: string;
  status: string;
  stage: string;
  notes_count: number;
  applied_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  record_id: string;
  content: string;
  created_at: string;
}

export interface CandidatePage {
  data: Candidate[];
  page: number;
  limit: number;
  total: number;
}

export interface NotePage {
  data: Note[];
  meta: { total: number };
}

export interface Filters {
  status?: string;
  stage?: string;
  search?: string;
}