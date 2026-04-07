import { z } from "zod";

export const supportedJurisdictions = [
  "SG",
  "ID",
  "MY",
  "TH",
  "VN",
  "MM",
  "PH",
] as const;

export const supportedLanguages = [
  "en",
  "id",
  "ms",
  "th",
  "vi",
  "my",
  "tl",
  "zh-Hans",
  "zh-Hant",
] as const;

export const evidenceTiers = [1, 2, 3, 4] as const;
export const sourceTypes = [
  "registry",
  "regulator",
  "official_alert",
  "news",
  "forum",
  "social",
  "company_website",
  "company_deck",
  "domain_rdap",
  "professional_profile",
  "business_directory",
  "other",
] as const;

export const severityLevels = ["low", "medium", "high", "critical"] as const;
export const recommendationLevels = [
  "Clear",
  "Investigate further",
  "High risk",
] as const;

export const flagCategories = [
  "registry",
  "founder_identity",
  "founder_alignment",
  "timeline",
  "official_alert",
  "adverse_media",
  "domain_footprint",
  "website_footprint",
  "cross_source_consistency",
  "translation_confidence",
] as const;

export type JurisdictionCode = (typeof supportedJurisdictions)[number];
export type LanguageCode = (typeof supportedLanguages)[number];
export type EvidenceTier = (typeof evidenceTiers)[number];
export type SourceType = (typeof sourceTypes)[number];
export type Severity = (typeof severityLevels)[number];
export type Recommendation = (typeof recommendationLevels)[number];
export type FlagCategory = (typeof flagCategories)[number];

export const InvestigationRequestSchema = z.object({
  startup_name: z.string().trim().min(2),
  founder_names: z.array(z.string().trim().min(2)).min(1),
  website: z.url(),
  linkedin_urls: z.array(z.url()).optional().default([]),
  country_hint: z.enum(supportedJurisdictions).optional(),
});

export type InvestigationRequest = z.infer<typeof InvestigationRequestSchema>;

export type PitchDeckInput = {
  fileName?: string;
  mimeType?: string;
  text?: string;
};

export type AliasRecord = {
  canonical: string;
  variants: string[];
  normalized: string[];
  scriptHints: string[];
  evidenceNotes?: string[];
};

export type EntitySheet = {
  canonical_company_name: string;
  canonical_founders: string[];
  aliases: AliasRecord[];
  jurisdiction: JurisdictionCode;
  languages: LanguageCode[];
  website: string;
  country_hint?: JurisdictionCode;
  company_variants: string[];
  founder_variants: Record<string, string[]>;
  extracted_claims: string[];
  search_strategy: {
    languages: LanguageCode[];
    registryJurisdictions: JurisdictionCode[];
    focusCountries: JurisdictionCode[];
  };
};

export type RegistryRecord = {
  companyName: string;
  registrationNumber?: string;
  status?: string;
  incorporationDate?: string;
  address?: string;
  sector?: string;
  directors?: string[];
  url?: string;
  country: JurisdictionCode;
  official: boolean;
  notes?: string;
};

export type RegistryCheckResult = {
  matched: boolean;
  sourceName: string;
  tier: 1;
  record?: RegistryRecord;
  issues: string[];
  evidence: EvidenceItem[];
};

export type SearchQuery = {
  id: string;
  text: string;
  language: LanguageCode;
  intent:
    | "company"
    | "founder"
    | "director"
    | "ownership"
    | "complaint"
    | "fraud"
    | "lawsuit"
    | "regulator";
  entity: string;
};

export type SearchQueryPack = {
  languages: LanguageCode[];
  queries: SearchQuery[];
  rationale: string[];
};

export type SearchResult = {
  title: string;
  url: string;
  snippet?: string;
  sourceName?: string;
  publishedAt?: string;
  language?: LanguageCode;
  country?: JurisdictionCode;
  sourceType?: SourceType;
};

export type EvidenceItem = {
  id: string;
  url: string;
  title: string;
  source_name: string;
  source_type: SourceType;
  tier: EvidenceTier;
  language: LanguageCode;
  country?: JurisdictionCode;
  original_snippet: string;
  english_translation: string;
  published_at?: string;
  crawl_timestamp: string;
  entities: string[];
  confidence: number;
  query?: string;
  notes?: string;
};

export type Flag = {
  id: string;
  category: FlagCategory;
  severity: Severity;
  reason: string;
  evidence_refs: string[];
  deterministic: boolean;
  confidence: number;
};

export type FounderKycCard = {
  founder: string;
  aliases: string[];
  identity_confidence: number;
  role_consistency: string;
  registry_alignment: "matched" | "partial" | "missing" | "not_available";
  employment_history_consistency: string;
  notable_findings: string[];
  evidence_refs: string[];
};

export type CompanyKycCard = {
  legal_name: string;
  registry_status: string;
  jurisdiction: JurisdictionCode;
  incorporation_date?: string;
  address?: string;
  sector?: string;
  domain_summary: string;
  verification_summary: string;
  evidence_refs: string[];
};

export type TrustMap = {
  countries: Array<{ country: JurisdictionCode; count: number }>;
  languages: Array<{ language: LanguageCode; count: number }>;
  tiers: Array<{ tier: EvidenceTier; count: number }>;
  sourceTypes: Array<{ sourceType: SourceType; count: number }>;
};

export type FollowUpQuestion = {
  id: string;
  priority: "now" | "next";
  question: string;
  related_flag_ids: string[];
};

export type DueDiligenceReport = {
  entity_sheet: EntitySheet;
  company_kyc_card: CompanyKycCard;
  founder_kyc_cards: FounderKycCard[];
  adverse_media_summary: string[];
  trust_map: TrustMap;
  risk_score: number;
  recommendation: Recommendation;
  rationale: string[];
  unresolved_questions: FollowUpQuestion[];
  languages_searched: LanguageCode[];
  evidence: EvidenceItem[];
  flags: Flag[];
  generated_at: string;
  disclaimer: string;
};

export type InvestigationRunOptions = {
  allowPublicWeb?: boolean;
  preferFixtures?: boolean;
  now?: Date;
};

export type DeckInsight = {
  fileName?: string;
  text?: string;
  extractedClaims: string[];
  foundedYear?: number;
  tractionClaims: string[];
};
