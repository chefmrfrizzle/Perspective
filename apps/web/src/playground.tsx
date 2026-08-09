import { useEffect, useMemo, useRef, useState } from "react";

type SourceKind = "text" | "document" | "link" | "repository";
type SourceInput = { id: string; kind: SourceKind; label: string; content?: string; url?: string };
type Perspective = {
  role: "literal" | "practical" | "risk";
  title: string;
  position: "support" | "conditional" | "oppose" | "insufficient";
  summary: string;
  recommended_action: string;
  key_points: string[];
  evidence_refs: string[];
  risks: string[];
  open_questions: string[];
  confidence: "low" | "medium" | "high";
};
type ReviewResult = {
  runId: string;
  question: string;
  status: "complete" | "partial";
  reconciliation: {
    verdict: string;
    label: string;
    bottomLine: string;
    agreements: string[];
    risks: string[];
    openQuestions: string[];
    nextSteps: string[];
    sourceCount: number;
  };
  perspectives: Perspective[];
  sources: Array<{ kind: SourceKind; label: string; url: string | null; charactersUsed: number }>;
  warnings: string[];
  receipt: {
    model: string;
    reviewerCalls: number;
    successfulCalls: number;
    usage: { inputTokens: number; outputTokens: number };
    estimatedCostUsd: number;
    hardRunReservationUsd: number;
    contentStoredByPerspectiveLattice: boolean;
    openAIResponseStorage: boolean;
    latencyMs: number;
  };
};

const examples = [
  "Should we launch our new feature next week, or delay for another round of testing?",
  "Should I accept this partnership offer based on the terms and risks I have?",
  "Which of these two implementation plans should our small team commit to?",
];

const positionLabels = {
  support: "Go",
  conditional: "Proceed carefully",
  oppose: "Pause",
  insufficient: "Need more information",
};

const money = (value: number) => value < 0.01 ? `<$0.01` : `$${value.toFixed(2)}`;

