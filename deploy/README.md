# Deployment

Everything is deployed as one Worker, `portafolio-pi`, with one container application, `portafolio-pi-api`. The project pins its own version of the Cloudflare CLI, `cf`.

**Live:** <https://bazukin.dev>

## Requirements

- Node.js 22.19 or later, Go 1.26 or later, zsh
- Docker, running
- A Cloudflare account with Containers available, signed in with `npx cf auth login`

## Deploy

```bash
./deploy/deploy.zsh --dry-run   # checks and builds; uploads nothing
./deploy/deploy.zsh             # the same, then deploys
```

The script runs the type checks and tests, builds the site, Worker and image, validates the result and deploys it. It stops at the first failure.

## Check a deployment

```bash
SITE=https://bazukin.dev
curl -s -o /dev/null -w '%{http_code}\n' $SITE/                # 200, Russian
curl -s -o /dev/null -w '%{http_code}\n' $SITE/en/             # 200, English
curl -s -o /dev/null -w '%{http_code}\n' $SITE/contact/        # 200, contact form (RU)
curl -s -o /dev/null -w '%{http_code}\n' $SITE/bazukin_cv_ru.pdf # 200, CV PDF
curl -s $SITE/api/projects                               # JSON; slower while the container starts
curl -sN $SITE/api/agent -H 'content-type: application/json' \
  -d '{"messages":[{"role":"user","content":"How much Go experience?"}]}'   # event stream
npx cf containers applications list
```

## Roll back

Check out an earlier commit and run the script again, so that the Worker and the container image go back together.

## Costs

This runs on a real account and can cost money. These limits bound it:

| Item | Limit | Where |
|------|-------|-------|
| Questions, vacancy checks and contact submissions per visitor | 5 a minute, per Cloudflare location | `cloudflare.config.ts` |
| MCP requests per visitor | 60 a minute, per Cloudflare location | `cloudflare.config.ts` |
| Model calls | 150 a day in total (UTC). A question takes 2 or 3, a vacancy check 1 | `worker/src/container.ts` |
| Answer length | 1800 tokens at most; the agent uses up to 600 | `worker/src/gateway.ts` |
| Container | One `lite` instance, stopped after 5 idle minutes | `worker/src/container.ts` |
