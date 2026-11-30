# Integration Requirements

## Architecture

ID: `INT-01`

The system MUST establish a provider-neutral canonical integration boundary before provider-specific implementations.

Suggested assemblies:
- Echelon.SalesMarketing.Integration
- Echelon.SalesMarketing.Integration.Contracts
- Echelon.SalesMarketing.Integration.Proton
- Echelon.SalesMarketing.Integration.Reddit
- Echelon.SalesMarketing.Integration.Meta
- Echelon.SalesMarketing.Integration.X
- Echelon.SalesMarketing.Integration.LinkedIn

Provider API types MUST NOT leak into the core domain.

## Capabilities

ID: `INT-02`

Providers MUST declare verified capabilities rather than implement a false common interface.

Potential capabilities:
Discovery, Search, Listening, Publishing, Conversation, Engagement, DirectMessaging, Identity, Analytics, Mentions, Reactions, Threading, Media, DeliveryStatus.

Unsupported actions MUST be unrepresentable or rejected by SDE capability checks.

## Canonical external types

ID: `INT-03`

Canonical contracts SHOULD include:
ExternalIdentity, ExternalOrganization, ExternalConversation, ExternalMessage, ExternalPost, ExternalComment, ExternalReaction, ExternalAudience, ExternalThread, ExternalMetric, ExternalAttachment, ExternalReference, ExternalEvidence.

Imported objects SHOULD preserve provider, provider object ID, canonical URL, observed/published timestamps, author, source/raw reference, content hash, and synchronization metadata where available.

## Observation pipeline

ID: `INT-04`

External material MUST remain distinct from interpretation:

External source -> Observation -> Evidence extraction -> Interpretation -> Hypothesis support/contradiction.

Observation SHOULD be first-class and reusable.

## Listening

ID: `INT-05`

Listening and publishing MUST be separate pipelines.

Listening SHOULD support problem discovery, customer language, objections, competitors/alternatives, market signals, implementation failures, dissatisfaction, triggers, and technology/industry shifts.

## Reddit

ID: `INT-06`

Reddit SHOULD initially be used primarily for research/listening rather than promotion.

Initial capabilities SHOULD prioritize discovery, search, post/comment observation, thread context, provenance, evidence creation, and customer-language extraction.

## Meta/Facebook

ID: `INT-07`

Meta SHOULD be evaluated by market/audience rather than assumed universally useful. Potential relevance includes restaurant, foodservice, small-business, local-business, accessibility, and other community-driven markets.

## X

ID: `INT-08`

X SHOULD initially be evaluated for technology/industry discussion, executive commentary, announcements, complaints, AI discourse, conferences, and emerging signals. Listening precedes autonomous publishing.

## Proton

ID: `INT-09`

Proton Mail SHOULD be the first outbound communication adapter because it exercises the complete outreach loop.

Domain commands SHOULD remain provider-neutral, such as SendOutreachMessage, SendFollowUp, RecordInboundMessage, RecordDeliveryFailure, RecordDeliverySuccess, and RecordReply.

Proton-specific identifiers, auth, threading, translation, delivery mechanics, and errors belong in the adapter.

## Campaign targets and outreach

ID: `INT-10`

CampaignTarget MUST be an explicit entity.

Suggested lifecycle:
Identified -> Researched -> QualifiedForOutreach -> MessagePrepared -> ApprovedToSend -> Sent -> Responded -> FollowUpDue -> Converted/Closed.

Outreach eligibility SHOULD derive from market/problem/ICP fit, organization/contact evidence, campaign strategy, channel policy, and communication eligibility.

First contact requires human approval.

## Communication eligibility

ID: `INT-11`

The system MUST model CommunicationEligibility as defined in DOMAIN-STATE-MODEL section 7a (`DSM-07A`): restrictions DoNotContact, Unsubscribed, ObjectedToProcessing, InvalidAddress and organization-level DoNotEngage; permissions RelationshipOnly, MarketingAllowed, DirectOutreachAllowed, ExistingCustomer. A restriction always overrides a permission and stays active until explicitly lifted.

Every permission MUST carry the provenance defined in `DSM-07A`: basis, purpose, channel, jurisdiction, evidence, expiry and the recording actor. A permission with basis Unknown, or with no evidence, MUST NOT authorize a commercial send. Send-time eligibility MUST check basis, scope (purpose, channel, jurisdiction), expiry and evidence, not only the absence of restrictions.

