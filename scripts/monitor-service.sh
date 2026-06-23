#!/usr/bin/env bash
set -euo pipefail

DEPLOY_HOST="${DEPLOY_HOST:?DEPLOY_HOST is required}"
DEPLOY_USER="${DEPLOY_USER:-root}"
WOLFMIND_WEB_PORT="${WOLFMIND_WEB_PORT:-18081}"
WOLFMIND_API_PORT="${WOLFMIND_API_PORT:-18080}"
PUBLIC_APP_URL="${PUBLIC_APP_URL:-http://wolfmind.int.rclabenv.com}"
SSH_ARGS=(-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile="${HOME}/.ssh/known_hosts")
DEPLOY_TARGET="${DEPLOY_USER}@${DEPLOY_HOST}"

ssh "${SSH_ARGS[@]}" "${DEPLOY_TARGET}" "docker ps --filter name=jennifer-wolfmind --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'"
curl -fsS "http://${DEPLOY_HOST}:${WOLFMIND_API_PORT}/health"
printf '\n'
curl -fsSI "http://${DEPLOY_HOST}:${WOLFMIND_WEB_PORT}/" | sed -n '1,12p'
curl -fsSI "${PUBLIC_APP_URL}/" | sed -n '1,12p'
