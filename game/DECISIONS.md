# Decisions

Choices made where `GAME_SPEC.md` was silent or open. Each one picks what works best for a five-year-old who can't read.

## Rules
- **Walkable radius** means where a character's centre may be. Furniture blocks are grown by the character's radius.
- **Library shore step:** one extra walkable circle joins the floor to the first ice stone (at -2.06, 4.29). Without it the two only overlap by 5 cm and a child would bump into water.
- **A line can be skipped after 0.8 s**, so button mashing doesn't swallow a line before it is heard.
- **A chapter's last lines always finish** before the map appears, even if someone already stands at the exit.
- **The hatch and exits count after 3 s** (5 s at the staircase door), for the same reason.
- **No keeper, chapter 1:** the lanterns light themselves (Puff is still hiding in the story).
- **No keeper, chapter 4:** both wheels are held for the helper; Puff and a second fogling stand in.
- **No keeper, chapter 2:** Puff moves the right piece 2 s after she presses the button, or after 10 s if she never does.
- **No helper:** keepers do the helper's part by clicking the thing (moth, bell, peach fogling, light holder). Their character walks there first, except for bells.
- **Chapter 5, lights:** the counter shows 4 lights until Ivo gives the fifth; the basket holds all five.
- **Secrets and the 40 s glow:** after 40 s without progress the glow shows the next thing to everyone, even a hidden moth. Section 3 ("always show what to do next") wins over secrecy.
- **A disconnected player's character** stays asleep. Someone else may pick it; it then wakes for them.
- **A late joiner** appears beside the helper, so nobody is left behind a gap or across the water.

## Network
- **A token is remembered only while the server runs.** After a restart the browser picks its character again by itself.
- **The same token in a second tab** takes over; the first tab is closed with code 4000.
- **A message over 4 KB** closes that one connection; 1–4 KB is ignored.
- **Start from the beginning / Play again** also gets a new random seed.

## 3D

- Figures are skinned meshes with rigid joints, built from the reference shapes: about four draw calls a person.
- Static parts of a room are merged per material after the room is built; glows and fog are drawn by one batched sprite layer.
- While only Puff's ears show (chapter 1), Puff is drawn behind the red trunk, although the rules keep the hiding spot beside it.
- Players appear facing the camera. A player who joins late appears left or right of the helper.

## Interface

- The title and choosing screens use the pictures from `designs/art` as they are, instead of live 3D rooms. They look exactly like the design and cost nothing on a slow laptop.
- Menu screens are one 1920 × 1080 page that always fits the window whole; on other shapes the same picture, blurred, fills the sides. Controls grow to at least 64 px.
- The version label sits in the bottom left corner of every screen, where no control is.
- At the party a keeper's spell button or key casts at once into the air (fireworks, snow, swinging flags); Space still dances, waves or blows candles.
- Keyboard keepers use Space or Enter: the chosen spell goes to the nearest thing that wants a spell.

## Rooms compared with the designs

Each room was compared with its picture twice, at 1920 × 1080 and also at 1024 × 768.

| Room | Fixed | Still different |
|---|---|---|
| Dormitory | Characters and unlit lanterns were too dim or looked lit; halo rings were hidden under the rug | Fewer small objects and fur tufts |
| Staircase | Too dark; exposure raised | Still a little darker than the picture; the floor pieces are flat colours with a sign |
| Library | Foglings walked in from the middle of the water | Water and ice are simpler; shy moths only shine when they peek |
| Music room | Foglings started in the wrong place | A rug under the start spot |
| Lamp room | A hard edge across the floor (a glow cut by the floor); party light washed everything out; Nell and Ivo stood in one spot | The party is still brighter near the lamp than in the picture |

- **Name labels** of characters standing still hide after 8 s, so a screenshot taken later shows none.
- **Low quality** uses plain boxes and fewer sides on round things, to stay under 200 000 triangles.
