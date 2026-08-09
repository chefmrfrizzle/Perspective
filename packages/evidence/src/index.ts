import type { Claim, ClaimStatus, ClaimTransition, Source, SupportEvidence } from "../../contracts/src/index.js";
import { validateClaim, validateClaimTransition, validateSource } from "../../contracts/src/index.js";

export class EvidenceLedger {
  readonly #sources = new Map<string, Source>();
  readonly #claims = new Map<string, Claim>();

  addSource(source: Source): void {
    const result = validateSource(source);
    if (!result.ok) throw new Error(result.errors.join("; "));
    if (source.boundaryDecision !== "ADMITTED") throw new Error("denied sources cannot enter the evidence ledger");
    if (this.#sources.has(source.sourceId)) throw new Error(`duplicate source ${source.sourceId}`);
    this.#sources.set(source.sourceId, structuredClone(source));
  }

  addClaim(claim: Claim): void {
    const result = validateClaim(claim);
    if (!result.ok) throw new Error(result.errors.join("; "));
    if (this.#claims.has(claim.claimId)) throw new Error(`duplicate claim ${claim.claimId}`);
    this.#claims.set(claim.claimId, structuredClone(claim));
  }

  getClaim(claimId: string): Claim {
    const claim = this.#claims.get(claimId);
    if (!claim) throw new Error(`unknown claim ${claimId}`);
    return structuredClone(claim);
  }

  transitionClaim(claimId: string, to: ClaimStatus, actor: ClaimTransition["actor"], reason: string, at: string, evidence?: SupportEvidence): Claim {
    const claim = this.getClaim(claimId);
    const result = validateClaimTransition(claim.status, to, actor, evidence);
    if (!result.ok) throw new Error(result.errors.join("; "));
    if (to === "SUPPORTED") {
      for (const sourceId of claim.sourceCitations) if (!this.#sources.has(sourceId)) throw new Error(`unresolved source ${sourceId}`);
      if (claim.contradictionIds.length) throw new Error("claim has unresolved material contradiction");
    }
    claim.transitionHistory.push({ from: claim.status, to, actor, at, reason });
    claim.status = to;
    this.#claims.set(claimId, structuredClone(claim));
    return claim;
  }

  snapshot(): { sources: Source[]; claims: Claim[] } {
    return { sources: structuredClone([...this.#sources.values()]), claims: structuredClone([...this.#claims.values()]) };
  }
}

