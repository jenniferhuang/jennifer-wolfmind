# Jennifer-WolfMind

Jennifer-WolfMind is an AI-native multiplayer Werewolf game for the AI-Native Engineering Challenge.

The MVP focuses on a playable 4-8 player room with human players, AI-filled seats, an AI host, AI player behavior, voting, and a post-game analysis report. The game is intentionally small enough to build, test, document, containerize, and deploy in about one day while still showing a real SDLC flow.

Public links:

- Game URL: [http://wolfmind.int.rclabenv.com/](http://wolfmind.int.rclabenv.com/)
- Game docs: [http://rc-ai-learning.pages.git.ringcentral.com/jennifer-wolfmind](http://rc-ai-learning.pages.git.ringcentral.com/jennifer-wolfmind)

## What It Demonstrates

- Multiplayer room flow with 4-8 seats.
- Core Werewolf roles: Werewolf, Seer, Villager.
- AI host narration and phase orchestration.
- AI NPC players that discuss, vote, and keep the game moving.
- Vote resolution and win conditions.
- Persisted game-cycle history for each phase transition.
- GPT-style post-game analysis without requiring external secrets in CI.
- CI-first delivery with tests, build, Kaniko image checks, image publishing, GitLab Pages docs, and protected-target deployment.

## Architecture

```mermaid
flowchart LR
  Browser["React Web UI"] --> Api["Node API"]
  Api --> Engine["Werewolf Rules Engine"]
  Api --> Host["AI Host and NPC Agents"]
  Api --> Store["Room Store"]
  Store --> Data["JSON persistence volume when deployed"]
  CI["GitLab CI"] --> Tests["Unit + Build Checks"]
  CI --> Images["Kaniko API/Web Images"]
  Images --> Target["Protected Docker Compose target"]
  CI --> Pages["GitLab Pages Docs"]
```

## Local Development

Run backend:

```bash
cd api
npm install
npm run dev
```

Run frontend:

```bash
cd web
npm install
npm run dev
```

The Vite dev server proxies game API requests through `VITE_API_BASE_URL`, defaulting to `http://localhost:8080`.

## Docker Compose

```bash
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000).

## CI/CD

The pipeline is designed to run before feature implementation is merged:

1. `api:test` validates the rules engine.
2. `web:typecheck` validates the React/TypeScript app.
3. `web:test` validates UI helper behavior.
4. `web:build` creates the static frontend.
5. `compose:config` checks Docker Compose syntax.
6. `image:build-check` uses Kaniko with `--no-push` for merge requests.
7. `image:publish` pushes API and Web images from the default branch.
8. `pages` publishes the structured project documentation site from `docs-site`.
9. `deploy` deploys the published image set to the protected Docker Compose target.

See [docs/deployment.md](docs/deployment.md) for the deploy flow and required CI variables.

The public lab URL is [http://wolfmind.int.rclabenv.com](http://wolfmind.int.rclabenv.com). Private hostnames, backend endpoints, and SSH material are intentionally held outside the repository.

## AI-Native Development Practice

This project follows goal-driven AI-native development:

1. Set the project goal and constraints.
2. Write the spec and acceptance criteria.
3. Scaffold CI, tests, Docker, and deploy paths early.
4. Implement in small playable increments.
5. Use AI agents for coding, review, monitoring, and docs.
6. Validate locally and in CI before merge.
7. Capture lessons learned for the team playbook.

See [docs/ai-native-flow.md](docs/ai-native-flow.md) and [docs/prompts.md](docs/prompts.md).
