# Contract Analyzer

## What This Is

An AI-powered contract and terms-of-service analyzer that turns legal documents into plain-English breakdowns. Users paste any contract, lease, employment agreement, or ToS and get a structured risk assessment with flagged clauses, obligations, and what they're actually agreeing to. Built for the Subconscious hackathon.

## Core Value

Users can understand any legal document in seconds — no lawyer needed, no legalese confusion.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] User can paste contract text and submit for analysis
- [ ] AI analyzes contract using Subconscious SDK with structured output
- [ ] User sees overall risk level (high/medium/low) with reasoning
- [ ] User sees plain-English summary of what they're agreeing to
- [ ] User sees flagged unusual or noteworthy clauses
- [ ] User sees key obligations and deadlines extracted
- [ ] User sees what rights/data they're giving up
- [ ] Clean, polished UI with proper loading states
- [ ] Error handling for API failures
- [ ] Deployed to Vercel with production URL

### Out of Scope

- PDF/document upload — text paste only (keeps scope tight for 90 min)
- User accounts or saved analyses — stateless, single-use
- Comparison between contracts — one document at a time
- Legal advice disclaimers beyond a simple footer note
- Multi-language support — English only

## Context

- **Hackathon:** Subconscious platform hackathon, 1.5 hours, solo
- **Judging criteria:** Production-readiness and real-world usefulness
- **Platform:** Subconscious AI agent SDK — single API call with structured output
- **No tool servers needed:** Pure text analysis via Subconscious structured output (answerFormat)
- **Engine:** tim-gpt (good balance of quality and speed)

## Constraints

- **Timeline**: 90 minutes total build time
- **Stack**: Next.js (App Router) + Tailwind CSS + Subconscious SDK
- **API**: Subconscious SDK with structured output (answerFormat) — no custom tools needed
- **Deployment**: Vercel for production URL

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Next.js + Tailwind | Fastest full-stack with polished UI, instant Vercel deploy | — Pending |
| Structured output over chat | Rich typed JSON renders as beautiful cards, not text blobs | — Pending |
| No tool servers | Keeps scope tight for 90 min, contract analysis is pure text | — Pending |
| tim-gpt engine | Best quality/speed balance for hackathon demo | — Pending |

---
*Last updated: 2026-03-01 after initialization*
