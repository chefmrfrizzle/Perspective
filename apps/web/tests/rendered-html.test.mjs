import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const root = new URL("../dist/", import.meta.url);

test("build presents the plain-language decision workflow", async () => {
  const html = await readFile(new URL("client/index.html", root), "utf8");
  const assets = await readdir(new URL("client/assets/", root));
  const jsFiles = assets.filter((file) => file.endsWith(".js"));
  const bundle = (await Promise.all(jsFiles.map((file) => readFile(new URL(`client/assets/${file}`, root), "utf8")))).join("\n");
  assert.match(html, /<title>Perspective Lattice/);
  assert.match(html, /og\.png/);
  assert.match(bundle, /Make a better decision/);
  assert.match(bundle, /What are you trying to decide/);
  assert.match(bundle, /Literal reading/);
  assert.match(bundle, /Practical view/);
  assert.match(bundle, /Risk check/);
  assert.match(bundle, /Hard cap: \$0\.02 per run/);
  assert.match(bundle, /Your question and files are not stored/);
  assert.doesNotMatch(bundle, /Claim ledger|Reconciliation outcomes|codex-preview/i);
});

test("source keeps accessible controls and avoids authoritative browser storage", async () => {
  const source = await readFile(new URL("../src/playground.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/globals.css", import.meta.url), "utf8");
  assert.match(source, /aria-labelledby=/);
  assert.match(source, /aria-expanded=/);
  assert.match(source, /role="alert"/);
  assert.match(source, /type="file"/);
  assert.match(source, /link\.download\s*=/);
  assert.match(styles, /@media\s*\(max-width:/);
  assert.match(styles, /:focus-visible/);
  assert.match(styles, /prefers-reduced-motion/);
  assert.doesNotMatch(source, /localStorage|sessionStorage/);
});

class MockStatement {
  constructor(db, sql) { this.db = db; this.sql = sql; this.args = []; }
  bind(...args) { this.args = args; return this; }
  async run() {
    if (this.sql.startsWith("UPDATE usage_windows SET reserved_micro_usd = MAX")) {
      const [reservation, actual, updatedAt, userHash, dayKey] = this.args;
      const row = this.db.rows.get(`${userHash}:day:${dayKey}`);
      row.reserved_micro_usd = Math.max(0, row.reserved_micro_usd - reservation); row.actual_micro_usd += actual; row.updated_at = updatedAt;
    }
    return { success: true };
  }
  async first() {
    if (this.sql.startsWith("UPDATE usage_windows SET request_count") && this.sql.includes("window_kind = 'burst'")) {
      const [inputChars, updatedAt, userHash, burstKey, limit] = this.args; const row = this.db.rows.get(`${userHash}:burst:${burstKey}`);
      if (row.request_count >= limit) return null; row.request_count += 1; row.input_chars += inputChars; row.updated_at = updatedAt; return { request_count: row.request_count };
    }
    if (this.sql.startsWith("UPDATE usage_windows SET request_count") && this.sql.includes("window_kind = 'day'")) {
      const [reservation, inputChars, updatedAt, userHash, dayKey, _again, limit] = this.args; const row = this.db.rows.get(`${userHash}:day:${dayKey}`);
      if (row.reserved_micro_usd + reservation > limit) return null; row.request_count += 1; row.reserved_micro_usd += reservation; row.input_chars += inputChars; row.updated_at = updatedAt; return row;
    }
    return null;
  }
}

class MockD1 {
  constructor() { this.rows = new Map(); }
  prepare(sql) { return new MockStatement(this, sql); }
  async batch(statements) {
    for (const statement of statements) {
      if (statement.sql.startsWith("INSERT OR IGNORE")) {
        const [userHash, key, updatedAt] = statement.args;
        const kind = statement.sql.includes("'burst'") ? "burst" : "day";
        const id = `${userHash}:${kind}:${key}`;
        if (!this.rows.has(id)) this.rows.set(id, { request_count: 0, reserved_micro_usd: 0, actual_micro_usd: 0, input_chars: 0, updated_at: updatedAt });
      } else await statement.run();
    }
    return [];
  }
}

const perspectiveFor = (role) => ({ role, position: role === "risk" ? "conditional" : "support", summary: `${role} summary`, recommended_action: role === "practical" ? "Run a small reversible pilot first." : `${role} next action`, key_points: [`${role} point`], evidence_refs: [], risks: role === "risk" ? ["The deadline may hide unresolved risk."] : [], open_questions: [], confidence: "medium" });

test("Worker requires authentication and cost controls before any model call", async () => {
  const { createWorker } = await import(new URL("server/index.js", root));
  let calls = 0;
  const worker = createWorker({ fetch: async () => { calls += 1; throw new Error("should not call"); }, now: () => Date.parse("2026-08-09T12:00:00.000Z") });
  const unauthenticated = await worker.fetch(new Request("https://example.test/api/review", { method: "POST", body: JSON.stringify({ question: "Should we launch this plan?" }), headers: { "content-type": "application/json" } }), { OPENAI_API_KEY: "test", DB: new MockD1() });
  assert.equal(unauthenticated.status, 401);
  const unconfigured = await worker.fetch(new Request("https://example.test/api/review", { method: "POST", body: JSON.stringify({ question: "Should we launch this plan?" }), headers: { "content-type": "application/json", "oai-authenticated-user-id": "user-1" } }), { DB: new MockD1() });
  assert.equal(unconfigured.status, 503);
  assert.equal(calls, 0);
});

test("Worker runs three isolated structured reviews and reports sub-cent cost", async () => {
  const { createWorker } = await import(new URL("server/index.js", root));
  const roles = [];
  const worker = createWorker({
    now: (() => { let value = Date.parse("2026-08-09T12:00:00.000Z"); return () => value += 50; })(),
    fetch: async (_url, init) => {
      const body = JSON.parse(init.body); const role = body.instructions.match(/role value must be "(literal|practical|risk)"/)[1]; roles.push(role);
      assert.equal(body.store, false); assert.equal(body.max_output_tokens, 550); assert.equal(body.model, "gpt-5-mini-2025-08-07"); assert.equal(body.text.format.strict, true);
      return Response.json({ id: `response-${role}`, status: "completed", usage: { input_tokens: 100, output_tokens: 50 }, output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(perspectiveFor(role)) }] }] });
    },
  });
  const request = new Request("https://example.test/api/review", { method: "POST", body: JSON.stringify({ question: "Should we launch this plan next week?", context: "The release is reversible.", sources: [] }), headers: { "content-type": "application/json", "oai-authenticated-user-id": "user-1" } });
  const response = await worker.fetch(request, { OPENAI_API_KEY: "test", USAGE_HASH_SALT: "test-salt", DB: new MockD1() });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.deepEqual(roles.sort(), ["literal", "practical", "risk"]);
  assert.equal(result.perspectives.length, 3);
  assert.equal(result.reconciliation.verdict, "conditional_path");
  assert.equal(result.reconciliation.bottomLine, "Run a small reversible pilot first.");
  assert.equal(result.receipt.estimatedCostUsd, 0.000375);
  assert.equal(result.receipt.contentStoredByPerspectiveLattice, false);
  assert.equal(result.receipt.openAIResponseStorage, false);
});

