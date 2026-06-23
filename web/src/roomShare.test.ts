import { describe, expect, it } from "vitest";
import { buildRoomUrl, parseRoomIdFromSearch, summarizeRoom } from "./roomShare";
import type { GameState } from "./types";

describe("room sharing helpers", () => {
  it("builds and parses a shareable room URL", () => {
    const url = buildRoomUrl("https://wolfmind.int.rclabenv.com", "/play", "a1b2c3d4");

    expect(url).toBe("https://wolfmind.int.rclabenv.com/play?room=a1b2c3d4");
    expect(parseRoomIdFromSearch("?room=a1b2c3d4")).toBe("a1b2c3d4");
    expect(parseRoomIdFromSearch("?room=<script>")).toBe("");
  });

  it("summarizes room occupancy and vote progress", () => {
    const state = {
      maxPlayers: 6,
      votes: [{ voterId: "1", voterName: "Jennifer", targetId: "2", targetName: "Mira" }],
      players: [
        { id: "1", name: "Jennifer", kind: "human", alive: true },
        { id: "2", name: "Mira", kind: "npc", alive: true },
        { id: "3", name: "Kai", kind: "npc", alive: false }
      ]
    } as GameState;

    expect(summarizeRoom(state)).toEqual({
      alivePlayers: 2,
      humanPlayers: 1,
      aiPlayers: 2,
      voteCount: 1,
      requiredVotes: 2
    });
  });
});
