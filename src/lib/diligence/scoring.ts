import { differenceInMonths, parseISO } from "date-fns";

import { normalizeCompanyForMatch, normalizePersonForMatch } from "@/lib/diligence/aliases";
import type {
  DeckInsight,
  DueDiligenceReport,
  EntitySheet,
  EvidenceItem,
  Flag,
  FollowUpQuestion,
  Recommendation,
  RegistryCheckResult,
  Severity,
} from "@/lib/diligence/types";

type EvaluationInput = {
  entitySheet: EntitySheet;
  registryResult: RegistryCheckResult;
  evidence: EvidenceItem[];
  deckInsight?: DeckInsight;
  domainCreatedAt?: string;
  now: Date;
};

const severityPoints: Record<Severity, number> = {
  low: 4,
  medium: 14,
  high: 28,
  critical: 70,
};

function flagId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function tokenSimilarity(left: string, right: string) {
  const leftTokens = new Set(normalizeCompanyForMatch(left).split(" ").filter(Boolean));
  const rightTokens = new Set(normalizeCompanyForMatch(right).split(" ").filter(Boolean));

  if (leftTokens.size === 0 || rightTokens.size === 0) {
    return 0;
  }

  const intersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const union = new Set([...leftTokens, ...rightTokens]).size;
  return intersection / union;
}

function personMatches(name: string, candidates: string[]) {
  const normalizedName = normalizePersonForMatch(name);
  return candidates.some((candidate) => normalizePersonForMatch(candidate) === normalizedName);
}

function createFlag(partial: Omit<Flag, "id">): Flag {
  return {
    id: flagId(partial.category),
    ...partial,
  };
}

function keywordHit(item: EvidenceItem, keywords: string[]) {
  const haystack = `${item.title} ${item.original_snippet} ${item.english_translation}`.toLowerCase();
  return keywords.some((keyword) => haystack.includes(keyword.toLowerCase()));
}

