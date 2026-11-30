import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkCompliancePolicy, COMPLIANCE_POLICY_PATH } from "./compliance-policy.mjs";

const root = new URL("../../", import.meta.url);
const policy = JSON.parse(readFileSync(new URL(COMPLIANCE_POLICY_PATH, root), "utf8"));
const dsm = readFileSync(new URL("requirements/DOMAIN-STATE-MODEL.md", root), "utf8");

// Returns a deep copy of the policy with one path replaced; the original stays untouched.
const withPath = (doc, path, value) => {
  const [head, ...rest] = path;
  return rest.length === 0
    ? { ...doc, [head]: value }
    : { ...doc, [head]: withPath(doc[head] ?? {}, rest, value) };
};

const mapRestriction = (doc, name, f) => ({ ...doc, restrictions: doc.restrictions.map((r) => (r.name === name ? f(r) : r)) });
const mapBasis = (doc, name, f) =>
  withPath(doc, ["permissionProvenance", "bases"], doc.permissionProvenance.bases.map((b) => (b.name === name ? f(b) : b)));

const failsWith = (doc, pattern) => {
  const violations = checkCompliancePolicy(doc, dsm);
  assert.ok(violations.some((v) => pattern.test(v)), `expected ${pattern}, got ${JSON.stringify(violations)}`);
};

test("the accepted policy conforms to OWNER-2026-11-30-03 and DSM-07A", () => {
  assert.deepEqual(checkCompliancePolicy(policy, dsm), []);
});

test("a wrong schema is reported alone", () => {
  assert.deepEqual(checkCompliancePolicy({ schema: "x" }, dsm), [`${COMPLIANCE_POLICY_PATH}: schema: expected mercatus.outbound-compliance/v1`]);
  assert.equal(checkCompliancePolicy(undefined, dsm).length, 1);
});

test("lawful basis: Unknown or unevidenced permissions never authorize a commercial send", () => {
  failsWith(mapBasis(policy, "Unknown", (b) => ({ ...b, authorizesCommercial: true })), /'Unknown' must never authorize/);
  failsWith(withPath(policy, ["permissionProvenance", "evidenceRequired"], false), /without evidence/);
  failsWith(withPath(policy, ["permissionProvenance", "expiredTreatedAsAbsent"], false), /expired permission/);
  failsWith(withPath(policy, ["permissionProvenance", "fields"], ["basis", "purpose"]), /must record 'jurisdiction'/);
});

test("restriction lifting: recipient-originated needs consent, operator-originated keeps operator lifting", () => {
  failsWith(mapRestriction(policy, "Unsubscribed", (r) => ({ ...r, liftRequires: "AuthorizedOperatorTransition" })), /Unsubscribed must lift only on new, recorded, affirmative consent/);
  failsWith(mapRestriction(policy, "ObjectedToProcessing", (r) => ({ ...r, origin: "operator" })), /ObjectedToProcessing must be recipient-originated/);
  failsWith(mapRestriction(policy, "DoNotEngage", (r) => ({ ...r, liftRequires: "RecordedAffirmativeConsent" })), /DoNotEngage must keep operator lifting/);
  failsWith({ ...policy, restrictions: policy.restrictions.filter((r) => r.name !== "InvalidAddress") }, /restrictions must be exactly/);
  failsWith(withPath(policy, ["unsubscribeDefaultScope", "channels"], "email"), /all offerings and all channels/);
});

test("jurisdiction: only US and CA, unknown or unsupported defers", () => {
  failsWith(withPath(policy, ["jurisdictions", "supported"], ["US", "CA", "UK"]), /exactly US and CA/);
  failsWith(withPath(policy, ["jurisdictions", "unknownOrUnsupported", "outcome"], "Allowed"), /Deferred \[DetermineJurisdiction\]/);
});

test("message compliance: every mandatory element is checked and failures are Rejected", () => {
  failsWith(withPath(policy, ["contentCheck", "elements"], policy.contentCheck.elements.filter((e) => e !== "PostalAddress")), /'PostalAddress'/);
  failsWith(withPath(policy, ["contentCheck", "elements"], policy.contentCheck.elements.filter((e) => e !== "Art14NoticeAtFirstContact")), /'Art14NoticeAtFirstContact'/);
  failsWith(withPath(policy, ["contentCheck", "optOutMinimumValidityDays"], 30), /at least 60 days/);
  failsWith(withPath(policy, ["contentCheck", "failureOutcome"], "Warned"), /must be Rejected/);
  failsWith(withPath(policy, ["contentCheck", "deterministic"], false), /deterministic/);
});

