import { expect, test, type APIRequestContext, type Page, type TestInfo } from "@playwright/test";

type Phase = "lobby" | "night" | "day" | "vote" | "results";
type Role = "werewolf" | "seer" | "villager" | "hidden";

interface PlayerState {
  id: string;
  name: string;
  kind: "human" | "npc";
  alive: boolean;
  role: Role;
}

interface GameCycle {
  event: string;
  day: number;
  phase: Phase;
  alivePlayerIds: string[];
  winner: "village" | "wolves" | null;
}

interface GameState {
  id: string;
  phase: Phase;
  day: number;
  winner: "village" | "wolves" | null;
  players: PlayerState[];
  viewer: PlayerState | null;
  cycles: GameCycle[];
  availableActions: string[];
  analysis: {
    summary: string;
    winner: string;
  } | null;
}

const apiBase = process.env.WOLFMIND_E2E_API_BASE_URL ?? "http://localhost:8080";
const roomAttempts = Number(process.env.WOLFMIND_E2E_ROOM_ATTEMPTS ?? 20);

test.describe("Jennifer-WolfMind full-stack game loop @fullstack", () => {
  test.skip(
    process.env.WOLFMIND_FULLSTACK_E2E !== "true",
    "Set WOLFMIND_FULLSTACK_E2E=true and run against local API/Web services."
  );

  test("Jennifer starts an eight-player room as the werewolf and reaches persisted results", async ({
    page,
    request
  }, testInfo) => {
    test.setTimeout(90_000);

    const setup = await createWerewolfRoom(request);
    await seedPlayerSession(page, setup.room.id, setup.jenniferId);
    await page.goto(`/?room=${setup.room.id}`, { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: /Day 1 .* Night/ })).toBeVisible();
    await expect(page.locator(".role-reveal")).toContainText("Werewolf");
    await expect(page.locator(".seat")).toHaveCount(8);
    await expect(page.getByText("7 AI")).toBeVisible();

    const finalState = await playToResultsViaUi(page, request, setup.room.id, setup.jenniferId);

    expect(finalState.phase).toBe("results");
    expect(finalState.viewer?.name).toBe("jennifer");
    expect(finalState.viewer?.role).toBe("werewolf");
    expect(finalState.players.filter((player) => player.kind === "npc")).toHaveLength(7);
    expect(finalState.cycles.some((cycle) => cycle.event === "game-finished")).toBe(true);
    expect(finalState.analysis?.summary).toContain("won");

    await captureResult(page, testInfo);
  });
});

async function createWerewolfRoom(request: APIRequestContext) {
  for (let attempt = 1; attempt <= roomAttempts; attempt += 1) {
    let room = await post<GameState>(request, "/api/rooms", { hostName: "jennifer", maxPlayers: 8 });
    const jenniferId = room.viewer?.id;
    if (!jenniferId) throw new Error("Created room without a Jennifer viewer");

    room = await post<GameState>(request, `/api/rooms/${room.id}/fill`, {
      playerId: jenniferId,
      targetCount: 8
    });
    room = await post<GameState>(request, `/api/rooms/${room.id}/start`, { playerId: jenniferId });

    if (room.viewer?.role === "werewolf") {
      return { room, jenniferId, attempts: attempt };
    }
  }

  throw new Error(`Could not create a room where Jennifer is werewolf after ${roomAttempts} attempts`);
}

async function seedPlayerSession(page: Page, roomId: string, playerId: string) {
  await page.addInitScript(
    ({ nextRoomId, nextPlayerId }) => {
      localStorage.setItem("wolfmind.roomId", nextRoomId);
      localStorage.setItem("wolfmind.playerId", nextPlayerId);
    },
    { nextRoomId: roomId, nextPlayerId: playerId }
  );
}

async function playToResultsViaUi(
  page: Page,
  request: APIRequestContext,
  roomId: string,
  playerId: string
): Promise<GameState> {
  for (let attempt = 0; attempt < 14; attempt += 1) {
    const state = await getRoom(request, roomId, playerId);
    if (state.phase === "results") return state;

    if (state.phase === "night" && state.availableActions.includes("werewolf")) {
      await selectTarget(page, chooseLivingNonWolfTarget(state));
      await clickButton(page, /Submit Target/);
    }

    if (state.phase === "vote" && state.availableActions.includes("vote")) {
      await selectTarget(page, chooseLivingNonWolfTarget(state));
      await clickButton(page, /^Vote$/);
    }

    await clickButton(page, "AI Host Advance");
    await page.waitForTimeout(350);
  }

  const latest = await getRoom(request, roomId, playerId);
  throw new Error(`Game did not reach results, latest phase was ${latest.phase}`);
}

function chooseLivingNonWolfTarget(state: GameState) {
  const target =
    state.players.find((player) => player.alive && player.id !== state.viewer?.id && player.role !== "werewolf") ??
    state.players.find((player) => player.alive && player.id !== state.viewer?.id);
  if (!target) throw new Error("No living target available");
  return target.id;
}

async function selectTarget(page: Page, targetId: string) {
  const select = page.getByLabel("Target");
  await expect(select).toBeVisible();
  await select.selectOption(targetId);
}

async function clickButton(page: Page, name: string | RegExp) {
  const button = page.getByRole("button", { name });
  await expect(button).toBeEnabled();
  await button.click();
}

async function captureResult(page: Page, testInfo: TestInfo) {
  await page.screenshot({ path: testInfo.outputPath("wolfmind-results.png"), fullPage: true });
}

async function getRoom(request: APIRequestContext, roomId: string, playerId: string) {
  return get<GameState>(request, `/api/rooms/${roomId}?playerId=${encodeURIComponent(playerId)}`);
}

async function get<T>(request: APIRequestContext, path: string) {
  const response = await request.get(`${apiBase}${path}`);
  return parseJson<T>(response);
}

async function post<T>(request: APIRequestContext, path: string, data: unknown) {
  const response = await request.post(`${apiBase}${path}`, { data });
  return parseJson<T>(response);
}

async function parseJson<T>(response: { ok(): boolean; status(): number; text(): Promise<string>; json(): Promise<T> }) {
  if (!response.ok()) {
    throw new Error(`Request failed with ${response.status()}: ${await response.text()}`);
  }
  return response.json();
}
