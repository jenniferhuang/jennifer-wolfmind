import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { analyzeGame, hostLine, npcDiscussion, promptForRole } from "./host.js";

const npcNames = ["Mira", "Rowan", "Iris", "Kai", "Sol", "Nora", "Vera", "Jules"];

export function createGameStore({ dataFile } = {}) {
  const rooms = new Map(loadRooms(dataFile).map((room) => [room.id, room]));

  return {
    createRoom,
    listRooms,
    getRoom,
    joinRoom,
    fillWithNpc,
    startRoom,
    submitNightAction,
    submitVote,
    advanceRoom,
    serializeRoom
  };

  function createRoom({ hostName = "Jennifer", maxPlayers = 6 } = {}) {
    const normalizedMax = clampNumber(maxPlayers, 4, 8);
    const room = {
      id: randomUUID().slice(0, 8),
      name: "WolfMind Table",
      maxPlayers: normalizedMax,
      phase: "lobby",
      day: 0,
      players: [],
      actions: {},
      votes: {},
      messages: [],
      log: [],
      cycles: [],
      winner: null,
      analysis: null,
      createdAt: new Date().toISOString()
    };
    room.players.push(createPlayer(hostName, "human"));
    room.messages.push(hostLine(room));
    rooms.set(room.id, room);
    persistRooms();
    return room;
  }

  function listRooms() {
    return Array.from(rooms.values()).map((room) => ({
      id: room.id,
      name: room.name,
      phase: room.phase,
      players: room.players.length,
      maxPlayers: room.maxPlayers,
      createdAt: room.createdAt
    }));
  }

  function getRoom(roomId) {
    const room = rooms.get(roomId);
    if (!room) throw notFound("Room not found");
    return room;
  }

  function joinRoom(roomId, { name = "Player" } = {}) {
    const room = getRoom(roomId);
    requirePhase(room, "lobby");
    if (room.players.length >= room.maxPlayers) throw badRequest("Room is full");
    const player = createPlayer(name, "human");
    room.players.push(player);
    addLog(room, "join", `${player.name} joined the room.`);
    persistRooms();
    return { room, player };
  }

  function fillWithNpc(roomId, { targetCount } = {}) {
    const room = getRoom(roomId);
    requirePhase(room, "lobby");
    const desired = clampNumber(targetCount ?? Math.max(4, room.players.length), 4, room.maxPlayers);
    while (room.players.length < desired) {
      const index = room.players.filter((player) => player.kind === "npc").length;
      const player = createPlayer(npcNames[index % npcNames.length], "npc");
      room.players.push(player);
      addLog(room, "join", `${player.name} joined as an AI player.`);
    }
    persistRooms();
    return room;
  }

  function startRoom(roomId) {
    const room = getRoom(roomId);
    requirePhase(room, "lobby");
    if (room.players.length < 4) throw badRequest("At least 4 players are required");
    assignRoles(room);
    room.phase = "night";
    room.day = 1;
    room.actions = {};
    room.votes = {};
    addLog(room, "phase", "Night 1 begins.");
    room.messages.push(hostLine(room));
    recordCycle(room, "night-started");
    persistRooms();
    return room;
  }

  function submitNightAction(roomId, { playerId, targetId, action }) {
    const room = getRoom(roomId);
    requirePhase(room, "night");
    const actor = requireLivingPlayer(room, playerId);
    const target = requireLivingPlayer(room, targetId);
    if (actor.id === target.id) throw badRequest("Choose another player");
    if (action === "werewolf") {
      if (actor.role !== "werewolf") throw badRequest("Only werewolves can choose a night target");
      room.actions.werewolfTargetId = target.id;
      addLog(room, "night-action", `${actor.name} locked a werewolf night action.`);
    } else if (action === "seer") {
      if (actor.role !== "seer") throw badRequest("Only the Seer can inspect");
      actor.intel.push({
        day: room.day,
        targetId: target.id,
        targetName: target.name,
        role: target.role
      });
      room.actions.seerTargetId = target.id;
      addLog(room, "seer", `${actor.name} inspected ${target.name}.`);
    } else {
      throw badRequest("Unknown night action");
    }
    persistRooms();
    return room;
  }

  function submitVote(roomId, { playerId, targetId }) {
    const room = getRoom(roomId);
    requirePhase(room, "vote");
    const voter = requireLivingPlayer(room, playerId);
    const target = requireLivingPlayer(room, targetId);
    if (voter.id === target.id) throw badRequest("Choose another player");
    room.votes[voter.id] = target.id;
    addLog(room, "vote", `${voter.name} voted.`);
    persistRooms();
    return room;
  }

  function advanceRoom(roomId) {
    const room = getRoom(roomId);
    let nextRoom = room;
    if (room.phase === "lobby") return startRoom(roomId);
    if (room.phase === "night") {
      nextRoom = resolveNight(room);
    } else if (room.phase === "day") {
      nextRoom = openVote(room);
    } else if (room.phase === "vote") {
      nextRoom = resolveVote(room);
    }
    persistRooms();
    return nextRoom;
  }

  function serializeRoom(room, viewerId) {
    const viewer = room.players.find((player) => player.id === viewerId);
    return {
      id: room.id,
      name: room.name,
      maxPlayers: room.maxPlayers,
      phase: room.phase,
      day: room.day,
      winner: room.winner,
      createdAt: room.createdAt,
      messages: room.messages.slice(-10),
      log: room.log.slice(-30),
      cycles: room.cycles.slice(-20),
      analysis: room.analysis,
      prompts: {
        viewer: viewer?.role ? promptForRole(viewer.role) : null
      },
      viewer: viewer ? serializePlayer(viewer, viewer, room.phase) : null,
      players: room.players.map((player) => serializePlayer(player, viewer, room.phase)),
      votes: publicVotes(room),
      availableActions: viewer ? actionsForViewer(room, viewer) : []
    };
  }

  function resolveNight(room) {
    const wolves = room.players.filter((player) => player.alive && player.role === "werewolf");
    const targetId = room.actions.werewolfTargetId ?? chooseWolfTarget(room, wolves);
    const target = room.players.find((player) => player.id === targetId);

    if (target) {
      target.alive = false;
      addLog(room, "night", `${target.name} did not survive the night.`);
    } else {
      addLog(room, "night", "The night passed without an elimination.");
    }

    room.phase = "day";
    room.actions = {};
    room.messages.push(hostLine(room));
    room.messages.push(...npcDiscussion(room));
    recordCycle(room, "night-resolved");
    if (checkWin(room)) finishRoom(room);
    return room;
  }

  function openVote(room) {
    room.phase = "vote";
    room.votes = {};
    addLog(room, "phase", `Day ${room.day} voting begins.`);
    room.messages.push(hostLine(room));
    recordCycle(room, "vote-opened");
    return room;
  }

  function resolveVote(room) {
    autoVoteNpcPlayers(room);
    autoVoteMissingHumans(room);
    const tally = new Map();
    for (const targetId of Object.values(room.votes)) {
      tally.set(targetId, (tally.get(targetId) ?? 0) + 1);
    }
    const [exiledId] = Array.from(tally.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] ?? [];
    const exiled = room.players.find((player) => player.id === exiledId);
    if (exiled) {
      exiled.alive = false;
      addLog(room, "exile", `${exiled.name} was exiled by vote.`);
    }

    if (checkWin(room)) {
      recordCycle(room, "vote-resolved");
      finishRoom(room);
      return room;
    }

    room.day += 1;
    room.phase = "night";
    room.actions = {};
    room.votes = {};
    addLog(room, "phase", `Night ${room.day} begins.`);
    room.messages.push(hostLine(room));
    recordCycle(room, "vote-resolved");
    recordCycle(room, "night-started");
    return room;
  }

  function finishRoom(room) {
    room.phase = "results";
    room.analysis = analyzeGame(room);
    room.messages.push(hostLine(room));
    recordCycle(room, "game-finished");
  }

  function persistRooms() {
    if (!dataFile) return;
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify({ rooms: Array.from(rooms.values()) }, null, 2));
  }
}

