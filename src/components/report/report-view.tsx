import { Download, FileText, Globe2, Languages, Link2, MapPinned, Printer } from "lucide-react";

import { languageLabels, jurisdictionLabels } from "@/lib/diligence/constants";
import { RiskChip } from "@/components/report/risk-chip";
import { TrustMapVisual } from "@/components/report/trust-map-visual";
import type { DueDiligenceReport } from "@/lib/diligence/types";

function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-slate-200/80 pt-8">
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
          {eyebrow}
        </p>
        <h3 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
          {title}
        </h3>
        {children}
      </div>
    </section>
  );
}

export function ReportView({
  report,
  markdown,
  usedFixture,
  onDownloadMarkdown,
  onPrintMemo,
}: {
  report: DueDiligenceReport;
  markdown: string;
  usedFixture: boolean;
  onDownloadMarkdown: () => void;
  onPrintMemo: () => void;
}) {
  return (
    <div className="space-y-10">
      <div className="sticky top-4 z-10 border border-slate-200/80 bg-white/95 px-6 py-5 shadow-[0_16px_50px_-30px_rgba(15,23,42,0.55)] backdrop-blur">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <RiskChip recommendation={report.recommendation} />
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Risk score {report.risk_score}/100
              </span>
              {usedFixture ? (
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-600">
                  Demo fixture
                </span>
              ) : null}
            </div>
            <div className="space-y-2">
              <h2 className="font-[family-name:var(--font-display)] text-4xl leading-tight text-slate-950">
                {report.entity_sheet.canonical_company_name}
              </h2>
              <p className="max-w-3xl text-sm leading-7 text-slate-600">
                {report.rationale.join(" ")}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              className="inline-flex items-center justify-center gap-2 border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-950 hover:text-slate-950"
              onClick={onDownloadMarkdown}
              type="button"
            >
              <Download className="h-4 w-4" />
              Export Markdown
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
              onClick={onPrintMemo}
              type="button"
            >
              <Printer className="h-4 w-4" />
              Print Memo
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-5 text-xs uppercase tracking-[0.18em] text-slate-500">
          <a href="#company" className="transition hover:text-slate-950">
            Company
          </a>
          <a href="#founders" className="transition hover:text-slate-950">
            Founders
          </a>
          <a href="#adverse" className="transition hover:text-slate-950">
            Adverse media
          </a>
          <a href="#trust-map" className="transition hover:text-slate-950">
            Trust map
          </a>
          <a href="#memo" className="transition hover:text-slate-950">
            Memo
          </a>
        </div>
      </div>

      <Section id="company" eyebrow="Company verification" title="Company KYC card">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Legal name</p>
                <p className="text-lg text-slate-950">{report.company_kyc_card.legal_name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Jurisdiction</p>
                <p className="text-lg text-slate-950">
                  {jurisdictionLabels[report.company_kyc_card.jurisdiction]}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Registry status</p>
                <p className="text-lg text-slate-950">{report.company_kyc_card.registry_status}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Incorporation</p>
                <p className="text-lg text-slate-950">
                  {report.company_kyc_card.incorporation_date ?? "Unresolved"}
                </p>
              </div>
            </div>
            <div className="space-y-3 text-sm leading-7 text-slate-600">
              <p>{report.company_kyc_card.verification_summary}</p>
              <p>{report.company_kyc_card.domain_summary}</p>
            </div>
          </div>

          <div className="space-y-4 border-l border-slate-200/80 pl-0 lg:pl-8">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Languages className="h-4 w-4 text-orange-500" />
              {report.languages_searched.map((language) => languageLabels[language]).join(", ")}
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <MapPinned className="h-4 w-4 text-orange-500" />
              {report.trust_map.countries.length} countries represented in the evidence
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Link2 className="h-4 w-4 text-orange-500" />
              {report.evidence.length} cited sources across {report.trust_map.sourceTypes.length} source types
            </div>
          </div>
        </div>
      </Section>

      <Section id="founders" eyebrow="Founder verification" title="Founder KYC cards">
        <div className="space-y-8">
          {report.founder_kyc_cards.map((founder) => (
            <div key={founder.founder} className="grid gap-6 border-b border-slate-200/80 pb-6 lg:grid-cols-[0.7fr_1.3fr]">
              <div className="space-y-3">
                <h4 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
                  {founder.founder}
                </h4>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  Identity confidence {Math.round(founder.identity_confidence * 100)}%
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 text-sm leading-7 text-slate-600">
                  <p>{founder.role_consistency}</p>
                  <p>{founder.employment_history_consistency}</p>
                </div>
                <div className="space-y-2 text-sm leading-7 text-slate-600">
                  <p>Registry alignment: {founder.registry_alignment}</p>
                  <p>
                    Aliases: {founder.aliases.length > 0 ? founder.aliases.join(", ") : "None observed"}
                  </p>
                  <p>
                    Why this matters: {founder.notable_findings[0]}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="adverse" eyebrow="Local-language risk scan" title="Adverse media summary">
        <div className="space-y-4">
          {report.adverse_media_summary.map((item) => (
            <p key={item} className="text-sm leading-7 text-slate-600">
              {item}
            </p>
          ))}
          <div className="space-y-3 border-t border-slate-200/80 pt-4">
            {report.flags.map((flag) => (
              <div key={flag.id} className="flex flex-col gap-1 text-sm text-slate-600 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <p className="font-medium text-slate-900">{flag.reason}</p>
                  <p className="text-slate-500">
                    {flag.category} • {flag.severity}
                  </p>
                </div>
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  {Math.round(flag.confidence * 100)}% confidence
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="trust-map" eyebrow="Coverage and source quality" title="Trust map">
        <TrustMapVisual trustMap={report.trust_map} />
      </Section>

      <Section id="memo" eyebrow="Investor handoff" title="Memo export">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div className="space-y-4 text-sm leading-7 text-slate-600">
            <div className="flex items-center gap-3">
              <FileText className="h-4 w-4 text-orange-500" />
              Copyable Markdown memo with full evidence footnotes
            </div>
            <div className="flex items-center gap-3">
              <Globe2 className="h-4 w-4 text-orange-500" />
              Languages searched: {report.languages_searched.map((language) => languageLabels[language]).join(", ")}
            </div>
            <div className="flex items-center gap-3">
              <Download className="h-4 w-4 text-orange-500" />
              Use Markdown export or browser print to create a PDF
            </div>
          </div>
          <pre className="max-h-[32rem] overflow-auto border border-slate-200/80 bg-slate-950 p-5 text-xs leading-6 text-slate-100">
            {markdown}
          </pre>
        </div>
      </Section>
    </div>
  );
}
