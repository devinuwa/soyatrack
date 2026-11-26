import { createClient } from "./supabase/server";
import type { Profile, Purchase, Supply, Payment, Expense, StockAdjustment, Company } from "./types";

export interface AllData { profile: Profile | null; purchases: Purchase[]; supplies: Supply[]; purchasePayments: Payment[]; supplyPayments: Payment[]; expenses: Expense[]; adjustments: StockAdjustment[]; companies: Company[]; profiles: Profile[]; configured: boolean; }

export async function getCurrentProfile(): Promise<{ profile: Profile | null; configured: boolean }> {
  const supabase = await createClient();
  if (!supabase) return { profile: null, configured: false };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { profile: null, configured: true };
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return { profile: (data as Profile) || null, configured: true };
}

export async function getAllData(): Promise<AllData> {
  const empty: AllData = { profile: null, purchases: [], supplies: [], purchasePayments: [], supplyPayments: [], expenses: [], adjustments: [], companies: [], profiles: [], configured: false };
  const supabase = await createClient();
  if (!supabase) return empty;
  const { profile } = await getCurrentProfile();
  const [purchases, supplies, pp, sp, expenses, adj, companies, profiles] = await Promise.all([
    supabase.from("purchases").select("*").order("date", { ascending: false }),
    supabase.from("supplies").select("*").order("date", { ascending: false }),
    supabase.from("purchase_payments").select("*").order("date", { ascending: false }),
    supabase.from("supply_payments").select("*").order("date", { ascending: false }),
    supabase.from("expenses").select("*").order("date", { ascending: false }),
    supabase.from("stock_adjustments").select("*").order("date", { ascending: false }),
    supabase.from("companies").select("*").order("name"),
    supabase.from("profiles").select("*").order("full_name"),
  ]);
  return { profile, configured: true, purchases: (purchases.data as Purchase[]) || [], supplies: (supplies.data as Supply[]) || [], purchasePayments: (pp.data as Payment[]) || [], supplyPayments: (sp.data as Payment[]) || [], expenses: (expenses.data as Expense[]) || [], adjustments: (adj.data as StockAdjustment[]) || [], companies: (companies.data as Company[]) || [], profiles: (profiles.data as Profile[]) || [] };
}
export function homeForRole(role?: string | null) { return role === "admin" ? "/admin" : role === "agent" ? "/agent" : role === "company" ? "/company" : "/login"; }
