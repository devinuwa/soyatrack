export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money, tonnesFmt } from "@/lib/format";
import { sumPayments } from "@/lib/calculations";
import { SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";
import { CompanyForm, DeleteButton } from "@/components/forms";
import { AddLoginForm } from "@/components/user-admin";

export default async function AdminCompanies() {
  const d = await getAllData();
  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0"><h1 className="text-2xl font-extrabold">Companies</h1>{!d.configured && <SetupNotice />}
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-4">Add a buying company</h2><CompanyForm /></div>
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-3">Companies</h2>
    {d.companies.length ? <table className="w-full text-sm"><thead><tr className="text-left text-[#6b7b72]"><th className="py-2">Company</th><th>Contact</th><th>Phone</th><th>Supplied</th><th>Balance owed</th><th></th></tr></thead><tbody>
      {d.companies.map(c => { const mine = d.supplies.filter(s => s.company_id === c.id); const owed = mine.reduce((t,s)=>t+(Number(s.total)-sumPayments(d.supplyPayments,"supply_id",s.id)),0); return (<tr key={c.id} className="border-t"><td className="py-2 font-semibold">{c.name}</td><td>{c.contact_name || ""}</td><td>{c.phone || ""}</td><td>{tonnesFmt(mine.reduce((t,x)=>t+Number(x.tonnes),0))}</td><td>{money(owed)}</td><td><DeleteButton table="companies" id={c.id} /></td></tr>); })}
    </tbody></table> : <Empty text="No companies yet. Add the first one above." />}
    </div>
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-1">Company logins</h2>
    <p className="text-sm text-[#6b7b72] mb-4">Give a company its own login so they can sign in and see only their own deliveries and balance. First add the company above, then create its login here.</p>
    {d.companies.length ? <AddLoginForm companies={d.companies} defaultRole="company" lockRole /> : <Empty text="Add a company first, then its login can be created here." />}
    </div></div></Shell>);
}