test("opt-out by free text becomes Unsubscribed within one business day", () => {
  failsWith(withPath(policy, ["optOutProcessing", "channels"], ["Link"]), /opt-out by 'FreeTextReply'/);
  failsWith(withPath(policy, ["optOutProcessing", "deadlineBusinessDays"], 10), /one business day/);
  failsWith(withPath(policy, ["optOutProcessing", "resultingRestriction"], "DoNotContact"), /Unsubscribed restriction/);
});

test("sending, endorsements and AI disclosure keep the accepted rules", () => {
  failsWith(withPath(policy, ["sending", "humanApprovalRequired"], "first-contact"), /human-approved/);
  failsWith(withPath(policy, ["sending", "senderAuthenticationBeforeRealSend"], ["SPF"]), /DMARC alignment/);
  failsWith(withPath(policy, ["sending", "legalReviewBeforeRealSend"], false), /legal review/);
  failsWith(withPath(policy, ["endorsements", "aiGeneratedTestimonialsAllowed"], true), /AI-generated testimonials/);
  failsWith(withPath(policy, ["aiDisclosure", "directAgentConversation"], "none"), /disclose AI/);
});

test("erasure and placement: crypto-shredding without history rewrite, separate store, sensitive classes excluded", () => {
  failsWith(withPath(policy, ["personalData", "erasure", "rewriteGitHistory"], true), /never rewrite Git history/);
  failsWith(withPath(policy, ["personalData", "plaintextInGit"], true), /plaintext/);
  failsWith(withPath(policy, ["personalData", "keyStore", "default"], "managed-kms"), /self-hosted/);
  failsWith(withPath(policy, ["personalData", "notStoredInV1"], ["Complaint"]), /'BadgePhoto' must not be stored/);
  failsWith(withPath(policy, ["personalData", "commercialStore", "writers"], ["host-identity", "ci"]), /only the host identity/);
  failsWith(withPath(policy, ["personalData", "rpoHours"], 48), /RPO/);
  failsWith(withPath(policy, ["personalData", "loadTestBeforeProduction", "scaleMultiple"], 1), /2x planning scale/);
});

test("every policy restriction must be defined in DSM-07A", () => {
  const extra = { ...policy, restrictions: [...policy.restrictions, { name: "Paused", scope: "contact", origin: "operator", liftRequires: "AuthorizedOperatorTransition" }] };
  failsWith(extra, /'Paused' is not defined in DSM-07A/);
  assert.ok(checkCompliancePolicy(policy, "## 7a. CommunicationEligibility\n\nDoNotContact\n\n## 8. Lead").some((v) => /'Unsubscribed' is not defined/.test(v)));
});

test("fail-safe agent setting, tracking consent and stop thresholds (DF-MERCATUS-DOM-2026-0006)", () => {
  failsWith(withPath(policy, ["agentRestrictionSetting", "agentsMaySet"], ["Unsubscribed", "DoNotContact"]), /only recipient-originated/);
  failsWith(withPath(policy, ["agentRestrictionSetting", "agentsMayLift"], true), /never lift/);
  failsWith(withPath(policy, ["agentRestrictionSetting", "obligation"], "None"), /ReviewRestriction/);
  failsWith(withPath(policy, ["trackingConsent", "nonEssentialTracking"], "opt-out"), /prior opt-in/);
  failsWith(withPath(policy, ["trackingConsent", "identityStitchingReversible"], false), /reversible/);
  failsWith(withPath(policy, ["deliverabilityThresholds", "spamComplaint", "campaignPauseCount"], 3), /single spam complaint/);
  failsWith(withPath(policy, ["deliverabilityThresholds", "spamComplaint", "senderPauseRatePercent"], 0.3), /0\.1%/);
  failsWith(withPath(policy, ["deliverabilityThresholds", "hardBounce", "campaignPauseRatePercent"], 3), /2% or more/);
  failsWith(withPath(policy, ["deliverabilityThresholds", "hardBounce", "senderPauseRatePercent"], 10), /5% or more/);
  failsWith(withPath(policy, ["deliverabilityThresholds", "hardBounce", "senderPauseRatePercent"], 0), /5% or more/);
  failsWith(withPath(policy, ["deliverabilityThresholds", "resume"], "automatic"), /human transition/);
  const stricter = withPath(policy, ["deliverabilityThresholds", "hardBounce", "campaignPauseRatePercent"], 1);
  assert.deepEqual(checkCompliancePolicy(stricter, dsm), []);
});
