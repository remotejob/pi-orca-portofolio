import { route } from "./router";

export { ApiContainer } from "./container";
export { ModelGateway } from "./gateway";

const CONTACT_FROM = "contact@bazukin.dev";
const CONTACT_TO = "aleksander.mazurov@gmail.com";

export default {
  fetch(request, env, ctx) {
    return route(request, {
      api: (forwarded) => ctx.exports.ApiContainer.getByName("api").fetch(forwarded),
      assets: (assetRequest) => env.ASSETS.fetch(assetRequest),
      allowModel: async (visitor) => (await env.ASK_LIMIT.limit({ key: visitor })).success,
      allowMcp: async (visitor) => (await env.MCP_LIMIT.limit({ key: visitor })).success,
      sendContact: async ({ name, email, message, requestId }) => {
        await env.CONTACT_EMAIL.send({
          from: { name: "bazukin.dev contact form", email: CONTACT_FROM },
          to: CONTACT_TO,
          replyTo: { name, email },
          subject: `Contact form (bazukin.dev): ${name}`,
          text: [
            `From: ${name} <${email}>`,
            `Site: https://bazukin.dev/contact`,
            `Request ID: ${requestId}`,
            "",
            message,
          ].join("\n"),
        });
      },
    });
  },
} satisfies ExportedHandler<Env>;