function loadRooms(dataFile) {
  if (!dataFile || !fs.existsSync(dataFile)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(dataFile, "utf8"));
    return Array.isArray(parsed.rooms) ? parsed.rooms.map(normalizeRoom).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function normalizeRoom(room) {
  if (!room || typeof room.id !== "string" || !Array.isArray(room.players)) return null;
  return {
    id: room.id,
    name: room.name ?? "WolfMind Table",
    maxPlayers: clampNumber(room.maxPlayers ?? 6, 4, 8),
    phase: room.phase ?? "lobby",
    day: Number.isFinite(room.day) ? room.day : 0,
    players: room.players,
    actions: room.actions ?? {},
    votes: room.votes ?? {},
    messages: Array.isArray(room.messages) ? room.messages : [],
    log: Array.isArray(room.log) ? room.log : [],
    cycles: Array.isArray(room.cycles) ? room.cycles : [],
    winner: room.winner ?? null,
    analysis: room.analysis ?? null,
    createdAt: room.createdAt ?? new Date().toISOString()
  };
}

function createPlayer(name, kind) {
  return {
    id: randomUUID().slice(0, 8),
    name: String(name).trim().slice(0, 24) || "Player",
    kind,
    role: null,
    alive: true,
    intel: []
  };
}

function recordCycle(room, event) {
  room.cycles.push({
    id: randomUUID().slice(0, 8),
    event,
    day: room.day,
    phase: room.phase,
    alivePlayerIds: room.players.filter((player) => player.alive).map((player) => player.id),
    votes: { ...room.votes },
    winner: room.winner,
    at: new Date().toISOString()
  });
}

function assignRoles(room) {
  const count = room.players.length;
  const roles = count >= 7 ? ["werewolf", "werewolf", "seer"] : ["werewolf", "seer"];
  while (roles.length < count) roles.push("villager");
  const shuffled = seededShuffle(roles, room.id);
  room.players.forEach((player, index) => {
    player.role = shuffled[index];
    player.alive = true;
    player.intel = [];
  });
}

function seededShuffle(values, seed) {
  let state = Array.from(seed).reduce((acc, char) => acc + char.charCodeAt(0), 17);
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (state * 1103515245 + 12345) % 2147483648;
    const swapIndex = state % (index + 1);
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function chooseWolfTarget(room, wolves) {
  const livingVillagers = room.players.filter((player) => player.alive && player.role !== "werewolf");
  const seer = livingVillagers.find((player) => player.role === "seer");
  return (seer ?? livingVillagers[0] ?? wolves[0])?.id;
}

function autoVoteNpcPlayers(room) {
  for (const player of room.players.filter((candidate) => candidate.alive && candidate.kind === "npc")) {
    if (room.votes[player.id]) continue;
    const target = chooseVoteTarget(room, player);
    if (target) room.votes[player.id] = target.id;
  }
}

function autoVoteMissingHumans(room) {
  for (const player of room.players.filter((candidate) => candidate.alive && candidate.kind === "human")) {
    if (room.votes[player.id]) continue;
    const target = chooseVoteTarget(room, player);
    if (target) room.votes[player.id] = target.id;
  }
}

function chooseVoteTarget(room, voter) {
  const candidates = room.players.filter((player) => player.alive && player.id !== voter.id);
  if (voter.role === "werewolf") {
    return candidates.find((player) => player.role !== "werewolf") ?? candidates[0];
  }
  const knownWolf = voter.intel.find((intel) => intel.role === "werewolf");
  if (knownWolf) return candidates.find((player) => player.id === knownWolf.targetId) ?? candidates[0];
  return candidates.find((player) => player.role === "werewolf") ?? candidates[0];
}

function checkWin(room) {
  const wolves = room.players.filter((player) => player.alive && player.role === "werewolf").length;
  const village = room.players.filter((player) => player.alive && player.role !== "werewolf").length;
  if (wolves === 0) {
    room.winner = "village";
    return true;
  }
  if (wolves >= village) {
    room.winner = "wolves";
    return true;
  }
  return false;
}

function actionsForViewer(room, viewer) {
  if (!viewer.alive || room.phase === "results") return [];
  if (room.phase === "night") {
    if (viewer.role === "werewolf") return ["werewolf"];
    if (viewer.role === "seer") return ["seer"];
  }
  if (room.phase === "vote") return ["vote"];
  if (room.phase === "lobby") return ["fill", "start"];
  return ["advance"];
}

function serializePlayer(player, viewer, phase) {
  const canSeeAllRoles = phase === "results";
  const samePlayer = viewer?.id === player.id;
  const wolfVision = viewer?.role === "werewolf" && player.role === "werewolf";
  const role = player.role && (canSeeAllRoles || samePlayer || wolfVision) ? player.role : "hidden";
  return {
    id: player.id,
    name: player.name,
    kind: player.kind,
    alive: player.alive,
    role,
    intel: samePlayer ? player.intel : []
  };
}

function publicVotes(room) {
  const byId = new Map(room.players.map((player) => [player.id, player.name]));
  return Object.entries(room.votes).map(([voterId, targetId]) => ({
    voterId,
    voterName: byId.get(voterId),
    targetId,
    targetName: byId.get(targetId)
  }));
}

function addLog(room, type, text) {
  room.log.push({
    id: randomUUID().slice(0, 8),
    type,
    text,
    at: new Date().toISOString()
  });
}

function requirePhase(room, phase) {
  if (room.phase !== phase) throw badRequest(`Room must be in ${phase} phase`);
}

function requireLivingPlayer(room, playerId) {
  const player = room.players.find((candidate) => candidate.id === playerId);
  if (!player) throw notFound("Player not found");
  if (!player.alive) throw badRequest("Player is not alive");
  return player;
}

function clampNumber(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, Math.trunc(number)));
}

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function notFound(message) {
  const error = new Error(message);
  error.status = 404;
  return error;
}
