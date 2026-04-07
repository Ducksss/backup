import type { JurisdictionCode, LanguageCode } from "@/lib/diligence/types";

export const languageLabels: Record<LanguageCode, string> = {
  en: "English",
  id: "Bahasa Indonesia",
  ms: "Malay",
  th: "Thai",
  vi: "Vietnamese",
  my: "Burmese",
  tl: "Tagalog / Filipino",
  "zh-Hans": "Chinese (Simplified)",
  "zh-Hant": "Chinese (Traditional)",
};

export const jurisdictionLabels: Record<JurisdictionCode, string> = {
  SG: "Singapore",
  ID: "Indonesia",
  MY: "Malaysia",
  TH: "Thailand",
  VN: "Vietnam",
  MM: "Myanmar",
  PH: "Philippines",
};

export const jurisdictionLanguageDefaults: Record<
  JurisdictionCode,
  LanguageCode[]
> = {
  SG: ["en", "ms", "zh-Hans", "zh-Hant"],
  ID: ["en", "id"],
  MY: ["en", "ms", "zh-Hans", "zh-Hant"],
  TH: ["en", "th"],
  VN: ["en", "vi"],
  MM: ["en", "my"],
  PH: ["en", "tl"],
};

export const jurisdictionRegistrySupport: JurisdictionCode[] = ["SG", "ID", "MY"];

export const companySuffixes = [
  "pte ltd",
  "pte. ltd.",
  "pte. ltd",
  "private limited",
  "pt",
  "pt.",
  "sdn bhd",
  "sdn. bhd.",
  "berhad",
  "bhd",
  "inc",
  "inc.",
  "corp",
  "corp.",
  "co ltd",
  "co. ltd.",
  "limited",
  "ltd",
  "ltd.",
];

export const honorifics = [
  "mr",
  "mrs",
  "ms",
  "dr",
  "prof",
  "sir",
  "dato",
  "datuk",
  "tan sri",
  "hj",
  "haji",
  "hjh",
  "ir",
];

export const riskLexicon = {
  traction: [
    "customers",
    "gmv",
    "arr",
    "mrr",
    "revenue",
    "users",
    "active users",
    "since",
    "founded",
    "established",
    "traction",
    "growth",
  ],
  regulatory: [
    "alert",
    "warning",
    "enforcement",
    "sanction",
    "scam alert",
    "blacklist",
  ],
};

export const countryTldMap: Array<{ suffix: string; country: JurisdictionCode }> = [
  { suffix: ".sg", country: "SG" },
  { suffix: ".id", country: "ID" },
  { suffix: ".my", country: "MY" },
  { suffix: ".th", country: "TH" },
  { suffix: ".vn", country: "VN" },
  { suffix: ".mm", country: "MM" },
  { suffix: ".ph", country: "PH" },
];
