// Test helpers: a seeded RNG so "random" tests are repeatable, and a full-game simulator.
import { applyMove, createGameState, getWinner, availableMoves } from "../js/game.js";

// mulberry32: small seeded PRNG returning floats in [0, 1).
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a random element index from an array using the given rng.
export function pick(items, rng) {
  return items[Math.floor(rng() * items.length)];
}

// Play one full game. chooseX / chooseO are (board, mark) => cell index.
// Returns "X", "O" or "draw". Uses the real game rules via applyMove.
export function playGame(chooseX, chooseO, starter = "X") {
  let state = createGameState(starter);
  while (state.status === "playing") {
    const choose = state.current === "X" ? chooseX : chooseO;
    const index = choose(state.board, state.current);
    state = applyMove(state, index);
  }
  return state.status === "draw" ? "draw" : state.winner;
}

// A random legal position with the side to move, or null if the random
// fill ended in a finished game (callers just skip those).
export function randomPosition(rng) {
  const board = Array(9).fill(null);
  let mark = "X";
  const moves = Math.floor(rng() * 9);
  for (let i = 0; i < moves; i++) {
    if (getWinner(board)) return null;
    const empty = availableMoves(board);
    if (empty.length === 0) return null;
    board[pick(empty, rng)] = mark;
    mark = mark === "X" ? "O" : "X";
  }
  if (getWinner(board) || availableMoves(board).length === 0) return null;
  return { board, mark };
}

// Build a board from a compact string, e.g. "X.O" / "X..\n.O.\n..." -> 9 cells.
// Any character other than X or O is an empty cell.
export function boardFrom(text) {
  const cells = text.replace(/\s/g, "").split("");
  if (cells.length !== 9) throw new Error("boardFrom needs exactly 9 cells");
  return cells.map((c) => (c === "X" || c === "O" ? c : null));
}
