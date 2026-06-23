import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bot,
  BrainCircuit,
  Check,
  CirclePlay,
  Copy,
  Crown,
  Eye,
  Link2,
  Moon,
  RefreshCw,
  ShieldQuestion,
  Sparkles,
  Swords,
  Users,
  Vote
} from "lucide-react";
import { api } from "./api";
import markUrl from "./assets/wolfmind-mark.svg";
import { phaseLabel, roleLabel, roleTone } from "./gameText";
import { buildRoomUrl, parseRoomIdFromSearch, summarizeRoom } from "./roomShare";
import type { GameState, Player } from "./types";
import "./styles.css";

const savedRoomKey = "wolfmind.roomId";
const savedPlayerKey = "wolfmind.playerId";
const initialRoomId = parseRoomIdFromSearch(window.location.search) || localStorage.getItem(savedRoomKey) || "";

function App() {
  const [room, setRoom] = useState<GameState | null>(null);
  const [roomId, setRoomId] = useState(initialRoomId);
  const [playerId, setPlayerId] = useState(localStorage.getItem(savedPlayerKey) ?? "");
  const [name, setName] = useState("Jennifer");
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [targetId, setTargetId] = useState("");
  const [error, setError] = useState("");
  const [shareNotice, setShareNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const livingTargets = useMemo(
    () => room?.players.filter((player) => player.alive && player.id !== room.viewer?.id) ?? [],
    [room]
  );

  useEffect(() => {
    if (!roomId) return;
    const interval = window.setInterval(() => {
      api.getRoom(roomId, playerId || undefined).then(setRoom).catch(() => undefined);
    }, 2500);
    return () => window.clearInterval(interval);
  }, [roomId, playerId]);

  async function run<T extends GameState>(action: () => Promise<T>, nextPlayerId?: (state: T) => string | undefined) {
    setBusy(true);
    setError("");
    try {
      const next = await action();
      setRoom(next);
      setRoomId(next.id);
      localStorage.setItem(savedRoomKey, next.id);
      syncRoomUrl(next.id);
      const resolvedPlayerId = nextPlayerId?.(next) ?? next.viewer?.id ?? playerId;
      if (resolvedPlayerId) {
        setPlayerId(resolvedPlayerId);
        localStorage.setItem(savedPlayerKey, resolvedPlayerId);
      }
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "Unexpected error");
    } finally {
      setBusy(false);
    }
  }

  async function copyShareLink() {
    if (!roomId) return;
    const link = buildRoomUrl(window.location.origin, window.location.pathname, roomId);
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      copyTextWithFallback(link);
    }
    setShareNotice("Link copied");
    window.setTimeout(() => setShareNotice(""), 1800);
  }

  const selectedAction = room?.availableActions.find((action) => action === "werewolf" || action === "seer");

  return (
    <main className="app-shell">
      <section className="topbar">
        <div className="brand">
          <img src={markUrl} alt="" />
          <div>
            <p>AI Werewolf Showcase</p>
            <h1>Jennifer-WolfMind</h1>
          </div>
        </div>
        <div className="phase-pill">
          {room?.phase === "night" ? <Moon size={18} /> : <BrainCircuit size={18} />}
          {room ? phaseLabel(room.phase) : "Ready"}
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <section className="workspace">
        <aside className="control-panel">
          <SetupPanel
            busy={busy}
            name={name}
            setName={setName}
            roomId={roomId}
            setRoomId={setRoomId}
            maxPlayers={maxPlayers}
            setMaxPlayers={setMaxPlayers}
            shareNotice={shareNotice}
            onCreate={() => run(() => api.createRoom(name, maxPlayers))}
            onJoin={() =>
              run(
                async () => api.joinRoom(roomId, name),
                (state) => state.joinedPlayerId ?? state.viewer?.id
              )
            }
            onRefresh={() => run(() => api.getRoom(roomId, playerId || undefined))}
            onCopyShareLink={copyShareLink}
          />

          {room && (
            <ActionPanel
              busy={busy}
              room={room}
              targets={livingTargets}
              targetId={targetId}
              setTargetId={setTargetId}
              selectedAction={selectedAction}
              onFill={() => run(() => api.fill(room.id, playerId, Math.max(4, room.players.length + 1)))}
              onStart={() => run(() => api.start(room.id, playerId))}
              onNightAction={() => {
                if (!room.viewer || !selectedAction || !targetId) return;
                return run(() => api.nightAction(room.id, room.viewer!.id, selectedAction, targetId));
              }}
              onVote={() => {
                if (!room.viewer || !targetId) return;
                return run(() => api.vote(room.id, room.viewer!.id, targetId));
              }}
              onAdvance={() => run(() => api.advance(room.id, playerId || undefined))}
            />
          )}
        </aside>

        <section className="game-surface">
          {room ? <GameBoard room={room} /> : <WelcomeBoard />}
        </section>

        <aside className="intel-panel">
          {room ? <IntelPanel room={room} /> : <PromptPreview />}
        </aside>
      </section>
    </main>
  );
}

