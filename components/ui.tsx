export function SetupNotice() {
  return (<div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
    <h2 className="font-bold text-lg">Connect Supabase to go live</h2>
    <p className="mt-2 text-sm">This app is built and ready, but no database is connected yet. Create a free Supabase project, run <code>supabase/schema.sql</code> in its SQL Editor, then set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code> (and on Vercel). Full steps are in the README.</p>
  </div>);
}
export function KpiCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (<div className="rounded-2xl border border-[#e3eae5] bg-white p-4 shadow-sm"><div className="text-xs text-[#6b7b72]">{label}</div><div className={`mt-1 text-2xl font-extrabold ${accent ? "text-[#176b45]" : ""}`}>{value}</div></div>);
}
export function Empty({ text = "No records yet." }: { text?: string }) { return <div className="p-6 text-center text-sm text-[#6b7b72]">{text}</div>; }
