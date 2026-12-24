# Obsidian Commutator

A responsive 2D HTML5 Canvas physics-puzzle platformer with 20 stages, touch controls, keyboard controls, level selection, win/lose states, Web Audio sound effects, instant restart, and an Express progress API.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

1. Open a terminal in the `obsidian-commutator` folder.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` on your computer.

For phone testing on the same Wi-Fi, open `http://YOUR-COMPUTER-LAN-IP:3000` on your phone while the server is running. Both devices must be on the same network. For public phone access, deploy the project to a Node.js host that supports persistent storage.

## Controls

- **Desktop:** `A` / `D` or `Left` / `Right` to move; `Space` / `W` / `Up` to jump; `R` to restart; click a commutator contact (`C1`, `C2`, ...) to flip it in order.
- **Phone / Tablet:** use the on-screen left, jump, and right buttons; tap a commutator contact to flip it.
- **UI actions:** Restart, Levels drawer, and Sound toggle are available around the playfield.

## Project structure

- `public/index.html` — game interface
- `public/style.css` — responsive styling
- `public/game.js` — canvas rendering, 60Hz fixed-timestep physics, 20 level layouts, audio, controls, progression
- `server/server.js` — Express API for serving the game and saving progress
- `server/data/progress.json` — created automatically when progress is saved (git-ignored)
- `commands/` — 30 standalone Node.js CLI utility commands for server checks, levels, progress management, and diagnostics

## Commands (`commands/`)

Run any command with `node commands/<script>.js` (no extra packages required):

- `01-health-check.js` — Check `GET /api/health`
- `02-list-levels.js` — List all 20 levels and layout archetypes
- `03-level-info.js <1-20>` — Show detailed specs for a level
- `04-get-progress.js [player]` — Fetch player progress via API or local file
- `05-save-progress.js <player> <unlocked> [completedCsv] [--local]` — Save player progress
- `06-reset-progress.js [player]` — Reset player progress locally
- `07-list-players.js` — List saved players
- `08-export-progress.js [outFile]` — Export `progress.json`
- `09-import-progress.js <inFile>` — Validate and import a progress JSON file
- `10-backup-progress.js` — Create a timestamped backup of `progress.json`
- `11-unlock-level.js <player> <1-20>` — Unlock levels up to a stage locally
- `12-mark-complete.js <player> <1-20>` — Mark a level completed locally
- `13-progress-summary.js [player]` — Show completion percentage and remaining levels
- `14-validate-progress.js` — Validate `progress.json` schema integrity
- `15-check-node-version.js` — Check Node.js version against `>=18`
- `16-check-files.js` — Verify required project files exist
- `17-check-port.js [port]` — Check if the server port is available
- `18-show-lan-url.js [port]` — Show LAN IPv4 URLs for phone testing
- `19-show-controls.js` — Print keyboard and touch controls
- `20-show-api-routes.js` — List Express API routes
- `21-show-physics.js` — Extract physics constants from `public/game.js`
- `22-check-syntax.js` — Run `node --check` on server and game JS
- `23-wind-table.js` — Print wind strength across levels 1–20
- `24-rotor-levels.js` — List levels with oscillating arc rotors
- `25-switch-node-matrix.js` — Print switch and energy node counts per level
- `26-count-lines.js` — Count lines in `public/`, `server/`, and `commands/`
- `27-package-info.js` — Print metadata from `package.json`
- `28-clear-logs.js` — Remove `*.log` files from the project root
- `29-project-tree.js` — Print a clean directory tree
- `30-list-commands.js` — List all commands in `commands/`

## API

- `GET /api/health` — server health check
- `GET /api/progress/:player` — retrieve stored player progress
- `POST /api/progress/:player` — save unlocked level and completed level list

## GitHub

Create an empty GitHub repository, then inside the `obsidian-commutator` folder run:

```bash
git init
git add .
git commit -m "Build Obsidian Commutator game"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the example URL with your own GitHub repository URL.

## Notes

Progress is saved both to `localStorage` and to `server/data/progress.json` via the Express backend. On hosting platforms with ephemeral filesystems, configure persistent storage or a database before publishing.
