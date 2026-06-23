# Deployment

## Runtime Model

WolfMind deploys as two Docker images on a protected Docker Compose target:

- API image: `docker-registry.int.rclabenv.com/jennifer-wolfmind/api`
- Web image: `docker-registry.int.rclabenv.com/jennifer-wolfmind/web`
- Public app URL: `http://wolfmind.int.rclabenv.com`

The concrete deploy host, backend endpoint, and SSH material are kept in protected GitLab CI variables and private infrastructure automation. They are intentionally not committed to this repository.

## CI/CD Flow

1. `api:test` validates the game engine and persistence behavior.
2. `web:typecheck`, `web:test`, and `web:build` validate the React client.
3. `compose:config` validates both local and deploy Compose files.
4. `pages` publishes the structured documentation site.
5. `image:publish` pushes API and Web images for the default branch.
6. `deploy` manually deploys the published tag to the protected runtime.

## Required GitLab CI Variables

- `DOCKER_REGISTRY_USERNAME`
- `DOCKER_REGISTRY_PASSWORD`
- `DEPLOY_HOST`
- `DEPLOY_SSH_PRIVATE_KEY` as a protected **File** variable containing the private key for the dedicated CI deploy identity.

Optional:

- `DEPLOY_USER`, default `root`
- `DEPLOY_PATH`, default `/opt/jennifer-wolfmind`
- `WOLFMIND_WEB_PORT`
- `WOLFMIND_API_PORT`
- `PUBLIC_APP_URL`, default `http://wolfmind.int.rclabenv.com`

## Runtime State

The deployed API sets `WOLFMIND_DATA_FILE=/data/rooms.json` and mounts a Docker volume at `/data`. Room state, phase history, votes, hidden roles, and post-game analysis survive container replacement on the same runtime.

This is intentionally lightweight for the challenge. A production version should replace the JSON file with Redis or PostgreSQL and add explicit room expiration.

## Manual Deploy From Local Machine

Set `DEPLOY_HOST` privately in your shell or secret file, then run:

```bash
IMAGE_TAG=latest bash scripts/deploy-target.sh
```

## Monitor

Set `DEPLOY_HOST` privately, then run:

```bash
bash scripts/monitor-service.sh
```

The monitor script checks the protected Docker runtime and the public app URL.