test("Worker stops a fourth run in ten minutes before another model call", async () => {
  const { createWorker } = await import(new URL("server/index.js", root));
  let modelCalls = 0;
  const worker = createWorker({
    now: () => Date.parse("2026-08-09T12:00:00.000Z"),
    fetch: async (_url, init) => {
      modelCalls += 1;
      const body = JSON.parse(init.body); const role = body.instructions.match(/role value must be "(literal|practical|risk)"/)[1];
      return Response.json({ id: `response-${role}`, status: "completed", usage: { input_tokens: 10, output_tokens: 10 }, output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(perspectiveFor(role)) }] }] });
    },
  });
  const db = new MockD1();
  const env = { OPENAI_API_KEY: "test", USAGE_HASH_SALT: "test-salt", DB: db };
  const makeRequest = () => new Request("https://example.test/api/review", { method: "POST", body: JSON.stringify({ question: "Should we launch this plan next week?" }), headers: { "content-type": "application/json", "oai-authenticated-user-id": "user-1" } });
  for (let index = 0; index < 3; index += 1) assert.equal((await worker.fetch(makeRequest(), env)).status, 200);
  const blocked = await worker.fetch(makeRequest(), env);
  assert.equal(blocked.status, 429);
  assert.equal((await blocked.json()).code, "RATE_LIMITED");
  assert.equal(modelCalls, 9);
});

test("static Worker adds defensive browser headers", async () => {
  const { default: worker } = await import(new URL("server/index.js", root));
  const response = await worker.fetch(new Request("https://example.test/"), { ASSETS: { fetch: async () => new Response("asset") } });
  assert.equal(await response.text(), "asset");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.match(response.headers.get("content-security-policy"), /connect-src 'self'/);
});