Recipient-originated restrictions (Unsubscribed, ObjectedToProcessing) lift only on new, recorded, affirmative consent from the data subject. Operator-originated restrictions (DoNotContact, DoNotEngage, InvalidAddress) are lifted by an authorized operator transition. An unsubscribe covers all Echelon offerings and all channels unless the recipient explicitly chose a narrower scope (DF-MERCATUS-DOM-2026-0003).

Capabilities MAY include CanSendMarketingEmail, CanSendDirectPersonalEmail, and CanSendTransactionalEmail.

Agents MUST NOT independently override eligibility.

## Sequences

ID: `INT-12`

Sequences SHOULD respond to state, evidence, policy, response, obligations, time, and campaign status rather than blindly execute elapsed-time drip rules.

Stop conditions include response, decline, unsubscribe, invalid address, pause/completion, no longer fitting ICP, invalidated hypothesis, excessive negative/bounce signals, policy violation, human stop, and budget thresholds.

## External effects

ID: `INT-13`

Every consequential provider action SHOULD create an ExternalEffect with effect ID, provider, operation, domain entity, requester, approver where needed, timestamps, result, provider ID, idempotency key, error/retry state.

The system MUST distinguish intent, attempt, confirmed external effect, and persisted internal state.

Unknown external effects MUST remain unknown until reconciled rather than being collapsed into failure.

## Integration inbox

ID: `INT-14`

Inbound flow:
Provider -> Adapter -> Canonical inbound event -> Integration Inbox -> Domain processor.

Events MAY include MessageReceived, CommentReceived, MentionReceived, ReplyReceived, ReactionObserved, PostObserved, MetricObserved, DeliverySucceeded, DeliveryFailed, IdentityObserved, ThreadUpdated.

Adapters SHOULD remain thin. Business interpretation belongs to the domain.

## Channel policy

ID: `INT-15`

ChannelPolicy SHOULD define allowed/prohibited operations, approvals, automation level, content/outreach restrictions, account restrictions, rate controls, and escalation conditions.

Agents MUST request domain transitions such as RequestPublication or RequestOutreach rather than call provider APIs directly.

ChannelPolicy MUST include the versioned jurisdiction rule set (`INT-15.1`) and MUST state, per channel, the AI-disclosure rule from `INT-22`.

### Jurisdiction rules

ID: `INT-15.1`

Decided in DF-MERCATUS-DOM-2026-0005 (REQ-EVAL-13).

- ChannelPolicy MUST include a versioned JurisdictionRuleSet listing the supported jurisdictions and, for each, its consent model, required message content, opt-out deadline and any business-to-business exemption.
- The supported jurisdictions are the United States and Canada. No other jurisdiction is supported.
- Each CampaignTarget MUST carry a determined jurisdiction with evidence.
- A commercial send to a target whose jurisdiction is Unknown, or is not supported, MUST produce `Deferred [DetermineJurisdiction]`. Unknown never bypasses an invariant (`DSM-22`).
- EU/EEA and UK recipients stay unsupported until the data-subject-rights and compliance-ownership work (WI-0040) is done and the owner adds them to the rule set.

## Publishing

ID: `INT-16`

Publishing flow:
Content strategy -> Canonical asset -> Channel variant -> Review -> Approval -> Scheduled publication -> External effect -> Metrics -> Learning.

The same copy SHOULD NOT automatically be sprayed across every channel.

## Reputation and anti-spam

ID: `INT-17`

The system SHOULD optimize for high-quality conversations rather than volume.

Controls SHOULD include daily/campaign limits, duplicate prevention, rate/domain throttling where relevant, bounce/rejection monitoring, immediate unsubscribe enforcement, review of new campaigns, and stop thresholds.

Sender authentication and deliverability (DF-MERCATUS-DOM-2026-0005; REQ-EVAL-36):
- Outbound email MUST be sent from an Echelon-controlled domain whose SPF, DKIM and DMARC records are published and aligned. No real send may happen before that alignment is verified.
- Commercial email SHOULD include `List-Unsubscribe` and `List-Unsubscribe-Post` (RFC 8058 one-click unsubscribe).
- Bounce and complaint stop thresholds MUST be numeric in ChannelPolicy, and tested, before the first real send. The initial values (DF-MERCATUS-DOM-2026-0006) are below. Planning volume is about 2,000 messages a year, so count rules apply alongside rate rules, and whichever trips first wins:
  - **Spam complaint, campaign:** any single spam complaint (a feedback-loop report, a recipient reply calling the message spam, or a postmaster report attributable to a campaign) pauses that campaign and opens a review obligation.
  - **Spam complaint, sender:** a user-reported spam rate of 0.1% or more over a rolling 30 days, or a second complaint in any rolling 30 days, pauses all commercial sending until a human review. Gmail asks senders to stay below 0.1% and never reach 0.3%; Yahoo's bulk ceiling is 0.3%.
  - **Hard bounce, campaign:** a hard-bounce rate of 2% or more over the campaign's last 100 sends (or all its sends, if fewer), once it has at least 2 hard bounces, pauses that campaign.
  - **Hard bounce, sender:** a hard-bounce rate of 5% or more over the last 100 commercial sends, or 5 hard bounces in any rolling 7 days, pauses all commercial sending until a human review. 5% is the level at which Amazon SES places an account under review.
  - Every hard bounce sets InvalidAddress on that address at once.
  - Resuming a paused campaign or sender is a human transition that records actor, rationale and time.

