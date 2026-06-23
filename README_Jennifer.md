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
- Manual `deploy` job targeting `vm_dkr02` with Docker Compose.

## Deployment Target

Target lab VM: `vm_dkr02`

- Host: `xia01-i01-dkr02.int.rclabenv.com`
- IP: `10.32.45.71`
- Runtime: Docker / Docker Compose behind K3s Traefik
- Planned compose path: `/opt/jennifer-wolfmind`
- Public lab domain: `wolfmind.int.rclabenv.com`
- DNS record: `A wolfmind.int.rclabenv.com -> 10.32.45.71`
- Expected URL after deployment: `http://wolfmind.int.rclabenv.com`
- API image: `docker-registry.int.rclabenv.com/jennifer-wolfmind/api`
- Web image: `docker-registry.int.rclabenv.com/jennifer-wolfmind/web`

The deploy job is prepared for GitLab CI. It needs SSH and registry variables before it can run from CI. K3s Traefik owns public port `80`, so Docker Compose exposes WolfMind web on host port `18081` and `deploy/k3s-ingress.yaml` routes `wolfmind.int.rclabenv.com` to `10.32.45.71:18081`.
