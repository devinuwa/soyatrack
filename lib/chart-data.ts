export function monthlyTotals(purchases: { date: string; tonnes: number }[], supplies: { date: string; tonnes: number }[]) {
  const map = new Map<string, { month: string; purchases: number; supplies: number }>();
  const add = (rows: typeof purchases, key: "purchases" | "supplies") => rows.forEach(r => { const m = r.date.slice(0, 7); const cur = map.get(m) || { month: m, purchases: 0, supplies: 0 }; cur[key] += Number(r.tonnes); map.set(m, cur); });
  add(purchases, "purchases"); add(supplies, "supplies");
  return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
}