Proton Mail Bridge limits (recorded here; the adapter work is WI-0042, REQ-EVAL-12):
- Proton gives no delivery receipt, so `Delivered` is not observable for Proton. SMTP acceptance by the Bridge means only that the provider accepted the message, never that it was delivered.
- The adapter MUST generate a unique `Message-ID` per external effect and use it as the idempotency and reconciliation key. An Unknown effect is reconciled by finding that `Message-ID` in the Sent folder over IMAP before any retry.
- Bounces, auto-replies and unsubscribe replies arrive as inbound mail and MUST be parsed from IMAP into canonical inbound events.

## Reliability

ID: `INT-18`

Integrations MUST account for idempotency, retries, provider outages, rate limits, duplicate inbound events, partial completion, stale state, authorization expiration, revoked credentials, send-succeeded/state-update-failed, and state-updated/send-failed scenarios.

## Security

ID: `INT-19`

Credentials MUST NOT live in normal GitHub domain data. Least privilege applies separately to observation, drafting, requesting, approving, publishing, and direct messaging.

## Provider verification

ID: `INT-20`

Capabilities MUST be verified against current provider documentation and actual account/API access. Consumer-app functionality MUST NOT be assumed to exist in an API.

## Implementation order

ID: `INT-21`

1. Canonical integration contracts
2. Provider simulator/test harness
3. Proton adapter
4. Observation + Evidence
5. Reddit listener
6. CustomerLanguage pipeline
7. Campaign state machine
8. ChannelPolicy
9. ExternalEffect journal
10. Integration Inbox
11. Limen campaign/research UI
12. Opportunity bridge
13. Content asset system
14. Metrics/learning
15. Meta/X integrations
16. LinkedIn integration when feasible
17. Publishing workflows
18. Multi-channel orchestration
19. Cross-provider analytics and learning

## Outbound message compliance

ID: `INT-22`

Decided in DF-MERCATUS-DOM-2026-0005 (owner decision OWNER-2026-11-30-03; REQ-EVAL-04, -38, -39). This is not legal advice. Legal review is required before any real send.

Pre-approval content check:
- Every outbound commercial message MUST pass a deterministic compliance check before it can be approved. A message that fails any element MUST be Rejected with the failing elements named.
- The check verifies: a truthful sender (From and Reply-To identify Echelon) and a subject that is not deceptive; Echelon's postal address; an opt-out by link and by reply keyword, each valid for at least 60 days after the send; and, when the message is the first communication to the data subject, a privacy notice meeting GDPR Art. 14.
- The check MUST also apply the content rules of the target's jurisdiction from `INT-15.1`.
- The check is deterministic: the same message, target and policy version always give the same result.

Opt-out processing:
- An opt-out received by any channel (link, reply keyword, free-text reply, `List-Unsubscribe` header or a note of a verbal request) MUST become an Unsubscribed restriction (`DSM-07A`) within one business day of receipt.
- The system MUST record the receipt time and the processing time of every opt-out.
- The default scope of the restriction is all Echelon offerings and all channels (DF-MERCATUS-DOM-2026-0003).

Lawful basis:
- A commercial send requires an in-scope, unexpired permission with evidence and a basis other than Unknown (`DSM-07A`, `INT-11`), and a supported jurisdiction (`INT-15.1`).

Approval, testimonials and AI:
- Every outbound message MUST be approved by a human before it is sent. No outbound message is sent autonomously.
- A testimonial or endorsement MUST have the endorser's written consent on record and MUST disclose any material connection between the endorser and Echelon.
- AI-generated testimonials are prohibited.
- When an automated agent converses directly with a person, the conversation MUST disclose that the person is talking to an AI. A draft written with AI assistance and approved by a human is not labelled as AI.

Release gate:
- No real outbound send may happen until this check, the jurisdiction rule set (`INT-15.1`), SPF/DKIM/DMARC alignment (`INT-17`) and legal review are all in place (Gate B in REQ-EVAL-32).
