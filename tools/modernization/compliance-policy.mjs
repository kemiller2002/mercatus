// Pure conformance checks for requirements/outbound-compliance.json against the
// owner decision OWNER-2026-11-30-03 (DF-MERCATUS-DOM-2026-0003/0004/0005;
// PRD-27.1, PRD-27.2, DSM-07A, INT-11, INT-15.1, INT-17, INT-22).
//
// The policy file is the machine-readable form of the accepted decisions. These
// checks keep it from drifting below what the owner accepted. They do not
// evaluate sends: that behaviour belongs to the F# domain (DVR-02), and its
// tests are DOMAIN-VERIFICATION items 21 to 24. Every export is a total
// function from data to violation strings; verify-gate.mjs reads the files.

export const COMPLIANCE_POLICY_PATH = "requirements/outbound-compliance.json";

const RECIPIENT_ORIGINATED = Object.freeze(["Unsubscribed", "ObjectedToProcessing"]);
const OPERATOR_ORIGINATED = Object.freeze(["DoNotContact", "DoNotEngage", "InvalidAddress"]);
const PROVENANCE_FIELDS = Object.freeze(["basis", "purpose", "channel", "jurisdiction", "evidence", "expiry", "recordedBy"]);
const CONTENT_ELEMENTS = Object.freeze([
  "TruthfulSender",
  "NonDeceptiveSubject",
  "PostalAddress",
  "OptOutLink",
  "OptOutReplyKeyword",
  "Art14NoticeAtFirstContact",
]);
const OPT_OUT_CHANNELS = Object.freeze(["Link", "ReplyKeyword", "FreeTextReply"]);
const SUPPORTED_JURISDICTIONS = Object.freeze(["US", "CA"]);
const SENDER_AUTH = Object.freeze(["SPF", "DKIM", "DMARC"]);
const NOT_STORED_IN_V1 = Object.freeze(["HealthOrAccessibilityNote", "Complaint", "BadgePhoto"]);

const missing = (required, actual) => required.filter((x) => !(actual ?? []).includes(x));
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const rule = (ok, message) => (ok ? [] : [message]);
const prefix = (messages) => messages.map((m) => `${COMPLIANCE_POLICY_PATH}: ${m}`);

const restrictionByName = (doc) => new Map((doc.restrictions ?? []).map((r) => [r.name, r]));

const checkRestrictions = (doc) => {
  const byName = restrictionByName(doc);
  const expected = [...RECIPIENT_ORIGINATED, ...OPERATOR_ORIGINATED];
  return [
    ...rule(sameSet(expected, [...byName.keys()]), `restrictions must be exactly ${expected.join(", ")}`),
    ...RECIPIENT_ORIGINATED.flatMap((n) => [
      ...rule(byName.get(n)?.origin === "recipient", `${n} must be recipient-originated`),
      ...rule(
        byName.get(n)?.liftRequires === "RecordedAffirmativeConsent",
        `${n} must lift only on new, recorded, affirmative consent`,
      ),
    ]),
    ...OPERATOR_ORIGINATED.flatMap((n) => [
      ...rule(byName.get(n)?.origin === "operator", `${n} must be operator-originated`),
      ...rule(byName.get(n)?.liftRequires === "AuthorizedOperatorTransition", `${n} must keep operator lifting`),
    ]),
    ...rule(byName.get("DoNotEngage")?.scope === "organization", "DoNotEngage must be organization-scoped"),
    ...rule(
      doc.unsubscribeDefaultScope?.offerings === "all" && doc.unsubscribeDefaultScope?.channels === "all",
      "default unsubscribe scope must be all offerings and all channels",
    ),
    ...rule(doc.unsubscribeDefaultScope?.narrowerOnlyByRecipientChoice === true, "a narrower unsubscribe scope must need the recipient's choice"),
  ];
};

const checkProvenance = (doc) => {
  const p = doc.permissionProvenance ?? {};
  const unknown = (p.bases ?? []).find((b) => b.name === "Unknown");
  return [
    ...missing(PROVENANCE_FIELDS, p.fields).map((f) => `permission provenance must record '${f}'`),
    ...rule(unknown !== undefined, "basis 'Unknown' must be modelled"),
    ...rule(unknown?.authorizesCommercial === false, "basis 'Unknown' must never authorize a commercial send"),
    ...rule(p.evidenceRequired === true, "a permission without evidence must never authorize a commercial send"),
    ...rule(p.expiredTreatedAsAbsent === true, "an expired permission must be treated as absent"),
  ];
};

