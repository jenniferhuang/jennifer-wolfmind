import type { GameState } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {})
    }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Request failed");
  return data as T;
}

export const api = {
  createRoom(hostName: string, maxPlayers: number) {
    return request<GameState>("/api/rooms", {
      method: "POST",
      body: JSON.stringify({ hostName, maxPlayers })
    });
  },

  getRoom(roomId: string, playerId?: string) {
    const suffix = playerId ? `?playerId=${encodeURIComponent(playerId)}` : "";
    return request<GameState>(`/api/rooms/${roomId}${suffix}`);
  },

  joinRoom(roomId: string, name: string) {
    return request<GameState & { joinedPlayerId: string }>(`/api/rooms/${roomId}/join`, {
      method: "POST",
      body: JSON.stringify({ name })
    });
  },

  fill(roomId: string, playerId: string | undefined, targetCount: number) {
    return request<GameState>(`/api/rooms/${roomId}/fill`, {
      method: "POST",
      body: JSON.stringify({ playerId, targetCount })
    });
  },

  start(roomId: string, playerId?: string) {
    return request<GameState>(`/api/rooms/${roomId}/start`, {
      method: "POST",
      body: JSON.stringify({ playerId })
    });
  },

  nightAction(roomId: string, playerId: string, action: string, targetId: string) {
    return request<GameState>(`/api/rooms/${roomId}/night-action`, {
      method: "POST",
      body: JSON.stringify({ playerId, action, targetId })
    });
  },

  vote(roomId: string, playerId: string, targetId: string) {
    return request<GameState>(`/api/rooms/${roomId}/vote`, {
      method: "POST",
      body: JSON.stringify({ playerId, targetId })
    });
  },

  advance(roomId: string, playerId?: string) {
    return request<GameState>(`/api/rooms/${roomId}/advance`, {
      method: "POST",
      body: JSON.stringify({ playerId })
    });
  }
};

