// game.js — the Tic-Tac-Toe rules. Pure functions only: no DOM, no timers, no storage.
// Every function here takes data in and returns new data out, so the rules can be
// tested on their own (see tests/game.test.js).
//
// Board representation: an array of 9 cells, index 0 (top left) to 8 (bottom right).
// Each cell is "X", "O" or null (empty).

// The two marks, in the order they are used.
export const MARKS = ["X", "O"];

// The eight ways to win: three rows, three columns and two diagonals.
// Each entry is the three cell indexes that must all hold the same mark.
export const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

// Returns a new empty board: nine null cells.
export function createBoard() {
  return Array(9).fill(null);
}

// Checks every winning line. Returns { mark, line } for the first complete line found,
// where `mark` is the winning mark and `line` is a copy of the three indexes.
// Returns null when nobody has three in a row.
export function getWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    // A line wins only if its first cell is filled and the other two match it.
    if (mark && mark === board[b] && mark === board[c]) {
      return { mark, line: [...line] };
    }
  }
  return null;
}

// True when every cell is filled and nobody has won (a draw).
// A full board with a winner is not a draw: the winning move ends the game first.
export function isDraw(board) {
  return board.every((cell) => cell !== null) && getWinner(board) === null;
}

// Returns the indexes of the empty cells, from lowest to highest.
// These are the only legal moves on the board.
export function availableMoves(board) {
  const moves = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

// Returns the other mark: X gives O and O gives X.
// Throws for anything that is not X or O, so bad data is caught early.
export function nextMark(mark) {
  if (mark === "X") return "O";
  if (mark === "O") return "X";
  throw new Error(`Invalid mark: ${mark}`);
}

// Returns the mark that starts the next game. Alternates, so the starter changes each game.
export function nextStarter(starter) {
  return nextMark(starter);
}

// Creates the starting state for a game: an empty board, the given mark to move first,
// and status "playing". Defaults to X. Throws for anything other than X or O.
export function createGameState(starter = "X") {
  if (!MARKS.includes(starter)) throw new Error(`Invalid starter: ${starter}`);
  return {
    board: createBoard(),
    current: starter,
    status: "playing", // "playing" | "won" | "draw"
    winner: null,
    winningLine: null,
  };
}

// Plays the current mark at cell `index` and returns the NEW game state.
// The old state is left unchanged, so it is safe to keep the history.
//
// Throws when:
//   - the game is already over
//   - `index` is not a whole number from 0 to 8
//   - that cell is already filled
//
// After placing the mark it checks, in order:
//   1. a winning line  -> status "won", with the winner and the winning line
//   2. a full board    -> status "draw"
//   3. otherwise       -> status "playing" and the turn passes to the other mark
export function applyMove(state, index) {
  if (state.status !== "playing") throw new Error("Game is already over");
  if (!Number.isInteger(index) || index < 0 || index > 8) {
    throw new Error(`Invalid cell index: ${index}`);
  }
  if (state.board[index] !== null) throw new Error(`Cell ${index} is occupied`);

  // Copy the board so the caller's state is not changed.
  const board = [...state.board];
  board[index] = state.current;

  const win = getWinner(board);
  if (win) {
    return { board, current: state.current, status: "won", winner: win.mark, winningLine: win.line };
  }
  if (isDraw(board)) {
    return { board, current: state.current, status: "draw", winner: null, winningLine: null };
  }
  return { board, current: nextMark(state.current), status: "playing", winner: null, winningLine: null };
}
