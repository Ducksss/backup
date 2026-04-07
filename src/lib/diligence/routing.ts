import {
  companySuffixes,
  countryTldMap,
  jurisdictionLanguageDefaults,
  jurisdictionRegistrySupport,
} from "@/lib/diligence/constants";
import {
  buildCompanyAliasRecord,
  buildFounderAliasRecord,
  detectScripts,
  normalizeCompanyForMatch,
  normalizeUnicode,
} from "@/lib/diligence/aliases";
import type {
  DeckInsight,
  EntitySheet,
  InvestigationRequest,
  JurisdictionCode,
  LanguageCode,
} from "@/lib/diligence/types";

function unique<T>(values: T[]) {
  return [...new Set(values)];
}

function inferJurisdictionFromWebsite(website: string) {
  try {
    const hostname = new URL(website).hostname.toLowerCase();
    return countryTldMap.find(({ suffix }) => hostname.endsWith(suffix))?.country;
  } catch {
    return undefined;
  }
}

function inferJurisdictionFromCompanyName(name: string) {
  const normalized = normalizeCompanyForMatch(name);
  if (companySuffixes.some((suffix) => normalized.includes(suffix.replaceAll(".", "")))) {
    if (/sdn|berhad|bhd/.test(normalized)) {
      return "MY" as const;
    }
    if (/\bpt\b/.test(normalized)) {
      return "ID" as const;
    }
    if (/pte/.test(normalized)) {
      return "SG" as const;
    }
  }
  return undefined;
}

function inferLanguagesFromScripts(values: string[]) {
  const languages = new Set<LanguageCode>(["en"]);

  for (const value of values) {
    const scripts = detectScripts(value);
    if (scripts.includes("thai")) {
      languages.add("th");
    }
    if (scripts.includes("myanmar")) {
      languages.add("my");
    }
    if (scripts.includes("han")) {
      languages.add("zh-Hans");
      languages.add("zh-Hant");
    }
  }

  return [...languages];
}

export function inferJurisdiction(request: InvestigationRequest): JurisdictionCode {
  return (
    request.country_hint ??
    inferJurisdictionFromWebsite(request.website) ??
    inferJurisdictionFromCompanyName(request.startup_name) ??
    "SG"
  );
}

export function inferLanguages(
  request: InvestigationRequest,
  jurisdiction: JurisdictionCode,
): LanguageCode[] {
  const detectedFromScripts = inferLanguagesFromScripts([
    request.startup_name,
    ...request.founder_names,
  ]);

  return unique([
    "en",
    ...jurisdictionLanguageDefaults[jurisdiction],
    ...detectedFromScripts,
  ]) as LanguageCode[];
}

function extractClaims(deckInsight?: DeckInsight) {
  if (!deckInsight?.text) {
    return [];
  }

  return deckInsight.extractedClaims.slice(0, 8);
}

export function buildEntitySheet(
  request: InvestigationRequest,
  deckInsight?: DeckInsight,
): EntitySheet {
  const jurisdiction = inferJurisdiction(request);
  const languages = inferLanguages(request, jurisdiction);
  const companyAlias = buildCompanyAliasRecord(request.startup_name);
  const founderAliases = request.founder_names.map((founder) =>
    buildFounderAliasRecord(founder),
  );
  const searchStrategyLanguages = unique([
    "en",
    ...languages,
    ...inferLanguagesFromScripts(
      founderAliases.flatMap((record) => record.variants),
    ),
  ]) as LanguageCode[];
  const focusCountries = unique([
    jurisdiction,
    request.country_hint,
  ].filter(Boolean)) as JurisdictionCode[];

  return {
    canonical_company_name: normalizeUnicode(request.startup_name),
    canonical_founders: request.founder_names.map((founder) => normalizeUnicode(founder)),
    aliases: [companyAlias, ...founderAliases],
    jurisdiction,
    languages,
    website: request.website,
    country_hint: request.country_hint,
    company_variants: companyAlias.variants,
    founder_variants: Object.fromEntries(
      founderAliases.map((alias) => [alias.canonical, alias.variants]),
    ),
    extracted_claims: extractClaims(deckInsight),
    search_strategy: {
      languages: searchStrategyLanguages,
      registryJurisdictions: jurisdictionRegistrySupport.includes(jurisdiction)
        ? [jurisdiction]
        : [],
      focusCountries,
    },
  };
}
