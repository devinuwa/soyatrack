export const dynamic = "force-dynamic";
import { getAllData } from "@/lib/data";
import { money } from "@/lib/format";
import { SetupNotice, Empty } from "@/components/ui";
import { Shell } from "@/components/nav";
import { ExpenseForm, DeleteButton } from "@/components/forms";

export default async function AdminExpenses() {
  const d = await getAllData();
  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0"><h1 className="text-2xl font-extrabold">Expenses</h1>{!d.configured && <SetupNotice />}
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-4">Record an expense</h2><ExpenseForm /></div>
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-3">Expense register — total {money(d.expenses.reduce((t,x)=>t+Number(x.amount),0))}</h2>
    {d.expenses.length ? <table className="w-full text-sm"><tbody>{d.expenses.map(e=>(<tr key={e.id} className="border-b last:border-0"><td className="py-2">{e.date}</td><td>{e.category}</td><td>{e.payee || ""}</td><td>{e.description || ""}</td><td className="text-right">{money(e.amount)}</td><td className="text-right"><DeleteButton table="expenses" id={e.id} /></td></tr>))}</tbody></table> : <Empty />}
    </div></div></Shell>);
}
