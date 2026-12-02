import type { PeriodChange } from "@/lib/chart-data";

// Soya trifoliate leaf mark — three leaflets on one stem, drawn in the
// current text colour so it sits on green or white backgrounds.
export function LeafMark({ className = "w-6 h-6" }: { className?: string }) {
  return (<svg viewBox="0 0 48 48" fill="currentColor" className={className} aria-hidden="true">
    <path d="M24 3c-6.5 6-9.5 13.5 0 24 9.5-10.5 6.5-18 0-24z" />
    <path d="M6.5 13.5C4 21 6 28.5 17 31c1-11-4.5-15.5-10.5-17.5z" opacity=".72" />
    <path d="M41.5 13.5C44 21 42 28.5 31 31c-1-11 4.5-15.5 10.5-17.5z" opacity=".72" />
    <path d="M23 30c-.6 5-2.3 9.3-5.5 13.4-.7.9.5 2 1.4 1.2C22.6 40.9 24.6 36 25 30.6c.1-1.2-1.8-1.7-2-.6z" opacity=".9" />
  </svg>);
}

export function DeltaChip({ change }: { change: PeriodChange }) {
  if (change.pct === null) return <span className="text-xs font-bold text-[#6b7b72] bg-[#eef3f0] rounded-full px-2 py-0.5">first month</span>;
  const up = change.pct >= 0;
  return (<span className={`text-xs font-bold rounded-full px-2 py-0.5 ${up ? "text-[#176b45] bg-[#e8f4ed]" : "text-red-700 bg-red-50"}`}>
    {up ? "↑" : "↓"} {Math.abs(Math.round(change.pct))}% <span className="font-semibold opacity-70">vs last month</span>
  </span>);
}

export function StatCard({ label, value, sub, change, delay = 0 }: {
  label: string; value: string; sub?: string; change?: PeriodChange; delay?: number;
}) {
  return (<div className="anim-in card-hover rounded-2xl border border-[#e3eae5] bg-white p-4 shadow-sm" style={{ animationDelay: `${delay}ms` }}>
    <div className="flex items-start justify-between gap-2">
      <div className="text-xs font-semibold text-[#6b7b72] uppercase tracking-wide">{label}</div>
      <LeafMark className="w-4 h-4 text-[#bcd8c7] shrink-0" />
    </div>
    <div className="mt-1.5 text-2xl font-extrabold">{value}</div>
    <div className="mt-2 flex items-center gap-2 flex-wrap">
      {change && <DeltaChip change={change} />}
      {sub && <span className="text-xs text-[#6b7b72]">{sub}</span>}
    </div>
  </div>);
}

// Animated progress bar: the fill grows from 0 to its width on load.
export function ProgressRow({ label, pct, detail, colour = "#176b45" }: {
  label: string; pct: number; detail: string; colour?: string;
}) {
  return (<div>
    <div className="flex items-baseline justify-between gap-2">
      <div className="text-sm font-semibold">{label}</div>
      <div className="text-sm font-extrabold" style={{ color: colour }}>{pct}%</div>
    </div>
    <div className="mt-1.5 h-2.5 rounded-full bg-[#e8efea] overflow-hidden">
      <div className="progress-fill h-full rounded-full" style={{ width: `${pct}%`, background: colour }} />
    </div>
    <div className="mt-1 text-xs text-[#6b7b72]">{detail}</div>
  </div>);
}

export type PayStatus = "paid" | "part" | "unpaid";

export function payStatus(total: number, paid: number): PayStatus {
  if (paid >= total && total > 0) return "paid";
  if (paid > 0) return "part";
  return "unpaid";
}

const PILL: Record<PayStatus, { text: string; cls: string }> = {
  paid: { text: "Paid", cls: "text-[#176b45] bg-[#e8f4ed]" },
  part: { text: "Part paid", cls: "text-amber-800 bg-amber-50" },
  unpaid: { text: "Unpaid", cls: "text-red-700 bg-red-50" },
};

export function StatusPill({ status, kind }: { status: PayStatus; kind: "purchase" | "supply" }) {
  const p = PILL[status];
  const text = kind === "supply"
    ? (status === "paid" ? "Received in full" : status === "part" ? "Part received" : "Awaiting payment")
    : p.text;
  return <span className={`text-xs font-bold rounded-full px-2.5 py-1 whitespace-nowrap ${p.cls}`}>● {text}</span>;
}
