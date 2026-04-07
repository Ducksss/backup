import type { DemoFixture } from "@/lib/diligence/demo-fixtures";
import type {
  EntitySheet,
  EvidenceItem,
  RegistryCheckResult,
} from "@/lib/diligence/types";

function makeRegistryEvidence(entitySheet: EntitySheet, fixture: DemoFixture): EvidenceItem[] {
  if (!fixture.registryRecord) {
    return [];
  }

  return [
    {
      id: `registry-${fixture.startupName.toLowerCase().replace(/\W+/g, "-")}`,
      url:
        fixture.registryRecord.url ??
        `https://registry.example/${fixture.startupName.toLowerCase().replace(/\W+/g, "-")}`,
      title: `${fixture.registryRecord.companyName} registry record`,
      source_name: `Official registry (${fixture.registryRecord.country})`,
      source_type: "registry",
      tier: 1,
      language: "en",
      country: fixture.registryRecord.country,
      original_snippet: `${fixture.registryRecord.companyName} status ${fixture.registryRecord.status ?? "unknown"}, incorporated ${fixture.registryRecord.incorporationDate ?? "unknown"}.`,
      english_translation: `${fixture.registryRecord.companyName} status ${fixture.registryRecord.status ?? "unknown"}, incorporated ${fixture.registryRecord.incorporationDate ?? "unknown"}.`,
      published_at: fixture.registryRecord.incorporationDate,
      crawl_timestamp: new Date().toISOString(),
      entities: [entitySheet.canonical_company_name, ...entitySheet.canonical_founders],
      confidence: 0.96,
      notes: fixture.registryRecord.registrationNumber,
    },
  ];
}

export async function runRegistryCheck(
  entitySheet: EntitySheet,
  fixture?: DemoFixture,
): Promise<RegistryCheckResult> {
  if (fixture?.registryRecord) {
    const evidence = makeRegistryEvidence(entitySheet, fixture);
    return {
      matched: true,
      sourceName: `Official registry (${fixture.registryRecord.country})`,
      tier: 1,
      record: fixture.registryRecord,
      issues: [],
      evidence,
    };
  }

  if (entitySheet.search_strategy.registryJurisdictions.length === 0) {
    return {
      matched: false,
      sourceName: "Registry workflow not configured for this jurisdiction in MVP",
      tier: 1,
      issues: ["Registry workflow unavailable for this jurisdiction"],
      evidence: [],
    };
  }

  return {
    matched: false,
    sourceName: `Official registry (${entitySheet.jurisdiction})`,
    tier: 1,
    issues: ["No structured registry match found"],
    evidence: [],
  };
}
