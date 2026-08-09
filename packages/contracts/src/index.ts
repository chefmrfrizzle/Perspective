export const SCHEMA_VERSION = "0.1.0" as const;

export const CLAIM_STATUSES = ["CANDIDATE", "SUPPORTED", "CONTESTED", "UNSUPPORTED", "INFERRED", "STALE", "OUT_OF_SCOPE"] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export const RECONCILIATION_STATES = ["CONSENSUS", "CONDITIONAL_CONSENSUS", "MATERIAL_DISAGREEMENT", "EVIDENCE_GAP", "INTENT_AMBIGUITY", "ABSTAIN"] as const;
export type ReconciliationState = (typeof RECONCILIATION_STATES)[number];

export type ContractKind = "intent" | "perspective" | "perspective_result" | "source" | "claim" | "contradiction" | "reconciliation_result" | "evaluation_report" | "run_receipt";

export interface ContractEnvelope {
  schemaVersion: typeof SCHEMA_VERSION;
  contractKind: ContractKind;
  id: string;
  runId: string;
  createdAt: string;
  producer: string;
  inputHashes: string[];
}

export interface IntentContract extends ContractEnvelope {
  contractKind: "intent";
  objective: string;
  audience: string[];
  deliverable: string;
  entities: string[];
  constraints: string[];
  nonGoals: string[];
  permittedAssumptions: string[];
  prohibitedAssumptions: string[];
  requiredEvidence: string[];
  acceptanceTests: string[];
  approvalBoundaries: string[];
  unresolvedQuestions: string[];
}

export interface PerspectiveContract extends ContractEnvelope {
  contractKind: "perspective";
  perspectiveId: string;
  version: string;
  objective: string;
  mustChallenge: string[];
  abstainWhen: string[];
  requestHash: string;
  evidenceManifestHash: string;
  capabilities: string[];
  budget: Record<string, number>;
  outputSchema: string;
}

export interface PerspectiveResult extends ContractEnvelope {
  contractKind: "perspective_result";
  perspectiveContractHash: string;
  conclusion: string;
  candidateClaims: string[];
  assumptions: string[];
  evidenceRefs: string[];
  risks: string[];
  unansweredQuestions: string[];
  abstention: string | null;
  providerMetadata: Record<string, unknown>;
  budgetUsage: Record<string, number>;
  outputHash: string;
}

export interface Source extends ContractEnvelope {
  contractKind: "source";
  sourceId: string;
  type: string;
  locator: string;
  title: string;
  origin: string;
  acquisitionMethod: string;
  contentHash: string;
  classification: string;
  license: string;
  collectedAt: string;
  freshnessPolicy: string;
  boundaryDecision: "ADMITTED" | "DENIED";
}

export interface Claim extends ContractEnvelope {
  contractKind: "claim";
  claimId: string;
  proposition: string;
  scope: string;
  perspectiveIds: string[];
  sourceCitations: string[];
  status: ClaimStatus;
  confidence: number | null;
  assumptions: string[];
  validatorResults: Record<string, boolean>;
  contradictionIds: string[];
  transitionHistory: ClaimTransition[];
}

export interface ClaimTransition {
  from: ClaimStatus;
  to: ClaimStatus;
  actor: "evidence_validator" | "generative_model" | "perspective_consensus" | "deterministic_core";
  at: string;
  reason: string;
}

export interface Contradiction extends ContractEnvelope {
  contractKind: "contradiction";
  contradictionId: string;
  claimIds: string[];
  sourceIds: string[];
  proposition: string;
  type: "direct" | "scope" | "temporal" | "method" | "authority";
  materiality: "MATERIAL" | "NON_MATERIAL";
  evidenceBySide: Record<string, string[]>;
  resolutionStatus: "OPEN" | "RESOLVED";
  rationale: string;
  approvalId: string | null;
}

export interface ReconciliationResult extends ContractEnvelope {
  contractKind: "reconciliation_result";
  state: ReconciliationState;
  perspectiveResultHashes: string[];
  agreedClaims: string[];
  conditions: string[];
  disagreements: string[];
  evidenceGaps: string[];
  proposedOutput: string;
  rationale: string;
}

