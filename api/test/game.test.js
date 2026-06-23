import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createGameStore } from "../src/game.js";

test("creates a room, fills NPCs, starts, and assigns core roles", () => {
  const store = createGameStore();
  const room = store.createRoom({ hostName: "Jennifer", maxPlayers: 6 });

  store.fillWithNpc(room.id, { targetCount: 4 });
  store.startRoom(room.id);

  assert.equal(room.phase, "night");
  assert.equal(room.players.length, 4);
  assert.equal(room.players.filter((player) => player.role === "werewolf").length, 1);
  assert.equal(room.players.filter((player) => player.role === "seer").length, 1);
});

test("runs a complete deterministic AI-assisted game", () => {
  const store = createGameStore();
  const room = store.createRoom({ hostName: "Jennifer", maxPlayers: 6 });
  store.fillWithNpc(room.id, { targetCount: 6 });
  store.startRoom(room.id);

  for (let index = 0; index < 12 && room.phase !== "results"; index += 1) {
    store.advanceRoom(room.id);
  }

  assert.equal(room.phase, "results");
  assert.ok(["village", "wolves"].includes(room.winner));
  assert.ok(room.analysis.summary.includes("won"));
});

test("serializes hidden roles for non-viewers and own role for viewer", () => {
  const store = createGameStore();
  const room = store.createRoom({ hostName: "Jennifer", maxPlayers: 4 });
  store.fillWithNpc(room.id, { targetCount: 4 });
  store.startRoom(room.id);
  const viewer = room.players[0];

  const state = store.serializeRoom(room, viewer.id);

  assert.equal(state.viewer.id, viewer.id);
  assert.notEqual(state.viewer.role, "hidden");
  assert.ok(state.players.some((player) => player.id !== viewer.id && player.role === "hidden"));
});

test("keeps lobby roles hidden before assignment", () => {
  const store = createGameStore();
  const room = store.createRoom({ hostName: "Jennifer", maxPlayers: 4 });
  const viewer = room.players[0];

  const state = store.serializeRoom(room, viewer.id);

  assert.equal(state.viewer.role, "hidden");
  assert.equal(state.prompts.viewer, null);
});

test("persists room state when a data file is configured", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "wolfmind-"));
  const dataFile = path.join(directory, "rooms.json");
  try {
    const store = createGameStore({ dataFile });
    const room = store.createRoom({ hostName: "Jennifer", maxPlayers: 4 });
    store.fillWithNpc(room.id, { targetCount: 4 });
    store.startRoom(room.id);

    const reloaded = createGameStore({ dataFile });
    const state = reloaded.serializeRoom(reloaded.getRoom(room.id), room.players[0].id);

    assert.equal(state.id, room.id);
    assert.equal(state.phase, "night");
    assert.equal(state.players.length, 4);
    assert.ok(state.cycles.some((cycle) => cycle.event === "night-started"));
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
