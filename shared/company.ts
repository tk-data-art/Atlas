export interface Company {
  id: string;
  symbol: string;
  name: string;
  exchange: "NSE" | "BSE";
  sector: string | null;
  isin: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}
