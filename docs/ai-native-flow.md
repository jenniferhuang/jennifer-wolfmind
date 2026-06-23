# AI-Native Goal-Driven Development Flow

WolfMind uses the same idea as Codex goal sharing: turn an open-ended idea into a concrete software goal, then let AI help move through planning, implementation, validation, documentation, and delivery without skipping SDLC discipline.

## Typical Steps

1. **Goal**
   Define the outcome in product language: a playable AI-hosted Werewolf game with multiplayer rooms, AI NPCs, voting, and analysis.

2. **Scope**
   Keep the MVP small enough for one day: in-memory rooms, deterministic AI behavior, no secret-dependent external GPT calls in CI.

3. **Architecture**
   Decide backend, frontend, containers, CI, deployment target, and test boundaries before coding deeply.

4. **CI First**
   Add tests, type checks, Docker Compose validation, image build checks, and deploy wiring early. This makes every later feature safer.

5. **Implementation**
   Build in playable increments:

   - Create room.
   - Join room.
   - Fill AI players.
   - Assign roles.
   - Run night/day/vote phases.
   - End game and analyze.

6. **Agent Use**
   Use AI as multiple development partners:

   - Main agent: planning and implementation.
   - Review agent: focused code and test review.
   - Monitor agent: pipeline, deployment, service health.
   - Documentation agent: README and sharing docs.

7. **Validation**
   Run local tests, build, Compose config, browser smoke tests, and service health checks before merge.

8. **Sharing**
   Capture prompts, decisions, tradeoffs, failures, fixes, screenshots, and final deployment notes so the team can reuse the workflow.

## Adoption Message

This is not only a spec workflow and not only SDLC. It is SDLC with an AI partner embedded in each phase. The useful practice is making goals, context, tests, prompts, and feedback loops explicit enough that AI agents can contribute safely.

