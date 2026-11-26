"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { SetupNotice } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter(); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); const sb = createClient(); if (!sb) return;
    setBusy(true); setErr("");
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error || !data.user) { setErr(error?.message || "Could not log in."); setBusy(false); return; }
    const { data: profile } = await sb.from("profiles").select("role").eq("id", data.user.id).single();
    const role = profile?.role as string | undefined;
    router.push(role === "admin" ? "/admin" : role === "agent" ? "/agent" : role === "company" ? "/company" : "/login");
    router.refresh();
  }
  return (<main className="min-h-screen flex items-center justify-center p-4"><div className="w-full max-w-md space-y-4">
    <div className="text-center"><div className="text-3xl font-extrabold text-[#176b45]">🌱 SoyaTrack</div><p className="text-sm text-[#6b7b72] mt-1">Soybean purchase · stock · company supply · finance</p></div>
    {!isSupabaseConfigured ? <SetupNotice /> : (
      <form onSubmit={submit} className="bg-white rounded-2xl border p-6 space-y-4 shadow-sm">
        <label className="block">Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
        <label className="block">Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} /></label>
        {err && <p className="text-sm text-red-700 bg-red-50 rounded-lg p-3">{err}</p>}
        <button className="w-full rounded-lg bg-[#176b45] text-white py-3 font-bold disabled:opacity-50" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
        <p className="text-xs text-center text-[#6b7b72]">Accounts are created by your admin. Ask your admin if you need a login.</p>
      </form>)}
  </div></main>);
}
