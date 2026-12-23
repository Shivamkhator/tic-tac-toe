// score.js — running totals of wins, losses and draws. Pure: returns new objects and never edits its input.

// Returns a fresh score with all totals at zero: { player, computer, draws }.
export function createScore() {
  return { player: 0, computer: 0, draws: 0 };
}

// Maps each result name to the key it increases in the score object.
// "player" = the human won, "computer" = the computer won, "draw" = nobody won.
const KEY_BY_RESULT = { player: "player", computer: "computer", draw: "draws" };

// Returns a new score with one more result counted.
//   score  - the current totals
//   result - "player", "computer" or "draw"
// Throws for any other result name.
export function recordResult(score, result) {
  const key = KEY_BY_RESULT[result];
  if (!key) throw new Error(`Unknown result: ${result}`);
  return { ...score, [key]: score[key] + 1 };
}
