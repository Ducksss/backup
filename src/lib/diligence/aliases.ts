import {
  companySuffixes,
  honorifics,
} from "@/lib/diligence/constants";
import type { AliasRecord } from "@/lib/diligence/types";

const latinDiacriticRegex = /\p{Diacritic}/gu;
const punctuationRegex = /[.,/#!$%^&*;:{}=\-_`~()"'[\]\\|+?<>@]/g;

function collapseWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function normalizeUnicode(value: string) {
  return collapseWhitespace(value.normalize("NFKC"));
}

export function asciiFold(value: string) {
  return normalizeUnicode(value)
    .normalize("NFKD")
    .replace(latinDiacriticRegex, "");
}

export function detectScripts(value: string) {
  const scripts = new Set<string>();

  if (/\p{Script=Thai}/u.test(value)) {
    scripts.add("thai");
  }
  if (/\p{Script=Myanmar}/u.test(value)) {
    scripts.add("myanmar");
  }
  if (/\p{Script=Han}/u.test(value)) {
    scripts.add("han");
  }
  if (/\p{Script=Latin}/u.test(value)) {
    scripts.add("latin");
  }

  if (scripts.size === 0) {
    scripts.add("unknown");
  }

  return [...scripts];
}

function stripTokens(value: string, tokens: string[]) {
  const lower = asciiFold(value).toLowerCase();
  let stripped = lower;
  for (const token of tokens) {
    const normalizedToken = asciiFold(token).toLowerCase();
    stripped = stripped.replace(
      new RegExp(`(^|\\s)${normalizedToken}(?=\\s|$)`, "g"),
      " ",
    );
  }
  return collapseWhitespace(stripped);
}

export function normalizeCompanyForMatch(value: string) {
  const compact = asciiFold(value)
    .toLowerCase()
    .replace(punctuationRegex, " ");
  return stripTokens(compact, companySuffixes);
}

export function normalizePersonForMatch(value: string) {
  const compact = asciiFold(value)
    .toLowerCase()
    .replace(punctuationRegex, " ");
  return stripTokens(compact, honorifics);
}

function unique(values: string[]) {
  return [...new Set(values.map((value) => collapseWhitespace(value)).filter(Boolean))];
}

function expandCompanyVariants(name: string) {
  const normalized = normalizeUnicode(name);
  const folded = asciiFold(name);
  const stripped = normalizeCompanyForMatch(name);
  const variants = [
    normalized,
    folded,
    stripped,
    normalized.replace(/\s*&\s*/g, " and "),
    normalized.replace(/\s+and\s+/gi, " & "),
    normalized.replace(/\bIntl\b/gi, "International"),
    normalized.replace(/\bTech\b/gi, "Technology"),
    normalized.replace(/\bGrp\b/gi, "Group"),
    normalized.replace(/\bHldgs\b/gi, "Holdings"),
    normalized.replace(/-/g, " "),
    normalized.replace(/\s+/g, ""),
  ];

  return unique(variants);
}

function expandPersonVariants(name: string) {
  const normalized = normalizeUnicode(name);
  const folded = asciiFold(name);
  const stripped = normalizePersonForMatch(name);
  const tokens = unique(
    stripped
      .replace(punctuationRegex, " ")
      .split(" ")
      .filter(Boolean),
  );
  const displayTokens = unique(
    normalized
      .replace(/[.,]/g, " ")
      .split(" ")
      .filter(Boolean),
  );

  const variants = new Set<string>([normalized, folded, stripped]);

  if (displayTokens.length >= 2 && displayTokens.length <= 4) {
    variants.add([...displayTokens].reverse().join(" "));
    variants.add(
      `${displayTokens.at(-1)}, ${displayTokens.slice(0, -1).join(" ")}`,
    );
  }

  if (tokens.length >= 2) {
    const initials = tokens.map((token) => token[0]?.toUpperCase() ?? "");
    variants.add(`${initials.join(" ")} ${tokens.at(-1)}`);
    variants.add(`${initials.join("")} ${tokens.at(-1)}`);
    variants.add(`${tokens.at(-1)} ${initials.join("")}`);
  }

  return unique([...variants]);
}

export function buildCompanyAliasRecord(name: string): AliasRecord {
  const variants = expandCompanyVariants(name);
  return {
    canonical: normalizeUnicode(name),
    variants,
    normalized: unique(variants.map((variant) => normalizeCompanyForMatch(variant))),
    scriptHints: detectScripts(name),
    evidenceNotes: ["Company suffix, punctuation, and abbreviation variants"],
  };
}

export function buildFounderAliasRecord(name: string): AliasRecord {
  const variants = expandPersonVariants(name);
  return {
    canonical: normalizeUnicode(name),
    variants,
    normalized: unique(variants.map((variant) => normalizePersonForMatch(variant))),
    scriptHints: detectScripts(name),
    evidenceNotes: [
      "Honorific-stripped, reordered-name, and initials variants",
    ],
  };
}

export function entityMentionScore(
  text: string,
  aliases: Pick<AliasRecord, "variants" | "normalized">,
  type: "company" | "person",
) {
  const normalizedText =
    type === "company"
      ? normalizeCompanyForMatch(text)
      : normalizePersonForMatch(text);

  for (const variant of aliases.variants) {
    if (normalizeUnicode(text).toLowerCase().includes(variant.toLowerCase())) {
      return 1;
    }
  }

  for (const variant of aliases.normalized) {
    if (normalizedText.includes(variant)) {
      return 0.8;
    }
  }

  return 0;
}
