# SEA Startup Due Diligence + KYC Agent

Hackathon MVP for seed investors screening Southeast Asian startups. The product turns a startup intake into an investor-ready memo with:

- company verification
- founder verification
- multilingual adverse-media findings
- cross-source inconsistencies
- risk score and recommendation
- recommended follow-up questions

The wedge is cross-lingual early-stage trust intelligence, not passport verification or enterprise AML.

## What’s implemented

- Next.js 16 App Router investor workspace with intake, sample cases, and dossier-style results
- Shared diligence domain model covering requests, evidence, flags, trust maps, and reports
- Jurisdiction router for `SG`, `ID`, `MY`, `TH`, `VN`, `MM`, and `PH`
- Multilingual query expansion across English, Bahasa Indonesia, Malay, Thai, Vietnamese, Burmese, Tagalog/Filipino, Simplified Chinese, and Traditional Chinese
- Alias expansion for founders and companies across reordered names, initials, diacritics, company suffixes, and mixed scripts
- Deterministic rules engine and risk scoring with guardrails so weak-source chatter cannot alone produce `High risk`
- Markdown memo export and print-friendly report view
- Seeded fixtures for the PRD scenarios plus optional live public-web augmentation for arbitrary companies

## Product behavior

Registry depth is strongest in the MVP for:

- Singapore
- Indonesia
- Malaysia

Broader multilingual search still contributes evidence for:

- Thailand
- Vietnam
- Myanmar
- Philippines

The seeded fixtures cover:

- clean company
- alias resolution
- Thai adverse media
- Vietnamese reporting
- Burmese-script evidence
- Malaysian registry mismatch
- weak-source guardrail
- official alert hit

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful scripts:

```bash
npm run lint
npm test
npm run build
```

## Architecture

Core pipeline files live under [`src/lib/diligence`](/Users/chaipinzheng/Dev/backup/src/lib/diligence):

- [`types.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/types.ts): shared schemas and report contracts
- [`routing.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/routing.ts): jurisdiction and language inference
- [`query-packs.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/query-packs.ts): multilingual search terms
- [`aliases.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/aliases.ts): alias normalization and matching helpers
- [`scoring.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/scoring.ts): deterministic flags, guardrails, and recommendations
- [`investigate.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/investigate.ts): end-to-end orchestration
- [`demo-fixtures.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/demo-fixtures.ts): reproducible PRD-aligned demo cases

Adapters live under [`src/lib/diligence/adapters`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/adapters):

- [`registry.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/adapters/registry.ts): fixture-backed registry workflow contract
- [`search.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/adapters/search.ts): optional public-web search via DuckDuckGo HTML
- [`web.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/adapters/web.ts): website extraction, RDAP lookup, translation helper
- [`deck.ts`](/Users/chaipinzheng/Dev/backup/src/lib/diligence/adapters/deck.ts): optional pitch deck parsing for PDF and text uploads

UI entry points:

- [`src/app/page.tsx`](/Users/chaipinzheng/Dev/backup/src/app/page.tsx)
- [`src/components/intelligence-workbench.tsx`](/Users/chaipinzheng/Dev/backup/src/components/intelligence-workbench.tsx)
- [`src/components/report/report-view.tsx`](/Users/chaipinzheng/Dev/backup/src/components/report/report-view.tsx)

## Current limitations

- Registry integrations for `SG`, `ID`, and `MY` are represented as clear adapter contracts plus seeded demo data, not production-grade authenticated connectors
- Public-web search is best-effort and intentionally optional
- PDF parsing is text-only in the MVP; no OCR is attempted
- Translation uses a lightweight web fallback and can degrade gracefully when unavailable
- The memo is exported as Markdown; PDF is currently handled through browser print

## Recommended next steps

- replace fixture-backed registry workflows with official SG/ID/MY connectors
- add persistent run storage for shareable report URLs and memo history
- expand regulator alert adapters per country
- add explicit evidence review controls and manual analyst disposition
- harden translation, retry, and crawl observability for production use
