import test from "node:test";
import assert from "node:assert/strict";
import worker, { validateTarget, MAX_HTML_BYTES } from "../src/index.js";

const ORIGIN = "https://alda-creator.github.io";
const ENDPOINT = "https://worker.example.workers.dev/himnoteca";
const GOOD_URL = "https://www.himnoteca.com/himnarios/himnario-id7/alabanza/3-corazones-siempre-alegres";
const HTML = "<!doctype html><html><body><h1>Prueba</h1></body></html>";

function req(method = "GET", target = GOOD_URL, origin = ORIGIN) {
  return new Request(ENDPOINT + (target === null ? "" : "?url=" + encodeURIComponent(target)), {
    method, headers: { ...(origin ? { Origin: origin } : {}), "cf-connecting-ip": "203.0.113.10" }
  });
}

const ALLOW_RATE_LIMIT = { HIMNOTECA_RATE_LIMITER: { limit: async () => ({ success: true }) } };

test("accepts only individual HTTPS Himnoteca pages", () => {
  assert.equal(validateTarget(GOOD_URL).ok, true);
  for (const value of [
    "http://www.himnoteca.com/himnarios/a/b/1-canto",
    "https://evil.example/himnarios/a/b/1-canto",
    "https://himnoteca.com.evil.example/himnarios/a/b/1-canto",
    "https://user:pass@himnoteca.com/himnarios/a/b/1-canto",
    "https://himnoteca.com/himnarios",
    "https://himnoteca.com/himnarios/a/b/not-a-song"
  ]) assert.equal(validateTarget(value).ok, false, value);
});

test("rejects unknown origins and unsupported methods", async () => {
  let response = await worker.fetch(req("GET", GOOD_URL, "https://evil.example"), ALLOW_RATE_LIMIT);
  assert.equal(response.status, 403);
  response = await worker.fetch(req("POST"), ALLOW_RATE_LIMIT);
  assert.equal(response.status, 405);
});

test("handles valid CORS preflight only for the laboratory app origin", async () => {
  let response = await worker.fetch(req("OPTIONS"), ALLOW_RATE_LIMIT);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), ORIGIN);
  response = await worker.fetch(req("OPTIONS", GOOD_URL, "https://evil.example"), ALLOW_RATE_LIMIT);
  assert.equal(response.status, 403);
});

test("requires rate-limit binding and enforces per-client request ceiling", async () => {
  let response = await worker.fetch(req());
  assert.equal(response.status, 503);

  const blocked = { HIMNOTECA_RATE_LIMITER: { limit: async ({ key }) => {
    assert.equal(key, "203.0.113.10");
    return { success: false };
  } } };
  response = await worker.fetch(req(), blocked);
  assert.equal(response.status, 429);
  assert.match((await response.json()).error, /límite temporal/i);
});

test("rejects invalid target before contacting upstream", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("must not fetch"); };
  try {
    const response = await worker.fetch(req("GET", "https://example.com/"), ALLOW_RATE_LIMIT);
    assert.equal(response.status, 400);
    assert.equal(called, false);
  } finally { globalThis.fetch = originalFetch; }
});

test("returns HTML envelope from Himnoteca", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, GOOD_URL);
    assert.equal(options.redirect, "manual");
    return new Response(HTML, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
  };
  try {
    const response = await worker.fetch(req(), ALLOW_RATE_LIMIT);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.html, HTML);
    assert.equal(response.headers.get("access-control-allow-origin"), ORIGIN);
  } finally { globalThis.fetch = originalFetch; }
});

test("follows only HTTPS redirects that remain on allowed Himnoteca song pages", async () => {
  const originalFetch = globalThis.fetch;
  const canonical = "https://himnoteca.com/himnarios/himnario-id7/alabanza/3-corazones-siempre-alegres";
  const calls = [];
  try {
    globalThis.fetch = async (url, options) => {
      calls.push({ url: String(url), redirect: options.redirect });
      if (calls.length === 1) {
        return new Response(null, { status: 301, headers: { location: canonical } });
      }
      return new Response(HTML, { status: 200, headers: { "content-type": "text/html; charset=utf-8" } });
    };
    const response = await worker.fetch(req(), ALLOW_RATE_LIMIT);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.sourceUrl, GOOD_URL);
    assert.equal(body.finalUrl, canonical);
    assert.equal(calls.length, 2);
    assert.ok(calls.every(call => call.redirect === "manual"));
  } finally { globalThis.fetch = originalFetch; }
});

test("blocks redirects to external hosts before making a second request", async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  try {
    globalThis.fetch = async () => {
      calls++;
      return new Response(null, { status: 302, headers: { location: "https://evil.example/steal" } });
    };
    const response = await worker.fetch(req(), ALLOW_RATE_LIMIT);
    assert.equal(response.status, 502);
    assert.match((await response.json()).error, /fuera de las páginas HTTPS permitidas/i);
    assert.equal(calls, 1);
  } finally { globalThis.fetch = originalFetch; }
});

test("rejects redirects, non-HTML and oversized upstream responses", async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => { throw new TypeError("redirect rejected"); };
    let response = await worker.fetch(req(), ALLOW_RATE_LIMIT);
    assert.equal(response.status, 502);

    globalThis.fetch = async () => new Response("no", { status: 200, headers: { "content-type": "text/plain" } });
    response = await worker.fetch(req(), ALLOW_RATE_LIMIT);
    assert.equal(response.status, 502);

    globalThis.fetch = async () => new Response("x".repeat(MAX_HTML_BYTES + 1), {
      status: 200, headers: { "content-type": "text/html" }
    });
    response = await worker.fetch(req(), ALLOW_RATE_LIMIT);
    assert.equal(response.status, 413);

    // Also enforce the limit while streaming when Content-Length is absent.
    globalThis.fetch = async () => new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(MAX_HTML_BYTES));
        controller.enqueue(new Uint8Array(1));
        controller.close();
      }
    }), { status: 200, headers: { "content-type": "text/html" } });
    response = await worker.fetch(req(), ALLOW_RATE_LIMIT);
    assert.equal(response.status, 413);
  } finally { globalThis.fetch = originalFetch; }
});

test("allows only the two configured catalog index pages", () => {
  assert.equal(validateTarget("https://www.himnoteca.com/himnarios/1745249736-dulces-alabanzas-2025").ok, true);
  assert.equal(validateTarget("https://www.himnoteca.com/himnarios/himnario-id7").ok, true);
  assert.equal(validateTarget("https://www.himnoteca.com/himnarios/dulces-alabanzas-id7").ok, false);
  assert.equal(validateTarget("https://www.himnoteca.com/himnarios/otra-coleccion").ok, false);
});
