export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { dashboardTotals } from "@/lib/calculations";
import { money, tonnesFmt } from "@/lib/format";
import { KpiCard, SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";
import { TotalsChart } from "@/components/chart";
import { monthlyTotals } from "@/lib/chart-data";

export default async function AdminDashboard() {
  const d = await getAllData(); const t = dashboardTotals(d.purchases, d.supplies, d.purchasePayments, d.supplyPayments, d.expenses, d.adjustments);
  const agentName = (id: string) => d.profiles.find(p => p.id === id)?.full_name || "Agent";
  const companyName = (id: string) => d.companies.find(c => c.id === id)?.name || "Company";
  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0">
    <div><h1 className="text-2xl font-extrabold">Business overview</h1><p className="text-sm text-[#6b7b72]">Live totals from all records.</p></div>
    {!d.configured && <SetupNotice />}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <KpiCard label="Stock on hand" value={tonnesFmt(t.stock)} /><KpiCard label="Total bought" value={tonnesFmt(t.bought)} />
      <KpiCard label="Total supplied" value={tonnesFmt(t.supplied)} /><KpiCard label="True profit" value={money(t.profit)} accent />
      <KpiCard label="Sales revenue" value={money(t.revenue)} /><KpiCard label="Owed to farmers" value={money(t.owedToFarmers)} />
      <KpiCard label="Owed by companies" value={money(t.owedByCompanies)} /><KpiCard label="Other expenses" value={money(t.expenses)} />
    </div>
    <div className="bg-white rounded-2xl border p-4"><h2 className="font-bold mb-2">Purchases vs supplies (tonnes by month)</h2><TotalsChart data={monthlyTotals(d.purchases, d.supplies)} /></div>
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="bg-white rounded-2xl border p-4"><h2 className="font-bold mb-3">Recent purchases</h2>{d.purchases.length ? <table className="w-full text-sm"><tbody>{d.purchases.slice(0,5).map(p=>(<tr key={p.id} className="border-b last:border-0"><td className="py-2">{p.date}</td><td>{agentName(p.agent_id)}</td><td>{tonnesFmt(p.tonnes)}</td><td className="text-right">{money(p.total)}</td></tr>))}</tbody></table> : <Empty />}</div>
      <div className="bg-white rounded-2xl border p-4"><h2 className="font-bold mb-3">Recent deliveries</h2>{d.supplies.length ? <table className="w-full text-sm"><tbody>{d.supplies.slice(0,5).map(s=>(<tr key={s.id} className="border-b last:border-0"><td className="py-2">{s.date}</td><td>{companyName(s.company_id)}</td><td>{tonnesFmt(s.tonnes)}</td><td className="text-right">{money(s.total)}</td></tr>))}</tbody></table> : <Empty />}</div>
    </div>
  </div></Shell>);
}
