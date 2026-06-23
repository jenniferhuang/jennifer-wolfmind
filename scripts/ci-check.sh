#!/usr/bin/env bash
set -euo pipefail

(cd api && npm test)
(cd web && npm run typecheck && npm test && npm run build)
docker compose config >/dev/null
docker compose -f deploy/docker-compose.vm.yml config >/dev/null
git diff --check

