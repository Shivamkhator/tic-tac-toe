# Test Case Catalogue: Tic-Tac-Toe vs Computer

Written before any implementation. Each case has an ID that appears in the test name, so a failing test points straight back here.

Runner: `bun test` (Bun built-in runner, `bun:test`). Scope: unit tests on pure logic only (per the approved Test phase). UI is covered by a manual checklist in the Test phase.

## Board rules (`tests/game.test.js`, module `js/game.js`)

| ID | Case | Expected |
|---|---|---|
| G01 | `createBoard()` | 9 cells, all `null` |
| G02 | `WIN_LINES` | 8 unique lines: 3 rows, 3 columns, 2 diagonals |
| G03 | Each of the 8 lines, for X and for O | `getWinner` returns that mark and that line |
| G04 | Empty board | `getWinner` returns `null` |
| G05 | Board with no three-in-a-row | `getWinner` returns `null` |
| G06 | Full board, no winner | `isDraw` is `true` |
| G07 | Full board where the last move wins | `isDraw` is `false` |
| G08 | Partly filled board, no winner | `isDraw` is `false` |
| G09 | `availableMoves` | Indices of empty cells, ascending |
| G10 | `applyMove` on a valid cell | Mark placed, turn switches, new object returned, input state not mutated |
| G11 | `applyMove` on an occupied cell | Throws |
| G12 | `applyMove` with -1, 9, 1.5, `'a'`, `undefined` | Throws |
| G13 | `applyMove` after the game is over | Throws |
| G14 | Move completes a line | `status` `'won'`, `winner` set, `winningLine` set |
| G15 | Move fills the board, no line | `status` `'draw'`, `winner` `null` |
| G16 | `nextMark` | `X` to `O`, `O` to `X`; any other value throws |
| G17 | `nextStarter` | Alternates: `X` to `O`, `O` to `X` |
| G18 | `createGameState()` | Starts `'playing'`, empty board, first mark `X` by default; accepts `'O'` |

## Computer opponent (`tests/ai.test.js`, module `js/ai.js`)

| ID | Case | Expected |
|---|---|---|
| A01 | Easy, 200 random legal positions | Returns an empty cell |
| A02 | Medium, AI can win now | Takes the winning cell |
| A03 | Medium, no win but opponent threatens | Blocks the threat |
| A04 | Medium, both a win and a block are available | Takes the win |
| A05 | Medium, no win or threat | Returns an empty cell |
| A06 | Hard, AI can win now (no mistake roll) | Takes the winning cell |
| A07 | Hard, opponent threatens (no mistake roll) | Blocks the threat |
| A08 | Hard, mistake roll below 5% in a position with a win and losing alternatives | Returns a non-winning cell |
| A09 | Hard, mistake roll at or above 5% | Same move every time (deterministic minimax) |
| A10 | `HARD_MISTAKE_RATE` | Equals `0.05` |
| A11 | Full games, Hard as O vs random X, no mistakes | AI never loses (1000 games, both starters) |
| A12 | Full games, Hard as X vs random O, no mistakes | AI never loses (1000 games) |
| A13 | Full games, Hard vs Hard, no mistakes | Always a draw |
| A14 | Full games, Hard (real 5% errors) vs random | Hard loses fewer than 5% of 1000 games |
| A15 | Full games, Easy as O vs random X | Easy loses at least 10% of games (proves Easy is beatable) |
| A16 | No moves left, or game already over | Throws |
| A17 | Unknown difficulty, e.g. `'impossible'` | Throws |
| A18 | `aiMark` not `X` or `O` | Throws |
| A19 | Input board is not mutated | Board equal before and after |
| A20 | Medium and Hard never return an occupied cell (200 random positions each) | Returned index always empty |

## Score (`tests/score.test.js`, module `js/score.js`)

| ID | Case | Expected |
|---|---|---|
| S01 | `createScore()` | `{ player: 0, computer: 0, draws: 0 }` |
| S02 | `recordResult('player')` | `player` +1 |
| S03 | `recordResult('computer')` | `computer` +1 |
| S04 | `recordResult('draw')` | `draws` +1 |
| S05 | `recordResult('other')` | Throws |
| S06 | `recordResult` | Returns a new object; input not mutated |

## Persistence (`tests/storage.test.js`, module `js/storage.js`)

| ID | Case | Expected |
|---|---|---|
| P01 | Nothing stored | `loadPrefs` returns defaults: `difficulty` `'medium'`, zero score |
| P02 | `savePrefs` then `loadPrefs` | Round-trip returns the same values |
| P03 | Stored value is not valid JSON | Defaults returned, no throw |
| P04 | Stored difficulty is unknown | Difficulty falls back to `'medium'`, score kept |
| P05 | Stored score has wrong shape or negative counts | Score falls back to zeros |
| P06 | Storage `getItem` throws | Defaults returned, no throw |
| P07 | Storage `setItem` throws | `savePrefs` returns `false`, no throw |

## Exit criteria for Build

- Every case above has a passing test.
- `bun test` exits 0 with no skipped tests.
- Any change to the approach that alters a case is recorded here first.
