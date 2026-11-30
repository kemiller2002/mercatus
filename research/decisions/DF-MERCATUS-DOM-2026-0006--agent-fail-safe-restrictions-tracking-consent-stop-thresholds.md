---
id: DF-MERCATUS-DOM-2026-0006
title: "Fail-safe restriction setting by agents, website tracking consent, and initial bounce and complaint stop thresholds"
status: accepted
decision_type: domain
created: 2026-11-30
updated: 2026-11-30
created_by_agent: claude
confidence: medium
supersedes: []
superseded_by: []
evidence: []
related_documents:
  - research/decisions/DF-MERCATUS-DOM-2026-0003--amend-0001-decision-4-restriction-origin-and-unsubscribe-scope.md
  - research/decisions/DF-MERCATUS-DOM-2026-0005--outbound-compliance.md
  - requirements/DOMAIN-STATE-MODEL.md
  - requirements/PRODUCT-REQUIREMENTS.md
  - requirements/INTEGRATION-REQUIREMENTS.md
  - requirements/outbound-compliance.json
  - docs/requirements-evaluation/REQUIREMENTS-EVALUATION-2026-11.md
tags: [domain, compliance, eligibility, deliverability, owner-decision]
provenance:
  contributions:
    EXE-20261130T232228252Z-f70739be:
      operations: [created]
      at: 2026-11-30T23:23:26Z
      actor:
        kind: agent
        id: anthropic/claude-code
        provider: anthropic
        model: unknown
        runtime: claude-code
      reason: "Record owner answer on REQ-EVAL-23/25 and researched stop thresholds (WI-0060)"
---

# DF-MERCATUS-DOM-2026-0006: Fail-safe agent restrictions, tracking consent and stop thresholds

- **Date:** 2026-11-30
- **Status:** accepted
- **Work item:** WI-0060 (REQ-EVAL-23, REQ-EVAL-25; INT-17 thresholds from WI-0059)
- **Authority:** repository owner, answering in the sprint session on
  2026-11-30: "1 yes" (adopt the REQ-EVAL-23 and REQ-EVAL-25
  recommendations) and "2 do research and find an appropriate number" (the
  owner delegated the threshold values to the agent's research).
- **Caveat:** not legal advice. Legal review is required before any real send.

## Decision 1: agents set recipient restrictions fail-safe (REQ-EVAL-23)

Agents and the inbox processor may hold CanSetRestriction, limited to
recipient-originated restrictions (Unsubscribed, ObjectedToProcessing)
detected in inbound content. They set the restriction at once and open a
`ReviewRestriction` obligation that cites the source message. A human may
reverse a misclassification only as an operator correction that records the
source message as evidence. That is not a lift: a genuine recipient-originated
restriction still lifts only on recorded affirmative consent
(DF-MERCATUS-DOM-2026-0003). Agents never lift restrictions.

## Decision 2: website tracking consent (REQ-EVAL-25)

Non-essential tracking needs prior opt-in consent where ePrivacy, PECR or an
equivalent rule applies, recorded with wording version and time, and is off
when the visitor's jurisdiction is unknown. Identity stitching needs a
recorded basis and is reversible. Anonymous analytics are aggregated by
default. Attribution outputs are labelled as models.

## Decision 3: initial stop thresholds (INT-17)

Evidence:
- Gmail sender guidelines: keep the user-reported spam rate below 0.1% and
  never reach 0.3%; above 0.3% a sender loses mitigation until 7 days below it.
- Yahoo sender best practices: bulk senders stay below a 0.3% complaint rate.
- Amazon SES: an account goes under review at a 5% bounce rate or a 0.1%
  complaint rate, and may be paused above 10% bounces or 0.5% complaints.
- Common industry guidance keeps hard bounces below 2%.

Mercatus plans about 2,000 one-to-one messages a year, roughly 8 a business
day. At that volume a single complaint is already far above 0.1% of any
realistic window, so rates alone react too slowly. Count rules therefore run
alongside rate rules, and the first to trip wins:

| Signal | Campaign pause | Sender-wide pause |
|---|---|---|
| Spam complaint | any 1 complaint | 0.1% over 30 days, or a 2nd complaint in 30 days |
| Hard bounce | 2% of the last 100 campaign sends, once there are at least 2 | 5% of the last 100 sends, or 5 in any 7 days |

Every hard bounce sets InvalidAddress at once. Resuming is a human transition.
The values are set well inside the providers' own limits, since a single
sender domain on Proton has no shared reputation pool to absorb mistakes.
They may be made stricter without a new decision; loosening them needs one.

## Consequences

- `DSM-07A`, `DSM-20`, `PRD-21` and `INT-17` are amended.
- Domain rules `DR-ELIG-05`, `DR-TRK-01` and `DR-COMP-04` (specified,
  unimplemented). `requirements/outbound-compliance.json` records all three
  decisions and CHK-COMP-01 checks them.
- Implementing and testing the thresholds in ChannelPolicy stays in WI-0059;
  the agent setting rule is implemented under WI-0058.

## Sources

- https://support.google.com/a/answer/81126
- https://support.google.com/mail/answer/14229414
- https://senders.yahooinc.com/best-practices
- https://docs.aws.amazon.com/ses/latest/dg/reputation-dashboard-dg.html
- https://aws.amazon.com/premiumsupport/knowledge-center/ses-reputation-dashboard-bounce-rate/
