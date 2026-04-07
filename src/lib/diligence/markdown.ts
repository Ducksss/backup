import { languageLabels, jurisdictionLabels } from "@/lib/diligence/constants";
import type { DueDiligenceReport } from "@/lib/diligence/types";

function section(title: string, lines: string[]) {
  return [`## ${title}`, ...lines, ""].join("\n");
}

export function reportToMarkdown(report: DueDiligenceReport) {
  const lines = [
    `# ${report.entity_sheet.canonical_company_name} Due Diligence Memo`,
    "",
    `Generated: ${report.generated_at}`,
    `Recommendation: ${report.recommendation}`,
    `Risk score: ${report.risk_score}/100`,
    "",
    section("Company Verification", [
      `- Legal name: ${report.company_kyc_card.legal_name}`,
      `- Jurisdiction: ${jurisdictionLabels[report.company_kyc_card.jurisdiction]}`,
      `- Registry status: ${report.company_kyc_card.registry_status}`,
      `- Verification summary: ${report.company_kyc_card.verification_summary}`,
      `- Domain summary: ${report.company_kyc_card.domain_summary}`,
    ]),
    section(
      "Founder Verification",
      report.founder_kyc_cards.flatMap((card) => [
        `### ${card.founder}`,
        `- Identity confidence: ${Math.round(card.identity_confidence * 100)}%`,
        `- Role consistency: ${card.role_consistency}`,
        `- Registry alignment: ${card.registry_alignment}`,
        `- Employment consistency: ${card.employment_history_consistency}`,
        `- Notable findings: ${card.notable_findings.join("; ") || "None"}`,
        "",
      ]),
    ),
    section("Adverse Media", report.adverse_media_summary.map((item) => `- ${item}`)),
    section("Cross-Source Inconsistencies", report.flags.map((flag) => `- ${flag.reason}`)),
    section("Trust Map", [
      `- Languages searched: ${report.languages_searched
        .map((language) => languageLabels[language])
        .join(", ")}`,
      `- Countries represented: ${report.trust_map.countries
        .map((entry) => `${jurisdictionLabels[entry.country]} (${entry.count})`)
        .join(", ") || "None"}`,
      `- Findings by tier: ${report.trust_map.tiers
        .map((entry) => `Tier ${entry.tier} (${entry.count})`)
        .join(", ")}`,
    ]),
    section(
      "Recommended Follow-Up Questions",
      report.unresolved_questions.map((question) => `- ${question.question}`),
    ),
    section(
      "Evidence Footnotes",
      report.evidence.map(
        (item, index) =>
          `${index + 1}. ${item.source_name} | ${item.title} | ${item.url}`,
      ),
    ),
    report.disclaimer,
    "",
  ];

  return lines.join("\n");
}
