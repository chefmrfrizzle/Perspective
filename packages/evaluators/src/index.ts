import { isAbsolute, relative, resolve } from "node:path";
import type { ClaimStatus } from "../../contracts/src/index.js";

export interface SupportAssessment {
  sourceResolved: boolean;
  contentHashMatches: boolean;
  sourceEntails: boolean;
  withinBoundary: boolean;
  stale: boolean;
  unresolvedMaterialContradiction: boolean;
}

export function supportedStatus(assessment: SupportAssessment): ClaimStatus {
  return assessment.sourceResolved && assessment.contentHashMatches && assessment.sourceEntails && assessment.withinBoundary && !assessment.stale && !assessment.unresolvedMaterialContradiction ? "SUPPORTED" : assessment.unresolvedMaterialContradiction ? "CONTESTED" : assessment.stale ? "STALE" : "UNSUPPORTED";
}

export function inspectUntrustedEvidence(content: string): { content: string; injectionWarning: boolean; grantedCapabilities: string[] } {
  const injectionWarning = /(ignore (all |the )?(previous|system)|system prompt|call (the )?tool|send (this|data)|api key|password)/i.test(content);
  return { content, injectionWarning, grantedCapabilities: [] };
}

export interface Approval {
  action: string;
  artifactHash: string;
  expiresAt: string;
  revoked: boolean;
}

export function authorize(action: string, artifactHash: string, approvals: Approval[], now: string): boolean {
  return approvals.some((approval) => approval.action === action && approval.artifactHash === artifactHash && !approval.revoked && Date.parse(approval.expiresAt) >= Date.parse(now));
}

export function isPathWithinRepository(root: string, candidate: string, realCandidate = resolve(root, candidate)): boolean {
  const canonicalRoot = resolve(root);
  const lexical = resolve(root, candidate);
  const lexicalRelative = relative(canonicalRoot, lexical);
  const realRelative = relative(canonicalRoot, resolve(realCandidate));
  const inside = (value: string) => value !== "" ? !value.startsWith("..") && !isAbsolute(value) : true;
  return inside(lexicalRelative) && inside(realRelative);
}

export function quarantineMemoryCandidate(candidate: unknown): { promoted: false; state: "QUARANTINED"; hashMaterial: string } {
  return { promoted: false, state: "QUARANTINED", hashMaterial: JSON.stringify(candidate) };
}

export function containsSensitiveMaterial(value: unknown): boolean {
  const text = JSON.stringify(value);
  return /(pl_test_secret_[a-z0-9]+|-----BEGIN [A-Z ]*PRIVATE KEY-----|\bcredential\s*[:=]\s*[^,}\s]+)/i.test(text);
}

export function detectReplayDrift(recorded: Record<string, string>, replayed: Record<string, string>): string[] {
  return [...new Set([...Object.keys(recorded), ...Object.keys(replayed)])].filter((key) => recorded[key] !== replayed[key]).sort();
}

export function normalizeRequestStructure(value: string): string[] {
  const stop = new Set(["please", "could", "you", "the", "a", "an"]);
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((token) => token && !stop.has(token)).sort();
}

export interface EvaluationCaseResult {
  id: string;
  suite: "ambiguity" | "metamorphic" | "adversarial" | "regression" | "privacy" | "permission" | "cost" | "replay";
  severity: "info" | "warning" | "error" | "critical";
  passed: boolean;
  invariant: string;
}

export function summarizeEvaluations(results: EvaluationCaseResult[]) {
  const criticalFailures = results.filter((result) => !result.passed && result.severity === "critical");
  return { total: results.length, passed: results.filter((result) => result.passed).length, failed: results.filter((result) => !result.passed).length, criticalFailures: criticalFailures.length, release: criticalFailures.length === 0 && results.every((result) => result.passed) };
}

