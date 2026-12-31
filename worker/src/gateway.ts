import { WorkerEntrypoint } from "cloudflare:workers";
import { answerText } from "./answer";

export const GATEWAY_HOST = "model.internal";
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_ANSWER_TOKENS = 400;

/** Reachable only from the container, through its outbound intercept. */
export class ModelGateway extends WorkerEntrypoint<Env> {
  override async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/v1/chat") {
      return Response.json({ error: "not found" }, { status: 404 });
    }
    const { messages } = await request.json<{ messages: { role: "system" | "user"; content: string }[] }>();
    if (!(await this.ctx.exports.ApiContainer.getByName("api").spendModelCall())) {
      return Response.json({ error: "daily limit" }, { status: 429 });
    }
    try {
      const output: unknown = await this.env.AI.run(MODEL, {
        messages,
        max_completion_tokens: MAX_ANSWER_TOKENS,
        temperature: 0.2,
        chat_template_kwargs: { enable_thinking: false },
      });
      return Response.json({ response: answerText(output) });
    } catch (error) {
      console.error(JSON.stringify({ message: "model call failed", error: String(error) }));
      return Response.json({ error: "model failed" }, { status: 502 });
    }
  }
}
