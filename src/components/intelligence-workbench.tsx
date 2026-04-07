"use client";

import { startTransition, useDeferredValue, useMemo, useState, useTransition } from "react";
import {
  ArrowUpRight,
  Languages,
  LoaderCircle,
  Search,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { ReportView } from "@/components/report/report-view";
import type { DueDiligenceReport, JurisdictionCode } from "@/lib/diligence/types";

type InvestigationResponse = {
  report: DueDiligenceReport;
  markdown: string;
  usedFixture: boolean;
  deckInsight?: {
    fileName?: string;
    text?: string;
  };
};

const sampleCases = [
  {
    label: "Clean SG company",
    startup_name: "Meridian Kinetics Pte. Ltd.",
    founder_names: "Rachel Lim\nNg Wei Jian",
    website: "https://meridiankinetics.sg",
    country_hint: "SG",
  },
  {
    label: "Alias resolution",
    startup_name: "PT GarudaForge AI",
    founder_names: "Andi Prasetyo",
    website: "https://garudaforge.id",
    country_hint: "ID",
  },
  {
    label: "Thai adverse media",
    startup_name: "Lotus Ledger Pte. Ltd.",
    founder_names: "Anan Kittisak\nMabel Teo",
    website: "https://lotusledger.sg",
    country_hint: "SG",
  },
  {
    label: "Official alert",
    startup_name: "Sentinel Cascade",
    founder_names: "Darren Khoo",
    website: "https://sentinelcascade.com",
    country_hint: "SG",
  },
];

const countryOptions: Array<{ value: JurisdictionCode; label: string }> = [
  { value: "SG", label: "Singapore" },
  { value: "ID", label: "Indonesia" },
  { value: "MY", label: "Malaysia" },
  { value: "TH", label: "Thailand" },
  { value: "VN", label: "Vietnam" },
  { value: "MM", label: "Myanmar" },
  { value: "PH", label: "Philippines" },
];

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function IntelligenceWorkbench() {
  const [startupName, setStartupName] = useState(sampleCases[0].startup_name);
  const [founderNames, setFounderNames] = useState(sampleCases[0].founder_names);
  const [website, setWebsite] = useState(sampleCases[0].website);
  const [countryHint, setCountryHint] = useState<JurisdictionCode>("SG");
  const [linkedinUrls, setLinkedinUrls] = useState("");
  const [allowPublicWeb, setAllowPublicWeb] = useState(false);
  const [pitchDeckFile, setPitchDeckFile] = useState<File | null>(null);
  const [result, setResult] = useState<InvestigationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startRequestTransition] = useTransition();

  const deferredFounders = useDeferredValue(founderNames);
  const founderPreview = useMemo(
    () =>
      deferredFounders
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean),
    [deferredFounders],
  );

  const handleSample = (index: number) => {
    const sample = sampleCases[index];
    setStartupName(sample.startup_name);
    setFounderNames(sample.founder_names);
    setWebsite(sample.website);
    setCountryHint(sample.country_hint as JurisdictionCode);
    setAllowPublicWeb(false);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.set("startup_name", startupName);
    formData.set("founder_names", founderNames);
    formData.set("website", website);
    formData.set("country_hint", countryHint);
    formData.set("linkedin_urls", linkedinUrls);
    formData.set("allow_public_web", String(allowPublicWeb));
    if (pitchDeckFile) {
      formData.set("pitch_deck_file", pitchDeckFile);
    }

    try {
      const response = await fetch("/api/investigate", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json()) as InvestigationResponse & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Investigation failed.");
      }

      startRequestTransition(() => {
        setResult(payload);
      });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to run the investigation.",
      );
    }
  };

  const handleDownload = () => {
    if (!result) {
      return;
    }
    downloadText(
      `${result.report.entity_sheet.canonical_company_name
        .toLowerCase()
        .replace(/\W+/g, "-")}-memo.md`,
      result.markdown,
    );
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#fff9f1,transparent_35%),linear-gradient(180deg,#fffaf4_0%,#f8fafc_34%,#f8fafc_100%)] text-slate-950">
      <section className="border-b border-slate-200/80 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.96))] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-orange-300">
              SEA Startup Due Diligence + KYC Agent
            </p>
            <div className="space-y-4">
              <h1 className="font-[family-name:var(--font-display)] text-5xl leading-[1.05] text-white sm:text-6xl">
                Investor-ready trust intelligence for fragmented Southeast Asian footprints.
              </h1>
              <p className="max-w-2xl text-base leading-8 text-slate-300">
                Screen whether a startup and its founders are real, consistent, and worth partner time. The MVP blends registry-led verification for SG, ID, and MY with multilingual search across Thai, Vietnamese, Burmese, Tagalog, Malay, Bahasa Indonesia, and Chinese.
              </p>
            </div>
          </div>

          <div className="grid gap-4 text-sm text-slate-300 sm:grid-cols-3">
            <div>
              <p className="font-[family-name:var(--font-display)] text-3xl text-white">9</p>
              <p>search languages</p>
            </div>
            <div>
              <p className="font-[family-name:var(--font-display)] text-3xl text-white">3</p>
              <p>deep registry markets</p>
            </div>
            <div>
              <p className="font-[family-name:var(--font-display)] text-3xl text-white">&lt;10m</p>
              <p>target memo turnaround</p>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto grid max-w-7xl gap-12 px-6 py-10 lg:grid-cols-[minmax(24rem,0.88fr)_minmax(0,1.12fr)]">
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="space-y-8 border border-slate-200/80 bg-white/90 p-6 shadow-[0_20px_60px_-38px_rgba(15,23,42,0.48)] backdrop-blur">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
                <Search className="h-4 w-4 text-orange-500" />
                Investigation intake
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-3xl leading-tight">
                Build the screening dossier
              </h2>
              <p className="text-sm leading-7 text-slate-600">
                Enter the company, founders, and website. Upload a PDF deck if you have it. Demo fixtures are included so the PRD cases are reproducible immediately.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {sampleCases.map((sample, index) => (
                <button
                  key={sample.label}
                  className="inline-flex items-center gap-2 border border-slate-200 px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 transition hover:border-slate-950 hover:text-slate-950"
                  onClick={() => handleSample(index)}
                  type="button"
                >
                  <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                  {sample.label}
                </button>
              ))}
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Startup name
                </span>
                <input
                  className="w-full border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950"
                  onChange={(event) => setStartupName(event.target.value)}
                  required
                  value={startupName}
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Founders
                </span>
                <textarea
                  className="min-h-28 w-full border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950"
                  onChange={(event) => setFounderNames(event.target.value)}
                  placeholder="One founder per line"
                  required
                  value={founderNames}
                />
              </label>

              <div className="flex flex-wrap gap-2">
                {founderPreview.map((founder) => (
                  <span
                    key={founder}
                    className="border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {founder}
                  </span>
                ))}
              </div>

              <label className="block space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Website
                </span>
                <input
                  className="w-full border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950"
                  onChange={(event) => setWebsite(event.target.value)}
                  required
                  type="url"
                  value={website}
                />
              </label>

              <div className="grid gap-5 md:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Country hint
                  </span>
                  <select
                    className="w-full border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950"
                    onChange={(event) => setCountryHint(event.target.value as JurisdictionCode)}
                    value={countryHint}
                  >
                    {countryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Pitch deck
                  </span>
                  <input
                    accept=".pdf,.txt,.md,.json"
                    className="w-full border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition file:mr-3 file:border-0 file:bg-transparent file:font-medium focus:border-slate-950"
                    onChange={(event) => setPitchDeckFile(event.target.files?.[0] ?? null)}
                    type="file"
                  />
                </label>
              </div>

              <label className="block space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  LinkedIn URLs
                </span>
                <textarea
                  className="min-h-20 w-full border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950"
                  onChange={(event) => setLinkedinUrls(event.target.value)}
                  placeholder="Optional, one per line"
                  value={linkedinUrls}
                />
              </label>

              <label className="flex items-start gap-3 border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <input
                  checked={allowPublicWeb}
                  className="mt-1"
                  onChange={(event) => setAllowPublicWeb(event.target.checked)}
                  type="checkbox"
                />
                <span>
                  Augment with live public-web search. Leave this off for deterministic demo fixtures; turn it on when testing arbitrary companies.
                </span>
              </label>

              {error ? (
                <div className="flex items-start gap-3 border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <TriangleAlert className="mt-0.5 h-4 w-4" />
                  {error}
                </div>
              ) : null}

              <button
                className="inline-flex w-full items-center justify-center gap-3 bg-slate-950 px-5 py-4 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-500"
                disabled={isPending}
                type="submit"
              >
                {isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                Run investigation
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </form>

            <div className="grid gap-4 border-t border-slate-200/80 pt-5 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <Languages className="mt-1 h-4 w-4 text-orange-500" />
                Multilingual query expansion triggers automatically when names, jurisdictions, or evidence indicate a non-English footprint.
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-1 h-4 w-4 text-orange-500" />
                Tier 3 and Tier 4 chatter is capped so weak-source noise cannot alone produce a high-risk decision.
              </div>
            </div>
          </div>
        </aside>

        <section className="space-y-8">
          {result ? (
            <ReportView
              markdown={result.markdown}
              onDownloadMarkdown={handleDownload}
              onPrintMemo={() => startTransition(() => window.print())}
              report={result.report}
              usedFixture={result.usedFixture}
            />
          ) : (
            <div className="space-y-8 border border-slate-200/80 bg-white/90 p-8 shadow-[0_20px_60px_-38px_rgba(15,23,42,0.48)] backdrop-blur">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  What the memo includes
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-4xl leading-tight text-slate-950">
                  A single screening surface for company reality, founder consistency, and local-language risk.
                </h2>
              </div>
              <div className="grid gap-8 lg:grid-cols-2">
                <div className="space-y-6 text-sm leading-7 text-slate-600">
                  <p>
                    The output is designed for the moment before partner time gets spent: confirm legal existence, test whether founders line up across sources, surface adverse media in local languages, and explain what still needs a human answer.
                  </p>
                  <p>
                    Registry depth is strongest in Singapore, Indonesia, and Malaysia. Thailand, Vietnam, Myanmar, and the Philippines still contribute multilingual web evidence and cross-source inconsistencies.
                  </p>
                </div>
                <div className="space-y-5 border-l border-slate-200/80 pl-0 lg:pl-8">
                  <div className="grid gap-4">
                    <div className="border-b border-slate-200/80 pb-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Founder KYC card</p>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        Alias resolution, registry alignment, and role consistency in one scan.
                      </p>
                    </div>
                    <div className="border-b border-slate-200/80 pb-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Adverse media summary</p>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        Thai, Vietnamese, Burmese, Filipino, Malay, Indonesian, and Chinese signals translated into English with original snippets preserved.
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Trust map</p>
                      <p className="mt-2 text-sm leading-7 text-slate-600">
                        Language, country, and tier distribution so investors can judge whether the evidence base is deep or still sparse.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
