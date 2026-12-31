#!/usr/bin/env zsh
# Tests, builds and deploys the site, Worker and API container to Cloudflare.
# Usage: ./deploy/deploy.zsh [--dry-run]
set -euo pipefail
cd "${0:A:h}/.."

dry_run=false
case "${1:-}" in
  "") ;;
  --dry-run) dry_run=true ;;
  *) print -u2 "Usage: $0 [--dry-run]"; exit 2 ;;
esac

docker info >/dev/null 2>&1 || { print -u2 "Docker is not running; it is needed to build the API image."; exit 1 }
[[ -d node_modules && -d frontend/node_modules ]] || npm ci

npm run typecheck
npm test
npm run build
npx --no-install cf deploy --prebuilt --dry-run

if $dry_run; then
  print "Dry run finished. Nothing was uploaded."
  exit 0
fi
npx --no-install cf deploy --prebuilt --message "$(git describe --always --dirty)"