const checkJurisdictions = (doc) => {
  const j = doc.jurisdictions ?? {};
  return [
    ...rule(sameSet(SUPPORTED_JURISDICTIONS, j.supported ?? []), "supported jurisdictions must be exactly US and CA"),
    ...rule(
      j.unknownOrUnsupported?.outcome === "Deferred" && j.unknownOrUnsupported?.obligation === "DetermineJurisdiction",
      "unknown or unsupported jurisdiction must give Deferred [DetermineJurisdiction]",
    ),
  ];
};

const checkContent = (doc) => {
  const c = doc.contentCheck ?? {};
  const o = doc.optOutProcessing ?? {};
  return [
    ...rule(c.deterministic === true, "content check must be deterministic"),
    ...rule(c.failureOutcome === "Rejected", "a message failing the content check must be Rejected"),
    ...missing(CONTENT_ELEMENTS, c.elements).map((e) => `content check must verify '${e}'`),
    ...rule(Number.isFinite(c.optOutMinimumValidityDays) && c.optOutMinimumValidityDays >= 60, "opt-out must stay valid for at least 60 days"),
    ...missing(OPT_OUT_CHANNELS, o.channels).map((ch) => `opt-out by '${ch}' must be honoured`),
    ...rule(o.resultingRestriction === "Unsubscribed", "an opt-out must become an Unsubscribed restriction"),
    ...rule(Number.isFinite(o.deadlineBusinessDays) && o.deadlineBusinessDays <= 1, "an opt-out must be processed within one business day"),
    ...rule(o.recordReceiptAndProcessingTime === true, "opt-out receipt and processing times must be recorded"),
  ];
};

const checkSending = (doc) => {
  const s = doc.sending ?? {};
  const e = doc.endorsements ?? {};
  const a = doc.aiDisclosure ?? {};
  return [
    ...rule(s.humanApprovalRequired === "every-outbound-message", "every outbound message must be human-approved"),
    ...missing(SENDER_AUTH, s.senderAuthenticationBeforeRealSend).map((x) => `${x} alignment must be required before any real send`),
    ...rule(s.legalReviewBeforeRealSend === true, "legal review must be required before any real send"),
    ...rule(s.providerLimits?.Proton?.deliveredObservable === false, "Proton must record that Delivered is not observable"),
    ...rule(s.providerLimits?.Proton?.reconciliationKey === "Message-ID", "Proton reconciliation must use Message-ID"),
    ...rule(e.writtenConsentRequired === true, "testimonials must need written consent"),
    ...rule(e.materialConnectionDisclosed === true, "testimonials must disclose any material connection"),
    ...rule(e.aiGeneratedTestimonialsAllowed === false, "AI-generated testimonials must be prohibited"),
    ...rule(a.directAgentConversation === "disclose", "an automated agent conversing directly must disclose AI"),
    ...rule(a.humanApprovedAiAssistedDraft === "not-labelled", "human-approved AI-assisted drafts are not labelled"),
  ];
};

const checkPersonalData = (doc) => {
  const p = doc.personalData ?? {};
  const store = p.commercialStore ?? {};
  return [
    ...rule(p.plaintextInGit === false, "personal data must never be committed in plaintext"),
    ...rule(p.subjectReference === "opaque-id", "commercial state must refer to people by opaque subject ids"),
    ...rule(p.keyPerSubject === true, "each data subject must have its own key"),
    ...rule(p.keyStore?.default === "self-hosted-deletable", "the default key store must be self-hosted and support true deletion"),
    ...rule(p.keyStore?.managedKmsRequires === "owner-spending-decision", "a managed KMS must need an owner spending decision"),
    ...rule(
      p.erasure?.destroyKey === true && p.erasure?.tombstoneEvent === true && p.erasure?.rewriteGitHistory === false,
      "erasure must destroy the key, write a tombstone and never rewrite Git history",
    ),
    ...rule(p.keyBackupRetentionShorterThanErasureDeadline === true, "key backups must be retained for less than the erasure deadline"),
    ...missing(NOT_STORED_IN_V1, p.notStoredInV1).map((c) => `'${c}' must not be stored in v1`),
    ...rule(store.separatePrivateRepository === true, "commercial state must live in a separate private repository"),
    ...rule(store.forcePush === false, "force-push to the commercial store must be forbidden"),
    ...rule(sameSet(["host-identity"], store.writers ?? []), "only the host identity may write the commercial store"),
    ...rule(store.credentialsForDevelopmentAgentsOrCi === false, "development agents and CI must hold no commercial-store credentials"),
    ...rule(Number.isFinite(p.rpoHours) && p.rpoHours <= 24, "RPO must be 24 hours or less"),
    ...rule(
      (p.loadTestBeforeProduction?.scaleMultiple ?? 0) >= 2 && missing(["rate-limit", "contention"], p.loadTestBeforeProduction?.covers).length === 0,
      "a rate-limit and contention load test at 2x planning scale must precede production",
    ),
  ];
};

