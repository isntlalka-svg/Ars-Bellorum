# Ars Bellorum

A mobile-first chess position assistant for GitHub Pages.

## Files
- `index.html`, `style.css`, `app.js`: interface and game logic.
- `engine-worker.js`: loads the single-threaded Stockfish 19 Lite browser engine from a CDN, with a second CDN as fallback.
- `sw.js`: versioned service worker cache.
- `manifest.webmanifest`: Add to Home Screen metadata.

## How it works
The user chooses a side and records the opponent's moves on the board (or as SAN/UCI notation). Stockfish analyzes the user's turn. CHAOS and DECEPTION reorder a limited set of Stockfish MultiPV candidate moves using tactical heuristics; they do not replace the engine's search and are intentionally practical/style filters rather than guarantees.

Opening names are recognized automatically from the SAN move sequence.

## Publishing
Place all files in the repository root and enable GitHub Pages from `main` / `/(root)`.

See `THIRD-PARTY.md` for third-party notices.
