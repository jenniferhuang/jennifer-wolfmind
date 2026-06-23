#!/usr/bin/env bash
set -euo pipefail

VM_DKR02_HOST="${VM_DKR02_HOST:-xia01-i01-dkr02.int.rclabenv.com}"
WOLFMIND_WEB_PORT="${WOLFMIND_WEB_PORT:-18081}"
WOLFMIND_API_PORT="${WOLFMIND_API_PORT:-18080}"

ssh "root@${VM_DKR02_HOST}" "docker ps --filter name=jennifer-wolfmind --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}'"
curl -fsS "http://${VM_DKR02_HOST}:${WOLFMIND_API_PORT}/health"
printf '\n'
curl -fsSI "http://${VM_DKR02_HOST}:${WOLFMIND_WEB_PORT}/" | sed -n '1,12p'
