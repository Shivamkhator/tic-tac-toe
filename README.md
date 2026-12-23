# Tic-Tac-Toe vs Computer

Play Tic-Tac-Toe against the computer and try to beat it. Choose Easy, Medium or Hard. Your score (wins, losses, draws) and difficulty are saved in your browser.

## Play

Run the build, then open `dist/index.html` directly in your browser (double-click it in the file explorer):

```
bun run build
```

`dist/index.html` is a single self-contained file with the CSS and JavaScript inlined. Re-run the build after any change to the source.

The source `index.html` loads the ES modules in `js/` and needs a static server (browsers block modules from `file://`). It is used for development only.

## Tests

```
bun test
```

Tests use Bun's built-in runner. The test cases are listed in [docs/test-cases.md](docs/test-cases.md).

## Structure

- `js/game.js`: board rules (pure)
- `js/ai.js`: computer opponent (Easy, Medium, Hard)
- `js/score.js`: session score (pure)
- `js/storage.js`: saves difficulty and score
- `js/ui.js`, `js/main.js`: DOM and wiring
- `tests/`: unit tests
