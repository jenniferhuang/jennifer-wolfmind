import { createGameStore } from "./game.js";

export function createServer({ store = createGameStore() } = {}) {
  return async function handler(request, response) {
    setCorsHeaders(response);
    if (request.method === "OPTIONS") {
      response.writeHead(204);
      response.end();
      return;
    }

    try {
      const url = new URL(request.url, "http://localhost");
      if (request.method === "GET" && url.pathname === "/health") {
        sendJson(response, 200, { ok: true, service: "jennifer-wolfmind-api" });
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/rooms") {
        sendJson(response, 200, { rooms: store.listRooms() });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/rooms") {
        const room = store.createRoom(await readJson(request));
        sendJson(response, 201, store.serializeRoom(room, room.players[0]?.id));
        return;
      }

      const match = url.pathname.match(/^\/api\/rooms\/([^/]+)(?:\/([^/]+))?$/);
      if (match) {
        const [, roomId, action] = match;
        await handleRoomRoute({ request, response, store, url, roomId, action });
        return;
      }

      sendJson(response, 404, { error: "Not found" });
    } catch (error) {
      sendJson(response, error.status ?? 500, { error: error.message ?? "Unexpected error" });
    }
  };
}

async function handleRoomRoute({ request, response, store, url, roomId, action }) {
  if (request.method === "GET" && !action) {
    const room = store.getRoom(roomId);
    sendJson(response, 200, store.serializeRoom(room, url.searchParams.get("playerId")));
    return;
  }

  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Method not allowed" });
    return;
  }

  const body = await readJson(request);
  let result;
  if (action === "join") {
    const { room, player } = store.joinRoom(roomId, body);
    result = { ...store.serializeRoom(room, player.id), joinedPlayerId: player.id };
  } else if (action === "fill") {
    const room = store.fillWithNpc(roomId, body);
    result = store.serializeRoom(room, body.playerId);
  } else if (action === "start") {
    const room = store.startRoom(roomId);
    result = store.serializeRoom(room, body.playerId);
  } else if (action === "night-action") {
    const room = store.submitNightAction(roomId, body);
    result = store.serializeRoom(room, body.playerId);
  } else if (action === "vote") {
    const room = store.submitVote(roomId, body);
    result = store.serializeRoom(room, body.playerId);
  } else if (action === "advance") {
    const room = store.advanceRoom(roomId);
    result = store.serializeRoom(room, body.playerId);
  } else {
    sendJson(response, 404, { error: "Unknown room action" });
    return;
  }

  sendJson(response, 200, result);
}

function setCorsHeaders(response) {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  let raw = "";
  for await (const chunk of request) raw += chunk;
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    const error = new Error("Invalid JSON body");
    error.status = 400;
    throw error;
  }
}

