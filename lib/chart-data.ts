export function monthlyTotals(purchases: { date: string; tonnes: number }[], supplies: { date: string; tonnes: number }[]) {
  const map = new Map<string, { month: string; purchases: number; supplies: number }>();
  const add = (rows: typeof purchases, key: "purchases" | "supplies") => rows.forEach(r => { const m = r.date.slice(0, 7); const cur = map.get(m) || { month: m, purchases: 0, supplies: 0 }; cur[key] += Number(r.tonnes); map.set(m, cur); });
  add(purchases, "purchases"); add(supplies, "supplies");
  return [...map.values()].sort((a, b) => a.month.localeCompare(b.month));
}

// "2026-11" -> "Nov 26"
export function monthLabel(m: string) {
  const d = new Date(m + "-02T00:00:00");
  return d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
}

export interface PeriodChange { current: number; previous: number; pct: number | null }

// Tonnes in the current calendar month vs the previous one, with % change.
// pct is null when there is no previous-month baseline to compare against.
export function tonnesChange(rows: { date: string; tonnes: number }[], now = new Date()): PeriodChange {
  const curKey = now.toISOString().slice(0, 7);
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevKey = prev.toISOString().slice(0, 7);
  let current = 0, previous = 0;
  rows.forEach(r => {
    const k = r.date.slice(0, 7);
    if (k === curKey) current += Number(r.tonnes);
    else if (k === prevKey) previous += Number(r.tonnes);
  });
  const pct = previous > 0 ? ((current - previous) / previous) * 100 : null;
  return { current, previous, pct };
}

// Tonnes bought per agent, biggest first, for the donut chart.
export function agentShares(purchases: { agent_id: string; tonnes: number }[], profiles: { id: string; full_name: string }[]) {
  const map = new Map<string, number>();
  purchases.forEach(p => map.set(p.agent_id, (map.get(p.agent_id) || 0) + Number(p.tonnes)));
  const name = (id: string) => profiles.find(p => p.id === id)?.full_name || "Agent";
  const rows = [...map.entries()].map(([id, value]) => ({ name: name(id), value: Math.round(value * 1000) / 1000 })).sort((a, b) => b.value - a.value);
  if (rows.length <= 5) return rows;
  const top = rows.slice(0, 5);
  const rest = rows.slice(5).reduce((t, r) => t + r.value, 0);
  return [...top, { name: "Others", value: Math.round(rest * 1000) / 1000 }];
}

// 0-100 percentage, safe against empty totals.
export function pctOf(part: number, whole: number) {
  if (!whole || whole <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((part / whole) * 100)));
}
