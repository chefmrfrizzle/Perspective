"use client";

import { useMemo, useState } from "react";
import type { runSoftwareTriage } from "../../../examples/software-triage/src/index";

export type Scenario = Awaited<ReturnType<typeof runSoftwareTriage>>;
type View = "intent" | "perspectives" | "evidence" | "evaluation" | "receipt";
const views: { id: View; label: string }[] = [{ id: "intent", label: "Intent" }, { id: "perspectives", label: "Perspectives" }, { id: "evidence", label: "Evidence" }, { id: "evaluation", label: "Evaluation" }, { id: "receipt", label: "Run receipt" }];
const roleLabels: Record<string, { title: string; lens: string; number: string }> = {
  issue_reporter: { title: "Issue reporter", lens: "Literal interpreter", number: "01" },
  repository_maintainer: { title: "Repository maintainer", lens: "Practical operator", number: "02" },
  security_reviewer: { title: "Security reviewer", lens: "Adversarial examiner", number: "03" },
};

const stateLabel = (state: string) => state.toLowerCase().replaceAll("_", " ");
const perspectiveKey = (id: string) => Object.keys(roleLabels).find((key) => id.includes(key)) ?? "issue_reporter";

function StateBadge({ state }: { state: string }) {
  return <span className={`state-badge state-${state.toLowerCase().replaceAll("_", "-")}`}>{stateLabel(state)}</span>;
}

