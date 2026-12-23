// storage.js — saves and loads the difficulty and score between visits.
// It works with any object that has getItem/setItem, so tests can pass a fake.
// Every failure path returns defaults or false; nothing here throws to the caller.

// The key used in localStorage. The "v1" lets a future format change use a new key.
export const STORAGE_KEY = "tictactoe.prefs.v1";

// The difficulty levels that may be saved and loaded.
export const DIFFICULTIES = ["easy", "medium", "hard"];

const DEFAULT_DIFFICULTY = "medium";

// Returns the values used when nothing valid is saved: Medium difficulty and a zero score.
function defaults() {
  return { difficulty: DEFAULT_DIFFICULTY, score: { player: 0, computer: 0, draws: 0 } };
}

// True when `score` has all three totals as whole numbers that are not negative.
function isValidScore(score) {
  if (!score || typeof score !== "object") return false;
  return ["player", "computer", "draws"].every(
    (k) => Number.isInteger(score[k]) && score[k] >= 0,
  );
}

// Reads the saved preferences from `storage`.
// Returns { difficulty, score }. Any missing or broken part is replaced by its default,
// so the game always starts, even if the stored data was edited or damaged.
export function loadPrefs(storage) {
  // Reading can fail if the browser blocks storage.
  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return defaults();
  }
  if (raw === null || raw === undefined) return defaults();

  // The stored text must be valid JSON.
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return defaults();
  }
  if (!parsed || typeof parsed !== "object") return defaults();

  // Check each part separately, so one bad value does not throw away the other.
  const base = defaults();
  return {
    difficulty: DIFFICULTIES.includes(parsed.difficulty) ? parsed.difficulty : base.difficulty,
    score: isValidScore(parsed.score) ? parsed.score : base.score,
  };
}

// Writes `prefs` ({ difficulty, score }) to `storage` as JSON.
// Returns true when saved, false when the browser refused the write (for example, storage is full).
export function savePrefs(storage, prefs) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}
