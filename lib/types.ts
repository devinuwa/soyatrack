export type Role = "admin" | "agent" | "company";
export interface Profile { id: string; role: Role; full_name: string; phone: string | null; company_id: string | null; }
export interface Company { id: string; name: string; contact_name: string | null; phone: string | null; email: string | null; address: string | null; created_at?: string; }
export interface Purchase { id: string; date: string; agent_id: string; farmer_name: string; location: string | null; tonnes: number; rate_per_tonne: number; total: number; ref: string | null; notes: string | null; created_at?: string; }
export interface Supply { id: string; date: string; company_id: string; tonnes: number; rate_per_tonne: number; total: number; invoice_ref: string | null; notes: string | null; created_at?: string; }
export interface Payment { id: string; amount: number; date: string; method: string | null; note: string | null; purchase_id?: string; supply_id?: string; }
export interface Expense { id: string; date: string; category: string; amount: number; payee: string | null; description: string | null; }
export interface StockAdjustment { id: string; date: string; tonnes: number; reason: string; note: string | null; }
