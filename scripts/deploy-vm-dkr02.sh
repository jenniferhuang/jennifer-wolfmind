#!/usr/bin/env bash
set -euo pipefail

VM_DKR02_HOST="${VM_DKR02_HOST:-xia01-i01-dkr02.int.rclabenv.com}"
VM_DKR02_DEPLOY_PATH="${VM_DKR02_DEPLOY_PATH:-/opt/jennifer-wolfmind}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
API_IMAGE="${API_IMAGE:-docker-registry.int.rclabenv.com/jennifer-wolfmind/api}"
WEB_IMAGE="${WEB_IMAGE:-docker-registry.int.rclabenv.com/jennifer-wolfmind/web}"

tmp_env="$(mktemp)"
trap 'rm -f "$tmp_env"' EXIT

cat > "$tmp_env" <<ENV
WOLFMIND_API_IMAGE=${API_IMAGE}:${IMAGE_TAG}
WOLFMIND_WEB_IMAGE=${WEB_IMAGE}:${IMAGE_TAG}
WOLFMIND_API_PORT=${WOLFMIND_API_PORT:-18080}
WOLFMIND_WEB_PORT=${WOLFMIND_WEB_PORT:-18081}
ENV

ssh "root@${VM_DKR02_HOST}" "mkdir -p '${VM_DKR02_DEPLOY_PATH}'"
scp deploy/docker-compose.vm.yml "root@${VM_DKR02_HOST}:${VM_DKR02_DEPLOY_PATH}/docker-compose.yml"
scp "$tmp_env" "root@${VM_DKR02_HOST}:${VM_DKR02_DEPLOY_PATH}/.env"

if [[ -n "${DOCKER_REGISTRY_USERNAME:-}" && -n "${DOCKER_REGISTRY_PASSWORD:-}" ]]; then
  printf '%s' "$DOCKER_REGISTRY_PASSWORD" | ssh "root@${VM_DKR02_HOST}" \
    "docker login docker-registry.int.rclabenv.com -u '${DOCKER_REGISTRY_USERNAME}' --password-stdin"
fi

ssh "root@${VM_DKR02_HOST}" "cd '${VM_DKR02_DEPLOY_PATH}' && docker compose pull && docker compose up -d --remove-orphans && docker compose ps"
