export type EvidenceSourceType = "official" | "management" | "news" | "analyst" | "sentiment";
export type EvidenceDocumentType = "filing" | "transcript" | "news" | "presentation" | "data";
export type EvidenceStatus = "pending" | "verified" | "rejected" | "expired";
export type ConfidenceLevel = "high" | "medium" | "low";

export interface Evidence {
  id: string;
  company_id: string;
  source_type: EvidenceSourceType;
  source_name: string;
  source_url: string | null;
  document_type: EvidenceDocumentType;
  document_date: string;
  title: string;
  raw_content: string | null;
  raw_storage_path: string | null;
  confidence: ConfidenceLevel;
  status: EvidenceStatus;
  verified_at: string | null;
  verified_by: string | null;
  version: number;
  parent_evidence_id: string | null;
  jurisdiction: string;
  expires_at: string | null;
  tags: string[];
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}
