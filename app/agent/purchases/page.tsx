export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money, tonnesFmt } from "@/lib/format";
import { sumPayments } from "@/lib/calculations";
import { SetupNotice, Empty } from "@/components/ui";
import { BottomNav, MobileHeader } from "@/components/nav";
import { PurchaseForm, PaymentForm } from "@/components/forms";

export default async function AgentPurchases() {
  const d = await getAllData(); const me = d.profile?.id; const mine = d.purchases.filter(p => p.agent_id === me);
  return (<div className="min-h-screen pb-20"><MobileHeader title="SoyaTrack — Agent" /><main className="p-4 max-w-3xl mx-auto space-y-4">
    <h1 className="text-xl font-extrabold">Record a purchase</h1>{!d.configured && <SetupNotice />}
    <div className="bg-white rounded-2xl border p-4">{me ? <PurchaseForm fixedAgentId={me} /> : <Empty text="Log in as an agent to record purchases." />}</div>
    <div className="bg-white rounded-2xl border p-4"><h2 className="font-bold mb-3">My purchases</h2>
    {mine.length ? <div className="space-y-4">{mine.map(p => { const paid = sumPayments(d.purchasePayments, "purchase_id", p.id); return (<div key={p.id} className="border rounded-xl p-3"><div className="flex justify-between text-sm"><span className="font-bold">{p.farmer_name}</span><span>{p.date}</span></div><div className="text-sm text-[#6b7b72]">{tonnesFmt(p.tonnes)} · {money(p.total)} · Paid {money(paid)} · Balance <b className="text-[#17251e]">{money(p.total-paid)}</b></div><div className="mt-2"><PaymentForm kind="purchase" id={p.id} /></div></div>); })}</div> : <Empty />}
    </div></main><BottomNav /></div>);
}
