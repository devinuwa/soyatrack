"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { SetupNotice } from "@/components/ui";
import { Shell } from "@/components/nav";

function downloadCsv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) { alert("No records to export yet."); return; }
  const keys = Object.keys(rows[0]);
  const csv = [keys.join(","), ...rows.map(r => keys.map(k => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `soyatrack-${name}.csv`; a.click(); URL.revokeObjectURL(a.href);
}
export default function ReportsPage() {
  const [data, setData] = useState<Record<string, Record<string, unknown>[]>>({}); const [configured, setConfigured] = useState(true);
  useEffect(() => { (async () => { const sb = createClient(); if (!sb) { setConfigured(false); return; }
    const tables = ["purchases","supplies","expenses","companies","purchase_payments","supply_payments"];
    const out: Record<string, Record<string, unknown>[]> = {};
    for (const t of tables) { const { data } = await sb.from(t).select("*"); out[t] = (data as Record<string, unknown>[]) || []; }
    setData(out); })(); }, []);
  return (<Shell role="admin"><div className="space-y-5 pt-4 md:pt-0"><h1 className="text-2xl font-extrabold">Reports</h1>{!configured && <SetupNotice />}
    <div className="bg-white rounded-2xl border p-5"><h2 className="font-bold mb-2">Download reports (CSV)</h2><p className="text-sm text-[#6b7b72] mb-4">Open these in Excel or Google Sheets for accounting and reconciliation.</p>
    <div className="flex flex-wrap gap-2">{Object.keys(data).length ? Object.entries(data).map(([name, rows]) => (<button key={name} onClick={() => downloadCsv(name, rows)} className="rounded-lg bg-[#176b45] text-white px-4 py-2.5 font-bold capitalize">{name.replaceAll("_"," ")} ({rows.length})</button>)) : <p className="text-sm text-[#6b7b72]">Loading…</p>}</div></div>
  </div></Shell>);
}
