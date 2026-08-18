export interface Portfolio {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface PortfolioCompany {
  id: string;
  portfolio_id: string;
  company_id: string;
  added_at: string;
  notes: string | null;
}

export interface ReasoningSession {
  id: string;
  company_id: string;
  triggered_by: string | null;
  evidence_ids: string[];
  doctrine_versions: string[];
  what_changed: string;
  why_it_matters: string;
  should_act: string;
  watch_next: string;
  thesis_intact: string;
  confidence: "high" | "medium" | "low";
  model_version: string;
  status: "draft" | "reviewed" | "published" | "superseded";
  published_at: string | null;
  created_at: string;
}
