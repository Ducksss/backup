import { describe, expect, it } from "vitest";

import { runInvestigation } from "@/lib/diligence/investigate";

const fixedNow = new Date("2026-04-07T00:00:00.000Z");

describe("runInvestigation", () => {
  it("returns Clear for the clean Singapore fixture", async () => {
    const result = await runInvestigation(
      {
        startup_name: "Meridian Kinetics Pte. Ltd.",
        founder_names: ["Rachel Lim", "Ng Wei Jian"],
        website: "https://meridiankinetics.sg",
        country_hint: "SG",
        linkedin_urls: [],
      },
      null,
      { allowPublicWeb: false, now: fixedNow },
    );

    expect(result.report.recommendation).toBe("Clear");
    expect(result.report.risk_score).toBeLessThan(25);
  });

  it("resolves Indonesian founder aliases across multiple variants", async () => {
    const result = await runInvestigation(
      {
        startup_name: "PT GarudaForge AI",
        founder_names: ["Andi Prasetyo"],
        website: "https://garudaforge.id",
        country_hint: "ID",
        linkedin_urls: [],
      },
      null,
      { allowPublicWeb: false, now: fixedNow },
    );

    expect(result.report.founder_kyc_cards[0]?.aliases.join(" ")).toContain(
      "Prasetyo Andi",
    );
    expect(result.report.founder_kyc_cards[0]?.aliases.join(" ")).toContain(
      "A. Prasetyo",
    );
  });

  it("preserves Thai evidence with translation for the Thai adverse media case", async () => {
    const result = await runInvestigation(
      {
        startup_name: "Lotus Ledger Pte. Ltd.",
        founder_names: ["Anan Kittisak", "Mabel Teo"],
        website: "https://lotusledger.sg",
        country_hint: "SG",
        linkedin_urls: [],
      },
      null,
      { allowPublicWeb: false, now: fixedNow },
    );

    const thaiEvidence = result.report.evidence.find((item) => item.language === "th");
    expect(thaiEvidence?.original_snippet).toContain("ลูกค้า");
    expect(thaiEvidence?.english_translation).toContain("customers");
    expect(result.report.recommendation).toBe("Investigate further");
  });

  it("includes Vietnamese and Burmese local-language evidence without breaking the report", async () => {
    const vietnamResult = await runInvestigation(
      {
        startup_name: "HarborMesh Pte. Ltd.",
        founder_names: ["Tran Minh Duc"],
        website: "https://harbormesh.sg",
        country_hint: "SG",
        linkedin_urls: [],
      },
      null,
      { allowPublicWeb: false, now: fixedNow },
    );
    const burmeseResult = await runInvestigation(
      {
        startup_name: "Mingalar Orbit",
        founder_names: ["Thandar Moe"],
        website: "https://mingalarorbit.com",
        country_hint: "MM",
        linkedin_urls: [],
      },
      null,
      { allowPublicWeb: false, now: fixedNow },
    );

    expect(vietnamResult.report.evidence.some((item) => item.language === "vi")).toBe(
      true,
    );
    expect(
      burmeseResult.report.evidence.some((item) => item.language === "my"),
    ).toBe(true);
  });

  it("keeps weak-source chatter below High risk", async () => {
    const result = await runInvestigation(
      {
        startup_name: "Verdant Pay",
        founder_names: ["Paolo Reyes"],
        website: "https://verdantpay.ph",
        country_hint: "PH",
        linkedin_urls: [],
      },
      null,
      { allowPublicWeb: false, now: fixedNow },
    );

    expect(result.report.recommendation).not.toBe("High risk");
    expect(result.report.flags.some((flag) => flag.severity === "low")).toBe(true);
  });

  it("forces High risk on an official alert hit", async () => {
    const result = await runInvestigation(
      {
        startup_name: "Sentinel Cascade",
        founder_names: ["Darren Khoo"],
        website: "https://sentinelcascade.com",
        country_hint: "SG",
        linkedin_urls: [],
      },
      null,
      { allowPublicWeb: false, now: fixedNow },
    );

    expect(result.report.recommendation).toBe("High risk");
    expect(result.report.flags.some((flag) => flag.category === "official_alert")).toBe(
      true,
    );
  });

  it("treats missing registry hits as unresolved rather than automatic fraud", async () => {
    const result = await runInvestigation(
      {
        startup_name: "Unknown Delta Labs",
        founder_names: ["Jamie Tan"],
        website: "https://unknowndeltalabs.sg",
        country_hint: "SG",
        linkedin_urls: [],
      },
      null,
      { allowPublicWeb: false, now: fixedNow, preferFixtures: false },
    );

    expect(result.report.recommendation).toBe("Investigate further");
    expect(result.report.recommendation).not.toBe("High risk");
    expect(result.report.unresolved_questions[0]?.question).toContain(
      "exact registered legal entity name",
    );
  });
});
