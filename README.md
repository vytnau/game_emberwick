# Emberwick: start here

This folder has everything Claude Code needs to build the game without your help.

## Before you start

You need Node.js 20 or newer, git, and Claude Code on the computer that will do the work. The computer needs internet access while the game is being built, because Claude Code downloads the packages it uses. The finished game itself works without internet.

For a run without supervision, the safest place is a separate virtual machine or container with only this folder in it, and a normal user account (not root).

## Start the build

Open a terminal in this folder and run:

```bash
claude -p "Read CLAUDE.md and GAME_SPEC.md in full. Then build the complete game, milestones M0 to M8, without asking me anything. Stop only when GAME_SPEC.md section 14 says that the game is finished." \
  --permission-mode auto --permission-prompts none | tee build.log
```

- `-p` runs Claude Code without a conversation.
- `--permission-mode auto` lets a safety check review the actions instead of you.
- `--permission-prompts none` refuses anything that would still need your answer, so the work never waits for you. It needs Claude Code 2.1.259 or newer (`claude --version`).

Official guides: https://code.claude.com/docs/en/headless and https://code.claude.com/docs/en/permission-modes

## If it stops early

This is a big job, and it can stop before the end, for example at a usage limit. Nothing is lost, because the progress is written down after each part. Continue with:

```bash
claude -p "Read CLAUDE.md and game/PROGRESS.md. Continue from the next unfinished milestone until the game is finished. Don't ask me anything." \
  --continue --permission-mode auto --permission-prompts none | tee -a build.log
```

## When it's finished

1. Read `game/REPORT.md`. It says what works and what doesn't.
2. Look at `game/DECISIONS.md` and `game/BLOCKERS.md` for choices it made and problems it met.
3. Follow `game/README.md` to start the game on your server.
4. Play the first chapter with your wife before you show it to your daughter.

## Easy things to change before you start

| What | Where |
|---|---|
| The little helper's default name (now Ula) | `game-content/strings.*.json`, `name.helper` |
| The name of the fogling (now Puff, Pūkis) | Both string files, in every line that has it, and the line table in `GAME_SPEC.md` |
| Her coat, hair, and eye color | `reference/src/family.js`, the function `ula` |
| The port (now 8080) | `GAME_SPEC.md`, section 13 |

Don't rename the ids on the left side of the string files.

## What's inside

- `CLAUDE.md`: rules for Claude Code. It reads this file by itself
- `GAME_SPEC.md`: the whole game: story, puzzles, rooms, controls, network, tests
- `designs/en` and `designs/lt`: ten screens in each language
- `designs/html`: the same screens with exact sizes
- `designs/art`: the scenes without buttons and text
- `game-content`: all texts in Lithuanian and English, and the fonts
- `reference`: the 3D code that made the pictures
