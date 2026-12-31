# Report

Version 0.2.0.

## What works

- The whole story: five chapters and the party, for one little helper and keepers, in Lithuanian and English.
- Three browsers at once play from the title screen to the party with real clicks and keys.
- Joining, leaving, coming back, saving, starting again.
- Touch, mouse and keyboard.
- Generated sounds and music; recorded voice files, the browser's voice, or text.
- Help after 20 s and a glow after 40 s, fog between places, reduced motion, automatic quality.
- Every room is inside the draw call and triangle limits, high and low.
- Docker Compose builds and runs the game; the container reports healthy.

## Test results

The whole suite passed twice in a row on the same code:

1. In Docker (`docker compose run --rm --build test`): 33 unit and server tests, 9 browser tests, no failures.
2. A fresh copy of `game/` alone (`npm ci`, then `npm test`): 33 and 9, no failures.

The build machine reaches package registries through its own proxy, so the Docker run used a copy with that proxy's certificate added. The repository's Dockerfile was not changed for it.

## Not checked

These need real devices or your server, which the build machine does not have:

- **Frame rate.** The test machine has no graphics card. Only draw calls and triangles were measured.
- **Real phones and tablets, Firefox and Safari.** Only Chromium was used, with phone and tablet screen sizes.
- **Sound by ear.** The tests check that sounds are asked for and that none is set louder than the limit. Nobody has listened to them.
- **A Lithuanian browser voice.** Whether your devices have one is unknown. Without it the text is shown, or record your own (see `README.md`).
- **The home server.** `scripts/deploy.sh` and `emberwick.service` have not been run there.
- **A five-year-old.** Play the first chapter yourselves before showing it to her.

## Simpler than the designs or the spec

- The title and choosing screens show the design pictures, not live 3D.
- The rooms have less fine detail than the pictures (see `DECISIONS.md`).
- Low quality uses plain boxes.
- Dances move at the party tune's tempo but are not locked to its beat.