export function DecisionReview() {
  const [question, setQuestion] = useState("");
  const [context, setContext] = useState("");
  const [sources, setSources] = useState<SourceInput[]>([]);
  const [note, setNote] = useState("");
  const [url, setUrl] = useState("");
  const [urlKind, setUrlKind] = useState<"link" | "repository">("link");
  const [health, setHealth] = useState<"checking" | "ready" | "setup_required">("checking");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ReviewResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/health", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((data) => setHealth(data.status === "ready" ? "ready" : "setup_required"))
      .catch(() => setHealth("setup_required"));
  }, []);

  const inputCharacters = useMemo(() => question.length + context.length + sources.reduce((sum, source) => sum + (source.content?.length ?? source.url?.length ?? 0), 0), [question, context, sources]);

  const addNote = () => {
    const content = note.trim();
    if (!content) return;
    setSources((current) => [...current, { id: crypto.randomUUID(), kind: "text", label: `Notes ${current.length + 1}`, content: content.slice(0, 12_000) }].slice(0, 6));
    setNote("");
  };

  const addUrl = () => {
    const value = url.trim();
    if (!value) return;
    setSources((current) => [...current, { id: crypto.randomUUID(), kind: urlKind, label: urlKind === "repository" ? "GitHub repository README" : `Public link ${current.length + 1}`, url: value }].slice(0, 6));
    setUrl("");
  };

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    setError("");
    const accepted: SourceInput[] = [];
    for (const file of [...files].slice(0, 3)) {
      const extension = file.name.split(".").pop()?.toLowerCase();
      if (file.size > 1_000_000 || !["txt", "md", "csv", "json", "log"].includes(extension ?? "")) {
        setError("For privacy and predictable cost, upload text, Markdown, CSV, JSON, or log files under 1 MB. Export PDFs or Word files as text first.");
        continue;
      }
      accepted.push({ id: crypto.randomUUID(), kind: "document", label: file.name, content: (await file.text()).slice(0, 12_000) });
    }
    setSources((current) => [...current, ...accepted].slice(0, 6));
    if (fileRef.current) fileRef.current.value = "";
  };

  const runReview = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(""); setResult(null);
    if (question.trim().length < 10) { setError("Tell us the decision you are trying to make in a little more detail."); return; }
    setRunning(true);
    try {
      const response = await fetch("/api/review", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question, context, sources: sources.map(({ id: _id, ...source }) => source) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The review stopped safely before completing.");
      setResult(data);
      requestAnimationFrame(() => document.getElementById("result")?.focus());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The review stopped safely before completing.");
    } finally { setRunning(false); }
  };

  const downloadResult = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const href = URL.createObjectURL(blob); const link = document.createElement("a");
    link.href = href; link.download = `perspective-review-${result.runId}.json`; link.click(); URL.revokeObjectURL(href);
  };

  return <main>
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Perspective Lattice home"><span className="brand-mark">PL</span><span>Perspective Lattice</span></a>
      <div className="topbar-meta"><span className={`signal ${health}`}><i />{health === "ready" ? "Live AI ready" : health === "checking" ? "Checking connection" : "Live AI setup required"}</span><a href="https://github.com/chefmrfrizzle/Perspective">View source ↗</a></div>
    </header>

    <section className="hero" id="top">
      <div className="hero-copy">
        <p className="eyebrow">A second look before you commit</p>
        <h1>Make a better decision.<br /><em>See what you may be missing.</em></h1>
        <p className="lede">Describe a choice, plan, or problem. Three independent reviewers examine it from different angles, then give you one clear decision brief.</p>
        <div className="plain-steps"><span><b>1</b> Bring a decision</span><span><b>2</b> Add what you know</span><span><b>3</b> Get a clear next move</span></div>
      </div>
      <aside className="promise-card" aria-label="What you receive">
        <p className="eyebrow">What you get</p>
        <h2>One decision brief</h2>
        <ul><li>A plain-language bottom line</li><li>Three genuinely different takes</li><li>Risks and missing information</li><li>Recommended next actions</li><li>The exact AI cost and review record</li></ul>
        <p className="privacy-note"><i /> Your question and files are not stored by Perspective Lattice.</p>
      </aside>
    </section>

    <section className="review-shell" id="review" aria-labelledby="review-heading">
      <div className="section-heading"><div><p className="eyebrow">Start here</p><h2 id="review-heading">What are you trying to decide?</h2></div><span className="cost-pill">Hard cap: $0.02 per run</span></div>
      <form onSubmit={runReview}>
        <label className="big-field"><span>Your decision or question <b>Required</b></span><textarea value={question} maxLength={2_000} onChange={(event) => setQuestion(event.target.value)} placeholder="Example: Should we launch our new feature next week, or delay for more testing?" /></label>
        <div className="example-row"><span>Try an example:</span>{examples.map((example, index) => <button type="button" key={example} onClick={() => setQuestion(example)}>Example {index + 1}</button>)}</div>
        <label className="context-field"><span>What should the reviewers know? <small>Optional</small></span><textarea value={context} maxLength={12_000} onChange={(event) => setContext(event.target.value)} placeholder="Add goals, constraints, deadlines, options, or anything that changes the decision." /></label>

        <fieldset className="sources-fieldset"><legend>Add supporting material <small>Optional</small></legend><p>More context can improve the review. Documents are read in your browser and sent only for this run.</p>
          <div className="source-tools">
            <div className="source-tool"><h3>Paste notes</h3><textarea value={note} maxLength={12_000} onChange={(event) => setNote(event.target.value)} placeholder="Paste an email, proposal, requirements, or relevant excerpt." /><button type="button" onClick={addNote}>Add notes</button></div>
            <div className="source-tool"><h3>Upload text documents</h3><p>TXT, Markdown, CSV, JSON, or logs. Up to 1 MB each.</p><input ref={fileRef} type="file" multiple accept=".txt,.md,.csv,.json,.log,text/plain,text/markdown,text/csv,application/json" onChange={(event) => void addFiles(event.target.files)} /><button type="button" onClick={() => fileRef.current?.click()}>Choose documents</button></div>
            <div className="source-tool"><h3>Add an approved public source</h3><div className="url-row"><select value={urlKind} onChange={(event) => setUrlKind(event.target.value as "link" | "repository")} aria-label="Source type"><option value="link">Public link</option><option value="repository">GitHub repository</option></select><input type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder={urlKind === "repository" ? "https://github.com/owner/repository" : "https://docs.github.com/..."} /></div><button type="button" onClick={addUrl}>Add source</button><small>For safety, live fetching starts with GitHub and approved documentation hosts.</small></div>
          </div>
          {sources.length > 0 && <div className="source-list" aria-label="Added supporting material">{sources.map((source) => <div key={source.id}><span className={`source-kind ${source.kind}`}>{source.kind}</span><b>{source.label}</b><small>{source.content ? `${source.content.length.toLocaleString()} characters` : source.url}</small><button type="button" aria-label={`Remove ${source.label}`} onClick={() => setSources((current) => current.filter((item) => item.id !== source.id))}>Remove</button></div>)}</div>}
        </fieldset>

        <div className="run-controls"><div><b>Cost protection is always on</b><span>3 reviewer calls · GPT-5 mini · $0.02 run cap · $0.25 daily cap · 3 runs per 10 minutes</span><small>{inputCharacters.toLocaleString()} input characters prepared</small></div><button className="primary-action" type="submit" disabled={running || health !== "ready"}>{running ? "Reviewing from three angles…" : health === "ready" ? "Review my decision" : "Live AI needs setup"}</button></div>
        {error && <div className="error-banner" role="alert"><b>The review did not run</b><span>{error}</span></div>}
      </form>
    </section>

    {result && <ReviewResultView result={result} onDownload={downloadResult} />}

    <section className="how-it-works" aria-labelledby="how-heading"><p className="eyebrow">What happens behind the button</p><h2 id="how-heading">Three separate reviews. One honest summary.</h2><div><article><span>01</span><h3>Literal reading</h3><p>What did you actually ask, and what remains unclear?</p></article><article><span>02</span><h3>Practical view</h3><p>What is likely to work, and what is the smallest useful next move?</p></article><article><span>03</span><h3>Risk check</h3><p>What could be wrong, unsafe, expensive, or unsupported?</p></article></div><p className="explain-note">They cannot see one another’s answers. Agreement is useful, but it is never treated as proof.</p></section>

    <footer><div className="brand"><span className="brand-mark">PL</span><span>Perspective Lattice</span></div><p>Private pre-alpha · Apache-2.0 · Cost capped</p><p>Decision support, not professional advice. It can still be wrong.</p></footer>
  </main>;
}