function buildFlags({
  entitySheet,
  registryResult,
  evidence,
  deckInsight,
  domainCreatedAt,
  now,
}: EvaluationInput) {
  const flags: Flag[] = [];
  const evidenceById = new Map(evidence.map((item) => [item.id, item]));
  const adverseKeywords = [
    "fraud",
    "scam",
    "complain",
    "complaint",
    "delayed",
    "lawsuit",
    "litigation",
    "misrepresentation",
    "warning",
  ];

  const officialAlerts = evidence.filter(
    (item) => item.tier === 1 && item.source_type === "official_alert",
  );
  if (officialAlerts.length > 0) {
    flags.push(
      createFlag({
        category: "official_alert",
        severity: "critical",
        reason:
          "Official alert or enforcement source matched the company or founder identity.",
        evidence_refs: officialAlerts.map((item) => item.id),
        deterministic: true,
        confidence: Math.max(...officialAlerts.map((item) => item.confidence)),
      }),
    );
  }

  if (
    entitySheet.search_strategy.registryJurisdictions.length > 0 &&
    !registryResult.matched
  ) {
    flags.push(
      createFlag({
        category: "registry",
        severity: "medium",
        reason:
          "No structured registry match was found in the expected jurisdiction. This is a material gap, not an automatic fraud conclusion.",
        evidence_refs: registryResult.evidence.map((item) => item.id),
        deterministic: true,
        confidence: 0.84,
      }),
    );
  }

  if (registryResult.record) {
    const similarity = tokenSimilarity(
      entitySheet.canonical_company_name,
      registryResult.record.companyName,
    );
    if (similarity < 0.55) {
      flags.push(
        createFlag({
          category: "cross_source_consistency",
          severity: "high",
          reason:
            "The declared company name differs materially from the best registry hit.",
          evidence_refs: registryResult.evidence.map((item) => item.id),
          deterministic: true,
          confidence: 0.92,
        }),
      );
    }

    if (registryResult.record.directors?.length) {
      for (const founder of entitySheet.canonical_founders) {
        if (!personMatches(founder, registryResult.record.directors)) {
          flags.push(
            createFlag({
              category: "founder_alignment",
              severity: "medium",
              reason: `${founder} was not matched to the available registry director list.`,
              evidence_refs: registryResult.evidence.map((item) => item.id),
              deterministic: true,
              confidence: 0.79,
            }),
          );
        }
      }
    }

    if (deckInsight?.foundedYear && registryResult.record.incorporationDate) {
      const incorporationYear = parseISO(registryResult.record.incorporationDate).getFullYear();
      if (Math.abs(deckInsight.foundedYear - incorporationYear) >= 2) {
        flags.push(
          createFlag({
            category: "timeline",
            severity: "medium",
            reason:
              "The claimed founding timeline differs materially from the registry incorporation date.",
            evidence_refs: registryResult.evidence.map((item) => item.id),
            deterministic: true,
            confidence: 0.87,
          }),
        );
      }
    }
  }

  const adverseTier12 = evidence.filter(
    (item) =>
      item.tier <= 2 &&
      (item.source_type === "news" ||
        item.source_type === "regulator" ||
        item.source_type === "official_alert") &&
      keywordHit(item, adverseKeywords),
  );
  const adverseTier3 = evidence.filter(
    (item) =>
      item.tier >= 3 &&
      (item.source_type === "forum" || item.source_type === "social") &&
      keywordHit(item, adverseKeywords),
  );

  if (adverseTier12.length >= 2) {
    flags.push(
      createFlag({
        category: "adverse_media",
        severity: "high",
        reason:
          "Multiple independent Tier 1 or Tier 2 sources surfaced material negative signals.",
        evidence_refs: adverseTier12.map((item) => item.id),
        deterministic: false,
        confidence: 0.86,
      }),
    );
  } else if (adverseTier12.length === 1) {
    flags.push(
      createFlag({
        category: "adverse_media",
        severity: "medium",
        reason:
          "A credible independent source surfaced a negative signal that merits follow-up.",
        evidence_refs: adverseTier12.map((item) => item.id),
        deterministic: false,
        confidence: adverseTier12[0]?.confidence ?? 0.7,
      }),
    );
  } else if (adverseTier3.length > 0) {
    flags.push(
      createFlag({
        category: "adverse_media",
        severity: "low",
        reason:
          "There is weak-source chatter that is not corroborated by stronger sources.",
        evidence_refs: adverseTier3.map((item) => item.id),
        deterministic: false,
        confidence: Math.max(...adverseTier3.map((item) => item.confidence)),
      }),
    );
  }

  if (domainCreatedAt && deckInsight?.foundedYear) {
    const domainAgeMonths = Math.max(0, differenceInMonths(now, parseISO(domainCreatedAt)));
    const companyAgeYears = now.getFullYear() - deckInsight.foundedYear;
    if (domainAgeMonths <= 12 && companyAgeYears >= 2) {
      flags.push(
        createFlag({
          category: "domain_footprint",
          severity: "medium",
          reason:
            "The primary domain is very recent relative to the company age claimed in deck or website materials.",
          evidence_refs: evidence
            .filter((item) => item.source_type === "domain_rdap")
            .map((item) => item.id),
          deterministic: true,
          confidence: 0.76,
        }),
      );
    }
  }

  const websiteEvidence = evidence.filter(
    (item) => item.source_type === "company_website" || item.source_type === "domain_rdap",
  );
  if (websiteEvidence.length === 0) {
    flags.push(
      createFlag({
        category: "website_footprint",
        severity: "low",
        reason:
          "The website footprint is too thin to independently verify the company narrative.",
        evidence_refs: [],
        deterministic: true,
        confidence: 0.66,
      }),
    );
  }

  const untranslated = evidence.filter(
    (item) =>
      item.language !== "en" &&
      item.english_translation.toLowerCase().includes("translation unavailable"),
  );
  if (untranslated.length > 0) {
    flags.push(
      createFlag({
        category: "translation_confidence",
        severity: "low",
        reason:
          "One or more local-language sources could only be partially translated, lowering confidence.",
        evidence_refs: untranslated.map((item) => item.id),
        deterministic: true,
        confidence: 0.55,
      }),
    );
  }

  return {
    flags,
    evidenceById,
  };
}

