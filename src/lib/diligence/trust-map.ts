import type {
  DueDiligenceReport,
  EvidenceItem,
  EvidenceTier,
  JurisdictionCode,
  LanguageCode,
  SourceType,
  TrustMap,
} from "@/lib/diligence/types";

function summarizeCounts<T extends string | number>(
  values: T[],
): Array<{ value: T; count: number }> {
  const counts = new Map<T, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((left, right) => right.count - left.count);
}

export function buildTrustMap(evidence: EvidenceItem[]): TrustMap {
  const countries = summarizeCounts(
    evidence
      .map((item) => item.country)
      .filter((value): value is JurisdictionCode => Boolean(value)),
  );
  const languages = summarizeCounts(evidence.map((item) => item.language));
  const tiers = summarizeCounts(evidence.map((item) => item.tier));
  const sourceTypes = summarizeCounts(evidence.map((item) => item.source_type));

  return {
    countries: countries.map(({ value, count }) => ({ country: value, count })),
    languages: languages.map(({ value, count }) => ({ language: value as LanguageCode, count })),
    tiers: tiers.map(({ value, count }) => ({ tier: value as EvidenceTier, count })),
    sourceTypes: sourceTypes.map(({ value, count }) => ({
      sourceType: value as SourceType,
      count,
    })),
  };
}

export function reportFreshness(report: DueDiligenceReport) {
  return report.generated_at;
}