function ReviewResultView({ result, onDownload }: { result: ReviewResult; onDownload: () => void }) {
  const [details, setDetails] = useState(false);
  return <section className="result" id="result" tabIndex={-1} aria-labelledby="result-heading">
    <div className="result-head"><div><p className="eyebrow">Your decision brief</p><h2 id="result-heading">{result.reconciliation.label}</h2></div><span className={`verdict verdict-${result.reconciliation.verdict}`}>{result.status === "partial" ? "Partial review" : "Three reviews complete"}</span></div>
    <div className="bottom-line"><span>Bottom line</span><p>{result.reconciliation.bottomLine}</p></div>
    <div className="perspective-grid">{result.perspectives.map((perspective, index) => <article className="perspective-card" key={perspective.role}><div className="perspective-number">0{index + 1}</div><p className="field-label">{perspective.title}</p><span className={`position position-${perspective.position}`}>{positionLabels[perspective.position]}</span><h3>{perspective.summary}</h3><ul>{perspective.key_points.map((point) => <li key={point}>{point}</li>)}</ul>{perspective.evidence_refs.length > 0 && <p className="evidence-used">Used: {perspective.evidence_refs.join(", ")}</p>}</article>)}</div>
    <div className="brief-grid"><article><p className="field-label">Risks to watch</p>{result.reconciliation.risks.length ? <ul>{result.reconciliation.risks.map((item) => <li key={item}>{item}</li>)}</ul> : <p>No material risk was identified in the supplied information.</p>}</article><article><p className="field-label">Questions still open</p>{result.reconciliation.openQuestions.length ? <ul>{result.reconciliation.openQuestions.map((item) => <li key={item}>{item}</li>)}</ul> : <p>The reviewers did not identify a material unanswered question.</p>}</article><article><p className="field-label">Recommended next moves</p><ol>{result.reconciliation.nextSteps.map((item) => <li key={item}>{item}</li>)}</ol></article></div>
    {result.warnings.length > 0 && <div className="warning-banner"><b>Some of the review is incomplete</b>{result.warnings.map((warning) => <span key={warning}>{warning}</span>)}</div>}
    <div className="receipt-summary"><button type="button" onClick={() => setDetails((value) => !value)} aria-expanded={details}>{details ? "Hide" : "Show"} how this was made</button><div><span>Estimated AI cost</span><b>{money(result.receipt.estimatedCostUsd)}</b></div><div><span>Content saved</span><b>No</b></div><button type="button" onClick={onDownload}>Download review record</button></div>
    {details && <div className="receipt-details"><dl><div><dt>Model</dt><dd>{result.receipt.model}</dd></div><div><dt>Reviewer calls</dt><dd>{result.receipt.successfulCalls}/{result.receipt.reviewerCalls}</dd></div><div><dt>Tokens</dt><dd>{(result.receipt.usage.inputTokens + result.receipt.usage.outputTokens).toLocaleString()}</dd></div><div><dt>Time</dt><dd>{(result.receipt.latencyMs / 1_000).toFixed(1)}s</dd></div><div><dt>OpenAI response storage</dt><dd>Disabled</dd></div><div><dt>Perspective Lattice content storage</dt><dd>Disabled</dd></div></dl><p>This record explains the process. It does not prove the recommendation is correct.</p></div>}
  </section>;
}
