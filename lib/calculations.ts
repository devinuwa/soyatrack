import type { Purchase, Supply, Payment, Expense, StockAdjustment } from "./types";

/**
 * Pure, unit-testable calculations.
 *
 * PROFIT FIX vs the old offline MVP:
 * The MVP did profit = revenue - TOTAL purchase cost - expenses, so unsold
 * stock counted fully as cost and profit looked far worse than reality.
 * Here COGS (cost of goods sold) uses the WEIGHTED AVERAGE purchase cost:
 *   avgCostPerTonne = totalPurchaseValue / totalTonnesBought
 *   cogs = tonnesSupplied * avgCostPerTonne
 *   trueProfit = revenue - cogs - expenses
 * Unsold tonnes stay as stock value, not as a loss.
 */
export function totalTonnesBought(p: Purchase[]) { return p.reduce((t, x) => t + Number(x.tonnes), 0); }
export function totalTonnesSupplied(s: Supply[]) { return s.reduce((t, x) => t + Number(x.tonnes), 0); }
export function stockOnHand(p: Purchase[], s: Supply[], adj: StockAdjustment[] = []) {
  return totalTonnesBought(p) - totalTonnesSupplied(s) + adj.reduce((t, x) => t + Number(x.tonnes), 0);
}
export function weightedAverageCost(p: Purchase[]) {
  const t = totalTonnesBought(p); if (!t) return 0;
  return p.reduce((sum, x) => sum + Number(x.tonnes) * Number(x.rate_per_tonne), 0) / t;
}
export function costOfGoodsSold(p: Purchase[], s: Supply[]) { return totalTonnesSupplied(s) * weightedAverageCost(p); }
export function trueProfit(p: Purchase[], s: Supply[], e: Expense[]) {
  const revenue = s.reduce((t, x) => t + Number(x.total), 0);
  const expenses = e.reduce((t, x) => t + Number(x.amount), 0);
  return revenue - costOfGoodsSold(p, s) - expenses;
}
export function sumPayments(payments: Payment[], key: "purchase_id" | "supply_id", id: string) {
  return payments.filter((x) => x[key] === id).reduce((t, x) => t + Number(x.amount), 0);
}
export function owedToFarmers(p: Purchase[], payments: Payment[]) {
  return p.reduce((t, x) => t + (Number(x.total) - sumPayments(payments, "purchase_id", x.id)), 0);
}
export function owedByCompanies(s: Supply[], payments: Payment[]) {
  return s.reduce((t, x) => t + (Number(x.total) - sumPayments(payments, "supply_id", x.id)), 0);
}
export function dashboardTotals(p: Purchase[], s: Supply[], pp: Payment[], sp: Payment[], e: Expense[], adj: StockAdjustment[] = []) {
  return {
    bought: totalTonnesBought(p), supplied: totalTonnesSupplied(s), stock: stockOnHand(p, s, adj),
    purchaseValue: p.reduce((t, x) => t + Number(x.total), 0),
    revenue: s.reduce((t, x) => t + Number(x.total), 0),
    expenses: e.reduce((t, x) => t + Number(x.amount), 0),
    owedToFarmers: owedToFarmers(p, pp), owedByCompanies: owedByCompanies(s, sp),
    avgCost: weightedAverageCost(p), cogs: costOfGoodsSold(p, s), profit: trueProfit(p, s, e),
    stockValue: stockOnHand(p, s, adj) * weightedAverageCost(p),
  };
}
