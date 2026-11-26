"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
export function TotalsChart({ data }: { data: { month: string; purchases: number; supplies: number }[] }) {
  if (!data.length) return <p className="text-sm text-[#6b7b72] p-4">No data yet — the chart appears once purchases and deliveries are recorded.</p>;
  return (<div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data}><XAxis dataKey="month" /><YAxis /><Tooltip /><Legend /><Bar dataKey="purchases" name="Bought (t)" fill="#176b45" /><Bar dataKey="supplies" name="Supplied (t)" fill="#8fc1a5" /></BarChart></ResponsiveContainer></div>);
}