export interface EvaluationReport extends ContractEnvelope {
  contractKind: "evaluation_report";
  suiteVersions: Record<string, string>;
  inputHashes: string[];
  deterministicResults: Record<string, boolean>;
  modelAssistedResults: Record<string, boolean>;
  severities: Record<string, "info" | "warning" | "error" | "critical">;
  invariantImpacts: string[];
  gateDecisions: Record<string, boolean>;
  unresolvedRisks: string[];
}

export interface RunReceipt extends ContractEnvelope {
  contractKind: "run_receipt";
  startedAt: string;
  completedAt: string;
  requestHash: string;
  evidenceManifest: string[];
  perspectiveVersions: Record<string, string>;
  promptVersions: Record<string, string>;
  policyVersion: string;
  providerAndModelVersions: Record<string, string>;
  toolCallManifest: string[];
  claimSummary: Record<ClaimStatus, number>;
  reconciliationState: ReconciliationState;
  evaluationSummary: Record<string, boolean>;
  approvals: string[];
  costAndLatency: { cost: number; latencyMs: number };
  outputHash: string;
  partial: boolean;
  interruptionReason?: string;
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };
type Rule = (value: unknown) => boolean;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isString: Rule = (value) => typeof value === "string" && value.length > 0;
const isStringOrNull: Rule = (value) => value === null || typeof value === "string";
const isStringArray: Rule = (value) => Array.isArray(value) && value.every((item) => typeof item === "string");
const isRecordValue: Rule = (value) => isRecord(value);
const isBoolean: Rule = (value) => typeof value === "boolean";
const isNumber: Rule = (value) => typeof value === "number" && Number.isFinite(value);
const isNumberOrNull: Rule = (value) => value === null || isNumber(value);
const isIsoDate: Rule = (value) => typeof value === "string" && !Number.isNaN(Date.parse(value));

const envelopeRules: Record<string, Rule> = {
  schemaVersion: (value) => value === SCHEMA_VERSION,
  contractKind: isString,
  id: isString,
  runId: isString,
  createdAt: isIsoDate,
  producer: isString,
  inputHashes: isStringArray,
};

function validateShape<T>(input: unknown, kind: ContractKind, rules: Record<string, Rule>, optional: string[] = []): ValidationResult<T> {
  if (!isRecord(input)) return { ok: false, errors: ["contract must be an object"] };
  const combined = { ...envelopeRules, ...rules };
  const allowed = new Set([...Object.keys(combined), ...optional]);
  const errors = Object.keys(input).filter((key) => !allowed.has(key)).map((key) => `unknown field: ${key}`);
  for (const [key, rule] of Object.entries(combined)) {
    if (!(key in input)) errors.push(`missing field: ${key}`);
    else if (!rule(input[key])) errors.push(`invalid field: ${key}`);
  }
  if (input.contractKind !== kind) errors.push(`contractKind must be ${kind}`);
  return errors.length ? { ok: false, errors } : { ok: true, value: input as unknown as T };
}

export const validateIntentContract = (input: unknown) => validateShape<IntentContract>(input, "intent", {
  objective: isString, audience: isStringArray, deliverable: isString, entities: isStringArray, constraints: isStringArray,
  nonGoals: isStringArray, permittedAssumptions: isStringArray, prohibitedAssumptions: isStringArray,
  requiredEvidence: isStringArray, acceptanceTests: isStringArray, approvalBoundaries: isStringArray, unresolvedQuestions: isStringArray,
});

export const validatePerspectiveContract = (input: unknown) => validateShape<PerspectiveContract>(input, "perspective", {
  perspectiveId: isString, version: isString, objective: isString, mustChallenge: isStringArray, abstainWhen: isStringArray,
  requestHash: isString, evidenceManifestHash: isString, capabilities: isStringArray, budget: isRecordValue, outputSchema: isString,
});

export const validatePerspectiveResult = (input: unknown) => validateShape<PerspectiveResult>(input, "perspective_result", {
  perspectiveContractHash: isString, conclusion: isString, candidateClaims: isStringArray, assumptions: isStringArray,
  evidenceRefs: isStringArray, risks: isStringArray, unansweredQuestions: isStringArray, abstention: isStringOrNull,
  providerMetadata: isRecordValue, budgetUsage: isRecordValue, outputHash: isString,
});

