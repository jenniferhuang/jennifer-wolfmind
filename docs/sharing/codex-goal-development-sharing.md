# Codex Goal-Driven Development Sharing

## Meaning

Codex goal-driven development means using an AI agent as an SDLC partner to turn an open-ended idea into a playable, tested, documented, and deployable software project.

It is not only prompt writing. It is a development workflow:

- Clarify the goal.
- Define MVP scope and acceptance criteria.
- Scaffold tests, CI, Docker, docs, and deployment early.
- Implement in small increments.
- Validate each increment.
- Capture decisions, failures, fixes, and lessons.

## WolfMind Example

The original product idea was:

> Werewolf plus AI host, AI NPC players, voting, and GPT-style analysis.

The development goal became:

> Build a full-stack AI Werewolf showcase with multiplayer rooms, deterministic AI agents, persisted game-cycle state, CI/CD, deployment, and generated documentation.

## Workflow

<div class="flow-grid">
  <div class="flow-step"><strong>1. Goal</strong><span>Pick a showcase game and define why AI matters.</span></div>
  <div class="flow-step"><strong>2. Spec</strong><span>Convert the idea into MVP scope, roles, screens, APIs, and tests.</span></div>
  <div class="flow-step"><strong>3. Scaffold</strong><span>Create repo, CI, Docker, deploy scripts, and docs structure before deep feature work.</span></div>
  <div class="flow-step"><strong>4. Implement</strong><span>Build backend rules, AI host/NPC logic, frontend flow, and persistence in small commits.</span></div>
  <div class="flow-step"><strong>5. Validate</strong><span>Run tests, builds, Compose checks, pipeline jobs, and service health checks.</span></div>
  <div class="flow-step"><strong>6. Share</strong><span>Publish docs and explain the development practice for reuse by other teams.</span></div>
</div>

## Agent Roles

| Role | Responsibility |
| --- | --- |
| Main agent | Owns planning, code changes, commits, pipeline/deploy decisions, and user-facing explanations. |
| Monitor agent | Watches pipeline and deployed service health when work continues in parallel. |
| Review agent | Checks risk areas, missing tests, and repo hygiene before merge. |
| Documentation agent | Turns implementation decisions into reusable SDLC notes and docs pages. |

## Testable Commit Habit

Each meaningful change should be commit-sized and verifiable:

| Commit Type | Validation |
| --- | --- |
| Backend/game logic | API unit tests |
| Persistence | Reload/persistence tests |
| Frontend behavior | Typecheck, unit tests, production build |
| CI/deploy wiring | Compose config, pipeline status, deploy job trace |
| Docs portal | Pages build |

## Adoption Notes

This workflow maps directly to normal SDLC:

- Planning becomes a visible goal/spec discussion.
- Architecture is documented while the system is being built.
- Implementation happens in small, reviewable commits.
- Testing is part of every iteration.
- Deployment is exercised early.
- Documentation is generated from the same repository, not written as a separate afterthought.

The AI-native part is the speed and continuity: the agent can keep context across code, CI, docs, deployment, and testing while the engineer keeps direction, review, and judgment.

## Lessons From WolfMind

- A familiar game reduces product explanation cost.
- AI features are easiest to demonstrate when they are part of the gameplay loop.
- Deterministic AI behavior keeps CI stable while still showing the agent design.
- Private deployment details should live in protected variables, not repository docs.
- Generated docs make the final showcase easier to review and reuse.
