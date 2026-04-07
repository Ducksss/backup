import { AlertTriangle, ShieldCheck, ShieldX } from "lucide-react";

import type { Recommendation } from "@/lib/diligence/types";

const styles: Record<
  Recommendation,
  { label: string; className: string; Icon: typeof ShieldCheck }
> = {
  Clear: {
    label: "Clear",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    Icon: ShieldCheck,
  },
  "Investigate further": {
    label: "Investigate further",
    className:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-200",
    Icon: AlertTriangle,
  },
  "High risk": {
    label: "High risk",
    className: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-200",
    Icon: ShieldX,
  },
};

export function RiskChip({ recommendation }: { recommendation: Recommendation }) {
  const config = styles[recommendation];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] ${config.className}`}
    >
      <config.Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  );
}
