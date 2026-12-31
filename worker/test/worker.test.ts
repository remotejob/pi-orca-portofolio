import { afterEach, describe, expect, it, vi } from "vitest";
import { spend } from "../src/quota";
import { route, type Backends } from "../src/router";

function backends(overrides: Partial<Backends> = {}) {
  return {
    api: vi.fn(overrides.api ?? (async () => new Response("api"))),
    assets: vi.fn(async () => new Response("asset")),
    allowModel: vi.fn(overrides.allowModel ?? (async () => true)),
    allowMcp: vi.fn(overrides.allowMcp ?? (async () => true)),
  };
}
const ask = () => new Request("http://site.test/api/agent", { method: "POST", body: "{}" });

afterEach(() => vi.restoreAllMocks());

describe("route", () => {
  it.each(["/", "/apiary", "/API/projects"])("serves %s from assets", async (path) => {
    const deps = backends();
    expect(await (await route(new Request(`http://site.test${path}`), deps)).text()).toBe("asset");
    expect(deps.api).not.toHaveBeenCalled();
  });

  it("sends API paths to the container with its own request ID", async () => {
    const deps = backends();
    const request = new Request("http://site.test/api/projects", { headers: { "x-request-id": "mine" } });
    await route(request, deps);
    expect(deps.api.mock.calls[0]?.[0].headers.get("x-request-id")).toMatch(/^[0-9a-f-]{36}$/);
    expect(deps.allowModel).not.toHaveBeenCalled();
  });

  it("stops a visitor who asks too often before the container runs", async () => {
    const deps = backends({ allowModel: async () => false });
    const response = await route(ask(), deps);
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(deps.api).not.toHaveBeenCalled();
  });

  it("limits MCP separately and refuses other sites", async () => {
    const mcp = (origin?: string) =>
      new Request("http://site.test/mcp", { method: "POST", body: "{}", headers: origin ? { origin } : {} });
    const deps = backends({ allowModel: async () => false });
    expect((await route(mcp(), deps)).status).toBe(200);
    expect((await route(mcp("http://site.test"), deps)).status).toBe(200);
    expect((await route(mcp("http://evil.test"), deps)).status).toBe(403);
    expect(deps.api).toHaveBeenCalledTimes(2);
    expect((await route(mcp(), backends({ allowMcp: async () => false }))).status).toBe(429);
  });

  it("answers 503 without details when the container fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const deps = backends({ api: async () => Promise.reject(new Error("internal detail")) });
    const response = await route(ask(), deps);
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("internal detail");
  });
});

describe("spend", () => {
  const now = new Date("2026-12-31T23:59:00Z");
  it("counts within a day and stops at the limit", () => {
    expect(spend(undefined, now, 2)).toEqual({ day: "2026-12-31", count: 1 });
    expect(spend({ day: "2026-12-31", count: 1 }, now, 2)).toEqual({ day: "2026-12-31", count: 2 });
    expect(spend({ day: "2026-12-31", count: 2 }, now, 2)).toBeNull();
  });
  it("starts again the next day", () => {
    expect(spend({ day: "2026-12-30", count: 2 }, now, 2)).toEqual({ day: "2026-12-31", count: 1 });
  });
});
