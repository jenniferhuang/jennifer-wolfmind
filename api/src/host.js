export const prompts = {
  host: [
    "You are the neutral host for a fast Werewolf game.",
    "Keep the game moving, never reveal hidden roles, and ask for the next useful action."
  ].join(" "),
  villager: "You are a villager. Use public evidence to identify werewolves.",
  seer: "You are the seer. Use inspections carefully and avoid revealing too much too early.",
  werewolf: "You are a werewolf. Protect your identity and create plausible doubt.",
  analyst: "Review the game, explain turning points, evaluate AI and human decisions, and suggest improvements."
};

const phaseCopy = {
  lobby: "Gather players, fill missing seats with AI if needed, then start when the table has 4-8 players.",
  night: "The village sleeps. Werewolves choose a target and the Seer may inspect one player.",
  day: "The village wakes, hears the result, and discusses suspicious behavior.",
  vote: "Each living player votes. The highest vote target is exiled.",
  results: "The game is complete. Review what happened and what the agents learned."
};

export function hostLine(room) {
  return {
    speaker: "AI Host",
    phase: room.phase,
    text: phaseCopy[room.phase] ?? "Continue the game.",
    prompt: prompts.host
  };
}

export function npcDiscussion(room) {
  const alive = room.players.filter((player) => player.alive);
  const publicEvents = room.log.slice(-4).map((event) => event.text).join(" ");

  return alive
    .filter((player) => player.kind === "npc")
    .map((player, index) => {
      const suspicionTarget = alive.find((candidate) => candidate.id !== player.id && candidate.role !== player.role) ?? alive[0];
      const tone = index % 2 === 0 ? "calm" : "direct";
      return {
        speaker: player.name,
        playerId: player.id,
        tone,
        text: `${player.name} says the recent pattern points toward ${suspicionTarget.name}. ${publicEvents ? "The public record feels inconsistent." : "There is not enough history yet, so I am watching voting behavior."}`,
        prompt: promptForRole(player.role)
      };
    });
}

export function promptForRole(role) {
  if (role === "werewolf") return prompts.werewolf;
  if (role === "seer") return prompts.seer;
  return prompts.villager;
}

export function analyzeGame(room) {
  const winner = room.winner === "wolves" ? "Werewolves" : "Village";
  const eliminated = room.players.filter((player) => !player.alive).map((player) => player.name);
  const wolves = room.players.filter((player) => player.role === "werewolf").map((player) => player.name);
  const seer = room.players.find((player) => player.role === "seer");

  return {
    speaker: "GPT-style Analyst",
    prompt: prompts.analyst,
    winner,
    summary: `${winner} won after ${room.day} day cycle${room.day === 1 ? "" : "s"}. The werewolf team was ${wolves.join(", ")}. ${seer ? `The Seer was ${seer.name}.` : ""}`,
    turningPoints: [
      eliminated.length > 0
        ? `Eliminations shaped the table: ${eliminated.join(", ")}.`
        : "No elimination happened before the game resolved.",
      room.log.some((event) => event.type === "seer")
        ? "Seer information created a stronger deduction path."
        : "The Seer did not surface enough confirmed information.",
      room.log.some((event) => event.type === "vote")
        ? "Voting history became the most useful public signal."
        : "The table ended before voting history could mature."
    ],
    aiPracticeNotes: [
      "The host prompt is explicit about neutrality and hidden information boundaries.",
      "NPC behavior is deterministic in CI so tests remain stable.",
      "A real LLM provider can replace the deterministic agent layer without changing the rules engine."
    ],
    nextIteration: "Add WebSocket room updates and optional real GPT calls behind a provider interface."
  };
}

