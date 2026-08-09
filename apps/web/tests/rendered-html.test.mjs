import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const root = new URL("../dist/", import.meta.url);

test("build contains the complete Perspective Lattice playground", async () => {
  const html = await readFile(new URL("client/index.html", root), "utf8");
  const assets = await readdir(new URL("client/assets/", root));
  const jsFiles = assets.filter((file) => file.endsWith(".js"));
  assert(jsFiles.length > 0);
  const bundle = (await Promise.all(jsFiles.map((file) => readFile(new URL(`client/assets/${file}`, root), "utf8")))).join("\n");
  assert.match(html, /<title>Perspective Lattice/); assert.match(html, /og\.png/);
  assert.match(bundle, /Three lenses/); assert.match(bundle, /No fake consensus/); assert.match(bundle, /Bracket-link parser crash/); assert.match(bundle, /offline \/ mock-only/); assert.match(bundle, /Synthetic demonstration only/i);
  assert.doesNotMatch(bundle, /codex-preview|react-loading-skeleton|Your site is taking shape/i);
});

test("static Worker delegates only to the deployment asset binding", async () => {
  const { default: worker } = await import(new URL("server/index.js", root));
  let requested = "";
  const response = await worker.fetch(new Request("https://example.test/path"), { ASSETS: { fetch: async (request) => { requested = request.url; return new Response("asset", { status: 200 }); } } });
  assert.equal(response.status, 200); assert.equal(await response.text(), "asset"); assert.equal(requested, "https://example.test/path");
});

test("playground source preserves accessible and narrow-layout review controls", async () => {
  const source = await readFile(new URL("../src/playground.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/globals.css", import.meta.url), "utf8");
  assert.match(source, /role="tablist"/);
  assert.match(source, /role="tab"/);
  assert.match(source, /aria-selected=/);
  assert.match(source, /aria-label=/);
  assert.match(source, /link\.download\s*=/);
  assert.match(source, /Synthetic demonstration only/i);
  assert.match(styles, /@media\s*\(max-width:/);
  assert.match(styles, /:focus-visible/);
  assert.doesNotMatch(source, /localStorage|sessionStorage/);
});
