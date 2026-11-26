export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money, tonnesFmt } from "@/lib/format";
import { SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";

export default async function AdminAgents() {
  const d = await getAllData(); const agents = d.profiles.filter(p => p.role === "agent");
  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0"><h1 className="text-2xl font-extrabold">Agents</h1>{!d.configured && <SetupNotice />}
    <div className="bg-white rounded-2xl border p-5"><p className="text-sm text-[#6b7b72] mb-4">Agent logins are created by an admin in Supabase Auth, then a profile row with role <b>agent</b> is added — see the README. Performance below is worked out from their purchases.</p>
    {agents.length ? <table className="w-full text-sm"><thead><tr className="text-left text-[#6b7b72]"><th className="py-2">Agent</th><th>Phone</th><th>Purchases</th><th>Tonnes bought</th><th>Purchase value</th></tr></thead><tbody>
      {agents.map(a => { const mine = d.purchases.filter(p => p.agent_id === a.id); return (<tr key={a.id} className="border-t"><td className="py-2 font-semibold">{a.full_name}</td><td>{a.phone || ""}</td><td>{mine.length}</td><td>{tonnesFmt(mine.reduce((t,x)=>t+Number(x.tonnes),0))}</td><td>{money(mine.reduce((t,x)=>t+Number(x.total),0))}</td></tr>); })}
    </tbody></table> : <Empty text="No agents yet. Create the first agent login following the README." />}
    </div></div></Shell>);
}
