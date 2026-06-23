# Project Information

## Public Links

| Item | Link |
| --- | --- |
| Game URL | [http://wolfmind.int.rclabenv.com/](http://wolfmind.int.rclabenv.com/) |
| Game docs | [http://rc-ai-learning.pages.git.ringcentral.com/jennifer-wolfmind](http://rc-ai-learning.pages.git.ringcentral.com/jennifer-wolfmind) |
| GitLab repository | [https://git.ringcentral.com/rc-ai-learning/jennifer-wolfmind](https://git.ringcentral.com/rc-ai-learning/jennifer-wolfmind) |

Private deploy target names, backend endpoints, IP addresses, and SSH material are stored in protected CI variables or private infrastructure automation. They are not documented in the repository.

## Showcase Goal

Jennifer-WolfMind is a playable AI Werewolf showcase for the AI-Native Engineering Challenge. It demonstrates how an open-ended game idea can become a tested, documented, deployable full-stack project through AI-assisted planning, implementation, validation, and iteration.

## MVP Scope

- 4-8 player rooms.
- Human players can create and join rooms.
- The system can fill missing seats with AI NPC players.
- Roles include Werewolf, Seer, and Villager.
- The AI host drives lobby, night, day, vote, and result phases.
- NPC agents discuss and vote.
- Game cycles are persisted for each phase transition.
- GPT-style post-game analysis explains the result and AI practice notes.

## Current Status

The project has a working backend, frontend, Docker images, GitLab CI pipeline, manual deployment job, generated documentation site, and runtime persistence for room/cycle state.
