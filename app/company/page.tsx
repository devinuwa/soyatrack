export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money, tonnesFmt } from "@/lib/format";
import { sumPayments } from "@/lib/calculations";
import { KpiCard, SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";

export default async function CompanyDashboard() {
  const d = await getAllData(); const cid = d.profile?.company_id;
  const mine = d.supplies.filter(s => s.company_id === cid);
  const invoiced = mine.reduce((t, x) => t + Number(x.total), 0);
  const paid = mine.reduce((t, s) => t + sumPayments(d.supplyPayments, "supply_id", s.id), 0);
  const company = d.companies.find(c => c.id === cid);
  return (<Shell role="company"><div className="space-y-5 pt-4 md:pt-0">
    <div><h1 className="text-2xl font-extrabold">{company?.name || "My deliveries"}</h1><p className="text-sm text-[#6b7b72]">Deliveries, invoices and payments for your company.</p></div>
    {!d.configured && <SetupNotice />}
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3"><KpiCard label="Tonnes received" value={tonnesFmt(mine.reduce((t,x)=>t+Number(x.tonnes),0))} /><KpiCard label="Total invoiced" value={money(invoiced)} /><KpiCard label="Paid" value={money(paid)} /><KpiCard label="Balance outstanding" value={money(invoiced - paid)} accent /></div>
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-3">Statement</h2>
    {mine.length ? <div className="overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left text-[#6b7b72]"><th className="py-2">Date</th><th>Invoice ref</th><th>Tonnes</th><th>Rate</th><th>Invoice</th><th>Paid</th><th>Balance</th></tr></thead><tbody>
      {mine.map(s => { const p = sumPayments(d.supplyPayments, "supply_id", s.id); return (<tr key={s.id} className="border-t"><td className="py-2">{s.date}</td><td>{s.invoice_ref || "—"}</td><td>{tonnesFmt(s.tonnes)}</td><td>{money(s.rate_per_tonne)}</td><td>{money(s.total)}</td><td>{money(p)}</td><td className="font-bold">{money(s.total - p)}</td></tr>); })}
    </tbody></table></div> : <Empty text="No deliveries recorded for your company yet." />}
    </div></div></Shell>);
}