// DF-MERCATUS-DOM-2026-0006 (owner answer 2026-11-30): fail-safe agent setting
// (REQ-EVAL-23), tracking consent (REQ-EVAL-25) and the initial stop thresholds
// (INT-17). Thresholds may only be made stricter without a new decision.
const checkAgentSetting = (doc) => {
  const a = doc.agentRestrictionSetting ?? {};
  return [
    ...rule(sameSet(RECIPIENT_ORIGINATED, a.agentsMaySet ?? []), "agents may set only recipient-originated restrictions"),
    ...rule(a.agentsMayLift === false, "agents must never lift a restriction"),
    ...rule(a.failSafe === true && a.obligation === "ReviewRestriction", "agent-set restrictions must be fail-safe with a ReviewRestriction obligation"),
    ...rule(a.misclassificationCorrection === "operator-with-source-evidence", "a misclassification may be reversed only by an operator with the source message as evidence"),
  ];
};

const checkTracking = (doc) => {
  const t = doc.trackingConsent ?? {};
  return [
    ...rule(t.nonEssentialTracking === "prior-opt-in", "non-essential tracking must need prior opt-in consent"),
    ...rule(t.unknownJurisdiction === "off", "non-essential tracking must be off for an unknown jurisdiction"),
    ...rule(t.identityStitchingRequiresBasis === true && t.identityStitchingReversible === true, "identity stitching must need a recorded basis and be reversible"),
    ...rule(t.anonymousAnalytics === "aggregated", "anonymous analytics must be aggregated"),
    ...rule(t.attributionLabelledAsModel === true, "attribution must be labelled as a model"),
  ];
};

const atMost = (v, max) => Number.isFinite(v) && v > 0 && v <= max;

const checkThresholds = (doc) => {
  const c = doc.deliverabilityThresholds?.spamComplaint ?? {};
  const b = doc.deliverabilityThresholds?.hardBounce ?? {};
  return [
    ...rule(atMost(c.campaignPauseCount, 1), "a single spam complaint must pause its campaign"),
    ...rule(atMost(c.senderPauseRatePercent, 0.1), "a spam rate of 0.1% or more must pause all sending"),
    ...rule(atMost(c.senderPauseCountPer30Days, 2), "a second complaint in 30 days must pause all sending"),
    ...rule(atMost(b.campaignPauseRatePercent, 2), "a hard-bounce rate of 2% or more must pause the campaign"),
    ...rule(atMost(b.senderPauseRatePercent, 5), "a hard-bounce rate of 5% or more must pause all sending"),
    ...rule(atMost(b.senderPauseCountPer7Days, 5), "5 hard bounces in 7 days must pause all sending"),
    ...rule(b.setsInvalidAddress === true, "a hard bounce must set InvalidAddress"),
    ...rule(doc.deliverabilityThresholds?.resume === "human-transition", "resuming after a pause must be a human transition"),
  ];
};

// The domain model is the single source of truth for restriction names (DSM-07A):
// every restriction in the policy must appear in section 7a.
const checkAgainstDomainModel = (doc, dsmMarkdown) => {
  const section = /## 7a\.[\s\S]*?(?=\n## )/.exec(dsmMarkdown ?? "")?.[0] ?? "";
  return (doc.restrictions ?? [])
    .map((r) => r.name)
    .filter((n) => !section.includes(n))
    .map((n) => `restriction '${n}' is not defined in DSM-07A`);
};

export const checkCompliancePolicy = (doc, dsmMarkdown) =>
  doc?.schema !== "mercatus.outbound-compliance/v1"
    ? prefix(["schema: expected mercatus.outbound-compliance/v1"])
    : prefix([
        ...rule(doc.status === "accepted", "status must be 'accepted'"),
        ...checkRestrictions(doc),
        ...checkProvenance(doc),
        ...checkJurisdictions(doc),
        ...checkContent(doc),
        ...checkSending(doc),
        ...checkPersonalData(doc),
        ...checkAgentSetting(doc),
        ...checkTracking(doc),
        ...checkThresholds(doc),
        ...checkAgainstDomainModel(doc, dsmMarkdown),
      ]);
