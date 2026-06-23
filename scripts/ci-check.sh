#!/usr/bin/env bash
set -euo pipefail

(cd api && npm test)
(cd web && npm run typecheck && npm test && npm run build)
docker compose config >/dev/null
docker compose -f deploy/docker-compose.vm.yml config >/dev/null
(
  cd docs-site
  if ! command -v pnpm >/dev/null 2>&1; then
    corepack enable
    corepack prepare pnpm@10.28.2 --activate
  fi
  pnpm install --frozen-lockfile --store-dir .pnpm-store
  pnpm build
)
git diff --check
