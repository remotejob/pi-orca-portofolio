import { route } from "./router";

export { ApiContainer } from "./container";
export { ModelGateway } from "./gateway";

export default {
  fetch(request, env, ctx) {
    return route(request, {
      api: (forwarded) => ctx.exports.ApiContainer.getByName("api").fetch(forwarded),
      assets: (assetRequest) => env.ASSETS.fetch(assetRequest),
      allowAsk: async (visitor) => (await env.ASK_LIMIT.limit({ key: visitor })).success,
    });
  },
} satisfies ExportedHandler<Env>;
