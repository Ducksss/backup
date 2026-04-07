import { languageLabels } from "@/lib/diligence/constants";
import type {
  EntitySheet,
  LanguageCode,
  SearchQuery,
  SearchQueryPack,
} from "@/lib/diligence/types";

type TermGroup = Record<
  LanguageCode,
  {
    complaint: string[];
    fraud: string[];
    lawsuit: string[];
    ownership: string[];
    director: string[];
    regulator: string[];
  }
>;

const termPacks: TermGroup = {
  en: {
    complaint: ["complaint", "allegation", "grievance", "consumer complaint"],
    fraud: ["fraud", "scam", "embezzlement", "corruption", "bribery"],
    lawsuit: ["lawsuit", "litigation", "sued", "court case", "judgment"],
    ownership: ["owner", "shareholder", "beneficial owner", "parent company"],
    director: ["director", "board member", "CEO", "managing director", "founder"],
    regulator: ["alert", "warning", "enforcement", "blacklist", "sanction"],
  },
  id: {
    complaint: ["aduan", "pengaduan", "keluhan", "laporan"],
    fraud: ["penipuan", "kecurangan", "penggelapan", "korupsi", "suap"],
    lawsuit: ["gugatan", "perkara", "tuntutan hukum", "putusan"],
    ownership: ["pemilik", "kepemilikan", "pemegang saham", "induk perusahaan"],
    director: ["direktur", "direksi", "komisaris", "direktur utama", "pendiri"],
    regulator: ["peringatan", "penegakan", "daftar hitam", "sanksi", "alert"],
  },
  ms: {
    complaint: ["aduan", "pengaduan", "rungutan", "laporan"],
    fraud: ["penipuan", "penyelewengan", "rasuah", "korupsi", "pengubahan wang haram"],
    lawsuit: ["saman", "litigasi", "kes mahkamah", "penghakiman"],
    ownership: ["pemilik", "pemilikan", "pemegang saham", "syarikat induk"],
    director: ["pengarah", "ahli lembaga", "pengarah urusan", "pengasas"],
    regulator: ["amaran", "penguatkuasaan", "senarai hitam", "sekatan", "alert"],
  },
  th: {
    complaint: ["ร้องเรียน", "คำร้องเรียน", "ข้อร้องเรียน", "กล่าวหา"],
    fraud: ["ฉ้อโกง", "ทุจริต", "หลอกลวง", "ยักยอก", "ฟอกเงิน"],
    lawsuit: ["ฟ้องร้อง", "คดีความ", "ดำเนินคดี", "คำพิพากษา"],
    ownership: ["เจ้าของ", "ผู้ถือหุ้น", "ผู้รับประโยชน์สูงสุด", "บริษัทแม่"],
    director: ["กรรมการ", "กรรมการบริษัท", "กรรมการผู้จัดการ", "ผู้ก่อตั้ง"],
    regulator: ["คำเตือน", "บังคับใช้", "บัญชีดำ", "คว่ำบาตร", "แจ้งเตือน"],
  },
  vi: {
    complaint: ["khiếu nại", "tố cáo", "phản ánh", "cáo buộc"],
    fraud: ["gian lận", "lừa đảo", "tham nhũng", "hối lộ", "rửa tiền"],
    lawsuit: ["kiện tụng", "vụ kiện", "khởi kiện", "phán quyết"],
    ownership: ["chủ sở hữu", "cổ đông", "chủ sở hữu hưởng lợi", "công ty mẹ"],
    director: ["giám đốc", "hội đồng quản trị", "tổng giám đốc", "người sáng lập"],
    regulator: ["cảnh báo", "xử phạt", "thực thi", "danh sách đen", "chế tài"],
  },
  my: {
    complaint: ["တိုင်ကြားမှု", "တိုင်ကြားချက်", "စွပ်စွဲချက်", "အစီရင်ခံစာ"],
    fraud: [
      "လိမ်လည်မှု",
      "အကျင့်ပျက်ခြစားမှု",
      "လာဘ်ပေးလာဘ်ယူမှု",
      "ငွေကြေးအလွဲသုံးစားမှု",
      "ငွေကြေးခဝါချမှု",
    ],
    lawsuit: ["တရားစွဲ", "တရားမှု", "တရားရုံးအမှု", "စီရင်ချက်"],
    ownership: ["ပိုင်ရှင်", "ပိုင်ဆိုင်မှု", "ရှယ်ယာရှင်", "မိခင်ကုမ္ပဏီ"],
    director: ["ဒါရိုက်တာ", "ညွှန်ကြားရေးမှူး", "ဘုတ်အဖွဲ့ဝင်", "တည်ထောင်သူ"],
    regulator: ["သတိပေးချက်", "အရေးယူ", "အမည်ပျက်စာရင်း", "ပိတ်ဆို့မှု", "အကြောင်းကြား"],
  },
  tl: {
    complaint: ["reklamo", "sumbong", "hinaing", "alegasyon", "ulat"],
    fraud: ["panloloko", "pandaraya", "estafa", "korapsyon", "suhol"],
    lawsuit: ["demanda", "kaso", "paghahabla", "hatol"],
    ownership: ["may-ari", "pagmamay-ari", "shareholder", "inang kumpanya"],
    director: ["direktor", "miyembro ng lupon", "punong ehekutibo", "tagapagtatag"],
    regulator: ["babala", "pagpapatupad", "blacklist", "parusa", "alerto"],
  },
  "zh-Hans": {
    complaint: ["投诉", "举报", "指控", "申诉"],
    fraud: ["欺诈", "诈骗", "贪污", "贿赂", "洗钱"],
    lawsuit: ["诉讼", "起诉", "官司", "判决"],
    ownership: ["所有人", "股东", "受益所有人", "母公司"],
    director: ["董事", "董事会成员", "总经理", "创始人"],
    regulator: ["警示", "执法", "黑名单", "制裁", "预警"],
  },
  "zh-Hant": {
    complaint: ["投訴", "舉報", "指控", "申訴"],
    fraud: ["欺詐", "詐騙", "貪污", "賄賂", "洗錢"],
    lawsuit: ["訴訟", "起訴", "官司", "判決"],
    ownership: ["所有人", "股東", "受益所有人", "母公司"],
    director: ["董事", "董事會成員", "總經理", "創辦人"],
    regulator: ["警示", "執法", "黑名單", "制裁", "預警"],
  },
};

