#!/usr/bin/env zsh

# Deployment script for pi-orca-portofolio using Cloudflare Container Registry
# This script builds Docker images for the backend and frontend, pushes them to Cloudflare's
# Container Registry, and optionally publishes them as Cloudflare Workers (Containers).

set -e

# ------------------------------------------------------------
# Configuration – adjust these variables as needed
# ------------------------------------------------------------
# Cloudflare account ID – can be provided via environment variable CF_ACCOUNT_ID
# Cloudflare account ID – can be provided via environment variable CF_ACCOUNT_ID.
# If not set, attempt to retrieve the first account ID from 'cf auth whoami'.
if [[ -z "$CF_ACCOUNT_ID" ]]; then
  echo "CF_ACCOUNT_ID not set – attempting to auto-detect from cf auth..."
  # Extract the first account ID (lowercase) from cf auth output
  CF_ACCOUNT_ID=$(cf auth whoami 2>/dev/null | grep -o '"id": "[^"]*' | head -n1 | cut -d '"' -f4)
  if [[ -z "$CF_ACCOUNT_ID" ]]; then
    echo "Error: Unable to determine Cloudflare account ID. Set CF_ACCOUNT_ID environment variable." >&2
    exit 1
  fi
  echo "Detected Cloudflare account ID: $CF_ACCOUNT_ID"
fi
# Cloudflare Container Registry host
CF_REGISTRY="registry.cloudflare.com"
# Image names (feel free to rename)
BACKEND_IMG="$CF_REGISTRY/$CF_ACCOUNT_ID/pi-orca-backend:latest"
FRONTEND_IMG="$CF_REGISTRY/$CF_ACCOUNT_ID/pi-orca-frontend:latest"

# ------------------------------------------------------------
# Optional: Cloudflare registry login
# ------------------------------------------------------------
# Requires a Cloudflare API token with appropriate permissions (e.g., "Edit Cloudflare Images").
# Export CF_API_TOKEN in your environment before running the script.
if [[ -n "$CF_API_TOKEN" ]]; then
  echo "Logging into Cloudflare Container Registry..."
  echo "$CF_API_TOKEN" | docker login $CF_REGISTRY -u "$CF_ACCOUNT_ID" --password-stdin
else
  echo "Warning: CF_API_TOKEN not set – assuming you are already logged in to $CF_REGISTRY"
fi

# ------------------------------------------------------------
# Build backend Docker image
# ------------------------------------------------------------
if [[ -f "backend/Dockerfile" ]]; then
  echo "Building backend Docker image…"
  docker build -t $BACKEND_IMG ./backend
else
  echo "Error: backend/Dockerfile not found. Skipping backend build."
fi

# ------------------------------------------------------------
# Build frontend Docker image
# ------------------------------------------------------------
# If a Dockerfile exists in the frontend folder, it will be used.
# Otherwise, a temporary Dockerfile that builds a Next.js app and serves it via Nginx is created.
if [[ -f "frontend/Dockerfile" ]]; then
  echo "Building frontend Docker image…"
  docker build -t $FRONTEND_IMG ./frontend
else
  echo "No Dockerfile in frontend. Using a temporary Dockerfile to build and serve the app."
  cat > frontend/.tmp.Dockerfile <<'EOF'
FROM node:20-alpine AS builder
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM nginx:alpine
COPY --from=builder /app/.next /usr/share/nginx/html
EOF
  docker build -f frontend/.tmp.Dockerfile -t $FRONTEND_IMG ./frontend
  rm -f frontend/.tmp.Dockerfile
fi

# ------------------------------------------------------------
# Push images to Cloudflare Container Registry
# ------------------------------------------------------------
echo "Pushing backend image to Cloudflare..."
docker push $BACKEND_IMG

echo "Pushing frontend image to Cloudflare..."
docker push $FRONTEND_IMG

# ------------------------------------------------------------
# Optional: Publish as Cloudflare Workers (Containers)
# ------------------------------------------------------------
# Requires Wrangler v2. Uncomment the following lines to deploy the images as Workers.
# wrangler publish --name pi-orca-backend --docker-image $BACKEND_IMG
# wrangler publish --name pi-orca-frontend --docker-image $FRONTEND_IMG

echo "Deployment script completed. Extend with any additional deployment steps if needed."
