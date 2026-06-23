# Deployment

## Target

WolfMind is prepared to deploy to `vm_dkr02`.

- Service alias: `vm_dkr02`
- Host: `xia01-i01-dkr02.int.rclabenv.com`
- IP: `10.32.45.71`
- Deploy path: `/opt/jennifer-wolfmind`
- Runtime: Docker Compose behind K3s Traefik

## Domain

The lab DNS record has been requested/added as an A record:

- Domain: `wolfmind.int.rclabenv.com`
- Record type: `A`
- Record value: `10.32.45.71`
- Target VM: `vm_dkr02`
- Expected web URL after deployment: `http://wolfmind.int.rclabenv.com`

K3s Traefik owns public port `80` on this lab VM range, so WolfMind exposes the Docker web container on host port `18081` and routes `wolfmind.int.rclabenv.com` through `deploy/k3s-ingress.yaml`.

## Images

- API: `docker-registry.int.rclabenv.com/jennifer-wolfmind/api`
- Web: `docker-registry.int.rclabenv.com/jennifer-wolfmind/web`

## Ports

The VM compose file defaults to:

- Web: `18081 -> 80`
- API: `18080 -> 8080`

The web container proxies `/api` and `/health` to the API service internally.

The K3s ingress manifest routes:

- Host: `wolfmind.int.rclabenv.com`
- Traefik service port: `80`
- Backend endpoint: `10.32.45.71:18081`

## Required GitLab CI Variables

- `DOCKER_REGISTRY_USERNAME`
- `DOCKER_REGISTRY_PASSWORD`
- `VM_DKR02_SSH_PRIVATE_KEY` as a protected **File** variable containing the private key for the dedicated CI deploy user/key.

Optional:

- `VM_DKR02_HOST`
- `VM_DKR02_DEPLOY_PATH`
- `WOLFMIND_WEB_PORT`
- `WOLFMIND_API_PORT`

## Manual Deploy From Local Machine

```bash
IMAGE_TAG=latest bash scripts/deploy-vm-dkr02.sh
```

## Monitor

```bash
bash scripts/monitor-service.sh
```

The monitor script checks container status, `http://xia01-i01-dkr02.int.rclabenv.com:18080/health`, and the Docker web endpoint on port `18081`. Public traffic should be checked through `http://wolfmind.int.rclabenv.com`.
