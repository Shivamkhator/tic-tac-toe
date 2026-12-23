// ai.js — the computer opponent. Given a board, it picks a cell index.
// No DOM and no timers here. The random source is passed in (`rng`), so tests can
// make the choices repeatable.
//
// Difficulty levels:
//   easy   - any empty cell, chosen at random
//   medium - win if possible, otherwise block the human's win, otherwise random
//   hard   - perfect play from minimax, except for a deliberate mistake HARD_MISTAKE_RATE
//            of the time, so a careful player can sometimes win

import { availableMoves, getWinner, nextMark } from "./game.js";

// The difficulty names accepted by chooseMove.
export const DIFFICULTIES = ["easy", "medium", "hard"];

// Chance per move that Hard plays a weaker cell on purpose (5%).
export const HARD_MISTAKE_RATE = 0.05;

// Picks one item from the array using `rng`, which returns a number from 0 up to (not including) 1.
function pick(items, rng) {
  return items[Math.floor(rng() * items.length)];
}

// Returns a copy of `board` with `mark` placed at `index`. The original is not changed.
function place(board, index, mark) {
  const next = [...board];
  next[index] = mark;
  return next;
}

// Cache of minimax results, keyed by board, side to move and computer mark.
// It makes Hard fast enough to run thousands of simulated games in tests.
const memo = new Map();

// Minimax: scores a position from the computer's point of view, assuming both sides play best.
//   board  - the position to score
//   toMove - whose turn it is in this position
//   aiMark - the computer's mark (fixed for the whole search)
// Returns a number: positive is good for the computer, negative is good for the human,
// 0 is a draw. A win counts higher the sooner it happens (10 minus marks on the board),
// and a loss counts lower the later it happens, so the computer prefers quick wins and
// slow losses.
function scoreBoard(board, toMove, aiMark) {
  const key = board.map((c) => c ?? ".").join("") + toMove + aiMark;
  if (memo.has(key)) return memo.get(key);

  let result;
  const win = getWinner(board);
  const marks = board.filter((c) => c !== null).length;
  if (win) {
    result = win.mark === aiMark ? 10 - marks : marks - 10;
  } else if (marks === 9) {
    result = 0; // full board, no winner: draw
  } else {
    // Try every legal move and keep the best score for the side to move.
    const scores = availableMoves(board).map((i) =>
      scoreBoard(place(board, i, toMove), nextMark(toMove), aiMark),
    );
    // The computer maximises its score; the human minimises it.
    result = toMove === aiMark ? Math.max(...scores) : Math.min(...scores);
  }

  memo.set(key, result);
  return result;
}

// Scores every legal move for the computer.
// Returns [{ index, score }, ...] in cell order, where score is the minimax value
// of the board after the computer plays at `index`.
function scoreMoves(board, aiMark) {
  const opponent = nextMark(aiMark);
  return availableMoves(board).map((index) => ({
    index,
    score: scoreBoard(place(board, index, aiMark), opponent, aiMark),
  }));
}

// Returns the first empty cell where `mark` would complete a line, or null if there is none.
function winningMove(board, mark) {
  return availableMoves(board).find((i) => getWinner(place(board, i, mark))) ?? null;
}

// Chooses the computer's move. Returns a cell index (0 to 8).
//   board      - the current board (not changed)
//   aiMark     - the computer's mark, "X" or "O"
//   difficulty - "easy", "medium" or "hard"
//   rng        - random source returning 0 up to 1; defaults to Math.random
//
// Throws when the mark or difficulty is unknown, when the game is already won,
// or when no cell is empty.
export function chooseMove(board, aiMark, difficulty, rng = Math.random) {
  if (aiMark !== "X" && aiMark !== "O") throw new Error(`Invalid aiMark: ${aiMark}`);
  if (!DIFFICULTIES.includes(difficulty)) throw new Error(`Unknown difficulty: ${difficulty}`);
  if (getWinner(board)) throw new Error("Game is already over");

  const moves = availableMoves(board);
  if (moves.length === 0) throw new Error("No moves available");

  // Easy: no thinking at all, any empty cell.
  if (difficulty === "easy") {
    return pick(moves, rng);
  }

  // Medium: take a winning cell, else block the human's winning cell, else any cell.
  if (difficulty === "medium") {
    const win = winningMove(board, aiMark);
    if (win !== null) return win;
    const block = winningMove(board, nextMark(aiMark));
    if (block !== null) return block;
    return pick(moves, rng);
  }

  // Hard: score every move with minimax.
  const scored = scoreMoves(board, aiMark);
  const best = Math.max(...scored.map((s) => s.score));

  // With a 5% chance, deliberately pick a move that scores lower than the best one.
  // If every move scores the same, there is no weaker move, so play the best move.
  if (rng() < HARD_MISTAKE_RATE) {
    const weaker = scored.filter((s) => s.score < best);
    if (weaker.length > 0) return pick(weaker, rng).index;
  }
  // Otherwise play the first move that achieves the best score (lowest cell index),
  // so the same position always gives the same answer.
  return scored.find((s) => s.score === best).index;
}
