declare namespace Cloudflare {
  interface GlobalProps {
    mainModule: typeof import("./src/index");
    durableNamespaces: "ApiContainer";
  }
  interface Env {
    ASSETS: Fetcher;
    AI: Ai;
    ASK_LIMIT: RateLimit;
    MCP_LIMIT: RateLimit;
    CONTACT_EMAIL: SendEmail;
  }
}
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface Env extends Cloudflare.Env {}
