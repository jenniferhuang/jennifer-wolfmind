<p align="center">
  <img src="https://git.ringcentral.com/uploads/-/system/project/avatar/40565/wolfmind-avatar.png" width="112" alt="Jennifer-WolfMind logo" />
</p>

<h1 align="center">Jennifer-WolfMind</h1>

<p align="center">
  <strong>AI Werewolf with an AI host, AI NPC players, persisted game cycles, and full-stack E2E validation.</strong>
</p>

<p align="center">
  <a href="http://wolfmind.int.rclabenv.com/">Open Game</a>
  ·
  <a href="http://jennifer-wolfmind-0b456f.pages.git.ringcentral.com/">Read Docs</a>
  ·
  <a href="docs/sharing/codex-goal-development-sharing.md">AI-Native Practice</a>
  ·
  <a href="https://git.ringcentral.com/rc-ai-learning/jennifer-wolfmind/-/pipelines">Pipelines</a>
</p>

<p align="center">
  <a href="https://git.ringcentral.com/rc-ai-learning/jennifer-wolfmind/-/commits/main">
    <img alt="pipeline status" src="https://git.ringcentral.com/rc-ai-learning/jennifer-wolfmind/badges/main/pipeline.svg" />
  </a>
</p>

Jennifer-WolfMind is a playable full-stack game for the AI-Native Engineering Challenge. It combines one or more human players, AI-filled seats, hidden-role Werewolf rules, an AI host, deterministic AI NPC behavior, voting, durable game-cycle storage, and GPT-style post-game analysis.

The project is also a practical AI-native SDLC example: clarify the idea, define the MVP, scaffold CI/CD early, implement in testable commits, deploy, validate, and publish structured engineering documentation.

## Project Information

