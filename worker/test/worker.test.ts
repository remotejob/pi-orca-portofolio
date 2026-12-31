import { afterEach, describe, expect, it, vi } from "vitest";
import { answerText } from "../src/answer";
import { spend } from "../src/quota";
import { route, type Backends } from "../src/router";

function backends(overrides: Partial<Backends> = {}) {
  return {
    api: vi.fn(overrides.api ?? (async () => new Response("api"))),
    assets: vi.fn(async () => new Response("asset")),
    allowAsk: vi.fn(overrides.allowAsk ?? (async () => true)),
  };
}
const ask = () => new Request("http://site.test/api/ai-demo", { method: "POST", body: "{}" });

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
    expect(deps.allowAsk).not.toHaveBeenCalled();
  });

  it("stops a visitor who asks too often before the container runs", async () => {
    const deps = backends({ allowAsk: async () => false });
    const response = await route(ask(), deps);
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(deps.api).not.toHaveBeenCalled();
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

describe("answerText", () => {
  it.each([
    [{ response: "a" }, "a"],
    [{ choices: [{ message: { content: "b" } }] }, "b"],
    [{ choices: [] }, ""],
    [null, ""],
  ])("reads %j", (output, text) => expect(answerText(output)).toBe(text));
});
