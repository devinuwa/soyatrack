"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LeafMark } from "@/components/dashboard";

const adminLinks = [["/admin","Dashboard"],["/admin/purchases","Purchases"],["/admin/supplies","Company supplies"],["/admin/expenses","Expenses"],["/admin/agents","Agents"],["/admin/companies","Companies"],["/admin/reports","Reports"]];
const companyLinks = [["/company","My deliveries"]];

export function Sidebar({ role }: { role: "admin" | "company" }) {
  const pathname = usePathname(); const router = useRouter();
  const links = role === "admin" ? adminLinks : companyLinks;
  async function logout() { const sb = createClient(); await sb?.auth.signOut(); router.push("/login"); }
  return (<aside className="hidden md:flex w-60 shrink-0 flex-col bg-[#176b45] text-white min-h-screen p-5 sticky top-0 h-screen">
    <div className="flex items-center gap-2.5"><span className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center"><LeafMark className="w-6 h-6" /></span><span className="text-xl font-extrabold">SoyaTrack</span></div><div className="text-xs opacity-80 mb-6 mt-1">{role === "admin" ? "Admin" : role === "company" ? "Company" : "Agent"} dashboard</div>
    <nav className="flex flex-col gap-1 flex-1">{links.map(([href,label]) => (<Link key={href} href={href} className={`rounded-lg px-3 py-2 text-sm font-semibold ${pathname===href?"bg-white text-[#176b45]":"hover:bg-white/15"}`}>{label}</Link>))}</nav>
    <button onClick={logout} className="rounded-lg bg-white/15 px-3 py-2 text-sm font-semibold text-left">Log out</button>
  </aside>);
}
export function MobileHeader({ title }: { title: string }) {
  const router = useRouter();
  async function logout() { const sb = createClient(); await sb?.auth.signOut(); router.push("/login"); }
  return (<div className="md:hidden flex items-center justify-between bg-[#176b45] text-white px-4 py-3"><span className="font-extrabold flex items-center gap-2"><LeafMark className="w-5 h-5" /> {title}</span><button onClick={logout} className="text-sm font-semibold">Log out</button></div>);
}
// Agent pages header: visible at every width, so agents on a desktop or
// laptop also get navigation and a Log out button (the mobile header and
// bottom nav are hidden on wide screens).
export function AgentHeader() {
  const pathname = usePathname(); const router = useRouter();
  async function logout() { const sb = createClient(); await sb?.auth.signOut(); router.push("/login"); }
  const links = [["/agent", "Home"], ["/agent/purchases", "Purchases"]];
  return (<header className="bg-[#176b45] text-white px-4 py-3 sticky top-0 z-20 shadow">
    <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
      <span className="font-extrabold flex items-center gap-2"><LeafMark className="w-5 h-5" /> SoyaTrack — Agent</span>
      <nav className="hidden md:flex items-center gap-1">{links.map(([href, label]) => (<Link key={href} href={href} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${pathname === href ? "bg-white text-[#176b45]" : "hover:bg-white/15"}`}>{label}</Link>))}</nav>
      <button onClick={logout} className="text-sm font-semibold bg-white/15 rounded-lg px-3 py-1.5">Log out</button>
    </div>
  </header>);
}
export function BottomNav() {
  const pathname = usePathname();
  const links = [["/agent","Home"],["/agent/purchases","Purchases"]];
  return (<nav className="fixed bottom-0 inset-x-0 bg-white border-t flex md:hidden z-10">{links.map(([href,label]) => (<Link key={href} href={href} className={`flex-1 text-center py-3 text-sm font-bold ${pathname===href?"text-[#176b45]":"text-[#6b7b72]"}`}>{label}</Link>))}</nav>);
}
export function Shell({ role, children }: { role: "admin" | "company"; children: React.ReactNode }) {
  return (<div className="flex min-h-screen"><Sidebar role={role} /><main className="flex-1 p-4 md:p-6 max-w-6xl mx-auto w-full"><MobileHeader title="SoyaTrack" />{children}</main></div>);
}
