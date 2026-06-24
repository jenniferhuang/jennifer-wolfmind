# Architecture

## System Overview

<div class="architecture-overview" aria-label="Jennifer-WolfMind system overview">
  <section class="architecture-lane">
    <h3>Runtime</h3>
    <div class="architecture-flow">
      <div class="architecture-node architecture-node-primary">React Web UI</div>
      <div class="architecture-arrow" aria-hidden="true">&rarr;</div>
      <div class="architecture-node architecture-node-primary">Node HTTP API</div>
      <div class="architecture-branches">
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">Game Store</div>
          <div class="architecture-arrow" aria-hidden="true">&rarr;</div>
          <div class="architecture-node">JSON persistence volume</div>
        </div>
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">Werewolf Rules Engine</div>
        </div>
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">AI Host Copy Layer</div>
        </div>
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">Deterministic AI NPC Agents</div>
        </div>
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">GPT-style Analysis</div>
        </div>
      </div>
    </div>
  </section>
  <section class="architecture-lane">
    <h3>Delivery</h3>
    <div class="architecture-flow">
      <div class="architecture-node architecture-node-primary">GitLab CI</div>
      <div class="architecture-branches architecture-branches-compact">
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">Tests and Build Gates</div>
        </div>
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">Kaniko Image Publish</div>
        </div>
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">VitePress Docs</div>
        </div>
        <div class="architecture-branch">
          <span aria-hidden="true">&rdsh;</span>
          <div class="architecture-node">Manual Protected Deploy</div>
        </div>
      </div>
    </div>
  </section>
</div>

## Backend

The backend is a small Node.js HTTP service using standard library routing. The core API surface is:

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | API health check |
| `GET /api/rooms` | List active rooms |
| `POST /api/rooms` | Create a room |
| `GET /api/rooms/:roomId` | Load room state for a viewer |
| `POST /api/rooms/:roomId/join` | Join as a human player |
| `POST /api/rooms/:roomId/fill` | Fill seats with AI NPC players |
| `POST /api/rooms/:roomId/start` | Assign roles and start the game |
| `POST /api/rooms/:roomId/night-action` | Submit Werewolf or Seer night action |
| `POST /api/rooms/:roomId/vote` | Submit a vote |
| `POST /api/rooms/:roomId/advance` | Advance one phase |

## Game Store

`api/src/game.js` owns the game store, room lifecycle, role assignment, phase transition rules, votes, win conditions, and public/private serialization.

The store supports two modes:

- In-memory mode for isolated unit tests.
- File-backed mode when `WOLFMIND_DATA_FILE` is configured.

The deployed container uses file-backed mode with a Docker volume. This preserves room state and game-cycle history across container replacement on the same runtime.

## AI Components

The challenge goal is to show AI-native behavior without forcing CI to depend on external LLM credentials.

| Component | Implementation |
| --- | --- |
| AI Host | Neutral phase-specific narration with hidden-role boundaries |
| AI NPC players | Deterministic agent behavior for discussion, targeting, and voting |
| Prompt artifacts | Role prompts and analyst prompt stored in `api/src/host.js` and `docs/prompts.md` |
| GPT-style analysis | Deterministic post-game analysis object with turning points and AI practice notes |

The deterministic layer keeps tests stable. A future LLM provider can replace the host/NPC/analysis generation behind the same rules engine.

## Frontend

The frontend is React + TypeScript + Vite. It provides:

- Room creation and joining.
- Shareable `?room=` links.
- Player roster and hidden-role display.
- Action controls for lobby, night, vote, and phase advance.
- AI host messages, NPC discussion, event log, and post-game analysis.

The UI stores the latest room/player IDs in local storage for a smoother demo, while the authoritative state is kept by the backend.

## Delivery

The GitLab pipeline is intentionally CI-first:

- API tests validate rules and persistence.
- Web typecheck/tests/build validate client behavior.
- Docker Compose config validates runtime wiring.
- Kaniko builds/publishes internal images.
- VitePress publishes the documentation portal.
- A manual `deploy` job deploys to a protected runtime using protected CI variables.
