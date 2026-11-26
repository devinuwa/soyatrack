export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money, tonnesFmt } from "@/lib/format";
import { sumPayments } from "@/lib/calculations";
import { SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";
import { PurchaseForm, PaymentForm, DeleteButton } from "@/components/forms";

export default async function AdminPurchases() {
  const d = await getAllData();
  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0">
    <h1 className="text-2xl font-extrabold">Purchases</h1>{!d.configured && <SetupNotice />}
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-4">Record a purchase from a farmer</h2><PurchaseForm agents={d.profiles} /></div>
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-3">Purchase register</h2>
    {d.purchases.length ? <div className="overflow-auto"><table className="w-full text-sm"><thead><tr className="text-left text-[#6b7b72]"><th className="py-2">Date</th><th>Farmer</th><th>Tonnes</th><th>Total</th><th>Paid</th><th>Balance</th><th></th></tr></thead><tbody>
      {d.purchases.map(p => { const paid = sumPayments(d.purchasePayments, "purchase_id", p.id); return (<tr key={p.id} className="border-t align-top"><td className="py-3">{p.date}</td><td>{p.farmer_name}<div className="text-xs text-[#6b7b72]">{p.location || ""}</div></td><td>{tonnesFmt(p.tonnes)}</td><td>{money(p.total)}</td><td>{money(paid)}</td><td className="font-bold">{money(p.total - paid)}</td><td className="py-2 min-w-52"><PaymentForm kind="purchase" id={p.id} /><div className="mt-1"><DeleteButton table="purchases" id={p.id} /></div></td></tr>); })}
    </tbody></table></div> : <Empty text="No purchases yet. Record the first one above." />}
    </div></div></Shell>);
}
