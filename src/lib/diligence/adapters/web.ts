import * as cheerio from "cheerio";

import { countryTldMap } from "@/lib/diligence/constants";
import { detectScripts } from "@/lib/diligence/aliases";
import type {
  EvidenceItem,
  LanguageCode,
  SearchResult,
  SourceType,
} from "@/lib/diligence/types";

const requestHeaders = {
  "User-Agent":
    "Mozilla/5.0 (compatible; DiligenceBot/0.1; +https://example.com/bot)",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
};

function hostnameFromUrl(url: string) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

export function inferCountryFromUrl(url: string) {
  const hostname = hostnameFromUrl(url);
  return countryTldMap.find(({ suffix }) => hostname.endsWith(suffix))?.country;
}

export function inferSourceType(url: string): SourceType {
  const hostname = hostnameFromUrl(url);
  if (/gov|acra|mas\.gov|bnm\.gov|ojk|ssm|police/i.test(hostname)) {
    return "regulator";
  }
  if (/linkedin|crunchbase|pitchbook/i.test(hostname)) {
    return "professional_profile";
  }
  if (/forum|reddit|kaskus/i.test(hostname)) {
    return "forum";
  }
  if (/facebook|x\.com|twitter|threads|instagram/i.test(hostname)) {
    return "social";
  }
  if (/company|about|blog/.test(hostname)) {
    return "company_website";
  }
  return "news";
}

export function tierForSourceType(sourceType: SourceType) {
  switch (sourceType) {
    case "registry":
    case "regulator":
    case "official_alert":
    case "domain_rdap":
      return 1;
    case "news":
    case "business_directory":
    case "professional_profile":
      return 2;
    case "forum":
    case "social":
      return 3;
    case "company_website":
    case "company_deck":
      return 4;
    default:
      return 3;
  }
}

export function detectLanguage(text: string): LanguageCode {
  const scripts = detectScripts(text);
  if (scripts.includes("thai")) {
    return "th";
  }
  if (scripts.includes("myanmar")) {
    return "my";
  }
  if (scripts.includes("han")) {
    return "zh-Hans";
  }

  const lower = text.toLowerCase();
  if (/\bkhiếu nại\b|\blừa đảo\b|\bgiám đốc\b/.test(lower)) {
    return "vi";
  }
  if (/\bpenipuan\b|\bpengaduan\b|\bdirektur\b/.test(lower)) {
    return "id";
  }
  if (/\brasuah\b|\bpengarah\b|\bsaman\b/.test(lower)) {
    return "ms";
  }
  if (/\breklamo\b|\bpanloloko\b|\bdirektor\b/.test(lower)) {
    return "tl";
  }

  return "en";
}

export async function translateToEnglish(text: string, language: LanguageCode) {
  if (!text) {
    return "";
  }
  if (language === "en") {
    return text;
  }

  try {
    const response = await fetch(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text.slice(0, 900))}`,
    );
    if (!response.ok) {
      throw new Error(`Translate failed with ${response.status}`);
    }
    const data = (await response.json()) as Array<Array<[string]>>;
    const translated = data?.[0]?.map((chunk) => chunk[0]).join("");
    return translated || `Translation unavailable for: ${text.slice(0, 160)}`;
  } catch {
    return `Translation unavailable for: ${text.slice(0, 160)}`;
  }
}

export async function fetchHtml(url: string) {
  const response = await fetch(url, {
    headers: requestHeaders,
    redirect: "follow",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }
  return response.text();
}

function extractVisibleText(html: string) {
  const $ = cheerio.load(html);
  $("script, style, noscript").remove();
  const title = $("title").text().trim();
  const description = $('meta[name="description"]').attr("content")?.trim();
  const text = $("body").text().replace(/\s+/g, " ").trim();

  return {
    title,
    description,
    text,
  };
}

export async function fetchWebsiteEvidence(website: string, companyName: string) {
  const evidence: EvidenceItem[] = [];
  let domainCreatedAt: string | undefined;

  try {
    const html = await fetchHtml(website);
    const extracted = extractVisibleText(html);
    const language = detectLanguage(`${extracted.title} ${extracted.description ?? ""} ${extracted.text.slice(0, 320)}`);
    evidence.push({
      id: `site-${hostnameFromUrl(website)}`,
      url: website,
      title: extracted.title || companyName,
      source_name: "Company website",
      source_type: "company_website",
      tier: 4,
      language,
      country: inferCountryFromUrl(website),
      original_snippet:
        extracted.description || extracted.text.slice(0, 280) || `${companyName} website`,
      english_translation:
        language === "en"
          ? extracted.description || extracted.text.slice(0, 280)
          : await translateToEnglish(
              extracted.description || extracted.text.slice(0, 280),
              language,
            ),
      crawl_timestamp: new Date().toISOString(),
      entities: [companyName],
      confidence: 0.62,
    });
  } catch {
    // Ignore website fetch failures in MVP mode.
  }

  try {
    const domain = hostnameFromUrl(website).replace(/^www\./, "");
    if (domain) {
      const response = await fetch(`https://rdap.org/domain/${domain}`, {
        headers: { Accept: "application/rdap+json" },
        cache: "no-store",
      });
      if (response.ok) {
        const data = (await response.json()) as {
          events?: Array<{ eventAction?: string; eventDate?: string }>;
        };
        const registration = data.events?.find(
          (event) =>
            event.eventAction === "registration" ||
            event.eventAction === "created",
        );
        domainCreatedAt = registration?.eventDate;
        evidence.push({
          id: `rdap-${domain}`,
          url: `https://rdap.org/domain/${domain}`,
          title: `${domain} domain record`,
          source_name: "RDAP",
          source_type: "domain_rdap",
          tier: 1,
          language: "en",
          country: inferCountryFromUrl(website),
          original_snippet: registration?.eventDate
            ? `Domain ${domain} registered on ${registration.eventDate}.`
            : `RDAP record found for ${domain}.`,
          english_translation: registration?.eventDate
            ? `Domain ${domain} registered on ${registration.eventDate}.`
            : `RDAP record found for ${domain}.`,
          published_at: registration?.eventDate,
          crawl_timestamp: new Date().toISOString(),
          entities: [companyName],
          confidence: 0.93,
        });
      }
    }
  } catch {
    // Ignore RDAP failures in MVP mode.
  }

  return {
    evidence,
    domainCreatedAt,
  };
}

export async function hydrateSearchResult(
  result: SearchResult,
  queryText: string,
): Promise<EvidenceItem | undefined> {
  try {
    const html = await fetchHtml(result.url);
    const extracted = extractVisibleText(html);
    const snippet =
      result.snippet ||
      extracted.description ||
      extracted.text.slice(0, 320) ||
      result.title;
    const language = result.language ?? detectLanguage(`${result.title} ${snippet}`);
    const sourceType = result.sourceType ?? inferSourceType(result.url);
    return {
      id: `search-${Buffer.from(result.url).toString("base64url").slice(0, 16)}`,
      url: result.url,
      title: result.title || extracted.title || hostnameFromUrl(result.url),
      source_name: result.sourceName ?? hostnameFromUrl(result.url),
      source_type: sourceType,
      tier: tierForSourceType(sourceType),
      language,
      country: result.country ?? inferCountryFromUrl(result.url),
      original_snippet: snippet,
      english_translation:
        language === "en" ? snippet : await translateToEnglish(snippet, language),
      published_at: result.publishedAt,
      crawl_timestamp: new Date().toISOString(),
      entities: [],
      confidence: sourceType === "news" ? 0.73 : 0.55,
      query: queryText,
    };
  } catch {
    return undefined;
  }
}
