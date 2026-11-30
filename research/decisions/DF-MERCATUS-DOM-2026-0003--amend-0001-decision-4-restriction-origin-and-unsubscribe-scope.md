---
id: DF-MERCATUS-DOM-2026-0003
title: "Amendment of DF-MERCATUS-DOM-2026-0001 Decision 4: restriction origin, consent-only lifting of recipient restrictions, and unsubscribe scope"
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
  - research/decisions/DF-MERCATUS-DOM-2026-0001--owner-decisions-scope-ids-single-source-negative-precedence.md
  - research/decisions/DF-MERCATUS-DOM-2026-0005--outbound-compliance.md
  - requirements/DOMAIN-STATE-MODEL.md
  - requirements/INTEGRATION-REQUIREMENTS.md
  - requirements/outbound-compliance.json
  - docs/requirements-evaluation/REQUIREMENTS-EVALUATION-2026-11.md
tags: [domain, eligibility, compliance, amendment, owner-decision]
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

# DF-MERCATUS-DOM-2026-0003: Amendment of DF-MERCATUS-DOM-2026-0001 Decision 4

- **Date:** 2026-11-30
- **Status:** accepted
- **Amends:** DF-MERCATUS-DOM-2026-0001, Decision 4 ("Negative always overrides
  positive"), point 3 (lifting). Decisions 1 to 3, and points 1, 2 and 4 of
  Decision 4, are unchanged.
- **Work item:** WI-0039 (REQ-EVAL-05)
- **Authority:** repository owner. Owner decision OWNER-2026-11-30-03, recorded
  in `kemiller2002/echelon-organization-administration`
  `work-queue/DECISIONS.md`: the owner said "Accept all" to the recommendations
  on 2026-11-30.
- **Caveat:** this is not legal advice. Legal review is required before any
  real send.

## Context

Decision 4 point 3 let any restriction be lifted by an authorized transition
that records actor, rationale and time. For `Unsubscribed`, which is the
recipient's own instruction, an operator's rationale is not a legal basis to
resume commercial messages: CAN-SPAM requires later affirmative consent, CASL
requires consent, and GDPR Art. 21(3) ends processing for direct marketing
(REQ-EVAL-05). Decision 4 also did not say what an unsubscribe covers.

## Decision

1. Restrictions have an origin.
   - **Recipient-originated:** `Unsubscribed` and `ObjectedToProcessing` (new).
     They record the data subject's own instruction.
   - **Operator-originated:** `DoNotContact`, `DoNotEngage` and
     `InvalidAddress`. They record Echelon's decision or an observed fact.
2. A recipient-originated restriction is lifted only on new, recorded,
   affirmative consent from the data subject, kept as evidence. Operator
   rationale alone never lifts it, whoever holds `CanLiftRestriction`.
3. An operator-originated restriction keeps operator lifting: an explicit,
   authorized transition that records actor, rationale and time.
4. The default unsubscribe scope is all commercial communication from Echelon
   and all its offerings, on all channels. A narrower scope applies only when
   the recipient explicitly chose it, and that choice is recorded.
5. Unchanged from Decision 4: negatives override positives at every scope;
   restrictions are evaluated at send time; nothing lapses through campaign
   membership, inference, elapsed time or agent action; agents never lift a
   restriction; lifting keeps history.

## Consequences

- `DSM-07A` adds `ObjectedToProcessing`, the origin classes, the consent-only
  lifting rule and the default scope. `INT-11` and `DSM-22` follow.
- Domain rule `DR-ELIG-04` (specified, unimplemented) and test class
  DOMAIN-VERIFICATION item 22 cover the rule. `requirements/outbound-compliance.json`
  records it, and CHK-COMP-01 keeps it from regressing.
- Implementation in the F# domain is WI-0058.
