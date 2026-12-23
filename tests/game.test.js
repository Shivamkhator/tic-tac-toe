import { describe, expect, test } from "bun:test";
import {
  WIN_LINES,
  createBoard,
  getWinner,
  isDraw,
  availableMoves,
  applyMove,
  createGameState,
  nextMark,
  nextStarter,
} from "../js/game.js";
import { boardFrom } from "./helpers.js";

describe("board basics", () => {
  test("G01 createBoard returns 9 empty cells", () => {
    const board = createBoard();
    expect(board).toHaveLength(9);
    expect(board.every((c) => c === null)).toBe(true);
  });

  test("G02 WIN_LINES has 8 unique lines: rows, columns and diagonals", () => {
    expect(WIN_LINES).toHaveLength(8);
    const keys = new Set(WIN_LINES.map((l) => [...l].sort((a, b) => a - b).join(",")));
    expect(keys.size).toBe(8);
    const expected = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (const line of expected) {
      expect(WIN_LINES.map((l) => [...l])).toContainEqual(line);
    }
  });
});

describe("win detection", () => {
  for (const line of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]) {
    for (const mark of ["X", "O"]) {
      test(`G03 ${mark} wins on line ${line.join("-")}`, () => {
        const board = createBoard();
        for (const i of line) board[i] = mark;
        const result = getWinner(board);
        expect(result).not.toBeNull();
        expect(result.mark).toBe(mark);
        expect([...result.line].sort((a, b) => a - b)).toEqual(line);
      });
    }
  }

  test("G04 empty board has no winner", () => {
    expect(getWinner(createBoard())).toBeNull();
  });

  test("G05 board with no three-in-a-row has no winner", () => {
    expect(getWinner(boardFrom("XOX OXO OXO"))).toBeNull();
  });

  test("G06 full board with no winner is a draw", () => {
    const board = boardFrom("XOX XOO OXX");
    expect(getWinner(board)).toBeNull();
    expect(isDraw(board)).toBe(true);
  });

  test("G07 full board that has a winner is not a draw", () => {
    // Row 0 is X X X; the board is full.
    const board = boardFrom("XXX OOX OXO");
    expect(getWinner(board)).not.toBeNull();
    expect(isDraw(board)).toBe(false);
  });

  test("G08 partly filled board with no winner is not a draw", () => {
    expect(isDraw(boardFrom("XO......."))).toBe(false);
  });

  test("G09 availableMoves returns empty indices in ascending order", () => {
    expect(availableMoves(boardFrom("X.O .X. ..O"))).toEqual([1, 3, 5, 6, 7]);
    expect(availableMoves(createBoard())).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe("applying moves", () => {
  test("G10 valid move places the mark, switches turn, does not mutate input", () => {
    const state = createGameState("X");
    const next = applyMove(state, 4);
    expect(next.board[4]).toBe("X");
    expect(next.current).toBe("O");
    expect(next.status).toBe("playing");
    expect(state.board[4]).toBeNull();
    expect(state.current).toBe("X");
    expect(next).not.toBe(state);
  });

  test("G11 move on an occupied cell throws", () => {
    const state = applyMove(createGameState("X"), 0);
    expect(() => applyMove(state, 0)).toThrow();
  });

  for (const bad of [-1, 9, 1.5, "a", undefined]) {
    test(`G12 move index ${String(bad)} throws`, () => {
      expect(() => applyMove(createGameState("X"), bad)).toThrow();
    });
  }

  test("G13 move after the game is over throws", () => {
    let state = createGameState("X");
    // X wins on the top row: X0 O3 X1 O4 X2
    for (const i of [0, 3, 1, 4, 2]) state = applyMove(state, i);
    expect(state.status).toBe("won");
    expect(() => applyMove(state, 8)).toThrow();
  });

  test("G14 winning move sets status, winner and winningLine", () => {
    let state = createGameState("X");
    for (const i of [0, 3, 1, 4, 2]) state = applyMove(state, i);
    expect(state.status).toBe("won");
    expect(state.winner).toBe("X");
    expect([...state.winningLine].sort((a, b) => a - b)).toEqual([0, 1, 2]);
  });

  test("G15 move that fills the board with no line sets status draw", () => {
    let state = createGameState("X");
    // Order produces a full board with no winner: X O X / X O O / O X X
    for (const i of [0, 1, 2, 4, 3, 5, 7, 6, 8]) state = applyMove(state, i);
    expect(state.status).toBe("draw");
    expect(state.winner).toBeNull();
  });
});

describe("marks and starters", () => {
  test("G16 nextMark flips X and O; other values throw", () => {
    expect(nextMark("X")).toBe("O");
    expect(nextMark("O")).toBe("X");
    expect(() => nextMark("Z")).toThrow();
    expect(() => nextMark(null)).toThrow();
  });

  test("G17 nextStarter alternates between X and O", () => {
    expect(nextStarter("X")).toBe("O");
    expect(nextStarter("O")).toBe("X");
    expect(nextStarter(nextStarter("X"))).toBe("X");
  });

  test("G18 createGameState defaults to X and accepts O", () => {
    const xs = createGameState();
    expect(xs.current).toBe("X");
    expect(xs.status).toBe("playing");
    expect(xs.board.every((c) => c === null)).toBe(true);
    expect(createGameState("O").current).toBe("O");
  });
});
