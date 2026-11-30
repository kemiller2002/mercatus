# Mercatus known risks

Updated 2026-11-30 (WI-0037, WI-0039; OWNER-2026-11-30-03). First written 2026-11-14 (WI-0048) from the requirements evaluation
(`docs/requirements-evaluation/REQUIREMENTS-EVALUATION-2026-11.md`) and the UI
review (`docs/ui/UI-REVIEW.md`).

| Risk | Likelihood | Impact | Mitigation | Tracked by |
|---|---|---|---|---|
| Personal data is committed to Git history and cannot be erased | Low (decided) | High | Crypto-shredding with per-subject keys outside Git; no plaintext in Git; sensitive classes not stored in v1; synthetic fixtures only until the key store exists (CHK-DATA-01) | DF-MERCATUS-DOM-2026-0004; WI-0055 |
| Commercial-store credentials reach development agents or CI | Medium | High | Separate private repository, host-only writes, no force-push, no agent or CI credentials (PRD-27.2) | WI-0056 |
| Key-store backup outlives an erasure, or a lost key destroys data before its time | Medium | High | Backup retention shorter than the erasure deadline; backup rotation; 24 h RPO for commercial state | WI-0055, WI-0056 |
| GitHub rate limits or ref contention stall the store in production | Medium | Medium | Persistence contract and a 2x planning-scale load test before production | WI-0057 |
| Outbound messages breach anti-spam or privacy law | Low until Gate B | High | Accepted rules: permission provenance, pre-approval content check, opt-out within one business day, consent-only lifting of Unsubscribed, US/Canada only, human approval (INT-22, DF-MERCATUS-DOM-2026-0005); no real send before SPF/DKIM/DMARC and legal review. The rules are not legal advice. | WI-0058, WI-0059, WI-0040 |
| A recipient-originated restriction is misclassified or set too late | Medium | High | Opt-out by any channel within one business day; agents set it fail-safe with a ReviewRestriction obligation (DF-MERCATUS-DOM-2026-0006) | WI-0058 |
| Sender reputation damaged by bounces or complaints | Medium | High | Count and rate stop thresholds in INT-17 (one complaint pauses a campaign; 2%/5% hard-bounce pauses) | WI-0059 |
| Ingested external text steers an agent (prompt injection) | Medium | High | Treat ingested content as data; command gateway; injection tests | WI-0041 |
| Provider terms forbid the planned use (Reddit approval, LinkedIn automation) | Medium | Medium | Provider terms assessment before each integration | WI-0042 |
| The first slice starts without a definition of done | Medium | Medium | Numbered PRD-25 acceptance criteria | WI-0038 |
| Folio and Forma diverge (namespace, icons, tokens) | High (today) | Medium | Separate print pages, token bridge, icon ban; upstream request | WI-0045, EV-MERCATUS-UI-2026-0001 |
| Documentation drifts from implementation | Medium | High | Modernization gate (inventory honesty, traceability, UI conformance) in CI | CHK-GATE |
| Process overhead exceeds decision value | Medium | Medium | Smallest process that preserves correctness; batch CI | AGENTS.md |
