import { describe, expect, test } from "bun:test";
import { createScore, recordResult } from "../js/score.js";

describe("score", () => {
  test("S01 createScore starts at zero", () => {
    expect(createScore()).toEqual({ player: 0, computer: 0, draws: 0 });
  });

  test("S02 recordResult('player') increments player wins", () => {
    expect(recordResult(createScore(), "player").player).toBe(1);
  });

  test("S03 recordResult('computer') increments computer wins", () => {
    expect(recordResult(createScore(), "computer").computer).toBe(1);
  });

  test("S04 recordResult('draw') increments draws", () => {
    expect(recordResult(createScore(), "draw").draws).toBe(1);
  });

  test("S05 unknown result throws", () => {
    expect(() => recordResult(createScore(), "other")).toThrow();
  });

  test("S06 recordResult returns a new object and does not mutate the input", () => {
    const before = createScore();
    const after = recordResult(before, "player");
    expect(after).not.toBe(before);
    expect(before).toEqual({ player: 0, computer: 0, draws: 0 });
  });
});
