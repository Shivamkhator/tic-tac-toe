// main.js — the wiring layer of the game.
//
// This file owns the game's live state and connects the pieces together:
//   - game.js  : board rules (who won, legal moves)
//   - ai.js    : the computer's move choice
//   - score.js : the running win/loss/draw totals
//   - storage.js: saves difficulty and score in the browser
//   - ui.js    : draws the board and text on the page
//
// Flow of one game:
//   1. The human clicks an empty cell  -> onCellClick()
//   2. If the game is still going, the computer moves after a short delay -> scheduleAiTurn()
//   3. When someone wins or the board is full -> finishGame() records the score and
//      schedules the next game automatically after AUTO_NEXT_GAME_MS.
//
// Other entry points:
//   - "New game" button    -> startNewGame()  (starts the next game right away)
//   - Difficulty dropdown  -> restartBoard()  (clears the board, keeps who moves first)

import { applyMove, createGameState, nextMark } from "./game.js";
import { chooseMove } from "./ai.js";
import { createScore, recordResult } from "./score.js";
import { loadPrefs, savePrefs } from "./storage.js";
import { buildBoard, renderBoard, renderScore, setDifficulty, setStatus } from "./ui.js";

// How long the computer waits before it plays, so the human can follow the moves.
const AI_DELAY_MS = 350;

// How long a finished game stays on screen before the board clears for the next game.
// Set to 2.5 seconds: long enough to see the final board, short enough to keep play moving.
const AUTO_NEXT_GAME_MS = 2500;

// Use localStorage when the browser allows it. If the browser blocks storage
// (privacy settings, some file:// setups), use a stand-in that remembers nothing,
// so the game still runs.
const storage = (() => {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem: () => {} };
  }
})();

// Saved preferences (difficulty and score) loaded once at page load.
const prefs = loadPrefs(storage);

// Running totals shown on the page. Replaced (never edited in place) by the score helpers.
let score = prefs.score;

// Whether the human moves first in the current game. Flipped at the start of each
// new game so the first move alternates between the human and the computer.
let humanFirst = true;

// The live game: board, whose turn it is, and whether the game is still going.
let state = createGameState("X");

// Increases on every new game or restart. A pending computer move remembers the
// value it started with and does nothing if the value has changed (see scheduleAiTurn).
let gameId = 0;

// True while the computer's move is scheduled but has not been played yet.
// It blocks human clicks in that window so the board cannot change under the computer.
let aiPending = false;

// Handle of the timer that will start the next game after a finished game.
// null when no automatic restart is scheduled.
let autoNextTimer = null;

// The mark the human plays in the current game. X when the human moves first, O otherwise.
const humanMark = () => (humanFirst ? "X" : "O");

// The mark the computer plays: always the opposite of the human's mark.
const aiMark = () => nextMark(humanMark());

// One list of the nine board buttons, built once. Clicking a button calls onCellClick.
const cells = buildBoard(document.getElementById("board"), onCellClick);

// Draws everything that depends on the current state: the board, the score,
// and the status line. Call it after any change to `state` or `score`.
function render() {
  const humanTurn = state.current === humanMark();
  renderBoard(cells, state, { humanTurn });
  renderScore(score);

  if (state.status === "won") {
    const message = state.winner === humanMark() ? "You win!" : "The computer wins.";
    setStatus(withNextGameNote(message));
  } else if (state.status === "draw") {
    setStatus(withNextGameNote("It's a draw."));
  } else if (humanTurn) {
    setStatus(`Your turn (${humanMark()}).`);
  } else {
    setStatus("Computer is thinking...");
  }
}

// Adds the "next game starts soon" note to a result message while the countdown runs.
function withNextGameNote(message) {
  return autoNextTimer !== null ? `${message} Next game starts in 2.5 seconds.` : message;
}

// Runs when a game ends (win or draw). Records the result in the score, saves it,
// shows the final board, and schedules the next game.
function finishGame() {
  const result =
    state.status === "draw" ? "draw" : state.winner === humanMark() ? "player" : "computer";
  score = recordResult(score, result);
  savePrefs(storage, { difficulty: prefs.difficulty, score });

  // Clear any earlier countdown first, so only one can ever be running.
  clearAutoNext();
  const id = gameId;
  autoNextTimer = setTimeout(() => {
    autoNextTimer = null;
    // If the game was already replaced (New game or difficulty change), do nothing.
    if (id !== gameId) return;
    startNewGame();
  }, AUTO_NEXT_GAME_MS);

  render();
}

// Cancels the automatic next-game countdown if one is running.
function clearAutoNext() {
  if (autoNextTimer !== null) {
    clearTimeout(autoNextTimer);
    autoNextTimer = null;
  }
}

// Schedules the computer's move after AI_DELAY_MS. The move is skipped if a new game
// or restart started in the meantime (the gameId check).
function scheduleAiTurn() {
  aiPending = true;
  const id = gameId;
  setTimeout(() => {
    if (id !== gameId) return;
    const index = chooseMove(state.board, aiMark(), prefs.difficulty);
    state = applyMove(state, index);
    aiPending = false;
    if (state.status !== "playing") finishGame();
    else render();
  }, AI_DELAY_MS);
}

// Handles a click on a board cell (index 0 to 8).
// Ignores the click if the game is over, it is not the human's turn, or the computer is
// about to move. Otherwise plays the human's move and lets the computer answer.
function onCellClick(index) {
  if (aiPending || state.status !== "playing" || state.current !== humanMark()) return;
  state = applyMove(state, index);
  if (state.status !== "playing") {
    finishGame();
    return;
  }
  render();
  scheduleAiTurn();
}

// Starts a brand-new game with the first move alternating from the last game.
// Used by the "New game" button and by the automatic next-game countdown.
function startNewGame() {
  clearAutoNext();
  gameId++;
  aiPending = false;
  humanFirst = !humanFirst;
  state = createGameState("X");
  render();
  // If the computer moves first in this game, start its turn.
  if (state.current === aiMark()) scheduleAiTurn();
}

// Clears the board and starts again, keeping whose turn it is first.
// Used when the difficulty changes. The score is not changed.
function restartBoard() {
  clearAutoNext();
  gameId++;
  aiPending = false;
  state = createGameState("X");
  render();
  if (state.current === aiMark()) scheduleAiTurn();
}

// "New game" button.
document.getElementById("new-game").addEventListener("click", startNewGame);

// "Reset score" button: sets all totals to zero and saves that.
document.getElementById("reset-score").addEventListener("click", () => {
  score = { player: 0, computer: 0, draws: 0 };
  savePrefs(storage, { difficulty: prefs.difficulty, score });
  render();
});

// Difficulty dropdown: saves the new level and restarts the board so the new
// level applies from the first move of the next game.
const difficultySelect = document.getElementById("difficulty");
setDifficulty(prefs.difficulty);
difficultySelect.addEventListener("change", (event) => {
  prefs.difficulty = event.target.value;
  savePrefs(storage, { difficulty: prefs.difficulty, score });
  restartBoard();
});

// Draw the first screen once everything is wired up.
render();
