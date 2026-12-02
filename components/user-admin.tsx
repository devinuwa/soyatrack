"use client";
import { useState } from "react";
import type { Company } from "@/lib/types";

const btn = "rounded-lg bg-[#176b45] text-white px-4 py-2.5 font-bold disabled:opacity-50";
const ghost = "rounded-lg bg-[#edf3ef] text-[#244b37] px-3 py-1.5 text-sm font-bold disabled:opacity-50";

async function postJson(url: string, method: string, payload: unknown) {
  const res = await fetch(url, {
    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

// Create a login from the dashboard: agent, admin, or a company login.
// The person signs in with the email and password set here.
export function AddLoginForm({ companies = [], defaultRole = "agent", lockRole = false }: {
  companies?: Company[]; defaultRole?: "agent" | "admin" | "company"; lockRole?: boolean;
}) {
  const [full_name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<string>(defaultRole);
  const [company_id, setCompanyId] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setDone(""); setBusy(true);
    try {
      await postJson("/api/admin/users", "POST", {
        full_name, email, phone, password, role, company_id: role === "company" ? company_id : null,
      });
      setDone(`Login created for ${full_name}. They can sign in now with ${email} and the password you set. The list below will refresh in a moment.`);
      setName(""); setEmail(""); setPhone(""); setPassword(""); setCompanyId("");
      // Reload so the new login appears in the list straight away —
      // a soft refresh did not reliably update the server-rendered lists.
      setTimeout(() => window.location.reload(), 1600);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  return (<form className="grid md:grid-cols-2 gap-3" onSubmit={submit}>
    <label>Full name<input value={full_name} onChange={e => setName(e.target.value)} placeholder="e.g. Musa Ibrahim" required /></label>
    <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" required /></label>
    <label>Phone number<input value={phone} onChange={e => setPhone(e.target.value)} placeholder="0803 000 0000" /></label>
    <label>Password<input type="text" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" required minLength={8} /></label>
    {!lockRole && <label>Role<select value={role} onChange={e => setRole(e.target.value)}>
      <option value="agent">Agent — records purchases in the field</option>
      <option value="admin">Admin — full access, like you</option>
      <option value="company">Company — sees only its own deliveries</option>
    </select></label>}
    {role === "company" && <label>Company<select value={company_id} onChange={e => setCompanyId(e.target.value)} required>
      <option value="">Select company</option>{companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select></label>}
    <div className="md:col-span-2 flex gap-2 items-center"><button className={btn} disabled={busy}>{busy ? "Creating…" : "Create login"}</button></div>
    {err && <p className="md:col-span-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">{err}</p>}
    {done && <p className="md:col-span-2 text-sm text-[#176b45] bg-[#eaf5ee] rounded-lg p-3">{done}</p>}
  </form>);
}

// Promote / demote one person. The button first turns into an inline
// "are you sure?" with Yes / Cancel, then calls the API. An inline confirm
// is used instead of a browser popup because popups are blocked or
// auto-dismissed in some browsers, which silently cancelled the action.
export function RoleButton({ userId, toRole, label, name }: {
  userId: string; toRole: "admin" | "agent"; label: string; name: string;
}) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  async function run() {
    setBusy(true);
    try {
      await postJson("/api/admin/users", "PATCH", { user_id: userId, role: toRole });
      window.location.reload();
    } catch (ex) {
      window.alert(ex instanceof Error ? ex.message : "Could not change the role.");
    } finally { setBusy(false); setConfirming(false); }
  }
  if (confirming) return (<span className="inline-flex items-center gap-1.5 flex-wrap justify-end">
    <span className="text-xs text-[#43544a] font-semibold">{toRole === "admin"
      ? `Make ${name} an admin? They will see and change everything, including money records.`
      : `Remove admin access from ${name}? They become an agent and only see their own purchases.`}</span>
    <button type="button" className="rounded-lg bg-[#176b45] text-white px-3 py-1.5 text-sm font-bold disabled:opacity-50" disabled={busy} onClick={run}>{busy ? "Working…" : "Yes"}</button>
    <button type="button" className={ghost} disabled={busy} onClick={() => setConfirming(false)}>Cancel</button>
  </span>);
  return <button type="button" className={ghost} onClick={() => setConfirming(true)}>{label}</button>;
}

// Remove a login completely. The person can no longer sign in.
export function RemoveLoginButton({ userId, name }: { userId: string; name: string }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  async function run() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user_id: userId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not remove the login.");
      window.location.reload();
    } catch (ex) {
      window.alert(ex instanceof Error ? ex.message : "Could not remove the login.");
    } finally { setBusy(false); setConfirming(false); }
  }
  if (confirming) return (<span className="inline-flex items-center gap-1.5 flex-wrap justify-end">
    <span className="text-xs text-red-700 font-semibold">Remove {name}&apos;s login for good? This cannot be undone.</span>
    <button type="button" className="rounded-lg bg-red-600 text-white px-3 py-1.5 text-sm font-bold disabled:opacity-50" disabled={busy} onClick={run}>{busy ? "Removing…" : "Yes, remove"}</button>
    <button type="button" className={ghost} disabled={busy} onClick={() => setConfirming(false)}>Cancel</button>
  </span>);
  return <button type="button" className="rounded-lg bg-red-50 text-red-700 px-3 py-1.5 text-sm font-bold" onClick={() => setConfirming(true)}>Remove login</button>;
}
