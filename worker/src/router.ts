export interface Backends {
  api(request: Request): Promise<Response>;
  assets(request: Request): Promise<Response>;
  /** False when this visitor has made too many requests that call the model in the last minute. */
  allowModel(visitor: string): Promise<boolean>;
  /** The same for MCP requests, which are cheap. */
  allowMcp(visitor: string): Promise<boolean>;
}

const MODEL_PATHS = new Set(["/api/agent", "/api/match"]);

export async function route(request: Request, backends: Backends): Promise<Response> {
  const { pathname, origin } = new URL(request.url);
  const mcp = pathname === "/mcp";
  if (!mcp && pathname !== "/api" && !pathname.startsWith("/api/")) {
    return backends.assets(request);
  }

  // Always issued here, so a client cannot choose the ID that reaches the logs.
  const requestId = crypto.randomUUID();
  if (mcp && ![null, origin].includes(request.headers.get("origin"))) {
    // The MCP specification asks for this, so that other sites cannot use a visitor's browser as a client.
    return failure(403, "Requests from other sites are not allowed.", requestId);
  }
  if (request.method === "POST" && (mcp || MODEL_PATHS.has(pathname))) {
    const visitor = request.headers.get("cf-connecting-ip") ?? "unknown";
    if (!(await (mcp ? backends.allowMcp(visitor) : backends.allowModel(visitor)))) {
      return failure(429, "Too many requests. Wait a minute and try again.", requestId, "60");
    }
  }

  const forwarded = new Request(request);
  forwarded.headers.set("x-request-id", requestId);
  try {
    return await backends.api(forwarded);
  } catch (error) {
    console.error(JSON.stringify({ message: "api unavailable", requestId, error: String(error) }));
    return failure(503, "The API is starting or unavailable. Try again shortly.", requestId, "5");
  }
}

function failure(status: number, error: string, requestId: string, retryAfter?: string): Response {
  return Response.json(
    { error },
    { status, headers: { ...(retryAfter && { "retry-after": retryAfter }), "x-request-id": requestId } },
  );
}
