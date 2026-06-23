import { describe, expect, it } from "vitest";
import { phaseLabel, roleLabel } from "./gameText";

describe("game text helpers", () => {
  it("formats phase and role labels", () => {
    expect(phaseLabel("night")).toBe("Night");
    expect(roleLabel("werewolf")).toBe("Werewolf");
  });
});

