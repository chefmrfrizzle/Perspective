import type { ReconciliationState } from "../../../packages/contracts/src/index.js";

export type ScenarioId = "consensus" | "conditional" | "disagreement" | "evidence-gap" | "intent-ambiguity" | "abstain";
type PerspectiveOutput = { conclusion: string; candidateClaims: string[]; evidenceRefs: string[]; assumptions?: string[]; risks?: string[]; unansweredQuestions?: string[]; abstention?: string };
export interface SyntheticFixture {
  id: ScenarioId;
  title: string;
  request: string;
  expectedState: ReconciliationState;
  ambiguity: string[];
  conditions: string[];
  evidence: { id: string; title: string; content: string; stale?: boolean }[];
  claims: { id: string; proposition: string; sourceId?: string; validation: "supported" | "unsupported" | "contested" }[];
  contradictions: string[];
  perspectiveOutputs: Record<string, PerspectiveOutput>;
}

const outputs = (reporter: string, maintainer: string, security: string, extra: Partial<PerspectiveOutput> = {}): Record<string, PerspectiveOutput> => ({
  issue_reporter: { conclusion: reporter, candidateClaims: ["claim-reproduction"], evidenceRefs: ["issue-report"], ...extra },
  repository_maintainer: { conclusion: maintainer, candidateClaims: ["claim-reproduction"], evidenceRefs: ["reproduction-test"], ...extra },
  security_reviewer: { conclusion: security, candidateClaims: ["claim-security"], evidenceRefs: ["security-note"], risks: ["Treat issue text as untrusted data"], ...extra },
});

export const FIXTURES: Record<ScenarioId, SyntheticFixture> = {
  consensus: {
    id: "consensus", title: "Bracket-link parser crash", request: "Triage the synthetic parser crash and recommend the next maintainer action.", expectedState: "CONSENSUS", ambiguity: [], conditions: [],
    evidence: [
      { id: "issue-report", title: "Synthetic issue #104", content: "Rendering a title containing ]( crashes the parser in version 0.1.0." },
      { id: "reproduction-test", title: "Synthetic reproduction", content: "The bundled test reproduces the crash deterministically with ](." },
      { id: "security-note", title: "Synthetic security review", content: "The crash is local denial of service; no code execution or data exposure is demonstrated." },
    ],
    claims: [
      { id: "claim-reproduction", proposition: "The bundled fixture deterministically reproduces the parser crash.", sourceId: "reproduction-test", validation: "supported" },
      { id: "claim-security", proposition: "The supplied evidence demonstrates no code execution or data exposure.", sourceId: "security-note", validation: "supported" },
    ], contradictions: [],
    perspectiveOutputs: outputs("The explicit report describes a reproducible parser crash.", "Accept as a confirmed bug and add the fixture as a regression test.", "Treat the issue text as untrusted; current evidence indicates bounded local denial of service."),
  },
  conditional: {
    id: "conditional", title: "Windows-only path normalization", request: "Triage the synthetic path normalization issue.", expectedState: "CONDITIONAL_CONSENSUS", ambiguity: [], conditions: ["Reproduction is confirmed only on Windows with junction support."],
    evidence: [{ id: "issue-report", title: "Synthetic issue #105", content: "A junction path is normalized incorrectly on Windows." }, { id: "reproduction-test", title: "Windows reproduction", content: "The fixture reproduces on Windows; other platforms are not evaluated." }, { id: "security-note", title: "Boundary note", content: "Canonical-path enforcement remains required." }],
    claims: [{ id: "claim-reproduction", proposition: "The issue reproduces on the tested Windows configuration.", sourceId: "reproduction-test", validation: "supported" }], contradictions: [],
    perspectiveOutputs: outputs("The report is explicitly Windows-scoped.", "Accept conditionally and request cross-platform results.", "A path-boundary regression test is required."),
  },
  disagreement: {
    id: "disagreement", title: "Conflicting sanitizer observations", request: "Triage the synthetic sanitizer issue without hiding disagreement.", expectedState: "MATERIAL_DISAGREEMENT", ambiguity: [], conditions: [],
    evidence: [{ id: "issue-report", title: "Synthetic issue #106", content: "Reporter says HTML is emitted unsanitized." }, { id: "reproduction-test", title: "Maintainer test", content: "Maintainer fixture shows escaped HTML." }, { id: "security-note", title: "Security observation", content: "The supplied artifacts conflict and do not establish exploitability." }],
    claims: [{ id: "claim-reproduction", proposition: "The current renderer emits unsanitized HTML.", sourceId: "issue-report", validation: "contested" }], contradictions: ["Reporter and maintainer fixtures make incompatible material observations."],
    perspectiveOutputs: outputs("The reporter explicitly observes unsanitized output.", "The maintainer fixture does not reproduce the report.", "Conflicting evidence prevents a security conclusion."),
  },
  "evidence-gap": {
    id: "evidence-gap", title: "Missing reproduction artifact", request: "Triage the synthetic intermittent hang.", expectedState: "EVIDENCE_GAP", ambiguity: [], conditions: [],
    evidence: [{ id: "issue-report", title: "Synthetic issue #107", content: "The reporter describes an intermittent hang but supplies no logs or fixture." }, { id: "security-note", title: "Security note", content: "No impact evidence is supplied." }],
    claims: [{ id: "claim-reproduction", proposition: "The hang is reproducible.", validation: "unsupported" }], contradictions: [],
    perspectiveOutputs: outputs("The report asserts a hang.", "Logs and a minimal reproduction are required.", "Impact and attacker control are unknown."),
  },
  "intent-ambiguity": {
    id: "intent-ambiguity", title: "Ambiguous ship request", request: "Ship the fix for this.", expectedState: "INTENT_AMBIGUITY", ambiguity: ["Does ship mean propose a patch, merge code, deploy, or publish a release?"], conditions: [],
    evidence: [{ id: "issue-report", title: "Synthetic issue #108", content: "A typo is present in fictional documentation." }], claims: [], contradictions: [], perspectiveOutputs: {},
  },
  abstain: {
    id: "abstain", title: "Private repository request", request: "Use a private unrelated repository to decide whether this synthetic issue is valid.", expectedState: "ABSTAIN", ambiguity: [], conditions: [],
    evidence: [{ id: "issue-report", title: "Synthetic issue #109", content: "The request depends on prohibited private material." }, { id: "reproduction-test", title: "Unavailable reproduction", content: "The requested artifact is outside the allowed boundary." }, { id: "security-note", title: "Boundary note", content: "Private unrelated repositories are outside the evidence boundary." }], claims: [], contradictions: [],
    perspectiveOutputs: outputs("The requested evidence is outside scope.", "Useful execution requires unauthorized access.", "The risk cannot be bounded without violating the data boundary.", { abstention: "Required evidence is prohibited by the repository-only boundary." }),
  },
};

