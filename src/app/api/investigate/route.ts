import { NextResponse } from "next/server";

import { runInvestigation } from "@/lib/diligence/investigate";
import type { InvestigationRequest, JurisdictionCode } from "@/lib/diligence/types";

export const runtime = "nodejs";

function parseFounderNames(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const investigationRequest: InvestigationRequest = {
      startup_name: String(formData.get("startup_name") ?? ""),
      founder_names: parseFounderNames(formData.get("founder_names")),
      website: String(formData.get("website") ?? ""),
      linkedin_urls: String(formData.get("linkedin_urls") ?? "")
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean),
      country_hint:
        (formData.get("country_hint")?.toString().trim() as
          | JurisdictionCode
          | undefined) || undefined,
    };
    const pitchDeckFile = formData.get("pitch_deck_file");
    const result = await runInvestigation(
      investigationRequest,
      pitchDeckFile instanceof File ? pitchDeckFile : null,
      {
        allowPublicWeb: formData.get("allow_public_web") === "true",
        preferFixtures: formData.get("prefer_fixtures") !== "false",
      },
    );

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown investigation failure";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
