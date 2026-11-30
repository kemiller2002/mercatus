# Domain Verification and Scenario Test Requirements

The implementation MUST turn the domain requirements into executable tests.

## Required test classes

ID: `DVR-01`

1. State transition tests for every aggregate.
2. Illegal-transition tests.
3. Invariant property tests where practical.
4. Capability/authorization tests.
5. Obligation-blocking tests.
6. Evidence freshness tests.
7. Negative-knowledge tests.
8. Optimistic-concurrency tests.
9. Idempotency tests.
10. External-effect Unknown/reconciliation tests.
11. Provider duplicate-event tests.
12. Approval version/hash invalidation tests.
13. Suppression/unsubscribe race tests.
14. Campaign pause race tests.
15. Entity merge/unmerge provenance tests.
16. Evidence dependency/cycle tests.
17. Projection rebuild/equivalence tests.
18. Agent authority tests.
19. Cost/budget stop tests.
20. Scenario tests corresponding to every scenario in SCENARIOS-AND-EXPANSION.md.
21. Erasure tests (`PRD-27.1`): after subject S is erased, no plaintext of S is recoverable from the store, projections, caches, fixtures, logs or key-store backups older than the retention window; a tombstone event exists for S; every aggregate that referenced S is still valid and shows S as erased; no Git history was rewritten.
22. Lawful-basis and jurisdiction tests (`DSM-07A`, `INT-11`, `INT-15.1`): a permission with basis Unknown, or without evidence, never authorizes a commercial send; a permission outside its purpose, channel or jurisdiction, or past its expiry, is treated as absent; an Unknown or unsupported jurisdiction gives `Deferred [DetermineJurisdiction]`; a recipient-originated restriction is not lifted by operator rationale and is lifted only with recorded affirmative consent; an operator-originated restriction is lifted by an authorized operator.
23. Message-compliance tests (`INT-22`): a message missing any mandatory element (truthful sender, non-deceptive subject, postal address, link opt-out, reply-keyword opt-out, opt-out valid for at least 60 days, GDPR Art. 14 notice at first contact) is Rejected and names the missing elements; a complete message passes; the check gives the same result for the same input and policy version; no message is sent without human approval.
24. Opt-out-by-free-text tests (`INT-22`, `DSM-07A`): an opt-out by link, reply keyword, free-text reply, `List-Unsubscribe` header or recorded verbal request produces an Unsubscribed restriction within one business day, scoped to all offerings and channels by default, with receipt and processing times recorded; a later send to that contact is blocked.

The executable specification checks for the accepted outbound-compliance policy (`requirements/outbound-compliance.json`) and the synthetic-data rules run now (CHK-COMP-01, CHK-DATA-01). Items 21 to 24 become domain tests when the stores, crypto and sending are implemented.

## Architecture tests

ID: `DVR-02`

Tests MUST detect:
- provider types leaking into domain;
- direct provider calls from agents;
- domain mutation bypassing transition functions;
- secrets committed as domain data;
- personal data, or a sensitive data class excluded by `PRD-27.1`, committed in plaintext to Git history;
- projections used as canonical write models;
- public claims without required evidence/approval;
- unsupported use of JavaScript where Limen/F# should own application behavior.

## Traceability

ID: `DVR-03`

Every implemented requirement SHOULD be traceable to tests and implementation evidence through Praxis (formerly ROS) and `docs/modernization/traceability.json`. Requirement IDs and test names SHOULD preserve that mapping.
