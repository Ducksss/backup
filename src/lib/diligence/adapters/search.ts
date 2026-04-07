import * as cheerio from "cheerio";

import { hydrateSearchResult, inferCountryFromUrl, inferSourceType } from "@/lib/diligence/adapters/web";
import type {
  EntitySheet,
  EvidenceItem,
  SearchQuery,
  SearchQueryPack,
  SearchResult,
} from "@/lib/diligence/types";

function decodeDuckDuckGoRedirect(url: string) {
  try {
    const parsed = new URL(url, "https://duckduckgo.com");
    const redirected = parsed.searchParams.get("uddg");
    return redirected ? decodeURIComponent(redirected) : url;
  } catch {
    return url;
  }
}

async function searchDuckDuckGo(query: SearchQuery): Promise<SearchResult[]> {
  const response = await fetch(
    `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query.text)}`,
    {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; DiligenceBot/0.1; +https://example.com/bot)",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Search failed: ${response.status}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);
  const results: SearchResult[] = [];

  $(".result").each((_, element) => {
    const anchor = $(element).find(".result__title a").first();
    const snippet = $(element).find(".result__snippet").text().trim();
    const href = anchor.attr("href");
    const title = anchor.text().trim();

    if (!href || !title) {
      return;
    }

    const decodedUrl = decodeDuckDuckGoRedirect(href);
    results.push({
      title,
      url: decodedUrl,
      snippet,
      language: query.language,
      country: inferCountryFromUrl(decodedUrl),
      sourceType: inferSourceType(decodedUrl),
      sourceName: new URL(decodedUrl).hostname.replace(/^www\./, ""),
    });
  });

  return results.slice(0, 3);
}

function selectQueries(queryPack: SearchQueryPack, entitySheet: EntitySheet) {
  const desired = Math.min(8, 2 + entitySheet.canonical_founders.length * 2);
  return queryPack.queries.slice(0, desired);
}

export async function collectPublicWebEvidence(
  entitySheet: EntitySheet,
  queryPack: SearchQueryPack,
): Promise<EvidenceItem[]> {
  const selectedQueries = selectQueries(queryPack, entitySheet);
  const urlToQuery = new Map<string, SearchQuery>();

  await Promise.all(
    selectedQueries.map(async (query) => {
      try {
        const results = await searchDuckDuckGo(query);
        for (const result of results) {
          if (!urlToQuery.has(result.url)) {
            urlToQuery.set(result.url, query);
          }
        }
      } catch {
        // Ignore transient search failures in MVP mode.
      }
    }),
  );

  const hydrated = await Promise.all(
    [...urlToQuery.entries()].slice(0, 10).map(async ([url, query]) => {
      const evidence = await hydrateSearchResult(
        {
          title: url,
          url,
          language: query.language,
          country: inferCountryFromUrl(url),
          sourceType: inferSourceType(url),
        },
        query.text,
      );

      if (!evidence) {
        return undefined;
      }

      return {
        ...evidence,
        title: evidence.title === url ? query.entity : evidence.title,
        entities: [query.entity],
      };
    }),
  );

  return hydrated.filter((item): item is EvidenceItem => Boolean(item));
}
