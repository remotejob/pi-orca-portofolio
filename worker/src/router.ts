export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  visitor: string;
  requestId: string;
}

export interface Backends {
  api(request: Request): Promise<Response>;
  assets(request: Request): Promise<Response>;
  /** False when this visitor has made too many requests that call the model in the last minute. */
  allowModel(visitor: string): Promise<boolean>;
  /** The same for MCP requests, which are cheap. */
  allowMcp(visitor: string): Promise<boolean>;
  /** Sends a validated contact form submission via Cloudflare Email Service. */
  sendContact?(message: ContactMessage): Promise<void>;
}

const MODEL_PATHS = new Set(["/api/agent", "/api/match"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function route(request: Request, backends: Backends): Promise<Response> {
  const { pathname, origin } = new URL(request.url);
  const mcp = pathname === "/mcp";
  if (!mcp && pathname !== "/api" && !pathname.startsWith("/api/")) {
    return backends.assets(request);
  }

  // Always issued here, so a client cannot choose the ID that reaches the logs.
  const requestId = crypto.randomUUID();
  const reqOrigin = request.headers.get("origin");
  if (mcp && ![null, origin].includes(reqOrigin)) {
    // The MCP specification asks for this, so that other sites cannot use a visitor's browser as a client.
    return failure(403, "Requests from other sites are not allowed.", requestId);
  }
  if (pathname === "/api/contact") {
    return handleContact(request, backends, origin, reqOrigin, requestId);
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

async function handleContact(
  request: Request,
  backends: Backends,
  origin: string,
  reqOrigin: string | null,
  requestId: string,
): Promise<Response> {
  if (request.method !== "POST") {
    return failure(405, "Method not allowed.", requestId);
  }
  if (![null, origin].includes(reqOrigin)) {
    return failure(403, "Requests from other sites are not allowed.", requestId);
  }
  const visitor = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await backends.allowModel(visitor))) {
    return failure(429, "Too many requests. Wait a minute and try again.", requestId, "60");
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return failure(400, "Invalid request body.", requestId);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return failure(400, "Invalid JSON.", requestId);
  }

  // Honeypot field for bots.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return Response.json({ ok: true }, { status: 200, headers: { "x-request-id": requestId } });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 1 || name.length > 120) {
    return failure(400, "Name must be between 1 and 120 characters.", requestId);
  }
  if (email.length > 200 || !EMAIL_RE.test(email)) {
    return failure(400, "Please provide a valid email address.", requestId);
  }
  if (message.length < 10 || message.length > 4000) {
    return failure(400, "Message must be between 10 and 4000 characters.", requestId);
  }
  if (!backends.sendContact) {
    return failure(503, "Contact email is not configured.", requestId);
  }

  try {
    await backends.sendContact({ name, email, message, visitor, requestId });
    return Response.json({ ok: true }, { status: 200, headers: { "x-request-id": requestId } });
  } catch (error) {
    console.error(JSON.stringify({ message: "contact email failed", requestId, error: String(error) }));
    return failure(502, "Could not send message. Please try again later.", requestId);
  }
}

function failure(status: number, error: string, requestId: string, retryAfter?: string): Response {
  return Response.json(
    { error },
    { status, headers: { ...(retryAfter && { "retry-after": retryAfter }), "x-request-id": requestId } },
  );
}
