---
id: DF-MERCATUS-DOM-2026-0004
title: "Personal-data placement: crypto-shredding, a separate host-only commercial store, no sensitive classes in v1, and store resilience"
status: accepted
decision_type: domain
created: 2026-11-30
updated: 2026-11-30
created_by_agent: claude
confidence: high
supersedes: []
superseded_by: []
evidence: []
related_documents:
  - requirements/PRODUCT-REQUIREMENTS.md
  - requirements/DOMAIN-VERIFICATION.md
  - requirements/outbound-compliance.json
  - research/decisions/DF-MERCATUS-DOM-2026-0002--first-slice-acceptance-and-transitions.md
  - docs/requirements-evaluation/REQUIREMENTS-EVALUATION-2026-11.md
tags: [domain, privacy, persistence, erasure, owner-decision]
provenance:
  contributions:
    EXE-20261130T222019913Z-059ee2ba:
      operations: [created]
      at: 2026-11-30T22:26:10Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "Record owner decision OWNER-2026-11-30-03 (WI-0037)"
---

# DF-MERCATUS-DOM-2026-0004: Personal-data placement

- **Date:** 2026-11-30
- **Status:** accepted
- **Work item:** WI-0037 (REQ-EVAL-01, -07, -20, -21, -35)
- **Authority:** repository owner. Owner decision OWNER-2026-11-30-03 in
  `kemiller2002/echelon-organization-administration` `work-queue/DECISIONS.md`
  ("Accept all", 2026-11-30).
- **Caveat:** this is not legal advice.

## Context

`PRD-27` makes GitHub the durable store with immutable history. Personal data
committed in plaintext could then be erased only by rewriting history across
every clone, which breaks commit SHAs used as audit evidence (REQ-EVAL-01).
No requirement placed commercial state in an access-controlled store
(REQ-EVAL-20), classified sensitive data (REQ-EVAL-07), or set backup and
capacity limits (REQ-EVAL-21, -35).

## Decision

1. **Crypto-shredding.** Commercial state stays in GitHub and refers to people
   only by opaque subject ids. Personal data enters Git only encrypted, with
   one key per data subject held outside Git in a store that supports true
   deletion. Erasure destroys the key and writes a tombstone event. Git
   history is never rewritten.
2. **Separate store.** Commercial state lives in a separate private repository.
   Force-push is forbidden, only the host identity writes, and development
   agents and CI hold no credentials for it.
3. **Sensitive classes.** Health and accessibility notes, complaints, and badge
   photos are not stored in v1.
4. **Key backups** keep a retention window shorter than the erasure deadline.
   The deadline comes from the data-subject-request work (WI-0040); until
   then it is 30 days (REQ-EVAL-06 default).
5. **RPO** for commercial state is 24 hours.
6. **Load test.** A GitHub rate-limit and contention load test at 2x planning
   scale must pass before production use.
7. **Key store.** The owner accepted all recommendations without choosing
   between a managed KMS (possibly paid) and a free self-hosted store. Under
   the sprint's no-paid-expenditure constraint the default is a free,
   self-hosted key store that supports true deletion, with backup rotation.
   Moving to a managed KMS needs a separate owner spending decision.

## Consequences

- `PRD-27` is amended; `PRD-27.1` (placement) and `PRD-27.2` (separate store)
  are added. `PRD-29` excludes accessibility notes and badge photos in v1.
  DOMAIN-VERIFICATION adds the erasure test class (item 21) and a `DVR-02`
  check for plaintext personal data.
- Domain rules `DR-PRIV-01` and `DR-PRIV-02` are specified, unimplemented.
  CHK-DATA-01 now also rejects fixture fields for the excluded sensitive
  classes, and CHK-COMP-01 checks the recorded policy.
- The repository stays synthetic-only (DF-MERCATUS-DOM-2026-0002, SDP-01 to
  SDP-06) until the key store and the separate store exist.
- Implementation is future work: WI-0055 (key store and crypto-shredding),
  WI-0056 (separate commercial repository and RPO), WI-0057 (persistence
  contract and load test). No real personal data is written by this decision.
