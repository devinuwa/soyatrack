"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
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
      setDone(`Login created for ${full_name}. They can sign in now with ${email} and the password you set.`);
      setName(""); setEmail(""); setPhone(""); setPassword(""); setCompanyId("");
      router.refresh();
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

// Promote / demote one person. Asks first, then calls the API.
export function RoleButton({ userId, toRole, label, name }: {
  userId: string; toRole: "admin" | "agent"; label: string; name: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function click() {
    const sure = window.confirm(
      toRole === "admin"
        ? `Make ${name} an admin? Admins can see and change everything, including money records.`
        : `Remove admin access from ${name}? They will become an agent and will only see their own purchases.`);
    if (!sure) return;
    setBusy(true);
    try {
      await postJson("/api/admin/users", "PATCH", { user_id: userId, role: toRole });
      router.refresh();
    } catch (ex) {
      window.alert(ex instanceof Error ? ex.message : "Could not change the role.");
    } finally { setBusy(false); }
  }
  return <button type="button" className={ghost} disabled={busy} onClick={click}>{busy ? "Working…" : label}</button>;
}

// Remove a login completely. The person can no longer sign in.
export function RemoveLoginButton({ userId, name }: { userId: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function click() {
    const sure = window.confirm(
      `Remove ${name}'s login completely? They will no longer be able to sign in. This cannot be undone.`);
    if (!sure) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user_id: userId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not remove the login.");
      router.refresh();
    } catch (ex) {
      window.alert(ex instanceof Error ? ex.message : "Could not remove the login.");
    } finally { setBusy(false); }
  }
  return <button type="button" className="rounded-lg bg-red-50 text-red-700 px-3 py-1.5 text-sm font-bold disabled:opacity-50" disabled={busy} onClick={click}>{busy ? "Removing…" : "Remove login"}</button>;
}
