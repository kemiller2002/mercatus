---
id: DF-MERCATUS-DOM-2026-0005
title: "Outbound compliance: permission provenance, pre-approval content check, opt-out processing, US/Canada jurisdictions, sender authentication, endorsements and AI disclosure"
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
  - requirements/DOMAIN-STATE-MODEL.md
  - requirements/INTEGRATION-REQUIREMENTS.md
  - requirements/DOMAIN-VERIFICATION.md
  - requirements/outbound-compliance.json
  - research/decisions/DF-MERCATUS-DOM-2026-0003--amend-0001-decision-4-restriction-origin-and-unsubscribe-scope.md
  - docs/requirements-evaluation/REQUIREMENTS-EVALUATION-2026-11.md
tags: [domain, compliance, outbound, eligibility, owner-decision]
provenance:
  contributions:
    EXE-20261130T222020137Z-bbe633c9:
      operations: [created]
      at: 2026-11-30T22:26:11Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "Record owner decision OWNER-2026-11-30-03 (WI-0039)"
---

# DF-MERCATUS-DOM-2026-0005: Outbound compliance

- **Date:** 2026-11-30
- **Status:** accepted
- **Work item:** WI-0039 (REQ-EVAL-02, -04, -05, -13, -24, -36, -38, -39)
- **Authority:** repository owner. Owner decision OWNER-2026-11-30-03 in
  `kemiller2002/echelon-organization-administration` `work-queue/DECISIONS.md`
  ("Accept all", 2026-11-30).
- **Caveat:** this is not legal advice. Legal review is required before any
  real send.

## Decision

1. **Permission provenance.** Every permission records basis, purpose,
   channel, jurisdiction, evidence, expiry and the recording actor. A basis of
   Unknown, or no evidence, never authorizes a commercial send. An expired or
   out-of-scope permission counts as absent (REQ-EVAL-02, -24).
2. **Pre-approval content check.** A deterministic check runs before approval:
   truthful sender and subject; postal address; opt-out by link and by reply
   keyword, valid for at least 60 days; and a GDPR Art. 14 notice at first
   contact. A failing message is Rejected. An opt-out from any channel becomes
   an Unsubscribed restriction within one business day (REQ-EVAL-04).
3. **Restriction lifting and unsubscribe scope.** Recorded as
   DF-MERCATUS-DOM-2026-0003, which amends DF-MERCATUS-DOM-2026-0001
   Decision 4 (REQ-EVAL-05).
4. **Jurisdictions.** The US and Canada are supported. An Unknown or
   unsupported jurisdiction gives `Deferred [DetermineJurisdiction]`. EU/UK
   waits for WI-0040 (REQ-EVAL-13).
5. **Sender authentication.** SPF, DKIM and DMARC are aligned before any real
   send. Proton Bridge limits are recorded: there is no Delivered state, and
   reconciliation uses Message-ID (REQ-EVAL-36; adapter work stays in WI-0042).
6. **Testimonials** need written consent and disclosure of any material
   connection (REQ-EVAL-38).
7. **Human approval and AI.** Every outbound message is human-approved. No
   AI-generated testimonials. AI is disclosed when an automated agent
   converses directly; human-approved AI-assisted drafts are not labelled
   (REQ-EVAL-39).

## Not decided here

OWNER-2026-11-30-03 did not state rules for REQ-EVAL-23 (agents setting
restrictions fail-safe) or REQ-EVAL-25 (website tracking consent), which
WI-0039 also listed. They were not written into requirements and are filed
for an owner decision as WI-0060.

## Consequences

- `DSM-07A`, `INT-11`, `INT-15` and `INT-17` are amended; `INT-15.1`
  (jurisdiction rules) and `INT-22` (outbound message compliance) are added.
- DOMAIN-VERIFICATION adds the lawful-basis, message-compliance and
  opt-out-by-free-text test classes (items 22 to 24).
- Domain rules `DR-ELIG-03`, `DR-JUR-01`, `DR-COMP-01`, `DR-COMP-02` and
  `DR-COMP-03` are specified, unimplemented. `requirements/outbound-compliance.json`
  records the accepted policy; CHK-COMP-01 keeps it in line with this record.
- Implementation is future work: WI-0058 (domain gate and tests) and WI-0059
  (sender authentication, thresholds and legal review before any real send).
  No real message is sent by this decision.
