# Deployment

Deployment is manual and still being set up. There is no CI/CD pipeline.

## Target

| Component | Target |
|-----------|--------|
| Frontend | Static export on Cloudflare Pages |
| Backend | Docker image on Cloudflare Containers |

## `deploy.zsh`

The script builds backend and frontend images, then pushes both to `registry.cloudflare.com`. It does **not** start or update a running service.

### Prerequisites

- `zsh` and Docker
- The Cloudflare `cf` CLI, signed in, if the account ID should be detected automatically

### Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `CF_ACCOUNT_ID` | No | Account that owns the images; otherwise the first ID reported by `cf auth whoami` |
| `CF_API_TOKEN` | No | Used for `docker login`; if unset, the script assumes Docker is already signed in |

Keep the token in your environment and never commit it.

### Usage

Run it from the repository root, because its paths are relative:

```bash
./deploy/deploy.zsh
```

### Current limitations

- **The frontend build fails**, because the frontend has no pages or lockfile. The script stops on the first error and pushes only after both builds, so the backend image is not pushed either.
- The fallback frontend image copies `.next` into Nginx. That directory is not a static site, so this needs a static export or a Node.js server image.
- The script publishes a frontend image, while the target above is Cloudflare Pages.
- Registry sign-in with an API token has not been verified.
- The commented `wrangler publish` lines are placeholders, not working commands.

## Backend image only

Until the frontend is ready, the `cf` CLI can build and push the backend image:

```bash
cf containers build ./backend --tag pi-orca-backend:latest --push
```

Running the image on Cloudflare also needs a Worker with a container configuration, which this repository does not have. See the [Cloudflare Containers documentation](https://developers.cloudflare.com/containers/).

## Frontend on Cloudflare Pages

Once the frontend has pages and `output: 'export'` is set, Next.js writes the site to `frontend/out`. Follow Cloudflare's guide for [static Next.js sites](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/).
