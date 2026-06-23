# Game Flow and Storage

## Room Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Lobby
  Lobby --> Night: start
  Night --> Day: resolve night
  Day --> Vote: open vote
  Vote --> Night: vote resolved, no winner
  Vote --> Results: winner found
  Night --> Results: winner found
```

## Phases

| Phase | What Happens |
| --- | --- |
| Lobby | Humans create/join rooms; the system can fill seats with AI NPC players. |
| Night | Werewolves choose a target; the Seer may inspect one living player. |
| Day | AI host announces the phase; NPCs discuss public evidence. |
| Vote | Living players vote; missing human/NPC votes are auto-filled to keep the game moving. |
| Results | Roles are revealed and a GPT-style analysis report is generated. |

## Hidden Information

The backend serializes room state based on the viewer:

- A player can see their own role.
- Werewolves can see other werewolves.
- All other roles remain hidden until results.
- Seer intel is only returned to the Seer.
- Results reveal all roles.

This keeps role secrecy in the API, not only in the UI.

## Persisted State

When `WOLFMIND_DATA_FILE` is configured, the backend writes room state to a JSON file on every meaningful mutation:

- Room creation.
- Player join.
- NPC fill.
- Game start and role assignment.
- Night actions.
- Votes.
- Phase advances.
- Game finish and analysis.

The deployed API mounts `/data` as a Docker volume and stores the file at `/data/rooms.json`.

## Game-Cycle History

Each room stores a `cycles` array. A cycle entry is appended at important phase boundaries:

- `night-started`
- `night-resolved`
- `vote-opened`
- `vote-resolved`
- `game-finished`

Each cycle records:

- `day`
- `phase`
- living player IDs
- vote snapshot
- winner, if any
- timestamp

This gives every game a lightweight audit trail that survives container replacement. It is useful for post-game analysis, demos, debugging, and future replay features.

## MVP Storage Tradeoff

The JSON file is intentionally simple for a one-day challenge project. It is enough to demonstrate durable room/cycle state without introducing a database migration layer.

Recommended next step for production-like use:

- Replace JSON storage with PostgreSQL or Redis.
- Add room expiration and cleanup.
- Add WebSocket broadcasting for real-time multiplayer updates.
- Split deterministic NPC logic from optional LLM-backed agents behind a provider interface.