function unique<T>(values: T[]) {
  return [...new Set(values)];
}

function quoteGroup(aliases: string[]) {
  return aliases
    .slice(0, 4)
    .map((alias) => `"${alias}"`)
    .join(" OR ");
}

function buildQuery(
  id: string,
  entity: string,
  language: LanguageCode,
  intent: SearchQuery["intent"],
  aliases: string[],
  terms: string[],
): SearchQuery {
  return {
    id,
    entity,
    language,
    intent,
    text: `(${quoteGroup(aliases)}) (${terms.slice(0, 4).join(" OR ")})`,
  };
}

export function buildQueryPack(entitySheet: EntitySheet): SearchQueryPack {
  const languages = unique(["en", ...entitySheet.search_strategy.languages]) as LanguageCode[];
  const queries: SearchQuery[] = [];
  const rationale: string[] = [
    "English kept in every query pack as the common investor review language.",
  ];

  for (const language of languages) {
    const pack = termPacks[language];
    rationale.push(
      `Expanded queries into ${languageLabels[language]} based on jurisdiction and script cues.`,
    );

    queries.push(
      buildQuery(
        `company-${language}-fraud`,
        entitySheet.canonical_company_name,
        language,
        "fraud",
        entitySheet.company_variants,
        [...pack.fraud, ...pack.complaint, ...pack.lawsuit],
      ),
    );
    queries.push(
      buildQuery(
        `company-${language}-ownership`,
        entitySheet.canonical_company_name,
        language,
        "ownership",
        entitySheet.company_variants,
        [...pack.ownership, ...pack.director],
      ),
    );

    for (const founder of entitySheet.canonical_founders) {
      const founderAliases = entitySheet.founder_variants[founder] ?? [founder];
      queries.push(
        buildQuery(
          `founder-${language}-${founder}-fraud`,
          founder,
          language,
          "fraud",
          founderAliases,
          [...pack.fraud, ...pack.complaint, ...pack.lawsuit],
        ),
      );
      queries.push(
        buildQuery(
          `founder-${language}-${founder}-director`,
          founder,
          language,
          "director",
          unique([founder, ...founderAliases, entitySheet.canonical_company_name]),
          [...pack.director, ...pack.ownership, ...pack.regulator],
        ),
      );
    }
  }

  return {
    languages,
    queries,
    rationale: unique(rationale),
  };
}
