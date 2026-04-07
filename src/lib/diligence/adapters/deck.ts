import { PDFParse } from "pdf-parse";

import type { DeckInsight } from "@/lib/diligence/types";

const supportedTextMimeTypes = new Set([
  "text/plain",
  "text/markdown",
  "application/json",
]);

function summarizeClaims(text: string) {
  const compact = text.replace(/\s+/g, " ").trim();
  const sentences = compact
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const extractedClaims = sentences
    .filter((sentence) =>
      /founded|since|customers|revenue|arr|mrr|gmv|hq|singapore|indonesia|malaysia|thailand|vietnam|myanmar|philippines/i.test(
        sentence,
      ),
    )
    .slice(0, 8);

  const foundedYearMatch = compact.match(/\b(20\d{2}|19\d{2})\b/);
  const tractionClaims = sentences
    .filter((sentence) =>
      /customers|users|revenue|arr|mrr|gmv|merchants|factories|accounts|pilot/i.test(
        sentence,
      ),
    )
    .slice(0, 4);

  return {
    extractedClaims,
    foundedYear: foundedYearMatch ? Number(foundedYearMatch[1]) : undefined,
    tractionClaims,
  };
}

export async function extractDeckInsight(file?: File | null): Promise<DeckInsight | undefined> {
  if (!file || file.size === 0) {
    return undefined;
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const fileName = file.name;
  let text = "";

  if (file.type === "application/pdf" || fileName.toLowerCase().endsWith(".pdf")) {
    const parser = new PDFParse({ data: buffer });
    const parsed = await parser.getText();
    await parser.destroy();
    text = parsed.text;
  } else if (
    supportedTextMimeTypes.has(file.type) ||
    /\.(txt|md|json)$/i.test(fileName)
  ) {
    text = buffer.toString("utf8");
  } else {
    text = `Pitch deck uploaded as ${fileName}. Text extraction is unavailable for this file type in the MVP.`;
  }

  const normalizedText = text.replace(/\n{3,}/g, "\n\n").trim().slice(0, 16000);
  const summary = summarizeClaims(normalizedText);

  return {
    fileName,
    text: normalizedText,
    extractedClaims: summary.extractedClaims,
    foundedYear: summary.foundedYear,
    tractionClaims: summary.tractionClaims,
  };
}
