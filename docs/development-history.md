# Development History

## 2026-06-23

### Project Setup

- Created `jennifer-wolfmind` under `rc-ai-learning`.
- Built a full-stack AI Werewolf MVP with Node API and React UI.
- Added Dockerfiles, local Compose, deploy Compose, and CI pipeline.
- Configured internal image publishing through Kaniko.

### Multiplayer and AI Gameplay

- Added 4-8 seat room creation.
- Added human join flow and shareable room links.
- Added system-filled AI NPC seats.
- Implemented Werewolf, Seer, and Villager roles.
- Added AI host copy, deterministic NPC discussion, voting, and post-game analysis.

### CI/CD and Deployment

- Added API tests, frontend typecheck/tests/build, Compose validation, image build checks, and image publish.
- Added protected manual `deploy` job.
- Switched the repository default branch to `main`.
- Moved private deploy target details into protected CI variables.

### Persistence and Documentation

- Added optional JSON-file persistence for room state.
- Added persisted game-cycle history for phase transitions.
- Added VitePress docs generation for GitLab Pages.
- Added structured docs for architecture, game flow, storage, testing, deployment, and AI-native development sharing.

## Current Commit Discipline

The project is maintained through testable commits:

- Backend behavior changes are paired with API tests.
- CI/deployment changes are paired with local `scripts/ci-check.sh` and pipeline monitoring.
- Documentation portal changes are paired with a local or CI Pages build.
