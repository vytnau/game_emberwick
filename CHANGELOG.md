# Changelog

## [0.3.1] - 2026-12-31

### Fixed
- Less graphics memory: one smoothed picture buffer instead of two, a cap on the pixels drawn on dense screens, and rooms give their memory back when left.
- Less work for the browser: at most 60 pictures a second, moving shadows redrawn every other picture, ambient shadows worked out at half size, and no repeated label or sound updates when nothing changes.
- Low quality now draws at most 1600×900 pixels and keeps one shadow, as the game specification asks.
- A new chapter tries one quality step better, instead of jumping back to the best and stuttering again. Coming back to the same chapter keeps the step.
- A change of quality no longer leaves shadows of people or moving things on the floor.
- The title and map screens let go of the room that was left.
- A zoomed-out browser no longer draws more pixels on a lower quality step.

## [0.3.0] - 2026-12-31

### Added
- "Main menu" button on the pause screen. The game is kept, and the character is free to be picked again.

## [0.2.0] - 2026-12-30

### Added
- The Emberwick game in `game/`: five chapters and a party, for one helper and keepers on the home network.
- Lithuanian and English, touch, mouse and keyboard controls, generated sounds and music.
- Docker image, Compose file, `scripts/deploy.sh` and a systemd unit.

## [0.1.1] - 2026-12-30

### Changed
- README now describes what the project is. The build instructions were removed from it.

## [0.1.0] - 2026-12-30

### Added
- Claude instructions, project documentation skeleton and PR template.