export function Playground({ scenarios }: { scenarios: Scenario[] }) {
  const [scenarioId, setScenarioId] = useState("consensus");
  const [view, setView] = useState<View>("intent");
  const scenario = useMemo(() => scenarios.find((item) => item.fixture.id === scenarioId) ?? scenarios[0]!, [scenarioId, scenarios]);

  const downloadReceipt = () => {
    const blob = new Blob([JSON.stringify(scenario.receipt, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = url; link.download = `${scenario.fixture.id}-run-receipt.json`; link.click(); URL.revokeObjectURL(url);
  };

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Perspective Lattice home"><span className="brand-mark">PL</span><span>Perspective Lattice</span></a>
        <div className="topbar-meta"><span className="signal"><i /> offline / mock-only</span><a href="https://github.com/chefmrfrizzle/Perspective">View source ↗</a></div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">Evidence-oriented agent assurance</p>
          <h1>Three lenses.<br />One evidence trail.<br /><em>No fake consensus.</em></h1>
          <p className="lede">Perspective Lattice turns ambiguous requests into inspectable intent, independent analyses, claim-level evidence, and a receipt you can replay.</p>
          <div className="hero-actions"><a className="primary-action" href="#playground">Explore the run</a><span>100% synthetic · zero API keys · $0.00</span></div>
        </div>
        <aside className="run-card" aria-label="Selected run summary">
          <div className="run-card-head"><span>RUN / {scenario.fixture.id.toUpperCase()}</span><span className="live-dot">complete</span></div>
          <div className="run-state"><span>Reconciliation</span><StateBadge state={scenario.reconciliation.state} /></div>
          <dl><div><dt>Perspectives</dt><dd>{scenario.perspectiveResults.length || "stopped"}</dd></div><div><dt>Claims</dt><dd>{scenario.claims.length}</dd></div><div><dt>Sources</dt><dd>{scenario.sources.length}</dd></div><div><dt>Cost</dt><dd>$0.00</dd></div></dl>
          <div className="rail" aria-hidden="true"><span /><span /><span /><span /><span /></div>
          <p>{scenario.reconciliation.rationale}</p>
        </aside>
      </section>

      <section className="scenario-strip" aria-labelledby="scenario-heading">
        <div><p className="eyebrow">Golden scenarios</p><h2 id="scenario-heading">Change the evidence. Watch the state change.</h2></div>
        <label>Scenario<select value={scenarioId} onChange={(event) => { setScenarioId(event.target.value); setView("intent"); }}>{scenarios.map((item) => <option key={item.fixture.id} value={item.fixture.id}>{item.fixture.title} — {stateLabel(item.fixture.expectedState)}</option>)}</select></label>
      </section>

      <section className="playground" id="playground" aria-labelledby="playground-heading">
        <div className="playground-heading"><div><p className="eyebrow">Interactive run viewer</p><h2 id="playground-heading">{scenario.fixture.title}</h2></div><StateBadge state={scenario.reconciliation.state} /></div>
        <div className="tabs" role="tablist" aria-label="Run views">{views.map((item) => <button key={item.id} role="tab" aria-selected={view === item.id} className={view === item.id ? "active" : ""} onClick={() => setView(item.id)}>{item.label}</button>)}</div>
        <div className="view-panel" role="tabpanel">
          {view === "intent" && <IntentView scenario={scenario} />}
          {view === "perspectives" && <PerspectivesView scenario={scenario} />}
          {view === "evidence" && <EvidenceView scenario={scenario} />}
          {view === "evaluation" && <EvaluationView scenario={scenario} />}
          {view === "receipt" && <ReceiptView scenario={scenario} onDownload={downloadReceipt} />}
        </div>
      </section>

      <section className="principle"><p className="eyebrow">The invariant</p><blockquote>Generated statements may become candidate claims. <strong>Only evidence and validators can change verification status.</strong></blockquote><p>Agreement is useful context. It is never proof.</p></section>
      <footer><div className="brand"><span className="brand-mark">PL</span><span>Perspective Lattice</span></div><p>Pre-alpha · Apache-2.0 · Synthetic demonstration only</p><p>Does not eliminate hallucinations. Not for safety-critical or regulated decisions.</p></footer>
    </main>
  );
}

function IntentView({ scenario }: { scenario: Scenario }) {
  return <div className="intent-grid"><div className="panel-main"><span className="field-label">Compiled objective</span><h3>{scenario.intent.objective}</h3><p>{scenario.intent.deliverable}</p><div className="tag-row">{scenario.intent.constraints.map((item) => <span key={item}>{item}</span>)}</div></div><div className="panel-side"><span className="field-label">Unresolved questions</span>{scenario.intent.unresolvedQuestions.length ? <ul className="warning-list">{scenario.intent.unresolvedQuestions.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="clear-state"><b>0</b> Material ambiguities</p>}<span className="field-label spaced">Approval boundary</span><p>{scenario.intent.approvalBoundaries[0]}</p></div></div>;
}

function PerspectivesView({ scenario }: { scenario: Scenario }) {
  if (!scenario.perspectiveResults.length) return <div className="stopped-state"><span>Execution stopped</span><h3>No perspective received the request.</h3><p>The deterministic intent gate found a material ambiguity before model work began.</p></div>;
  return <div className="perspective-grid">{scenario.perspectiveResults.map((result) => { const role = roleLabels[perspectiveKey(result.id)]!; return <article className="perspective-card" key={result.id}><div className="perspective-number">{role.number}</div><p className="field-label">{role.lens}</p><h3>{role.title}</h3><p>{result.conclusion}</p><div className="card-foot"><span>{result.evidenceRefs.length} evidence refs</span><span>{result.risks.length} risks</span></div>{result.abstention && <div className="abstain-note">Abstained: {result.abstention}</div>}</article>; })}</div>;
}

function EvidenceView({ scenario }: { scenario: Scenario }) {
  return <div className="evidence-layout"><div><span className="field-label">Claim ledger</span>{scenario.claims.length ? <div className="claim-list">{scenario.claims.map((claim) => <article key={claim.claimId}><StateBadge state={claim.status} /><div><h3>{claim.proposition}</h3><p>{claim.sourceCitations.length ? `Source: ${claim.sourceCitations.join(", ")}` : "No supporting source supplied"}</p></div></article>)}</div> : <p className="empty-note">No claims were normalized because the run stopped or abstained.</p>}{scenario.contradictions.map((item) => <div className="contradiction" key={item.contradictionId}><b>Material contradiction</b><p>{item.proposition}</p></div>)}</div><aside><span className="field-label">Admitted sources</span>{scenario.sources.map((source) => <div className="source-row" key={source.sourceId}><i /><div><b>{source.title}</b><small>{source.classification} · hash-bound</small></div></div>)}</aside></div>;
}

function EvaluationView({ scenario }: { scenario: Scenario }) {
  return <div className="evaluation-grid"><div><span className="field-label">Deterministic gates</span>{Object.entries(scenario.evaluation.deterministicResults).map(([name, passed]) => <div className="gate-row" key={name}><span>{name.replaceAll(/([A-Z])/g, " $1").toLowerCase()}</span><b className={passed ? "pass" : "fail"}>{passed ? "pass" : "fail"}</b></div>)}</div><div className="score-card"><span>Release gate</span><strong>{scenario.evaluation.gateDecisions.release ? "PASS" : "STOP"}</strong><p>Mock provider · deterministic baseline</p><dl><div><dt>Critical failures</dt><dd>0</dd></div><div><dt>Latency billed</dt><dd>0 ms</dd></div><div><dt>Cost</dt><dd>$0.00</dd></div></dl></div></div>;
}

function ReceiptView({ scenario, onDownload }: { scenario: Scenario; onDownload: () => void }) {
  return <div className="receipt-layout"><div><span className="field-label">Machine-readable receipt</span><h3>{scenario.receipt.id}</h3><p>Every input, policy, provider, claim state, gate, and output is versioned or hash-bound. Nothing is retained unless you download it.</p><button className="primary-action button" onClick={onDownload}>Download receipt.json</button></div><pre>{JSON.stringify({ schemaVersion: scenario.receipt.schemaVersion, runId: scenario.receipt.runId, provider: scenario.receipt.providerAndModelVersions, reconciliationState: scenario.receipt.reconciliationState, claimSummary: scenario.receipt.claimSummary, evaluationSummary: scenario.receipt.evaluationSummary, costAndLatency: scenario.receipt.costAndLatency, outputHash: scenario.receipt.outputHash }, null, 2)}</pre></div>;
}
