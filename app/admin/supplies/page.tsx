export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money, tonnesFmt } from "@/lib/format";
import { sumPayments } from "@/lib/calculations";
import { SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";
import { SupplyForm, PaymentForm, DeleteButton } from "@/components/forms";

export default async function AdminSupplies() {
  const d = await getAllData(); const companyName = (id: string) => d.companies.find(c => c.id === id)?.name || "Company";
  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0">
    <h1 className="text-2xl font-extrabold">Company supplies</h1>{!d.configured && <SetupNotice />}
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-4">Record a delivery to a company</h2><SupplyForm companies={d.companies} /></div>
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-3">Supply register</h2>
    {d.supplies.length ? <div className="overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left text-[#6b7b72]"><th className="py-2">Date</th><th>Company</th><th>Tonnes</th><th>Invoice</th><th>Received</th><th>Balance</th><th></th></tr></thead><tbody>
      {d.supplies.map(s => { const rec = sumPayments(d.supplyPayments, "supply_id", s.id); return (<tr key={s.id} className="border-t align-top"><td className="py-3">{s.date}</td><td>{companyName(s.company_id)}</td><td>{tonnesFmt(s.tonnes)}</td><td>{money(s.total)}</td><td>{money(rec)}</td><td className="font-bold">{money(s.total - rec)}</td><td className="py-2 min-w-52"><PaymentForm kind="supply" id={s.id} /><div className="mt-1"><DeleteButton table="supplies" id={s.id} /></div></td></tr>); })}
    </tbody></table></div> : <Empty text="No deliveries yet. Record the first one above." />}
    </div></div></Shell>);
}
