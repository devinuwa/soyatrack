"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import type { Company, Profile } from "@/lib/types";

const today = () => new Date().toISOString().slice(0, 10);
const btn = "rounded-lg bg-[#176b45] text-white px-4 py-2.5 font-bold disabled:opacity-50";
const ghost = "rounded-lg bg-[#edf3ef] text-[#244b37] px-4 py-2.5 font-bold";

function useSubmit() {
  const router = useRouter(); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function run(fn: (sb: NonNullable<ReturnType<typeof createClient>>) => Promise<{ error: { message: string } | null }>) {
    const sb = createClient(); if (!sb) { setErr("Connect Supabase first — see the setup notice above."); return; }
    setBusy(true); setErr(""); const { error } = await fn(sb); setBusy(false);
    if (error) setErr(error.message); else router.refresh();
  }
  return { run, err, busy };
}
export function Err({ msg }: { msg: string }) { return msg ? <p className="text-sm text-red-700 bg-red-50 rounded-lg p-3">{msg}</p> : null; }

const purchaseSchema = z.object({ date: z.string().min(1), agent_id: z.string().optional(), farmer_name: z.string().min(1, "Farmer name is required"), location: z.string().optional(), tonnes: z.coerce.number().positive(), rate_per_tonne: z.coerce.number().min(0), paid: z.coerce.number().min(0).default(0), ref: z.string().optional(), notes: z.string().optional() });
type PurchaseVals = z.infer<typeof purchaseSchema>;
export function PurchaseForm({ agents = [], fixedAgentId }: { agents?: Profile[]; fixedAgentId?: string }) {
  const { run, err, busy } = useSubmit();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<PurchaseVals>({ resolver: zodResolver(purchaseSchema), defaultValues: { date: today(), paid: 0 } });
  return (<form className="grid md:grid-cols-2 gap-3" onSubmit={handleSubmit(async (v) => {
    const agent_id = fixedAgentId || v.agent_id; if (!agent_id) { alert("Select an agent first."); return; }
    await run(async (sb) => {
      const total = v.tonnes * v.rate_per_tonne; if (v.paid > total) { alert("Amount paid cannot be more than the purchase value."); return { error: null }; }
      const res = await sb.from("purchases").insert({ date: v.date, agent_id, farmer_name: v.farmer_name, location: v.location || null, tonnes: v.tonnes, rate_per_tonne: v.rate_per_tonne, ref: v.ref || null, notes: v.notes || null });
      if (res.error || !v.paid) { if (!res.error) reset({ date: today(), paid: 0 }); return res; }
      // Record the first payment against the newest purchase by this agent/farmer
      const { data } = await sb.from("purchases").select("id").eq("agent_id", agent_id).eq("farmer_name", v.farmer_name).order("created_at", { ascending: false }).limit(1).single();
      if (data) await sb.from("purchase_payments").insert({ purchase_id: data.id, amount: v.paid, date: v.date });
      reset({ date: today(), paid: 0 }); return { error: null };
    });
  })}>
    <label>Purchase date<input type="date" {...register("date")} /></label>
    {!fixedAgentId && <label>Agent<select {...register("agent_id")}><option value="">Select agent</option>{agents.filter(a=>a.role==="agent").map(a=><option key={a.id} value={a.id}>{a.full_name}</option>)}</select></label>}
    <label>Farmer / seller name<input {...register("farmer_name")} placeholder="Farmer or aggregator" /></label>
    <label>Location<input {...register("location")} placeholder="Village / market" /></label>
    <label>Quantity (tonnes)<input type="number" step="0.001" {...register("tonnes")} /></label>
    <label>Price per tonne (₦)<input type="number" step="0.01" {...register("rate_per_tonne")} /></label>
    <label>Amount paid now (₦)<input type="number" step="0.01" {...register("paid")} /></label>
    <label>Reference<input {...register("ref")} placeholder="Receipt / ticket number" /></label>
    <label className="md:col-span-2">Notes<input {...register("notes")} placeholder="Quality, moisture, deductions" /></label>
    {errors.farmer_name && <p className="text-sm text-red-700">{errors.farmer_name.message}</p>}
    <div className="md:col-span-2 flex gap-2"><button className={btn} disabled={busy}>Save purchase</button><button type="button" className={ghost} onClick={() => reset({ date: today(), paid: 0 })}>Clear</button></div><Err msg={err} />
  </form>);
}

