// ui.js — draws the game on the page and connects clicks to the game.
//
// This file only reads and writes the page (the DOM). It holds no game rules:
// deciding wins, legal moves and scores happens in game.js, ai.js and score.js.

// Plain-English names for the nine cells, used in each button's accessible label
// so screen readers can say where the cell is.
// Index order matches the board: 0 is top left, 8 is bottom right.
const CELL_NAMES = [
  "top left", "top middle", "top right",
  "middle left", "middle", "middle right",
  "bottom left", "bottom middle", "bottom right",
];

// Creates the nine board buttons inside `container` and wires up their clicks.
//   container     - the element that will hold the buttons (the #board group)
//   onCellClick   - function called with the cell index (0 to 8) when a cell is clicked
// Returns the array of nine button elements so later code can update them.
export function buildBoard(container, onCellClick) {
  const cells = [];
  for (let i = 0; i < 9; i++) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cell";
    // Remember the index on the element so the click handler knows which cell it is.
    button.dataset.index = String(i);
    // The arrow function captures `i` for this button, so each button reports its own index.
    button.addEventListener("click", () => onCellClick(i));
    container.appendChild(button);
    cells.push(button);
  }
  return cells;
}

// Updates the nine buttons to match the game state.
//   cells    - the array returned by buildBoard
//   state    - the current game state from game.js (board, status, winningLine)
//   humanTurn - true when it is the human's move, so empty cells should be clickable
//
// For each cell it sets: the mark shown (X, O or blank), the highlight on winning cells,
// whether it can be clicked, and the accessible label.
export function renderBoard(cells, state, { humanTurn }) {
  // Clicks are only allowed while the game is still going and it is the human's turn.
  const playing = state.status === "playing";
  cells.forEach((button, i) => {
    const mark = state.board[i];
    // A cell is highlighted when it is one of the three cells of the winning line.
    const isWin = Boolean(state.winningLine && state.winningLine.includes(i));
    button.textContent = mark ?? "";
    button.classList.toggle("win", isWin);
    // Disabled unless the cell is empty and it is the human's turn in a live game.
    button.disabled = !(playing && humanTurn && mark === null);
    const where = CELL_NAMES[i];
    button.setAttribute(
      "aria-label",
      mark ? `${where}, ${mark}` : `${where}, empty`,
    );
  });
}

// Writes the three score totals into the score panel.
//   score - { player, computer, draws } from score.js
export function renderScore(score) {
  document.getElementById("score-player").textContent = String(score.player);
  document.getElementById("score-computer").textContent = String(score.computer);
  document.getElementById("score-draws").textContent = String(score.draws);
}

// Sets the text of the status line (the message above the board).
// The status element has aria-live, so screen readers announce every change.
export function setStatus(text) {
  document.getElementById("status").textContent = text;
}

// Shows a saved difficulty in the dropdown when the page loads.
export function setDifficulty(value) {
  document.getElementById("difficulty").value = value;
}
