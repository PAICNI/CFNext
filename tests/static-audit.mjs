import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../CFNext-明文版.js", import.meta.url), "utf8");

assert.ok(source.startsWith('import{WorkerEntrypoint as _WE}from"cloudflare:workers";'),
  "Worker module entry must remain first");
assert.ok(!source.includes("password: Xf3#Lp9WqZ"),
  "Generated Clash config must not contain the known fixed listener password");
assert.ok(source.includes('signal: AbortSignal.timeout(10000)'),
  "Subscription converter must have an explicit request timeout");
assert.ok(source.includes('responseLength > _SUB_CONV_MAX'),
  "Subscription converter must reject oversized declared responses");
assert.ok(source.includes('text.length > _SUB_CONV_MAX'),
  "Subscription converter must reject oversized decoded responses");
assert.ok(source.includes('.slice(0,10)'),
  "Custom source URL list must remain capped at 10 entries");

console.log("Static regression checks passed.");