const supplySchema = z.object({ date: z.string().min(1), company_id: z.string().min(1), tonnes: z.coerce.number().positive(), rate_per_tonne: z.coerce.number().min(0), received: z.coerce.number().min(0).default(0), invoice_ref: z.string().optional(), notes: z.string().optional() });
type SupplyVals = z.infer<typeof supplySchema>;
export function SupplyForm({ companies }: { companies: Company[] }) {
  const { run, err, busy } = useSubmit();
  const { register, handleSubmit, reset } = useForm<SupplyVals>({ resolver: zodResolver(supplySchema), defaultValues: { date: today(), received: 0 } });
  return (<form className="grid md:grid-cols-2 gap-3" onSubmit={handleSubmit(async (v) => {
    await run(async (sb) => {
      const total = v.tonnes * v.rate_per_tonne; if (v.received > total) { alert("Amount received cannot be more than the invoice value."); return { error: null }; }
      const res = await sb.from("supplies").insert({ date: v.date, company_id: v.company_id, tonnes: v.tonnes, rate_per_tonne: v.rate_per_tonne, invoice_ref: v.invoice_ref || null, notes: v.notes || null });
      if (res.error || !v.received) { if (!res.error) reset({ date: today(), received: 0 }); return res; }
      const { data } = await sb.from("supplies").select("id").eq("company_id", v.company_id).order("created_at", { ascending: false }).limit(1).single();
      if (data) await sb.from("supply_payments").insert({ supply_id: data.id, amount: v.received, date: v.date });
      reset({ date: today(), received: 0 }); return { error: null };
    });
  })}>
    <label>Delivery date<input type="date" {...register("date")} /></label>
    <label>Buying company<select {...register("company_id")}><option value="">Select company</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    <label>Quantity supplied (tonnes)<input type="number" step="0.001" {...register("tonnes")} /></label>
    <label>Selling price per tonne (₦)<input type="number" step="0.01" {...register("rate_per_tonne")} /></label>
    <label>Amount received now (₦)<input type="number" step="0.01" {...register("received")} /></label>
    <label>Invoice / waybill reference<input {...register("invoice_ref")} /></label>
    <label className="md:col-span-2">Notes<input {...register("notes")} placeholder="Truck, driver, quality" /></label>
    <div className="md:col-span-2"><button className={btn} disabled={busy}>Save delivery</button></div><Err msg={err} />
  </form>);
}

export function PaymentForm({ kind, id }: { kind: "purchase" | "supply"; id: string }) {
  const { run, err, busy } = useSubmit(); const [amount, setAmount] = useState("");
  return (<form className="flex gap-2 items-end" onSubmit={async (e) => { e.preventDefault();
    await run(async (sb) => kind === "purchase"
      ? sb.from("purchase_payments").insert({ purchase_id: id, amount: Number(amount), date: today() })
      : sb.from("supply_payments").insert({ supply_id: id, amount: Number(amount), date: today() }));
    setAmount(""); }}>
    <label className="flex-1">Record payment (₦)<input type="number" step="0.01" min="0.01" required value={amount} onChange={e=>setAmount(e.target.value)} /></label>
    <button className={ghost} disabled={busy}>Add</button><Err msg={err} /></form>);
}

export function DeleteButton({ table, id }: { table: string; id: string }) {
  const { run, busy } = useSubmit();
  return <button className="text-red-700 text-sm font-bold" disabled={busy} onClick={async () => { if (confirm("Delete this record? This cannot be undone.")) await run(async (sb) => sb.from(table).delete().eq("id", id)); }}>Delete</button>;
}

const expenseSchema = z.object({ date: z.string().min(1), category: z.string().min(1), amount: z.coerce.number().positive(), payee: z.string().optional(), description: z.string().optional() });
export function ExpenseForm() {
  const { run, err, busy } = useSubmit();
  const { register, handleSubmit, reset } = useForm<z.infer<typeof expenseSchema>>({ resolver: zodResolver(expenseSchema), defaultValues: { date: today(), category: "Transportation" } });
  return (<form className="grid md:grid-cols-2 gap-3" onSubmit={handleSubmit(async (v) => { await run(async (sb) => sb.from("expenses").insert({ ...v, payee: v.payee || null, description: v.description || null })); reset({ date: today(), category: "Transportation" }); })}>
    <label>Date<input type="date" {...register("date")} /></label>
    <label>Category<select {...register("category")}>{["Transportation","Loading / offloading","Agent commission","Warehouse","Staff / salaries","Repairs","Bank charges","Other"].map(c=><option key={c}>{c}</option>)}</select></label>
    <label>Amount (₦)<input type="number" step="0.01" {...register("amount")} /></label>
    <label>Paid to<input {...register("payee")} /></label>
    <label className="md:col-span-2">Description<input {...register("description")} /></label>
    <div className="md:col-span-2"><button className={btn} disabled={busy}>Save expense</button></div><Err msg={err} /></form>);
}

const companySchema = z.object({ name: z.string().min(1), contact_name: z.string().optional(), phone: z.string().optional(), email: z.string().optional(), address: z.string().optional() });
export function CompanyForm() {
  const { run, err, busy } = useSubmit();
  const { register, handleSubmit, reset } = useForm<z.infer<typeof companySchema>>({ resolver: zodResolver(companySchema) });
  return (<form className="grid md:grid-cols-2 gap-3" onSubmit={handleSubmit(async (v) => { await run(async (sb) => sb.from("companies").insert({ name: v.name, contact_name: v.contact_name || null, phone: v.phone || null, email: v.email || null, address: v.address || null })); reset(); })}>
    <label>Company name<input {...register("name")} /></label><label>Contact person<input {...register("contact_name")} /></label>
    <label>Phone<input {...register("phone")} /></label><label>Email<input {...register("email")} /></label>
    <label className="md:col-span-2">Address<input {...register("address")} /></label>
    <div className="md:col-span-2"><button className={btn} disabled={busy}>Add company</button></div><Err msg={err} /></form>);
}
