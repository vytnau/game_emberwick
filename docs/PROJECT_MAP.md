# Project map

| Path | Purpose |
|------|---------|
| `CLAUDE.md`, `GAME_SPEC.md` | Rules Claude follows, and the whole game |
| `VERSION` | Version number shown in the UI |
| `CHANGELOG.md` | What changed in each version |
| `.env.example` | Every configuration variable |
| `docker-compose.yml`, `.dockerignore` | Running and testing in Docker |
| `scripts/deploy.sh` | Update the home server from `main` |
| `designs/`, `reference/`, `game-content/` | Pictures, reference 3D code and texts the game was built from |
| `docs/` | Architecture, features, decisions |
| `.github/pull_request_template.md` | PR description layout |
| `game/` | The game |

## Inside `game/`

| Path | Purpose |
|------|---------|
| `server/` | HTTP and WebSocket server (`index.js`), the one game room, saving, voice file list, test hook |
| `shared/sim/` | All game rules, with no I/O; `chapters/c1.js`–`c5.js` |
| `shared/layout/rooms.js` | Room measurements and where one can walk |
| `shared/protocol.js` | Messages between browser and server |
| `client/main.js` | Browser entry: screens, input, frame loop |
| `client/world/` | 3D drawing kit, renderer and its pixel and frame budget, characters, effects |
| `client/rooms/` | One file per room |
| `client/actors/` | Players and Puff, and their movement animations |
| `client/ui/` | Menus, in-game controls, story book |
| `client/audio/`, `client/voice.js` | Generated sounds and music, spoken lines |
| `content/` | Texts in Lithuanian and English, line list, fonts |
| `voice/` | The family's own recordings |
| `test/unit/`, `test/e2e/` | Tests (rules, server and picture budget; real browsers, also memory and idle work) |
| `Dockerfile`, `emberwick.service`, `build.js` | Image, systemd unit, browser build |
| `README.md`, `REPORT.md`, `PROGRESS.md`, `DECISIONS.md`, `BLOCKERS.md` | Running it, and the record of the work |

## Commands

From the repository root:

| Task | Command |
|------|---------|
| Run | `docker compose up --build` (then open port 8080) |
| Test | `docker compose run --rm --build test` |
| Update the server | `scripts/deploy.sh` |

In `game/`, without Docker: `npm install`, `npm run build`, `npm start`, `npm test`.
