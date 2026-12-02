"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { monthLabel } from "@/lib/chart-data";
import { tonnesFmt } from "@/lib/format";

const tooltipStyle = { borderRadius: 12, border: "1px solid #e3eae5", boxShadow: "0 10px 30px -12px rgba(18,85,55,.25)", fontSize: 13 } as const;

export function TotalsChart({ data }: { data: { month: string; purchases: number; supplies: number }[] }) {
  if (!data.length) return <p className="text-sm text-[#6b7b72] p-4">No data yet — the chart appears once purchases and deliveries are recorded.</p>;
  const rows = data.map(d => ({ ...d, label: monthLabel(d.month), purchases: Math.round(d.purchases * 100) / 100, supplies: Math.round(d.supplies * 100) / 100 }));
  return (<div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={rows} barGap={3} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
    <CartesianGrid vertical={false} stroke="#e6eee9" />
    <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: "#e6eee9" }} tick={{ fill: "#6b7b72", fontSize: 12 }} />
    <YAxis tickLine={false} axisLine={false} tick={{ fill: "#6b7b72", fontSize: 12 }} />
    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f0f6f2" }} formatter={(v: unknown) => tonnesFmt(Number(v))} />
    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13 }} />
    <Bar dataKey="purchases" name="Bought (t)" fill="#176b45" radius={[6, 6, 0, 0]} animationDuration={900} maxBarSize={34} />
    <Bar dataKey="supplies" name="Supplied (t)" fill="#8fc1a5" radius={[6, 6, 0, 0]} animationDuration={900} maxBarSize={34} />
  </BarChart></ResponsiveContainer></div>);
}

const DONUT_COLOURS = ["#176b45", "#2e8b62", "#57ab7f", "#8fc1a5", "#c4dfd0", "#d9a441"];

export function AgentDonut({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((t, d) => t + d.value, 0);
  if (!data.length || total <= 0) return <p className="text-sm text-[#6b7b72] p-4">No purchases yet — agent shares appear here once buying starts.</p>;
  return (<div className="relative h-64 w-full"><ResponsiveContainer width="100%" height="100%"><PieChart>
    <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => tonnesFmt(Number(v))} />
    <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={3} cornerRadius={6} animationDuration={900} stroke="none">
      {data.map((d, i) => <Cell key={d.name} fill={DONUT_COLOURS[i % DONUT_COLOURS.length]} />)}
    </Pie>
  </PieChart></ResponsiveContainer>
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
      <div className="text-xl font-extrabold">{tonnesFmt(total)}</div>
      <div className="text-xs text-[#6b7b72]">total bought</div>
    </div>
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-1">
      {data.map((d, i) => <span key={d.name} className="inline-flex items-center gap-1.5 text-xs text-[#43544a]"><span className="w-2.5 h-2.5 rounded-full" style={{ background: DONUT_COLOURS[i % DONUT_COLOURS.length] }} />{d.name}</span>)}
    </div>
  </div>);
}
