import type { GameState } from "./types";

export function parseRoomIdFromSearch(search: string) {
  const roomId = new URLSearchParams(search).get("room")?.trim() ?? "";
  return /^[a-zA-Z0-9-]{4,40}$/.test(roomId) ? roomId : "";
}

export function buildRoomUrl(origin: string, pathname: string, roomId: string) {
  const url = new URL(pathname || "/", origin);
  url.searchParams.set("room", roomId);
  return url.toString();
}

export function summarizeRoom(room: GameState) {
  const alivePlayers = room.players.filter((player) => player.alive).length;
  const humanPlayers = room.players.filter((player) => player.kind === "human").length;
  const aiPlayers = room.players.length - humanPlayers;

  return {
    alivePlayers,
    humanPlayers,
    aiPlayers,
    voteCount: room.votes.length,
    requiredVotes: alivePlayers
  };
}