| Item | Value |
| --- | --- |
| Game URL | [http://wolfmind.int.rclabenv.com/](http://wolfmind.int.rclabenv.com/) |
| Game docs | [http://jennifer-wolfmind-0b456f.pages.git.ringcentral.com/](http://jennifer-wolfmind-0b456f.pages.git.ringcentral.com/) |
| Repository | [https://git.ringcentral.com/rc-ai-learning/jennifer-wolfmind](https://git.ringcentral.com/rc-ai-learning/jennifer-wolfmind) |
| Default branch | `main` |
| Game type | AI Werewolf, 4-8 players |
| Runtime model | React static web + Node API + Docker Compose |
| Current quality gate | Unit tests, typecheck, production build, Compose validation, full-stack Playwright E2E, image publish, Pages |

## What To Try First

1. Open the [live game](http://wolfmind.int.rclabenv.com/).
2. Create a room as `jennifer`.
3. Set max seats to `8`.
4. Fill empty seats with AI players.
5. Start the game and let the AI host advance through night, day, vote, and results.

For the engineering walkthrough, start from the [documentation portal](http://jennifer-wolfmind-0b456f.pages.git.ringcentral.com/) or the [Codex goal-driven development sharing note](docs/sharing/codex-goal-development-sharing.md).

Only public app/docs URLs are documented here. Private deploy target names, backend endpoints, IP addresses, and SSH material are kept in protected CI variables or private infrastructure automation.

## Why This Game

Werewolf is a strong AI learning showcase because the AI is visible in the actual gameplay loop:

- The AI host controls phase narration and keeps hidden-role boundaries.
- AI NPC players fill missing seats, discuss evidence, and vote.
- Prompt design is part of the product behavior, not an invisible helper.
- Post-game analysis turns the play session into reviewable learning output.
- The rules engine can be tested deterministically while still showing agent-oriented architecture.

## MVP Features

- Create and join multiplayer rooms.
- Support 4-8 seats per room.
- Fill missing seats with AI NPC players.
- Assign Werewolf, Seer, and Villager roles.
- Preserve role secrecy in backend serialization.
- Run lobby, night, day, vote, and results phases.
- Support Werewolf target selection and Seer inspection.
- Auto-fill NPC and missing human votes to keep demos moving.
- Persist room state and game-cycle history.
- Generate GPT-style analysis after the game ends.
- Share rooms with `?room=` links.

## Tech Stack

| Layer | Stack |
| --- | --- |
| Web | React, TypeScript, Vite, lucide-react |
| API | Node.js 24, standard HTTP server |
| Game engine | Deterministic Werewolf rules engine in `api/src/game.js` |
| AI layer | Host/NPC/analysis prompts and deterministic agent behavior in `api/src/host.js` |
| Storage | In-memory store for tests; JSON file persistence on a Docker volume when deployed |
| Runtime | Docker images and Docker Compose |
| CI/CD | GitLab CI, internal Node/Docker images, Kaniko image publish, manual protected deploy |
| Docs | VitePress GitLab Pages generated from repository Markdown |

## System Architecture

```mermaid
flowchart LR
  Browser["React Web UI"] --> Api["Node HTTP API"]
  Api --> Engine["Werewolf Rules Engine"]
  Api --> Host["AI Host Layer"]
  Api --> NPC["AI NPC Agent Logic"]
  Api --> Analysis["GPT-style Analysis"]
  Api --> Store["Room Store"]
  Store --> Memory["In-memory mode for tests"]
  Store --> File["JSON persistence volume in runtime"]
  CI["GitLab CI"] --> Checks["Tests + Typecheck + Build"]
  CI --> Images["Kaniko API/Web Images"]
  CI --> Pages["VitePress Pages Docs"]
  Images --> Deploy["Protected Deploy Job"]
```

## Game Flow

```mermaid
stateDiagram-v2
  [*] --> Lobby
  Lobby --> Night: start room
  Night --> Day: resolve night actions
  Day --> Vote: open vote
  Vote --> Night: no winner
  Vote --> Results: village or wolves win
  Night --> Results: win condition met
```

| Phase | Responsibility |
| --- | --- |
| Lobby | Humans join; AI NPCs can fill open seats. |
| Night | Werewolves choose a target; Seer may inspect one living player. |
| Day | AI host announces the state; AI NPCs discuss public evidence. |
| Vote | Living players vote; missing votes are filled deterministically for demo continuity. |
| Results | Roles are revealed and the analysis report is generated. |

## Backend Design

The backend is intentionally small and inspectable:

- `api/src/server.js` exposes HTTP routes and JSON responses.
- `api/src/game.js` owns rooms, phases, roles, votes, win checks, serialization, and persistence.
- `api/src/host.js` owns host prompts, role prompts, NPC discussion, and analysis output.

Core API routes:

| Route | Purpose |
| --- | --- |
| `GET /health` | Health check |
| `GET /api/rooms` | List rooms |
| `POST /api/rooms` | Create a room |
| `GET /api/rooms/:roomId` | Load room state for a viewer |
| `POST /api/rooms/:roomId/join` | Join room |
| `POST /api/rooms/:roomId/fill` | Fill seats with AI NPCs |
| `POST /api/rooms/:roomId/start` | Assign roles and enter night phase |
| `POST /api/rooms/:roomId/night-action` | Submit Werewolf or Seer action |
| `POST /api/rooms/:roomId/vote` | Submit vote |
| `POST /api/rooms/:roomId/advance` | Advance one phase |

## Storage and Game Cycles

The store runs in two modes:

- Tests use isolated in-memory state.
- Deployment sets `WOLFMIND_DATA_FILE=/data/rooms.json` and mounts `/data` as a Docker volume.

Each room persists:

- players, roles, alive state, and Seer intel
- current phase and day
- host/NPC messages
- votes and event log
- winner and analysis
- `cycles`, a per-game audit trail for phase boundaries

Cycle events include `night-started`, `night-resolved`, `vote-opened`, `vote-resolved`, and `game-finished`. This gives every game session a durable timeline that can support replay, debugging, and richer analysis later.

## Repository Structure

```text
api/                 Node API, rules engine, AI host/NPC behavior, tests
web/                 React/Vite frontend, UI helpers, tests
docs/                Architecture, deployment, storage, prompts, SDLC sharing
docs-site/           VitePress GitLab Pages documentation portal
deploy/              Runtime Compose file and sanitized ingress example
scripts/             Local CI check, deploy, monitor, docs preparation
docker-compose.yml   Local full-stack Compose entrypoint
.gitlab-ci.yml       CI, image publishing, Pages, and manual deploy jobs
```

## Local Setup

Install dependencies:

```bash
cd api && npm install
cd ../web && npm install
cd ../docs-site && pnpm install --frozen-lockfile --store-dir .pnpm-store
```

Run backend:

```bash
cd api
npm run dev
```

Run frontend:

```bash
cd web
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) for Vite development.

## Docker Compose

```bash
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000).

## Validation

Run the same local validation used before pushing:

```bash
bash scripts/ci-check.sh
```

This checks:

- API tests
- Web typecheck
- Web tests
- Web production build
- Local and deploy Compose config
- VitePress docs build
- Git whitespace checks

## CI/CD

The pipeline is designed around testable commits:

1. `api:test` validates rules, role visibility, complete games, and persistence.
2. `web:typecheck` validates frontend/API type contracts.
3. `web:test` validates room-link and UI helper behavior.
4. `web:build` creates the static frontend bundle.
5. `compose:config` validates local and runtime Compose files.
6. `image:publish` publishes API and Web images from `main`.
7. `pages` publishes the VitePress documentation portal.
8. `deploy` is a manual protected deployment job.

The deploy job uses protected GitLab variables such as `DEPLOY_HOST` and `DEPLOY_SSH_PRIVATE_KEY`. These values are not committed to the repository.

## AI-Native Development Practice

WolfMind follows a goal-driven AI-native workflow:

1. Choose a game where AI is part of the core experience.
2. Convert the idea into MVP scope and acceptance criteria.
3. Build CI, Docker, deploy, and docs scaffolding early.
4. Implement backend, frontend, and persistence in small commits.
5. Validate locally and through GitLab CI.
6. Publish app and docs.
7. Capture the workflow for reuse by AI Champions and engineering teams.

See:

- [docs/ai-native-flow.md](docs/ai-native-flow.md)
- [docs/game-flow-storage.md](docs/game-flow-storage.md)
- [docs/sharing/codex-goal-development-sharing.md](docs/sharing/codex-goal-development-sharing.md)
