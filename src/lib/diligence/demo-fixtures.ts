import type {
  DeckInsight,
  EvidenceItem,
  InvestigationRequest,
  JurisdictionCode,
  RegistryRecord,
} from "@/lib/diligence/types";

export type DemoFixture = {
  startupName: string;
  request: InvestigationRequest;
  deckInsight?: DeckInsight;
  registryRecord?: RegistryRecord;
  evidence: EvidenceItem[];
};

const crawlTimestamp = "2026-04-07T00:00:00.000Z";

function makeEvidence(
  partial: Omit<EvidenceItem, "crawl_timestamp">,
): EvidenceItem {
  return {
    crawl_timestamp: crawlTimestamp,
    ...partial,
  };
}

function makeDomainEvidence(
  id: string,
  url: string,
  country: JurisdictionCode,
  text: string,
  translation = text,
  publishedAt?: string,
) {
  return makeEvidence({
    id,
    url,
    title: "Domain registration record",
    source_name: "RDAP",
    source_type: "domain_rdap",
    tier: 1,
    language: "en",
    country,
    original_snippet: text,
    english_translation: translation,
    published_at: publishedAt,
    entities: [],
    confidence: 0.92,
  });
}

export const demoFixtures: DemoFixture[] = [
  {
    startupName: "Meridian Kinetics Pte. Ltd.",
    request: {
      startup_name: "Meridian Kinetics Pte. Ltd.",
      founder_names: ["Rachel Lim", "Ng Wei Jian"],
      website: "https://meridiankinetics.sg",
      linkedin_urls: [],
      country_hint: "SG",
    },
    deckInsight: {
      fileName: "meridian-kinetics-seed.pdf",
      text: "Founded in 2021. Building factory robotics workflow software across Singapore and Johor.",
      extractedClaims: [
        "Founded in 2021",
        "Singapore HQ",
        "Robotics workflow software",
      ],
      foundedYear: 2021,
      tractionClaims: ["Pilots across six factory groups"],
    },
    registryRecord: {
      companyName: "Meridian Kinetics Pte. Ltd.",
      registrationNumber: "202112345R",
      status: "Live",
      incorporationDate: "2021-05-18",
      address: "71 Ayer Rajah Crescent, Singapore",
      sector: "Industrial software",
      directors: ["Rachel Lim", "Ng Wei Jian"],
      url: "https://demo.registry.sg/meridian-kinetics",
      country: "SG",
      official: true,
    },
    evidence: [
      makeDomainEvidence(
        "meridian-domain",
        "https://rdap.org/domain/meridiankinetics.sg",
        "SG",
        "Domain meridiankinetics.sg registered on 2021-04-29.",
        undefined,
        "2021-04-29",
      ),
      makeEvidence({
        id: "meridian-news",
        url: "https://www.businesstimes.example/meridian-kinetics-seed",
        title: "Meridian Kinetics pilots robotics workflow software with SG manufacturers",
        source_name: "Regional Business Times",
        source_type: "news",
        tier: 2,
        language: "en",
        country: "SG",
        original_snippet:
          "Meridian Kinetics, founded by Rachel Lim and Ng Wei Jian, is running paid pilots with six manufacturers in Singapore and Johor.",
        english_translation:
          "Meridian Kinetics, founded by Rachel Lim and Ng Wei Jian, is running paid pilots with six manufacturers in Singapore and Johor.",
        published_at: "2025-11-12",
        entities: ["Meridian Kinetics Pte. Ltd.", "Rachel Lim", "Ng Wei Jian"],
        confidence: 0.88,
      }),
      makeEvidence({
        id: "meridian-site",
        url: "https://meridiankinetics.sg",
        title: "Meridian Kinetics",
        source_name: "Company website",
        source_type: "company_website",
        tier: 4,
        language: "en",
        country: "SG",
        original_snippet:
          "Factory robotics workflows for Southeast Asian precision manufacturing teams.",
        english_translation:
          "Factory robotics workflows for Southeast Asian precision manufacturing teams.",
        entities: ["Meridian Kinetics Pte. Ltd."],
        confidence: 0.7,
      }),
    ],
  },
  {
    startupName: "PT GarudaForge AI",
    request: {
      startup_name: "PT GarudaForge AI",
      founder_names: ["Andi Prasetyo"],
      website: "https://garudaforge.id",
      linkedin_urls: [],
      country_hint: "ID",
    },
    deckInsight: {
      text: "Founded in 2022. GarudaForge AI helps Indonesian industrial distributors automate procurement.",
      extractedClaims: ["Founded in 2022", "Indonesia footprint", "Industrial procurement AI"],
      foundedYear: 2022,
      tractionClaims: ["35 distributor accounts"],
    },
    registryRecord: {
      companyName: "PT GarudaForge AI",
      registrationNumber: "9123456789012",
      status: "Active",
      incorporationDate: "2022-08-03",
      address: "Jakarta Selatan, Indonesia",
      sector: "Enterprise software",
      directors: ["Andi Prasetyo"],
      url: "https://demo.registry.id/garudaforge",
      country: "ID",
      official: true,
    },
    evidence: [
      makeDomainEvidence(
        "garuda-domain",
        "https://rdap.org/domain/garudaforge.id",
        "ID",
        "Domain garudaforge.id registered on 2022-07-10.",
        undefined,
        "2022-07-10",
      ),
      makeEvidence({
        id: "garuda-news-id",
        url: "https://teknologi.example/garudaforge-ai",
        title: "GarudaForge AI bantu distributor industri lewat otomasi pengadaan",
        source_name: "Teknologi Nusantara",
        source_type: "news",
        tier: 2,
        language: "id",
        country: "ID",
        original_snippet:
          "Pendiri Prasetyo Andi mengatakan platform ini sudah dipakai 35 distributor industri.",
        english_translation:
          "Founder Prasetyo Andi said the platform is already used by 35 industrial distributors.",
        published_at: "2025-09-22",
        entities: ["PT GarudaForge AI", "Prasetyo Andi"],
        confidence: 0.85,
      }),
      makeEvidence({
        id: "garuda-profile",
        url: "https://community.example/andi-prasetyo",
        title: "A. Prasetyo on industrial procurement",
        source_name: "Founder community",
        source_type: "professional_profile",
        tier: 3,
        language: "en",
        country: "ID",
        original_snippet:
          "A. Prasetyo, also listed as Andi Prasetyo, previously led procurement digitization at a Jakarta distributor.",
        english_translation:
          "A. Prasetyo, also listed as Andi Prasetyo, previously led procurement digitization at a Jakarta distributor.",
        entities: ["Andi Prasetyo", "A. Prasetyo"],
        confidence: 0.67,
      }),
    ],
  },
  {
    startupName: "Lotus Ledger Pte. Ltd.",
    request: {
      startup_name: "Lotus Ledger Pte. Ltd.",
      founder_names: ["Anan Kittisak", "Mabel Teo"],
      website: "https://lotusledger.sg",
      linkedin_urls: [],
      country_hint: "SG",
    },
    deckInsight: {
      text: "Founded in 2023. Singapore-based treasury software for exporters in Thailand and Vietnam.",
      extractedClaims: ["Founded in 2023", "Treasury software", "Thailand expansion"],
      foundedYear: 2023,
      tractionClaims: ["40 exporters onboarded"],
    },
    registryRecord: {
      companyName: "Lotus Ledger Pte. Ltd.",
      registrationNumber: "202334567H",
      status: "Live",
      incorporationDate: "2023-03-14",
      address: "Raffles Place, Singapore",
      sector: "Fintech software",
      directors: ["Mabel Teo", "Anan Kittisak"],
      url: "https://demo.registry.sg/lotus-ledger",
      country: "SG",
      official: true,
    },
    evidence: [
      makeEvidence({
        id: "lotus-thai",
        url: "https://economy.example/th/anan-kittisak-export",
        title: "อดีตลูกค้าตั้งคำถามระบบบริหารการเงินของ Anan Kittisak",
        source_name: "Thai Economy Watch",
        source_type: "news",
        tier: 2,
        language: "th",
        country: "TH",
        original_snippet:
          "ลูกค้าบางรายร้องเรียนเรื่องการส่งมอบโครงการล่าช้าและการสื่อสารที่ไม่ชัดเจนจากทีมของ Anan Kittisak.",
        english_translation:
          "Some customers complained about delayed project delivery and unclear communication from Anan Kittisak's team.",
        published_at: "2025-10-08",
        entities: ["Anan Kittisak"],
        confidence: 0.81,
      }),
      makeEvidence({
        id: "lotus-forum",
        url: "https://forum.example/th/lotus-ledger",
        title: "Is Lotus Ledger legit?",
        source_name: "StartupFounderForum",
        source_type: "forum",
        tier: 3,
        language: "th",
        country: "TH",
        original_snippet:
          "มีคนพูดถึงการส่งมอบระบบช้า แต่ยังไม่มีข้อมูลยืนยันอื่น",
        english_translation:
          "People mentioned slow delivery, but there is no other confirming information yet.",
        published_at: "2025-10-10",
        entities: ["Lotus Ledger Pte. Ltd."],
        confidence: 0.44,
      }),
    ],
  },
  {
    startupName: "HarborMesh Pte. Ltd.",
    request: {
      startup_name: "HarborMesh Pte. Ltd.",
      founder_names: ["Tran Minh Duc"],
      website: "https://harbormesh.sg",
      linkedin_urls: [],
      country_hint: "SG",
    },
    deckInsight: {
      text: "Founded in 2024. HarborMesh claims it has coordinated logistics for Vietnamese seafood exporters since 2021.",
      extractedClaims: ["Founded in 2024", "Vietnam logistics footprint", "Operating since 2021"],
      foundedYear: 2024,
      tractionClaims: ["Coordinated exporters since 2021"],
    },
    registryRecord: {
      companyName: "HarborMesh Pte. Ltd.",
      registrationNumber: "202401119K",
      status: "Live",
      incorporationDate: "2024-02-18",
      address: "One North, Singapore",
      sector: "Logistics software",
      directors: ["Tran Minh Duc"],
      url: "https://demo.registry.sg/harbormesh",
      country: "SG",
      official: true,
    },
    evidence: [
      makeDomainEvidence(
        "harbormesh-domain",
        "https://rdap.org/domain/harbormesh.sg",
        "SG",
        "Domain harbormesh.sg registered on 2024-01-29.",
        undefined,
        "2024-01-29",
      ),
      makeEvidence({
        id: "harbormesh-vn",
        url: "https://logistics.example.vn/tran-minh-duc",
        title: "Doanh nghiệp phản ánh dự án logistics của Tran Minh Duc triển khai chậm",
        source_name: "Vietnam Logistics Review",
        source_type: "news",
        tier: 2,
        language: "vi",
        country: "VN",
        original_snippet:
          "Một số doanh nghiệp phản ánh tiến độ chậm và hợp đồng phải sửa đổi nhiều lần.",
        english_translation:
          "Several businesses reported slow delivery and contracts that had to be amended multiple times.",
        published_at: "2025-08-17",
        entities: ["Tran Minh Duc"],
        confidence: 0.76,
      }),
    ],
  },
  {
    startupName: "Mingalar Orbit",
    request: {
      startup_name: "Mingalar Orbit",
      founder_names: ["Thandar Moe"],
      website: "https://mingalarorbit.com",
      linkedin_urls: [],
      country_hint: "MM",
    },
    deckInsight: {
      text: "Founded in 2022. Marketplace tooling for Myanmar social sellers.",
      extractedClaims: ["Founded in 2022", "Myanmar seller tools"],
      foundedYear: 2022,
      tractionClaims: ["Serving cross-border sellers"],
    },
    evidence: [
      makeEvidence({
        id: "mingalar-burmese",
        url: "https://community.example.mm/mingalar-orbit",
        title: "မင်္ဂလာ အော်ဘစ် အကြောင်း ဆွေးနွေးချက်",
        source_name: "Myanmar founder forum",
        source_type: "forum",
        tier: 3,
        language: "my",
        country: "MM",
        original_snippet:
          "Thandar Moe ရဲ့အဖွဲ့က seller tool အသစ်တစ်ခု ထုတ်ထားတယ်လို့ ပြောကြပါတယ်။",
        english_translation:
          "People say Thandar Moe's team has launched a new seller tool.",
        published_at: "2025-06-11",
        entities: ["Thandar Moe", "Mingalar Orbit"],
        confidence: 0.42,
      }),
    ],
  },
  {
    startupName: "Straits Nova Labs",
    request: {
      startup_name: "Straits Nova Labs",
      founder_names: ["Farah Nordin"],
      website: "https://straitsnova.my",
      linkedin_urls: [],
      country_hint: "MY",
    },
    deckInsight: {
      text: "Founded in 2019. AI workflow layer for Malaysian finance teams.",
      extractedClaims: ["Founded in 2019", "Malaysia footprint"],
      foundedYear: 2019,
      tractionClaims: ["Trusted by finance teams across Klang Valley"],
    },
    registryRecord: {
      companyName: "Straits Nova Ventures Sdn. Bhd.",
      registrationNumber: "202301998877",
      status: "Existing",
      incorporationDate: "2023-09-01",
      address: "Kuala Lumpur, Malaysia",
      sector: "Technology services",
      directors: ["Farah Nordin"],
      url: "https://demo.registry.my/straits-nova-ventures",
      country: "MY",
      official: true,
    },
    evidence: [
      makeDomainEvidence(
        "straits-domain",
        "https://rdap.org/domain/straitsnova.my",
        "MY",
        "Domain straitsnova.my registered on 2023-08-18.",
        undefined,
        "2023-08-18",
      ),
      makeEvidence({
        id: "straits-site",
        url: "https://straitsnova.my",
        title: "Straits Nova Labs",
        source_name: "Company website",
        source_type: "company_website",
        tier: 4,
        language: "en",
        country: "MY",
        original_snippet:
          "AI workflow layer for Malaysian finance teams founded in 2019.",
        english_translation:
          "AI workflow layer for Malaysian finance teams founded in 2019.",
        entities: ["Straits Nova Labs"],
        confidence: 0.68,
      }),
    ],
  },
  {
    startupName: "Verdant Pay",
    request: {
      startup_name: "Verdant Pay",
      founder_names: ["Paolo Reyes"],
      website: "https://verdantpay.ph",
      linkedin_urls: [],
      country_hint: "PH",
    },
    deckInsight: {
      text: "Founded in 2023. B2B payouts tooling for Philippine SMEs.",
      extractedClaims: ["Founded in 2023", "Philippines payouts"],
      foundedYear: 2023,
      tractionClaims: ["SME beta"],
    },
    evidence: [
      makeEvidence({
        id: "verdant-forum",
        url: "https://forum.example.ph/verdant-pay",
        title: "Verdant Pay delay thread",
        source_name: "Pinoy startup forum",
        source_type: "forum",
        tier: 3,
        language: "tl",
        country: "PH",
        original_snippet:
          "May nag-post na nahuli ang pilot payout integration, pero walang ibang ebidensya na panloloko ito.",
        english_translation:
          "Someone posted that a pilot payout integration was delayed, but there is no other evidence that it was a scam.",
        published_at: "2025-05-19",
        entities: ["Verdant Pay"],
        confidence: 0.39,
      }),
    ],
  },
  {
    startupName: "Sentinel Cascade",
    request: {
      startup_name: "Sentinel Cascade",
      founder_names: ["Darren Khoo"],
      website: "https://sentinelcascade.com",
      linkedin_urls: [],
      country_hint: "SG",
    },
    deckInsight: {
      text: "Cross-border remittance infrastructure for high-growth SEA merchants.",
      extractedClaims: ["Remittance infrastructure", "Cross-border merchants"],
      tractionClaims: ["Fast-growing merchant base"],
    },
    evidence: [
      makeEvidence({
        id: "sentinel-alert",
        url: "https://www.mas.gov.sg/investor-alert-list/sentinel-cascade",
        title: "Investor Alert List entry",
        source_name: "Monetary Authority of Singapore",
        source_type: "official_alert",
        tier: 1,
        language: "en",
        country: "SG",
        original_snippet:
          "Sentinel Cascade and Darren Khoo appear on the Investor Alert List for potential misrepresentation of regulated payment services status.",
        english_translation:
          "Sentinel Cascade and Darren Khoo appear on the Investor Alert List for potential misrepresentation of regulated payment services status.",
        published_at: "2025-12-03",
        entities: ["Sentinel Cascade", "Darren Khoo"],
        confidence: 0.98,
      }),
    ],
  },
];

export function findDemoFixture(request: InvestigationRequest) {
  const byName = demoFixtures.find(
    (fixture) =>
      fixture.startupName.toLowerCase() === request.startup_name.toLowerCase(),
  );

  if (byName) {
    return byName;
  }

  return demoFixtures.find(
    (fixture) => fixture.request.website.toLowerCase() === request.website.toLowerCase(),
  );
}
