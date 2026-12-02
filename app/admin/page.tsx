export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { dashboardTotals, sumPayments } from "@/lib/calculations";
import { money, tonnesFmt } from "@/lib/format";
import { SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";
import { TotalsChart, AgentDonut } from "@/components/chart";
import { monthlyTotals, tonnesChange, agentShares, pctOf } from "@/lib/chart-data";
import { LeafMark, StatCard, ProgressRow, StatusPill, payStatus } from "@/components/dashboard";

export default async function AdminDashboard() {
  const d = await getAllData();
  const t = dashboardTotals(d.purchases, d.supplies, d.purchasePayments, d.supplyPayments, d.expenses, d.adjustments);
  const agentName = (id: string) => d.profiles.find(p => p.id === id)?.full_name || "Agent";
  const companyName = (id: string) => d.companies.find(c => c.id === id)?.name || "Company";
  const boughtChange = tonnesChange(d.purchases);
  const suppliedChange = tonnesChange(d.supplies);
  const unpaidPurchases = d.purchases.filter(p => sumPayments(d.purchasePayments, "purchase_id", p.id) < Number(p.total)).length;
  const unpaidSupplies = d.supplies.filter(s => sumPayments(d.supplyPayments, "supply_id", s.id) < Number(s.total)).length;
  const farmersPaidPct = pctOf(t.purchaseValue - t.owedToFarmers, t.purchaseValue);
  const companiesPaidPct = pctOf(t.revenue - t.owedByCompanies, t.revenue);
  const stockMovedPct = pctOf(t.supplied, t.bought);
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0">
    {/* Hero */}
    <div className="anim-in relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#176b45] via-[#145c3b] to-[#0c3d27] text-white p-6 md:p-7 shadow-lg">
      <LeafMark className="absolute -right-6 -top-8 w-48 h-48 text-white/10 rotate-12 pointer-events-none" />
      <LeafMark className="absolute right-32 -bottom-10 w-28 h-28 text-white/10 -rotate-45 pointer-events-none" />
      <div className="relative">
        <div className="flex items-center gap-2 text-white/85 text-sm font-semibold"><LeafMark className="w-5 h-5" /> SoyaTrack</div>
        <h1 className="mt-2 text-3xl font-extrabold">Business overview</h1>
        <p className="text-sm text-white/75">{today} · Live totals from all records.</p>
        <div className="mt-6 grid grid-cols-3 gap-4 max-w-xl">
          <div><div className="text-xs uppercase tracking-wide text-white/70 font-semibold">Stock on hand</div><div className="text-2xl font-extrabold mt-0.5">{tonnesFmt(t.stock)}</div><div className="text-xs text-white/70">{money(t.stockValue)} in stock</div></div>
          <div><div className="text-xs uppercase tracking-wide text-white/70 font-semibold">Bought this month</div><div className="text-2xl font-extrabold mt-0.5">{tonnesFmt(boughtChange.current)}</div><div className="text-xs text-white/70">{tonnesFmt(t.bought)} all time</div></div>
          <div><div className="text-xs uppercase tracking-wide text-white/70 font-semibold">True profit</div><div className="text-2xl font-extrabold mt-0.5">{money(t.profit)}</div><div className="text-xs text-white/70">{money(t.revenue)} revenue</div></div>
        </div>
      </div>
    </div>

    {!d.configured && <SetupNotice />}

    {/* Stat cards */}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard label="Bought this month" value={tonnesFmt(boughtChange.current)} change={boughtChange} delay={0} />
      <StatCard label="Supplied this month" value={tonnesFmt(suppliedChange.current)} change={suppliedChange} delay={70} />
      <StatCard label="Owed to farmers" value={money(t.owedToFarmers)} sub={unpaidPurchases ? `${unpaidPurchases} purchase${unpaidPurchases > 1 ? "s" : ""} not fully paid` : "All purchases paid"} delay={140} />
      <StatCard label="Owed by companies" value={money(t.owedByCompanies)} sub={unpaidSupplies ? `${unpaidSupplies} deliver${unpaidSupplies > 1 ? "ies" : "y"} not fully paid` : "All deliveries paid"} delay={210} />
    </div>

    {/* Charts */}
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="anim-in card-hover lg:col-span-2 bg-white rounded-3xl border border-[#e3eae5] p-5 shadow-sm" style={{ animationDelay: "120ms" }}>
        <div className="flex items-baseline justify-between"><h2 className="font-bold">Purchases vs supplies</h2><span className="text-xs text-[#6b7b72]">tonnes by month</span></div>
        <TotalsChart data={monthlyTotals(d.purchases, d.supplies)} />
      </div>
      <div className="anim-in card-hover bg-white rounded-3xl border border-[#e3eae5] p-5 shadow-sm" style={{ animationDelay: "190ms" }}>
        <div className="flex items-baseline justify-between"><h2 className="font-bold">Bought by agent</h2><span className="text-xs text-[#6b7b72]">share of tonnes</span></div>
        <AgentDonut data={agentShares(d.purchases, d.profiles)} />
      </div>
    </div>

    {/* Progress */}
    <div className="anim-in card-hover bg-white rounded-3xl border border-[#e3eae5] p-5 shadow-sm" style={{ animationDelay: "240ms" }}>
      <h2 className="font-bold mb-4">How the business is moving</h2>
      <div className="grid md:grid-cols-3 gap-6">
        <ProgressRow label="Stock supplied" pct={stockMovedPct} detail={`${tonnesFmt(t.supplied)} of ${tonnesFmt(t.bought)} bought has gone to companies`} />
        <ProgressRow label="Farmers paid" pct={farmersPaidPct} detail={`${money(t.purchaseValue - t.owedToFarmers)} paid of ${money(t.purchaseValue)} owed to farmers`} colour="#2e8b62" />
        <ProgressRow label="Companies paid" pct={companiesPaidPct} detail={`${money(t.revenue - t.owedByCompanies)} received of ${money(t.revenue)} billed to companies`} colour="#d9a441" />
      </div>
    </div>

    {/* Recent activity */}
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="anim-in bg-white rounded-3xl border border-[#e3eae5] p-5 shadow-sm" style={{ animationDelay: "300ms" }}>
        <h2 className="font-bold mb-3">Recent purchases</h2>
        {d.purchases.length ? <div className="space-y-2.5">{d.purchases.slice(0, 5).map(p => {
          const paid = sumPayments(d.purchasePayments, "purchase_id", p.id);
          return (<div key={p.id} className="flex items-center gap-3 rounded-2xl bg-[#f7faf8] border border-[#e8efea] px-4 py-3">
            <div className="w-9 h-9 rounded-xl bg-[#e8f4ed] text-[#176b45] flex items-center justify-center shrink-0"><LeafMark className="w-5 h-5" /></div>
            <div className="flex-1 min-w-0"><div className="font-semibold text-sm truncate">{p.farmer_name}</div><div className="text-xs text-[#6b7b72]">{p.date} · {agentName(p.agent_id)} · {tonnesFmt(p.tonnes)}</div></div>
            <div className="text-right"><div className="font-bold text-sm">{money(p.total)}</div><StatusPill status={payStatus(Number(p.total), paid)} kind="purchase" /></div>
          </div>);
        })}</div> : <Empty />}
      </div>
      <div className="anim-in bg-white rounded-3xl border border-[#e3eae5] p-5 shadow-sm" style={{ animationDelay: "370ms" }}>
        <h2 className="font-bold mb-3">Recent deliveries</h2>
        {d.supplies.length ? <div className="space-y-2.5">{d.supplies.slice(0, 5).map(s => {
          const paid = sumPayments(d.supplyPayments, "supply_id", s.id);
          return (<div key={s.id} className="flex items-center gap-3 rounded-2xl bg-[#f7faf8] border border-[#e8efea] px-4 py-3">
            <div className="w-9 h-9 rounded-xl bg-[#fdf3e0] text-[#b57f1f] flex items-center justify-center shrink-0"><LeafMark className="w-5 h-5" /></div>
            <div className="flex-1 min-w-0"><div className="font-semibold text-sm truncate">{companyName(s.company_id)}</div><div className="text-xs text-[#6b7b72]">{s.date} · {tonnesFmt(s.tonnes)}</div></div>
            <div className="text-right"><div className="font-bold text-sm">{money(s.total)}</div><StatusPill status={payStatus(Number(s.total), paid)} kind="supply" /></div>
          </div>);
        })}</div> : <Empty />}
      </div>
    </div>
  </div></Shell>);
}
