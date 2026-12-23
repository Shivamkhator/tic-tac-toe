import { describe, expect, test } from "bun:test";
import { chooseMove, HARD_MISTAKE_RATE } from "../js/ai.js";
import { getWinner, availableMoves } from "../js/game.js";
import { boardFrom, playGame, randomPosition, seededRandom } from "./helpers.js";

const NO_MISTAKE = () => 0.99; // rng value that never triggers a Hard mistake
const MISTAKE = () => 0; // rng value that always triggers a Hard mistake

// Shared positions (O to move unless noted)
const O_CAN_WIN_AT_5 = boardFrom("XX.OO....");   // O wins at 5; X also threatens 2
const O_CAN_WIN_AT_2 = boardFrom("OO.X.X...");   // O wins at 2; X threatens 4
const O_BOTH_WIN_AND_BLOCK = boardFrom("...OO.XX."); // O wins at 5; X threatens 8
const O_MUST_BLOCK_AT_2 = boardFrom("XX.O.....");  // X threatens 2, O has no win

describe("easy and medium basics", () => {
  test("A01 easy returns an empty cell in 200 random positions", () => {
    const rng = seededRandom(1);
    let checked = 0;
    while (checked < 200) {
      const pos = randomPosition(rng);
      if (!pos) continue;
      const move = chooseMove(pos.board, pos.mark, "easy", rng);
      expect(availableMoves(pos.board)).toContain(move);
      checked++;
    }
  });

  test("A02 medium takes an immediate win", () => {
    expect(chooseMove(O_CAN_WIN_AT_2, "O", "medium", NO_MISTAKE)).toBe(2);
  });

  test("A03 medium blocks an opponent threat when it cannot win", () => {
    expect(chooseMove(O_MUST_BLOCK_AT_2, "O", "medium", NO_MISTAKE)).toBe(2);
  });

  test("A04 medium prefers its own win over blocking", () => {
    expect(chooseMove(O_BOTH_WIN_AND_BLOCK, "O", "medium", NO_MISTAKE)).toBe(5);
  });

  test("A05 medium returns an empty cell when there is no win or threat", () => {
    const board = boardFrom("X...O....");
    const move = chooseMove(board, "O", "medium", NO_MISTAKE);
    expect(availableMoves(board)).toContain(move);
  });
});

describe("hard", () => {
  test("A06 hard takes an immediate win", () => {
    expect(chooseMove(O_CAN_WIN_AT_2, "O", "hard", NO_MISTAKE)).toBe(2);
  });

  test("A07 hard blocks an opponent threat", () => {
    expect(chooseMove(O_MUST_BLOCK_AT_2, "O", "hard", NO_MISTAKE)).toBe(2);
  });

  test("A08 hard makes a deliberate mistake when the roll is below the rate", () => {
    // O can win at 5, but with a mistake roll it must play a non-winning cell.
    const move = chooseMove(O_CAN_WIN_AT_5, "O", "hard", MISTAKE);
    expect(move).not.toBe(5);
    expect(availableMoves(O_CAN_WIN_AT_5)).toContain(move);
  });

  test("A09 hard is deterministic when no mistake is rolled", () => {
    const first = chooseMove(O_CAN_WIN_AT_5, "O", "hard", NO_MISTAKE);
    const second = chooseMove(O_CAN_WIN_AT_5, "O", "hard", NO_MISTAKE);
    expect(first).toBe(5);
    expect(second).toBe(first);
  });

  test("A10 HARD_MISTAKE_RATE is 5%", () => {
    expect(HARD_MISTAKE_RATE).toBe(0.05);
  });

  test("A11 hard as O never loses to random X (1000 games, both starters)", () => {
    const rng = seededRandom(11);
    const random = (board) => {
      const moves = availableMoves(board);
      return moves[Math.floor(rng() * moves.length)];
    };
    const hardO = (board) => chooseMove(board, "O", "hard", NO_MISTAKE);
    let losses = 0;
    for (let i = 0; i < 1000; i++) {
      const starter = i % 2 === 0 ? "X" : "O";
      if (playGame(random, hardO, starter) === "X") losses++;
    }
    expect(losses).toBe(0);
  });

  test("A12 hard as X never loses to random O (1000 games)", () => {
    const rng = seededRandom(12);
    const random = (board) => {
      const moves = availableMoves(board);
      return moves[Math.floor(rng() * moves.length)];
    };
    const hardX = (board) => chooseMove(board, "X", "hard", NO_MISTAKE);
    let losses = 0;
    for (let i = 0; i < 1000; i++) {
      if (playGame(hardX, random, "X") === "O") losses++;
    }
    expect(losses).toBe(0);
  });

  test("A13 hard vs hard with no mistakes is always a draw", () => {
    const hardX = (board) => chooseMove(board, "X", "hard", NO_MISTAKE);
    const hardO = (board) => chooseMove(board, "O", "hard", NO_MISTAKE);
    for (let i = 0; i < 20; i++) {
      expect(playGame(hardX, hardO, "X")).toBe("draw");
    }
  });

  test("A14 hard with real 5% mistakes loses fewer than 5% of 1000 games vs random", () => {
    const rng = seededRandom(14);
    const random = (board) => {
      const moves = availableMoves(board);
      return moves[Math.floor(rng() * moves.length)];
    };
    const hardO = (board) => chooseMove(board, "O", "hard", rng);
    let losses = 0;
    for (let i = 0; i < 1000; i++) {
      if (playGame(random, hardO, "X") === "X") losses++;
    }
    expect(losses / 1000).toBeLessThan(0.05);
  });
});

describe("easy is beatable", () => {
  test("A15 easy as O loses at least 10% of games to random X (1000 games)", () => {
    const rng = seededRandom(15);
    const random = (board) => {
      const moves = availableMoves(board);
      return moves[Math.floor(rng() * moves.length)];
    };
    const easyO = (board) => chooseMove(board, "O", "easy", rng);
    let losses = 0;
    for (let i = 0; i < 1000; i++) {
      if (playGame(random, easyO, "X") === "X") losses++;
    }
    expect(losses / 1000).toBeGreaterThanOrEqual(0.1);
  });
});

describe("input validation", () => {
  test("A16 throws when there are no moves or the game is already won", () => {
    expect(() => chooseMove(boardFrom("XOXOXOOXO"), "O", "easy", NO_MISTAKE)).toThrow();
    expect(() => chooseMove(boardFrom("XXXOO...."), "O", "hard", NO_MISTAKE)).toThrow();
  });

  test("A17 throws on an unknown difficulty", () => {
    expect(() => chooseMove(O_CAN_WIN_AT_2, "O", "impossible", NO_MISTAKE)).toThrow();
  });

  test("A18 throws when aiMark is not X or O", () => {
    expect(() => chooseMove(O_CAN_WIN_AT_2, "Z", "easy", NO_MISTAKE)).toThrow();
  });

  test("A19 does not mutate the board it is given", () => {
    for (const difficulty of ["easy", "medium", "hard"]) {
      const board = [...O_CAN_WIN_AT_2];
      chooseMove(board, "O", difficulty, NO_MISTAKE);
      expect(board).toEqual(O_CAN_WIN_AT_2);
    }
  });

  test("A20 medium and hard never return an occupied cell (200 positions each)", () => {
    const rng = seededRandom(20);
    let checked = 0;
    while (checked < 200) {
      const pos = randomPosition(rng);
      if (!pos) continue;
      for (const difficulty of ["medium", "hard"]) {
        const move = chooseMove(pos.board, pos.mark, difficulty, rng);
        expect(pos.board[move]).toBeNull();
      }
      checked++;
    }
  });
});
