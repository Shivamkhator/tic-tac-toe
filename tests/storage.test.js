import { describe, expect, test } from "bun:test";
import { loadPrefs, savePrefs, STORAGE_KEY } from "../js/storage.js";

// Minimal in-memory stand-in for window.localStorage.
function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    },
    data,
  };
}

const DEFAULTS = { difficulty: "medium", score: { player: 0, computer: 0, draws: 0 } };

describe("persistence", () => {
  test("P01 nothing stored returns defaults", () => {
    expect(loadPrefs(memoryStorage())).toEqual(DEFAULTS);
  });

  test("P02 save then load round-trips", () => {
    const store = memoryStorage();
    const prefs = { difficulty: "hard", score: { player: 2, computer: 1, draws: 3 } };
    expect(savePrefs(store, prefs)).toBe(true);
    expect(loadPrefs(store)).toEqual(prefs);
  });

  test("P03 invalid JSON returns defaults without throwing", () => {
    const store = memoryStorage({ [STORAGE_KEY]: "{not json" });
    expect(loadPrefs(store)).toEqual(DEFAULTS);
  });

  test("P04 unknown stored difficulty falls back to medium and keeps the score", () => {
    const store = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ difficulty: "impossible", score: { player: 4, computer: 0, draws: 0 } }),
    });
    expect(loadPrefs(store)).toEqual({ difficulty: "medium", score: { player: 4, computer: 0, draws: 0 } });
  });

  test("P05 bad score shape or negative counts fall back to zeros", () => {
    const badShape = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ difficulty: "easy", score: "nope" }) });
    expect(loadPrefs(badShape)).toEqual({ difficulty: "easy", score: { player: 0, computer: 0, draws: 0 } });
    const negative = memoryStorage({
      [STORAGE_KEY]: JSON.stringify({ difficulty: "easy", score: { player: -1, computer: 0, draws: 0 } }),
    });
    expect(loadPrefs(negative)).toEqual({ difficulty: "easy", score: { player: 0, computer: 0, draws: 0 } });
  });

  test("P06 getItem throwing returns defaults without throwing", () => {
    const store = {
      getItem: () => {
        throw new Error("storage disabled");
      },
      setItem: () => {},
    };
    expect(loadPrefs(store)).toEqual(DEFAULTS);
  });

  test("P07 setItem throwing makes savePrefs return false without throwing", () => {
    const store = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota exceeded");
      },
    };
    expect(savePrefs(store, DEFAULTS)).toBe(false);
  });
});
