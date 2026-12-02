export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money, tonnesFmt } from "@/lib/format";
import { SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";
import { AddLoginForm, RoleButton, RemoveLoginButton } from "@/components/user-admin";
import { isLoginCreationEnabled } from "@/lib/supabase/admin";

export default async function AdminAgents() {
  const d = await getAllData();
  const agents = d.profiles.filter(p => p.role === "agent");
  const admins = d.profiles.filter(p => p.role === "admin");
  const me = d.profile?.id;
  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0"><h1 className="text-2xl font-extrabold">Agents &amp; logins</h1>{!d.configured && <SetupNotice />}
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-1">Add a login</h2>
    <p className="text-sm text-[#6b7b72] mb-4">Create a login here and give the person their email and password. Agents record purchases from the field. Admins can see and change everything, just like you. You can also create a company login here, or from the Companies page.</p>
    {!isLoginCreationEnabled && <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">Adding logins from this page is not switched on yet. One server setting is still needed in the hosting account — ask your developer to add the Supabase service role key.</p>}
    <AddLoginForm companies={d.companies} defaultRole="agent" /></div>

    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-1">Agents</h2>
    <p className="text-sm text-[#6b7b72] mb-4">Performance is worked out from each agent&apos;s purchases.</p>
    {agents.length ? <table className="w-full text-sm"><thead><tr className="text-left text-[#6b7b72]"><th className="py-2">Agent</th><th>Phone</th><th>Purchases</th><th>Tonnes bought</th><th>Purchase value</th><th></th></tr></thead><tbody>
      {agents.map(a => { const mine = d.purchases.filter(p => p.agent_id === a.id); return (<tr key={a.id} className="border-t"><td className="py-2 font-semibold">{a.full_name}</td><td>{a.phone || ""}</td><td>{mine.length}</td><td>{tonnesFmt(mine.reduce((t,x)=>t+Number(x.tonnes),0))}</td><td>{money(mine.reduce((t,x)=>t+Number(x.total),0))}</td><td className="text-right"><span className="inline-flex gap-2"><RoleButton userId={a.id} toRole="admin" label="Make admin" name={a.full_name} /><RemoveLoginButton userId={a.id} name={a.full_name} /></span></td></tr>); })}
    </tbody></table> : <Empty text="No agents yet. Create the first agent login above." />}
    </div>

    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-1">Admins</h2>
    <p className="text-sm text-[#6b7b72] mb-4">Admins have full access to every record. Only add people you trust with the whole business.</p>
    {admins.length ? <table className="w-full text-sm"><thead><tr className="text-left text-[#6b7b72]"><th className="py-2">Admin</th><th>Phone</th><th></th></tr></thead><tbody>
      {admins.map(a => (<tr key={a.id} className="border-t"><td className="py-2 font-semibold">{a.full_name}{a.id === me ? " (you)" : ""}</td><td>{a.phone || ""}</td><td className="text-right">{a.id !== me && <span className="inline-flex gap-2"><RoleButton userId={a.id} toRole="agent" label="Make agent" name={a.full_name} /><RemoveLoginButton userId={a.id} name={a.full_name} /></span>}</td></tr>))}
    </tbody></table> : <Empty text="No admins found." />}
    </div></div></Shell>);
}
