import { WorkerEntrypoint } from "cloudflare:workers";

export const GATEWAY_HOST = "model.internal";
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_TOKENS = 1800;

interface ChatRequest {
  messages: ChatCompletionMessageParam[];
  tools?: ChatCompletionTool[];
  response_format?: ResponseFormat;
  max_completion_tokens: number;
  stream: boolean;
}

/** Reachable only from the container, through its outbound intercept. The model and its cost are decided here. */
export class ModelGateway extends WorkerEntrypoint<Env> {
  override async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST" || new URL(request.url).pathname !== "/v1/chat") {
      return Response.json({ error: "not found" }, { status: 404 });
    }
    const { messages, tools, response_format, max_completion_tokens, stream } = await request.json<ChatRequest>();
    if (!(await this.ctx.exports.ApiContainer.getByName("api").spendModelCall())) {
      return Response.json({ error: "daily limit" }, { status: 429 });
    }
    try {
      const output: unknown = await this.env.AI.run(MODEL, {
        messages,
        ...(tools && { tools }),
        ...(response_format && { response_format }),
        ...(stream && { stream, stream_options: { include_usage: true } }),
        max_completion_tokens: Math.min(max_completion_tokens, MAX_TOKENS),
        temperature: 0.2,
        chat_template_kwargs: { enable_thinking: false },
      });
      return output instanceof ReadableStream
        ? new Response(output, { headers: { "content-type": "text/event-stream" } })
        : Response.json(output);
    } catch (error) {
      console.error(JSON.stringify({ message: "model call failed", error: String(error) }));
      return Response.json({ error: "model failed" }, { status: 502 });
    }
  }
}