function flagHasTier12Support(flag: Flag, evidence: Map<string, EvidenceItem>) {
  if (flag.evidence_refs.length === 0 && flag.category === "registry") {
    return true;
  }
  return flag.evidence_refs.some((id) => (evidence.get(id)?.tier ?? 4) <= 2);
}

function buildQuestions(flags: Flag[]): FollowUpQuestion[] {
  return flags.map((flag, index) => ({
    id: `follow-up-${index + 1}`,
    priority:
      flag.severity === "critical" || flag.severity === "high" ? "now" : "next",
    question:
      flag.category === "registry"
        ? "Can the founders provide the exact registered legal entity name and registration number?"
        : flag.category === "founder_alignment"
          ? "Which founders are legal directors today, and are there nominee or operating directors not shown in the deck?"
          : flag.category === "timeline"
            ? "How do the claimed founding timeline and incorporation timeline reconcile?"
            : flag.category === "official_alert"
              ? "What is the company or founder response to the official alert or enforcement action?"
              : "Can the founders provide context and documentary support for the flagged issue?",
    related_flag_ids: [flag.id],
  }));
}

function buildRationale(flags: Flag[]) {
  return [...flags]
    .sort((left, right) => severityPoints[right.severity] - severityPoints[left.severity])
    .slice(0, 4)
    .map((flag) => flag.reason);
}

function buildAdverseSummary(flags: Flag[], evidence: EvidenceItem[]) {
  const negativeEvidenceIds = new Set(
    flags
      .filter((flag) => flag.category === "adverse_media" || flag.category === "official_alert")
      .flatMap((flag) => flag.evidence_refs),
  );
  return evidence
    .filter((item) => negativeEvidenceIds.has(item.id))
    .slice(0, 4)
    .map((item) => `${item.source_name}: ${item.english_translation}`);
}

export function evaluateRisk(input: EvaluationInput) {
  const { flags, evidenceById } = buildFlags(input);

  const authoritative = flags
    .filter((flag) => flagHasTier12Support(flag, evidenceById))
    .reduce((sum, flag) => sum + severityPoints[flag.severity], 0);
  const soft = Math.min(
    flags
      .filter((flag) => !flagHasTier12Support(flag, evidenceById))
      .reduce((sum, flag) => sum + severityPoints[flag.severity], 0),
    30,
  );
  const riskScore = Math.min(authoritative + soft, 100);
  const hasOfficialAlert = flags.some((flag) => flag.category === "official_alert");
  const hasSeriousAuthoritativeFlag = flags.some(
    (flag) =>
      flagHasTier12Support(flag, evidenceById) &&
      (flag.severity === "high" || flag.severity === "critical"),
  );
  const onlySoftSignals =
    flags.length > 0 &&
    flags.every((flag) => !flagHasTier12Support(flag, evidenceById));

  let recommendation: Recommendation = "Clear";
  if (hasOfficialAlert || (riskScore >= 60 && hasSeriousAuthoritativeFlag && !onlySoftSignals)) {
    recommendation = "High risk";
  } else if (
    riskScore >= 25 ||
    flags.some((flag) => flag.category === "registry") ||
    flags.some(
      (flag) =>
        flag.category === "adverse_media" && flagHasTier12Support(flag, evidenceById),
    ) ||
    flags.some((flag) => flag.severity === "high" || flag.category === "cross_source_consistency")
  ) {
    recommendation = "Investigate further";
  }

  if (onlySoftSignals && recommendation === "High risk") {
    recommendation = "Investigate further";
  }

  return {
    flags,
    riskScore,
    recommendation,
    rationale: buildRationale(flags),
    unresolvedQuestions: buildQuestions(flags),
    adverseMediaSummary: buildAdverseSummary(flags, input.evidence),
  };
}

export function reportNeedsManualFollowUp(report: Pick<DueDiligenceReport, "flags">) {
  return report.flags.some(
    (flag) => flag.severity === "high" || flag.severity === "critical",
  );
}
