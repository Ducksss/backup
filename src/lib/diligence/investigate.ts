import { extractDeckInsight } from "@/lib/diligence/adapters/deck";
import { runRegistryCheck } from "@/lib/diligence/adapters/registry";
import { collectPublicWebEvidence } from "@/lib/diligence/adapters/search";
import { fetchWebsiteEvidence } from "@/lib/diligence/adapters/web";
import { findDemoFixture } from "@/lib/diligence/demo-fixtures";
import { reportToMarkdown } from "@/lib/diligence/markdown";
import { buildQueryPack } from "@/lib/diligence/query-packs";
import { buildEntitySheet } from "@/lib/diligence/routing";
import { evaluateRisk } from "@/lib/diligence/scoring";
import { buildTrustMap } from "@/lib/diligence/trust-map";
import { InvestigationRequestSchema } from "@/lib/diligence/types";
import type {
  CompanyKycCard,
  DueDiligenceReport,
  EvidenceItem,
  FounderKycCard,
  InvestigationRequest,
  InvestigationRunOptions,
  PitchDeckInput,
} from "@/lib/diligence/types";

function dedupeEvidence(evidence: EvidenceItem[]) {
  const seen = new Set<string>();
  return evidence.filter((item) => {
    const key = `${item.url}|${item.title}|${item.source_name}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function buildCompanyCard(
  reportName: string,
  jurisdiction: DueDiligenceReport["company_kyc_card"]["jurisdiction"],
  registryStatus: string,
  verificationSummary: string,
  domainSummary: string,
  evidence: EvidenceItem[],
  incorporationDate?: string,
  address?: string,
  sector?: string,
): CompanyKycCard {
  return {
    legal_name: reportName,
    registry_status: registryStatus,
    jurisdiction,
    incorporation_date: incorporationDate,
    address,
    sector,
    domain_summary: domainSummary,
    verification_summary: verificationSummary,
    evidence_refs: evidence.slice(0, 5).map((item) => item.id),
  };
}

function buildFounderCards(
  founders: string[],
  founderVariants: Record<string, string[]>,
  evidence: EvidenceItem[],
  flags: DueDiligenceReport["flags"],
): FounderKycCard[] {
  return founders.map((founder) => {
    const founderEvidence = evidence.filter((item) =>
      item.entities.some((entity) => entity.toLowerCase().includes(founder.toLowerCase())),
    );
    const founderFlags = flags.filter((flag) =>
      flag.reason.toLowerCase().includes(founder.toLowerCase()),
    );
    const alignmentFlag = founderFlags.find((flag) => flag.category === "founder_alignment");

    return {
      founder,
      aliases: [
        ...new Set([
          ...(founderVariants[founder] ?? []),
          ...founderEvidence.flatMap((item) => item.entities).filter(Boolean),
        ]),
      ],
      identity_confidence: Math.max(
        0.3,
        Math.min(0.96, 0.88 - founderFlags.length * 0.1 + founderEvidence.length * 0.04),
      ),
      role_consistency: alignmentFlag
        ? "Registry and founder narrative need reconciliation."
        : "No role contradictions surfaced in sampled sources.",
      registry_alignment: alignmentFlag ? "partial" : founderEvidence.length ? "matched" : "missing",
      employment_history_consistency:
        founderEvidence.some((item) => item.source_type === "professional_profile")
          ? "Observed aliases and profile snippets are directionally consistent."
          : "No contradictory employment history surfaced in sampled public sources.",
      notable_findings:
        founderFlags.length > 0
          ? founderFlags.map((flag) => flag.reason)
          : ["No direct founder-specific concerns were surfaced in the sampled evidence."],
      evidence_refs: founderEvidence.slice(0, 4).map((item) => item.id),
    };
  });
}

function verificationSummary(
  matchedRegistry: boolean,
  flagCount: number,
  evidenceCount: number,
) {
  if (matchedRegistry && flagCount === 0) {
    return "Registry, website, and public-web checks aligned cleanly in the MVP workflow.";
  }
  if (!matchedRegistry) {
    return "Structured registry confirmation is unresolved; public-web evidence should not be treated as a substitute.";
  }
  return `Registry matched, but ${flagCount} follow-up flags remain across ${evidenceCount} collected sources.`;
}

function domainSummary(evidence: EvidenceItem[]) {
  const domainRecord = evidence.find((item) => item.source_type === "domain_rdap");
  if (domainRecord) {
    return domainRecord.english_translation;
  }

  const siteRecord = evidence.find((item) => item.source_type === "company_website");
  if (siteRecord) {
    return siteRecord.english_translation;
  }

  return "No domain-age or website signal was captured in the MVP workflow.";
}

export type InvestigationResult = {
  report: DueDiligenceReport;
  markdown: string;
  usedFixture: boolean;
  deckInsight?: PitchDeckInput & { text?: string };
};

export async function runInvestigation(
  request: InvestigationRequest,
  deckFile?: File | null,
  options: InvestigationRunOptions = {},
): Promise<InvestigationResult> {
  const parsedRequest = InvestigationRequestSchema.parse(request);
  const fixture = options.preferFixtures === false ? undefined : findDemoFixture(parsedRequest);
  const deckInsight = fixture?.deckInsight ?? (await extractDeckInsight(deckFile));
  const entitySheet = buildEntitySheet(parsedRequest, deckInsight);
  const queryPack = buildQueryPack(entitySheet);
  const registryResult = await runRegistryCheck(entitySheet, fixture);
  const websiteSignals = fixture
    ? { evidence: [] as EvidenceItem[], domainCreatedAt: undefined as string | undefined }
    : options.allowPublicWeb
      ? await fetchWebsiteEvidence(
          parsedRequest.website,
          entitySheet.canonical_company_name,
        )
      : { evidence: [] as EvidenceItem[], domainCreatedAt: undefined as string | undefined };
  const publicWebEvidence =
    options.allowPublicWeb && !fixture
      ? await collectPublicWebEvidence(entitySheet, queryPack)
      : [];
  const mergedEvidence = dedupeEvidence([
    ...registryResult.evidence,
    ...(fixture?.evidence ?? []),
    ...websiteSignals.evidence,
    ...publicWebEvidence,
  ]);
  const evaluation = evaluateRisk({
    entitySheet,
    registryResult,
    evidence: mergedEvidence,
    deckInsight,
    domainCreatedAt:
      websiteSignals.domainCreatedAt ??
      mergedEvidence.find((item) => item.source_type === "domain_rdap")?.published_at,
    now: options.now ?? new Date(),
  });

  const companyCard = buildCompanyCard(
    registryResult.record?.companyName ?? entitySheet.canonical_company_name,
    entitySheet.jurisdiction,
    registryResult.record?.status ??
      (registryResult.matched ? "Matched" : "Unresolved"),
    verificationSummary(
      registryResult.matched,
      evaluation.flags.length,
      mergedEvidence.length,
    ),
    domainSummary(mergedEvidence),
    mergedEvidence,
    registryResult.record?.incorporationDate,
    registryResult.record?.address,
    registryResult.record?.sector,
  );
  const founderCards = buildFounderCards(
    entitySheet.canonical_founders,
    entitySheet.founder_variants,
    mergedEvidence,
    evaluation.flags,
  );

  const report: DueDiligenceReport = {
    entity_sheet: entitySheet,
    company_kyc_card: companyCard,
    founder_kyc_cards: founderCards,
    adverse_media_summary:
      evaluation.adverseMediaSummary.length > 0
        ? evaluation.adverseMediaSummary
        : ["No corroborated adverse media was found in the sampled sources."],
    trust_map: buildTrustMap(mergedEvidence),
    risk_score: evaluation.riskScore,
    recommendation: evaluation.recommendation,
    rationale:
      evaluation.rationale.length > 0
        ? evaluation.rationale
        : ["No material trust issues surfaced in the sampled evidence."],
    unresolved_questions: evaluation.unresolvedQuestions,
    languages_searched: queryPack.languages,
    evidence: mergedEvidence,
    flags: evaluation.flags,
    generated_at: new Date().toISOString(),
    disclaimer:
      "Hackathon MVP disclaimer: this report is a trust-intelligence aid for investors, not a compliance-grade AML/KYC adjudication.",
  };

  return {
    report,
    markdown: reportToMarkdown(report),
    usedFixture: Boolean(fixture),
    deckInsight: deckInsight
      ? {
          fileName: deckInsight.fileName,
          text: deckInsight.text,
          mimeType: deckFile?.type,
        }
      : undefined,
  };
}
