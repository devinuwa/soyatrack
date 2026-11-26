export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money, tonnesFmt } from "@/lib/format";
import { sumPayments } from "@/lib/calculations";
import { KpiCard, SetupNotice, Empty } from "@/components/ui";
import { BottomNav, MobileHeader } from "@/components/nav";

export default async function AgentDashboard() {
  const d = await getAllData(); const me = d.profile?.id;
  const mine = d.purchases.filter(p => p.agent_id === me);
  const owed = mine.reduce((t, p) => t + (Number(p.total) - sumPayments(d.purchasePayments, "purchase_id", p.id)), 0);
  return (<div className="min-h-screen pb-20"><MobileHeader title="SoyaTrack — Agent" /><main className="p-4 max-w-3xl mx-auto space-y-4">
    <div><h1 className="text-xl font-extrabold">Hello{d.profile ? `, ${d.profile.full_name}` : ""}</h1><p className="text-sm text-[#6b7b72]">Your purchases and balances.</p></div>
    {!d.configured && <SetupNotice />}
    <div className="grid grid-cols-2 gap-3"><KpiCard label="My tonnes bought" value={tonnesFmt(mine.reduce((t,x)=>t+Number(x.tonnes),0))} /><KpiCard label="My purchases" value={String(mine.length)} /><KpiCard label="Value bought" value={money(mine.reduce((t,x)=>t+Number(x.total),0))} /><KpiCard label="Still owed to my farmers" value={money(owed)} accent /></div>
    <div className="bg-white rounded-2xl border p-4"><h2 className="font-bold mb-3">My recent purchases</h2>{mine.length ? <table className="w-full text-sm"><tbody>{mine.slice(0,5).map(p=>(<tr key={p.id} className="border-b last:border-0"><td className="py-2">{p.date}</td><td>{p.farmer_name}</td><td>{tonnesFmt(p.tonnes)}</td><td className="text-right">{money(p.total)}</td></tr>))}</tbody></table> : <Empty text="No purchases yet. Tap Purchases below to record your first buy." />}</div>
  </main><BottomNav /></div>);
}
