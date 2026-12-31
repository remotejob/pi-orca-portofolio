export interface Backends {
  api(request: Request): Promise<Response>;
  assets(request: Request): Promise<Response>;
  /** False when this visitor has asked too many questions in the last minute. */
  allowAsk(visitor: string): Promise<boolean>;
}

export async function route(request: Request, backends: Backends): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (pathname !== "/api" && !pathname.startsWith("/api/")) {
    return backends.assets(request);
  }

  // Always issued here, so a client cannot choose the ID that reaches the logs.
  const requestId = crypto.randomUUID();
  if (pathname === "/api/ai-demo" && request.method === "POST") {
    const visitor = request.headers.get("cf-connecting-ip") ?? "unknown";
    if (!(await backends.allowAsk(visitor))) {
      return failure(429, "Too many questions. Wait a minute and try again.", requestId, "60");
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

function failure(status: number, error: string, requestId: string, retryAfter: string): Response {
  return Response.json(
    { error },
    { status, headers: { "retry-after": retryAfter, "x-request-id": requestId } },
  );
}
