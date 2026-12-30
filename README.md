# Emberwick

Emberwick is a cooperative 3D adventure game with small puzzles, played in the web browser over a home network. It is made for a family: one child aged 5 and one to three parents, each on their own computer or tablet.

> The magic Lamp in a lighthouse school is falling asleep, and a little girl who can see the shy fog creatures leads her parents up the tower to wake it.

**Status:** the game is built and in `game/`. How to start it is in [`game/README.md`](game/README.md), and what has not been checked yet is in [`game/REPORT.md`](game/REPORT.md).

![Design of the first chapter, the dormitory](designs/en/03-dormitory.jpg)

## The idea

The child sees things that the parents can't. The parents can do things that the child can't. They have to talk to each other.

| | Little helper | Lighthouse keeper |
|---|---|---|
| Played by | The child, one per game | Parents, one to three per game |
| Character | A small girl in a yellow coat and red boots, named Ula by default | Juno, Milo, Ada or Theo |
| Special ability | Sees and hears the fog creatures and their hints | Casts spells: Light, Move and Freeze |
| Controls | Walk and one big button | Walk, and the mouse for spells |
| Needs to read? | Never | Yes |

Players can join, leave or reconnect at any moment, and the game can be finished with any number of them.

## The story

Emberwick is a school of magic inside a tall striped lighthouse. Its Lamp shines over the fog so that the **foglings**, shy round creatures made of fog, can find their way home. Most adults can't see them.

On the family's first night, someone leaves a wet green mitten on a pillow. The child follows glowing footprints and meets **Puff**, a fogling who says that the Lamp is falling asleep and needs five little lights. While collecting them, the family learns about **Nell**, a girl who got lost in the fog, and meets her worried big brother **Ivo**. The story ends with the two back together, the Lamp awake, and cake.

## Chapters

The game has five chapters of 10 to 15 minutes each, saved after every one, followed by a party with free play.

| Chapter | Place | What the family does |
|---|---|---|
| 1. The green mitten | Dormitory | Follow glowing footprints, light dark lanterns and meet Puff |
| 2 | Staircase | Mend the gaps in the floor: the child tells the parents which piece fits |
| 3 | Library | The sea has come in: the child finds paper moths, the parents freeze the water into a path |
| 4 | Music room | The parents hold the wheels while the child repeats a song on the bells |
| 5 | Lamp room | Reunite Nell and Ivo and wake the Lamp together |

## Gentle by design

- Nobody can lose. There are no enemies, timers, points or "game over".
- Nobody can fall or get stuck.
- A wrong answer is funny, never bad.
- The child never needs to read.
- Puff shows what to do next when the players are stuck.
- Nothing is scary, flashing or suddenly loud.

## Languages

Lithuanian and English. Each player chooses their own.

## Technology

- Node.js server that runs the game rules, with WebSockets between the players
- Three.js client in plain JavaScript, without a framework
- Sounds and music made in the browser, with no audio files required

One server on the home network runs one family game. Players install nothing, there are no accounts, and the game is not meant to be opened to the internet.

## What is in this repository

| Path | Contents |
|---|---|
| `game/` | The game itself |
| `GAME_SPEC.md` | The whole game: story, puzzles, rooms, controls, network and tests |
| `designs/` | Ten screens in English and Lithuanian, their HTML versions and the scene art |
| `game-content/` | All game texts in both languages, and the fonts |
| `reference/` | The 3D code that made the design pictures |
| `docs/` | Project documentation |
