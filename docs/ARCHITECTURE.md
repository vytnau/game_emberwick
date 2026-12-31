# Architecture

## Overview

One Node.js server holds the only true state of one family game and sends it to up to several browsers on the home network. The browsers draw 3D rooms with three.js and send what the player wants to do. See `decisions/0001-tech-stack.md`.

## Components

| Component | Responsibility | Code location |
|-----------|----------------|---------------|
| Rules | Pure functions: state + inputs + time → state and events; also what each player may see | `game/shared/sim/` |
| Layout | Room sizes, walkable areas, collision (used by server and browser) | `game/shared/layout/` |
| Server | Static files, WebSocket, game clock, saving | `game/server/` |
| Client | Screens, input, own-movement prediction | `game/client/` |
| 3D | Rooms, characters, effects, automatic quality | `game/client/world/`, `rooms/`, `actors/` |
| Sound | Web Audio sounds and music; recorded, browser or text speech | `game/client/audio/`, `voice.js` |

## Data flow

```mermaid
flowchart LR
  subgraph Browser
    I[input] --> N[net.js]
    N --> S[state copy] --> W[3D world and HUD]
    S --> A[sound and voice]
  end
  subgraph Server
    R[room.js] --> G[shared/sim]
    R --> D[(data/ save file)]
  end
  N -- what the player does --> R
  R -- state changes and events --> N
```

The server is authoritative. The browser predicts only its own walking and smooths everyone else's. Secrets (moths, the note to ring, the sign Puff shows) are sent only to the little helper, or to everyone when there is none.

## Deployment

Docker Compose on the owner's local server. Images are built there and not pushed to any registry. Saves live in the `emberwick-data` volume.

## External services

None. A browser asks nothing from any address but the game server.