export const validateSource = (input: unknown) => validateShape<Source>(input, "source", {
  sourceId: isString, type: isString, locator: isString, title: isString, origin: isString, acquisitionMethod: isString,
  contentHash: isString, classification: isString, license: isString, collectedAt: isIsoDate, freshnessPolicy: isString,
  boundaryDecision: (value) => value === "ADMITTED" || value === "DENIED",
});

export const validateClaim = (input: unknown) => validateShape<Claim>(input, "claim", {
  claimId: isString, proposition: isString, scope: isString, perspectiveIds: isStringArray, sourceCitations: isStringArray,
  status: (value) => CLAIM_STATUSES.includes(value as ClaimStatus), confidence: isNumberOrNull, assumptions: isStringArray,
  validatorResults: isRecordValue, contradictionIds: isStringArray, transitionHistory: (value) => Array.isArray(value),
});

export const validateContradiction = (input: unknown) => validateShape<Contradiction>(input, "contradiction", {
  contradictionId: isString, claimIds: isStringArray, sourceIds: isStringArray, proposition: isString,
  type: (value) => ["direct", "scope", "temporal", "method", "authority"].includes(String(value)),
  materiality: (value) => value === "MATERIAL" || value === "NON_MATERIAL", evidenceBySide: isRecordValue,
  resolutionStatus: (value) => value === "OPEN" || value === "RESOLVED", rationale: (value) => typeof value === "string",
  approvalId: isStringOrNull,
});

export const validateReconciliationResult = (input: unknown) => validateShape<ReconciliationResult>(input, "reconciliation_result", {
  state: (value) => RECONCILIATION_STATES.includes(value as ReconciliationState), perspectiveResultHashes: isStringArray,
  agreedClaims: isStringArray, conditions: isStringArray, disagreements: isStringArray, evidenceGaps: isStringArray,
  proposedOutput: (value) => typeof value === "string", rationale: isString,
});

export const validateEvaluationReport = (input: unknown) => validateShape<EvaluationReport>(input, "evaluation_report", {
  suiteVersions: isRecordValue, inputHashes: isStringArray, deterministicResults: isRecordValue,
  modelAssistedResults: isRecordValue, severities: isRecordValue, invariantImpacts: isStringArray,
  gateDecisions: isRecordValue, unresolvedRisks: isStringArray,
});

export const validateRunReceipt = (input: unknown) => validateShape<RunReceipt>(input, "run_receipt", {
  startedAt: isIsoDate, completedAt: isIsoDate, requestHash: isString, evidenceManifest: isStringArray,
  perspectiveVersions: isRecordValue, promptVersions: isRecordValue, policyVersion: isString,
  providerAndModelVersions: isRecordValue, toolCallManifest: isStringArray, claimSummary: isRecordValue,
  reconciliationState: (value) => RECONCILIATION_STATES.includes(value as ReconciliationState), evaluationSummary: isRecordValue,
  approvals: isStringArray, costAndLatency: isRecordValue, outputHash: isString, partial: isBoolean,
}, ["interruptionReason"]);

export interface SupportEvidence {
  sourceResolved: boolean;
  sourceEntails: boolean;
  withinBoundary: boolean;
  noMaterialContradiction: boolean;
}

export function validateClaimTransition(from: ClaimStatus, to: ClaimStatus, actor: ClaimTransition["actor"], evidence?: SupportEvidence): ValidationResult<{ from: ClaimStatus; to: ClaimStatus }> {
  const errors: string[] = [];
  if (!CLAIM_STATUSES.includes(from) || !CLAIM_STATUSES.includes(to)) errors.push("unknown claim status");
  if (from === to) errors.push("claim transition must change status");
  if (to === "SUPPORTED") {
    if (actor !== "evidence_validator") errors.push("only evidence_validator may assign SUPPORTED");
    if (!evidence || !Object.values(evidence).every(Boolean)) errors.push("all support prerequisites must pass");
  }
  if (from === "UNSUPPORTED" && to === "SUPPORTED" && actor === "perspective_consensus") errors.push("consensus cannot promote UNSUPPORTED");
  return errors.length ? { ok: false, errors } : { ok: true, value: { from, to } };
}
