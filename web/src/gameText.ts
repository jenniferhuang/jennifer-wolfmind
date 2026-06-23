import type { Phase, Role } from "./types";

export function phaseLabel(phase: Phase): string {
  const labels: Record<Phase, string> = {
    lobby: "Lobby",
    night: "Night",
    day: "Day Discussion",
    vote: "Vote",
    results: "Results"
  };
  return labels[phase];
}

export function roleLabel(role: Role): string {
  const labels: Record<Role, string> = {
    hidden: "Hidden",
    seer: "Seer",
    villager: "Villager",
    werewolf: "Werewolf"
  };
  return labels[role];
}

export function roleTone(role: Role): string {
  const tones: Record<Role, string> = {
    hidden: "Unknown intent",
    seer: "Private signal",
    villager: "Public deduction",
    werewolf: "Deception agent"
  };
  return tones[role];
}

