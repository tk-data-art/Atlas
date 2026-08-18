export type AttentionState = "ignore" | "monitor" | "review" | "reassess" | "immediate";

export interface AttentionStateRecord {
  id: string;
  company_id: string;
  reasoning_session_id: string;
  state: AttentionState;
  rationale: string;
  triggered_at: string;
}

export interface Watchpoint {
  id: string;
  company_id: string;
  reasoning_session_id: string | null;
  description: string;
  category: "metric" | "event" | "risk" | "opportunity";
  frequency: string | null;
  threshold: Record<string, unknown> | null;
  priority: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