function syncRoomUrl(roomId: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("room", roomId);
  window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
}

function copyTextWithFallback(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function SetupPanel(props: {
  busy: boolean;
  name: string;
  setName: (value: string) => void;
  roomId: string;
  setRoomId: (value: string) => void;
  maxPlayers: number;
  setMaxPlayers: (value: number) => void;
  shareNotice: string;
  onCreate: () => void;
  onJoin: () => void;
  onRefresh: () => void;
  onCopyShareLink: () => void;
}) {
  return (
    <section className="panel">
      <div className="panel-title">
        <Users size={18} />
        <h2>Room</h2>
      </div>
      <label>
        Player name
        <input value={props.name} onChange={(event) => props.setName(event.target.value)} />
      </label>
      <label>
        Max seats
        <input
          type="number"
          min={4}
          max={8}
          value={props.maxPlayers}
          onChange={(event) => props.setMaxPlayers(Number(event.target.value))}
        />
      </label>
      <div className="button-row">
        <button disabled={props.busy} onClick={props.onCreate} title="Create room">
          <CirclePlay size={17} />
          Create
        </button>
        <button disabled={props.busy || !props.roomId} onClick={props.onRefresh} title="Refresh room">
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>
      <label>
        Room ID
        <input value={props.roomId} onChange={(event) => props.setRoomId(event.target.value)} />
      </label>
      <div className="button-row">
        <button disabled={props.busy || !props.roomId} onClick={props.onJoin} title="Join room">
          <Users size={17} />
          Join
        </button>
        <button disabled={!props.roomId} onClick={props.onCopyShareLink} title="Copy room link">
          <Copy size={17} />
          Link
        </button>
      </div>
      {props.shareNotice && <p className="share-notice">{props.shareNotice}</p>}
    </section>
  );
}

function ActionPanel(props: {
  busy: boolean;
  room: GameState;
  targets: Player[];
  targetId: string;
  setTargetId: (value: string) => void;
  selectedAction?: string;
  onFill: () => void;
  onStart: () => void;
  onNightAction: () => void;
  onVote: () => void;
  onAdvance: () => void;
}) {
  return (
    <section className="panel">
      <div className="panel-title">
        <Swords size={18} />
        <h2>Actions</h2>
      </div>
      {props.room.phase === "lobby" && (
        <>
          <button disabled={props.busy || props.room.players.length >= props.room.maxPlayers} onClick={props.onFill}>
            <Bot size={17} />
            Fill AI Seat
          </button>
          <button disabled={props.busy || props.room.players.length < 4} onClick={props.onStart}>
            <Check size={17} />
            Start
          </button>
        </>
      )}

      {props.room.phase === "night" && props.selectedAction && (
        <>
          <TargetSelect targets={props.targets} value={props.targetId} setValue={props.setTargetId} />
          <button disabled={props.busy || !props.targetId} onClick={props.onNightAction}>
            {props.selectedAction === "seer" ? <Eye size={17} /> : <Moon size={17} />}
            Submit {props.selectedAction === "seer" ? "Inspect" : "Target"}
          </button>
        </>
      )}

      {props.room.phase === "vote" && (
        <>
          <TargetSelect targets={props.targets} value={props.targetId} setValue={props.setTargetId} />
          <button disabled={props.busy || !props.targetId} onClick={props.onVote}>
            <Vote size={17} />
            Vote
          </button>
        </>
      )}

      {props.room.phase !== "lobby" && props.room.phase !== "results" && (
        <button disabled={props.busy} onClick={props.onAdvance}>
          <Sparkles size={17} />
          AI Host Advance
        </button>
      )}
    </section>
  );
}

function TargetSelect(props: { targets: Player[]; value: string; setValue: (value: string) => void }) {
  return (
    <label>
      Target
      <select value={props.value} onChange={(event) => props.setValue(event.target.value)}>
        <option value="">Choose player</option>
        {props.targets.map((player) => (
          <option key={player.id} value={player.id}>
            {player.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function WelcomeBoard() {
  return (
    <div className="welcome-scene">
      <img src={markUrl} alt="" />
      <div>
        <p className="eyebrow">Goal-driven AI-native game</p>
        <h2>Run a Werewolf table with an AI host and AI players.</h2>
        <p>
          Create a room, fill empty seats with AI NPCs, reveal your private role, then let the host guide the table through night,
          discussion, vote, and post-game analysis.
        </p>
      </div>
    </div>
  );
}

function GameBoard({ room }: { room: GameState }) {
  return (
    <div className="board">
      <div className="village-backdrop" />
      <div className="room-heading">
        <div>
          <p className="eyebrow">Room {room.id}</p>
          <h2>
            Day {room.day || 0} · {phaseLabel(room.phase)}
          </h2>
        </div>
        <div className="seat-counter">
          <Users size={18} />
          {room.players.length}/{room.maxPlayers}
        </div>
      </div>

      <RoomStatusStrip room={room} />

      <div className="seat-grid">
        {room.players.map((player) => (
          <PlayerSeat key={player.id} player={player} current={player.id === room.viewer?.id} />
        ))}
      </div>

      {room.analysis && <AnalysisView room={room} />}
    </div>
  );
}

function RoomStatusStrip({ room }: { room: GameState }) {
  const summary = summarizeRoom(room);
  return (
    <div className="status-strip">
      <span>
        <Link2 size={16} />
        {room.id}
      </span>
      <span>{summary.alivePlayers} alive</span>
      <span>{summary.humanPlayers} human</span>
      <span>{summary.aiPlayers} AI</span>
      <span>
        {summary.voteCount}/{summary.requiredVotes} votes
      </span>
    </div>
  );
}

function PlayerSeat({ player, current }: { player: Player; current: boolean }) {
  const role = roleLabel(player.role);
  return (
    <article className={`seat ${player.alive ? "" : "eliminated"} ${current ? "current" : ""}`}>
      <div className="avatar">
        {player.kind === "npc" ? <Bot size={24} /> : <Crown size={24} />}
      </div>
      <div>
        <h3>{player.name}</h3>
        <p>{player.kind === "npc" ? "AI player" : "Human player"}</p>
      </div>
      <span className={`role-chip role-${player.role}`}>{role}</span>
      <small>{player.alive ? roleTone(player.role) : "Eliminated"}</small>
    </article>
  );
}

function IntelPanel({ room }: { room: GameState }) {
  return (
    <section className="panel intel">
      <div className="panel-title">
        <BrainCircuit size={18} />
        <h2>AI Host</h2>
      </div>
      <div className="message-list">
        {room.messages.map((message, index) => (
          <article key={`${message.speaker}-${index}`} className="message">
            <strong>{message.speaker}</strong>
            <p>{message.text}</p>
          </article>
        ))}
      </div>

      {room.viewer && (
        <div className="role-reveal">
          <ShieldQuestion size={20} />
          <div>
            <span>Your role</span>
            <strong>{roleLabel(room.viewer.role)}</strong>
          </div>
        </div>
      )}

      {room.viewer?.intel.length ? (
        <div className="mini-section">
          <h3>Seer Intel</h3>
          {room.viewer.intel.map((intel) => (
            <p key={`${intel.day}-${intel.targetId}`}>
              Day {intel.day}: {intel.targetName} is {roleLabel(intel.role)}.
            </p>
          ))}
        </div>
      ) : null}

      <div className="mini-section">
        <h3>Recent Log</h3>
        {room.log.slice(-7).map((event) => (
          <p key={event.id}>{event.text}</p>
        ))}
      </div>
    </section>
  );
}

function AnalysisView({ room }: { room: GameState }) {
  if (!room.analysis) return null;
  return (
    <section className="analysis">
      <div className="panel-title">
        <Sparkles size={18} />
        <h2>{room.analysis.winner} Win</h2>
      </div>
      <p>{room.analysis.summary}</p>
      <div className="analysis-grid">
        <div>
          <h3>Turning Points</h3>
          {room.analysis.turningPoints.map((point) => (
            <p key={point}>{point}</p>
          ))}
        </div>
        <div>
          <h3>AI Practice Notes</h3>
          {room.analysis.aiPracticeNotes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      </div>
      <strong>{room.analysis.nextIteration}</strong>
    </section>
  );
}

function PromptPreview() {
  return (
    <section className="panel">
      <div className="panel-title">
        <BrainCircuit size={18} />
        <h2>Agent Prompts</h2>
      </div>
      <p className="prompt-line">Host: neutral orchestration, no hidden role leaks.</p>
      <p className="prompt-line">NPCs: role-specific reasoning with deterministic test mode.</p>
      <p className="prompt-line">Analyst: turning points, prompt quality, next iteration.</p>
    </section>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
