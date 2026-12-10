import { describe, expect, it } from "vitest";
import handler, { type Env } from "./index.ts";

const ctx = {
  waitUntil() {},
  passThroughOnException() {},
} as unknown as ExecutionContext;

function envWith(contentType: string): Env {
  return {
    ASSETS: {
      fetch: async () => new Response("body", { headers: { "content-type": contentType } }),
    },
  } as unknown as Env;
}

const fetchPath = (path: string, env: Env) =>
  handler.fetch(new Request(`https://pizzateig.test${path}`), env, ctx);

describe("worker routing", () => {
  it("serves /healthz uncached", async () => {
    const res = await fetchPath("/healthz", envWith("text/html"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("returns 404 JSON for unknown /api/ paths", async () => {
    const res = await fetchPath("/api/anything", envWith("text/html"));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not_found" });
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });
});

// Static assets never reach the Worker in production (Cloudflare serves them
// and applies public/_headers); what does fall through is passed on untouched.
describe("worker asset fall-through", () => {
  it("hands every other path to the assets binding", async () => {
    const res = await fetchPath("/rezepte", envWith("text/html; charset=utf-8"));
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("body");
  });

  it("answers a stale hashed asset with 404 instead of the SPA fallback", async () => {
    const res = await fetchPath("/assets/index-old.js", envWith("text/html"));
    expect(res.status).toBe(404);
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
  });
});
