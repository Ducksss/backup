import { languageLabels, jurisdictionLabels } from "@/lib/diligence/constants";
import type { TrustMap } from "@/lib/diligence/types";

function BarList({
  title,
  rows,
}: {
  title: string;
  rows: Array<{ label: string; count: number }>;
}) {
  const max = Math.max(...rows.map((row) => row.count), 1);

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
        {title}
      </p>
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="space-y-1">
            <div className="flex items-center justify-between text-sm text-slate-700">
              <span>{row.label}</span>
              <span className="font-medium text-slate-500">{row.count}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-200/70">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#0f172a,#f97316)]"
                style={{ width: `${(row.count / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrustMapVisual({ trustMap }: { trustMap: TrustMap }) {
  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <BarList
        title="Languages"
        rows={trustMap.languages.map((entry) => ({
          label: languageLabels[entry.language],
          count: entry.count,
        }))}
      />
      <BarList
        title="Countries"
        rows={trustMap.countries.map((entry) => ({
          label: jurisdictionLabels[entry.country],
          count: entry.count,
        }))}
      />
      <BarList
        title="Source Tiers"
        rows={trustMap.tiers.map((entry) => ({
          label: `Tier ${entry.tier}`,
          count: entry.count,
        }))}
      />
    </div>
  );
}
