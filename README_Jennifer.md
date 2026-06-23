# Jennifer Notes: WolfMind Project

## Project Choice

Recommended project: **Jennifer-WolfMind**, repo path `jennifer-wolfmind`.

This is a strong AI Learning Showcase project because Werewolf is familiar, social, and naturally agentic. The AI value is visible in the host, NPC players, prompt design, and post-game analysis rather than hidden inside a generic helper feature.

## MVP Scope

- 4-8 player rooms.
- Human players can create and join rooms.
- System can fill missing seats with AI NPC players.
- Roles: Werewolf, Seer, Villager.
- AI host drives night, day, voting, and result phases.
- AI NPCs generate discussion and votes.
- Human players can submit night actions and votes.
- Game ends with a GPT-style analysis report.

## Why It Is Different

Compared with common card-game submissions, WolfMind shows more AI-native behavior:

- AI host as orchestrator.
- AI NPCs as game participants.
- Agent prompts as first-class project artifacts.
- Analysis output as a deliverable.
- Tests around the rules engine, not only the UI.

## CI/CD First

The project starts with CI and deployment scaffolding before feature polishing:

- API unit tests.
- Web typecheck and build.
- Docker Compose validation.
- Kaniko image build checks for merge requests.
- Image publish on default branch.
- Manual `deploy` job targeting a protected Docker Compose runtime.
- GitLab Pages documentation generated from `docs-site`.

## Deployment Target

- Runtime: Docker / Docker Compose behind the lab routing layer.
- Public lab domain: `wolfmind.int.rclabenv.com`
- Expected URL after deployment: `http://wolfmind.int.rclabenv.com`
- API image: `docker-registry.int.rclabenv.com/jennifer-wolfmind/api`
- Web image: `docker-registry.int.rclabenv.com/jennifer-wolfmind/web`

The deploy job runs from GitLab CI using protected variables for the SSH key, deploy host, and deploy path. Private hostnames and backend endpoints are intentionally not committed to the repository.
