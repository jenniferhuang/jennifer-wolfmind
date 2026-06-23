export type Phase = "lobby" | "night" | "day" | "vote" | "results";
export type Role = "werewolf" | "seer" | "villager" | "hidden";
export type PlayerKind = "human" | "npc";

export interface Player {
  id: string;
  name: string;
  kind: PlayerKind;
  alive: boolean;
  role: Role;
  intel: Array<{
    day: number;
    targetId: string;
    targetName: string;
    role: Role;
  }>;
}

export interface HostMessage {
  speaker: string;
  phase?: Phase;
  playerId?: string;
  tone?: string;
  text: string;
  prompt?: string;
}

export interface GameLog {
  id: string;
  type: string;
  text: string;
  at: string;
}

export interface GameCycle {
  id: string;
  event: string;
  day: number;
  phase: Phase;
  alivePlayerIds: string[];
  votes: Record<string, string>;
  winner: "village" | "wolves" | null;
  at: string;
}

export interface Analysis {
  speaker: string;
  prompt: string;
  winner: string;
  summary: string;
  turningPoints: string[];
  aiPracticeNotes: string[];
  nextIteration: string;
}

export interface GameState {
  id: string;
  name: string;
  maxPlayers: number;
  phase: Phase;
  day: number;
  winner: "village" | "wolves" | null;
  players: Player[];
  viewer: Player | null;
  messages: HostMessage[];
  log: GameLog[];
  cycles: GameCycle[];
  analysis: Analysis | null;
  availableActions: string[];
  votes: Array<{
    voterId: string;
    voterName: string;
    targetId: string;
    targetName: string;
  }>;
  prompts: {
    viewer: string | null;
  };
}
