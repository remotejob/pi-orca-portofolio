import { DurableObject } from "cloudflare:workers";
import { GATEWAY_HOST } from "./gateway";
import { spend, type Usage } from "./quota";

const PORT = 8080;
const INACTIVITY_TIMEOUT_MS = 5 * 60 * 1000;
const READY_TIMEOUT_MS = 20_000;
/** Bounds what the public AI demo can cost. */
const MODEL_CALLS_PER_DAY = 150;

export class ApiContainer extends DurableObject<Env> {
  #starting: Promise<void> | undefined;

  override async fetch(request: Request): Promise<Response> {
    // Concurrent requests share one startup.
    this.#starting ??= this.#ensureReady().finally(() => {
      this.#starting = undefined;
    });
    await this.#starting;

    const url = new URL(request.url);
    url.protocol = "http:";
    url.host = "container";
    const forwarded = new Request(url, request);
    forwarded.headers.delete("host");
    return this.#container().getTcpPort(PORT).fetch(forwarded);
  }

  /** Counts one model call. Returns false when today's limit is used up. */
  spendModelCall(): boolean {
    const next = spend(this.ctx.storage.kv.get<Usage>("usage"), new Date(), MODEL_CALLS_PER_DAY);
    if (next) this.ctx.storage.kv.put("usage", next);
    return next !== null;
  }

  #container(): Container {
    if (!this.ctx.container) throw new Error("No container is attached to this Durable Object");
    return this.ctx.container;
  }

  async #ensureReady(): Promise<void> {
    const container = this.#container();
    // Registered every time, because a restarted Durable Object must restore it.
    await container.interceptOutboundHttp(GATEWAY_HOST, this.ctx.exports.ModelGateway);
    if (!container.running) {
      const image = container.images.base;
      if (!image) throw new Error("Container image 'base' is not configured");
      container.start({
        image,
        instance: "lite",
        enableInternet: false,
        env: { AI_GATEWAY_URL: `http://${GATEWAY_HOST}/v1/chat` },
      });
      container.monitor().catch((error: unknown) => {
        console.error(JSON.stringify({ message: "container failed", error: String(error) }));
      });
    }
    await container.setInactivityTimeout(INACTIVITY_TIMEOUT_MS);

    const port = container.getTcpPort(PORT);
    const deadline = Date.now() + READY_TIMEOUT_MS;
    let last: unknown;
    while (Date.now() < deadline && container.running) {
      try {
        const response = await port.fetch("http://container/healthz", {
          signal: AbortSignal.timeout(1000),
        });
        await response.body?.cancel();
        if (response.ok) return;
        last = new Error(`/healthz returned ${response.status}`);
      } catch (error) {
        last = error;
      }
      await scheduler.wait(100);
    }
    // Start from scratch next time instead of keeping a sick instance.
    if (container.running) await container.destroy("not ready");
    throw new Error("Container did not become ready", { cause: last });
  }
}
