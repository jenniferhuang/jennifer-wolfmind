#!/usr/bin/env bash
set -euo pipefail

DEPLOY_HOST="${DEPLOY_HOST:?DEPLOY_HOST is required}"
DEPLOY_USER="${DEPLOY_USER:-root}"
DEPLOY_PATH="${DEPLOY_PATH:-/opt/jennifer-wolfmind}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
API_IMAGE="${API_IMAGE:-docker-registry.int.rclabenv.com/jennifer-wolfmind/api}"
WEB_IMAGE="${WEB_IMAGE:-docker-registry.int.rclabenv.com/jennifer-wolfmind/web}"
SSH_ARGS=(-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="${HOME}/.ssh/known_hosts")
DEPLOY_TARGET="${DEPLOY_USER}@${DEPLOY_HOST}"

tmp_env="$(mktemp)"
trap 'rm -f "$tmp_env"' EXIT

cat > "$tmp_env" <<ENV
WOLFMIND_API_IMAGE=${API_IMAGE}:${IMAGE_TAG}
WOLFMIND_WEB_IMAGE=${WEB_IMAGE}:${IMAGE_TAG}
WOLFMIND_API_PORT=${WOLFMIND_API_PORT:-18080}
WOLFMIND_WEB_PORT=${WOLFMIND_WEB_PORT:-18081}
ENV

ssh "${SSH_ARGS[@]}" "${DEPLOY_TARGET}" "mkdir -p '${DEPLOY_PATH}'"
scp "${SSH_ARGS[@]}" deploy/docker-compose.vm.yml "${DEPLOY_TARGET}:${DEPLOY_PATH}/docker-compose.yml"
scp "${SSH_ARGS[@]}" "$tmp_env" "${DEPLOY_TARGET}:${DEPLOY_PATH}/.env"

if [[ -n "${DOCKER_REGISTRY_USERNAME:-}" && -n "${DOCKER_REGISTRY_PASSWORD:-}" ]]; then
  printf '%s' "$DOCKER_REGISTRY_PASSWORD" | ssh "${SSH_ARGS[@]}" "${DEPLOY_TARGET}" \
    "docker login docker-registry.int.rclabenv.com -u '${DOCKER_REGISTRY_USERNAME}' --password-stdin"
fi

ssh "${SSH_ARGS[@]}" "${DEPLOY_TARGET}" "cd '${DEPLOY_PATH}' && docker compose pull && docker compose up -d --remove-orphans && docker compose ps"
