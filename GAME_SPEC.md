# Emberwick: game specification

Version 1.0. This document is complete: everything needed to build the game is here or in the files it points to. If this document and another file disagree, this document wins.

**Contents:** 1 The game in short · 2 Players and roles · 3 Rules that protect the fun · 4 Story · 5 Game flow · 6 The five chapters · 7 Controls and camera · 8 Look: characters, rooms, effects · 9 Interface · 10 Sound and voice · 11 Languages · 12 Technology · 13 Network and saving · 14 Milestones and checks · 15 Running it at home · 16 Not in this version

---

## 1. The game in short

- **Name:** Emberwick (the same in both languages)
- **Kind:** cooperative adventure with small puzzles, seen from above at an angle, in 3D
- **Players:** 1 to 4 at the same time, each on their own computer or tablet. The main case is **three: one child aged 5 and two parents**
- **Length:** 5 chapters of 10 to 15 minutes. The game saves after each one
- **Where:** in the web browser. One machine on the home network runs the server. Nothing is installed on the players' devices
- **Mood:** cozy, magical, a little mysterious, never scary

**One-sentence pitch:** the magic Lamp in a lighthouse school is falling asleep, and a little girl who can see the shy fog creatures leads her parents up the tower to wake it.

**The idea that makes it work:** the child sees things that the parents can't. The parents can do things that the child can't. They have to talk to each other.

## 2. Players and roles

| | Little helper | Lighthouse keeper |
|---|---|---|
| Who | The child. One per game | Parents. One to three per game |
| Character | A small girl in a yellow coat with red boots, default name Ula | Juno, Milo, Ada, or Theo |
| Special ability | Sees and hears the foglings and their hints | Spells: Light, Move, Freeze |
| Controls | Walk, plus one big button | Walk, plus mouse for spells |
| Reads text? | **Never needed** | Yes |

- Each character can be used by one player at a time. A character in use is grey on the selection screen with the text `ui.taken`.
- Players may type their own name, 1 to 12 characters. The default is the character's name.
- **Players can join, leave, or reconnect at any moment.** The game never stops because of it.

### When a role is missing

The game must always be possible to finish, with any number of players.

- **No helper:** all keepers see everything that the helper would see.
- **No keeper:** Puff does the keepers' work. Two seconds after the helper does her part, Puff hops to the right object and casts the right spell.
- **Fewer keepers than a puzzle needs:** Puff takes the free place. He holds the second wheel in chapter 4, for example.

Check this on every game tick from the list of connected players, not only at the start.

## 3. Rules that protect the fun

These rules matter more than any feature. Test each of them.

1. **Nobody can lose.** No lives, no enemies, no timers, no points, no "game over."
2. **Nobody can fall or get stuck.** Gaps and water have invisible walls until they are safe. If a character is somewhere impossible, move it to the nearest safe spot within 1 second.
3. **A wrong answer is funny, never bad.** Play a silly "boing," wobble the object, and let them try again. No red crosses, no angry sounds.
4. **The child never needs to read.** Every line for her is spoken or has a picture that says the same thing, and the keepers' screens show her line too so that a parent can read it aloud.
5. **Always show what to do next.** After 20 seconds without progress, Puff hops to the next useful thing, waves, and says `idle.1`, `idle.2`, or `idle.3` in turn. After 40 seconds, that thing also glows softly on everyone's screen. Repeat every 20 seconds.
6. **Nothing scary.** No sudden loud sounds, no darkness covering the whole screen, no threatening faces. Dark places still show the floor and furniture clearly.
7. **Be gentle on the eyes and ears.** Nothing flashes more than 2 times per second. The loudest sound is at most 12 dB above the music. When the browser asks for reduced motion, turn off camera sway, confetti spin, and screen shake.
8. **Cooperation without pushing.** If one player waits, the others can take their time.

## 4. Story

### The world

Emberwick is a school of magic inside a tall striped lighthouse. Its Lamp shines over the fog so that the **foglings** can find their way home. Foglings (Lithuanian: *rūkučiai*, one is a *rūkutis*) are shy, round, fluffy creatures made of fog. Most adults can't see them. Every night the floors of the tower change places, so nobody ever knows what's upstairs.

### What happens

1. On the family's first night, someone leaves a wet green mitten on a pillow.
2. The child follows glowing footprints and meets **Puff** (*Pūkis*), a fogling. Puff says that the Lamp is falling asleep and needs five little lights.
3. In the library, the family learns about **Nell** (*Nelė*), a girl who followed a fogling into the fog and can't find her way home. The mitten is hers.
4. Behind the humming door they find Nell, safe among her fogling friends.
5. In the Lamp room they meet her big brother **Ivo** (*Ivas*). He left the mitten because he hoped they would find her. Nell and Ivo hug, everyone wakes the Lamp together, and the foglings find their way home. There is cake.

### Characters

| Character | Personality | Movement |
|---|---|---|
| **Little helper** | Curious and brave | Quick little steps, skips when she runs, big wave |
| **Keepers** | Kind and a bit clumsy | Calm walk, coat swings |
| **Puff** | Shy, then very loyal. Giggles a lot | Hops, squashes when he lands, ears wobble |
| **Nell** | Cheerful dreamer who hums | Sways while she hums, waves with her mittened hand |
| **Ivo** | Quiet and worried, then happy | Sits with his head down at first. After the hug he stands tall |
| **Foglings** | Sleepy, giggly, curious | Same as Puff. Peach sleeps, butter peeks, sky copies others, rose is the smallest |

### All spoken lines

The final texts are in `game-content/strings.en.json` and `game-content/strings.lt.json`, under the same ids. "Shown to" says whose screen shows the line big. Lines for the helper also appear small on the keepers' screens.

| Id | Who | Shown to | English | Lithuanian |
|---|---|---|---|---|
| `c1.intro` | Storyteller | everyone | It’s your first night at Emberwick, the lighthouse school. Something green is lying on a pillow. | Tai jūsų pirmoji naktis Emberwick švyturio mokykloje. Ant pagalvės guli kažkas žalio. |
| `c1.mitten` | Storyteller | everyone | A little green mitten! It’s wet. Whose is it? | Maža žalia pirštinė! Ji šlapia. Kieno ji? |
| `c1.prints` | Storyteller | helper | Look, glowing footprints! Step on them. | Žiūrėk, šviečiančios pėdutės! Lipk ant jų. |
| `c1.dark` | Storyteller | keepers | It’s dark here. Light the lanterns along the way. | Čia tamsu. Uždekite žibintus palei kelią. |
| `c1.giggle` | Storyteller | everyone | Hee hee! Someone is hiding behind the trunk. | Chi chi! Už skrynios kažkas slepiasi. |
| `c1.wave` | Storyteller | helper | Wave and say hello! | Pamojuok ir pasisveikink! |
| `c1.puff` | Puff | everyone | I’m Puff. I’m a fogling. Our Lamp is falling asleep. Will you help me wake it? | Aš – Pūkis. Aš esu rūkutis. Mūsų Lempa užmiega. Ar padėsite man ją pažadinti? |
| `c1.light` | Storyteller | everyone | You found the first little light! | Radote pirmąją švieselę! |
| `c1.exit` | Puff | everyone | The hatch is open. Let’s go! | Liukas atidarytas. Keliaujame! |
| `c2.intro` | Storyteller | everyone | Oh! There are gaps in the floor. The pieces are hanging on ropes. | Oi! Grindyse yra tarpų. Trūkstamos dalys kabo ant virvių. |
| `c2.child` | Storyteller | helper | Puff is showing you a picture. Tell the others which piece it is! | Pūkis rodo tau paveikslėlį. Pasakyk kitiems, kuri tai dalis! |
| `c2.keeper` | Storyteller | keepers | Ask your little helper which piece comes next. | Paklauskite mažosios pagalbininkės, kurios dalies reikia. |
| `c2.yes` | Puff | everyone | Yes! It fits! | Taip! Tinka! |
| `c2.no` | Puff | everyone | Boing! Not that one. Try another. | Boing! Ne ta. Bandykite kitą. |
| `c2.sleeper` | Storyteller | everyone | Shh. A fogling is asleep here. Wake it gently. | Ššš. Čia miega rūkutis. Pažadinkite jį švelniai. |
| `c2.peach` | Peach fogling | everyone | Yaaawn. Good morning! This little light is for you. | Aaach... Labas rytas! Ši švieselė – jums. |
| `c2.exit` | Puff | everyone | Two little lights! Let’s go on. | Jau dvi švieselės! Keliaujame toliau. |
| `c3.intro` | Storyteller | everyone | The sea has come into the library! The big book is on the island. | Į biblioteką atėjo jūra! Didžioji knyga guli saloje. |
| `c3.child` | Storyteller | helper | Paper moths are hiding. Find them and touch them. | Popieriniai drugiai slepiasi. Surask juos ir paliesk. |
| `c3.keeper` | Storyteller | keepers | One moth makes one ice stone. Freeze the water! | Vienas drugys – vienas ledo akmuo. Užšaldykite vandenį! |
| `c3.moth` | Puff | everyone | You found one! | Vieną radai! |
| `c3.book` | Storyteller | everyone | This is Nell. She followed a fogling into the fog, and now she can’t find her way home. | Čia Nelė. Ji nusekė paskui rūkutį į rūką ir dabar neranda kelio namo. |
| `c3.book2` | Puff | everyone | The green mitten is hers! Listen. Someone is humming. | Žalia pirštinė – jos! Paklausykite. Kažkas niūniuoja. |
| `c3.light` | Storyteller | everyone | There’s a little light between the pages! | Tarp puslapių – švieselė! |
| `c4.intro` | Storyteller | everyone | Someone is humming behind the door. This door loves music. | Už durų kažkas niūniuoja. Šios durys labai mėgsta muziką. |
| `c4.keeper` | Storyteller | keepers | Hold the wheels so the door can open. | Laikykite ratus, kad durys galėtų atsidaryti. |
| `c4.child` | Storyteller | helper | Listen to Puff. Then ring the same bells. | Paklausyk Pūkio. Tada paskambink tais pačiais varpeliais. |
| `c4.again` | Puff | everyone | Let’s listen one more time. | Paklausykime dar kartą. |
| `c4.good` | Puff | everyone | What a lovely song! | Kokia graži daina! |
| `c4.nell` | Nell | everyone | Hello! I’m Nell. You found my mitten! I want to go home to my brother, Ivo. | Labas! Aš – Nelė. Jūs radote mano pirštinę! Noriu namo, pas savo brolį Ivą. |
| `c4.light` | Nell | everyone | The foglings gave me this little light. Take it with you. | Šią švieselę man padovanojo rūkučiai. Pasiimkite ją. |
| `c5.ivo` | Ivo | everyone | The Lamp is falling asleep, and I can’t wake it alone. | Lempa užmiega, o aš vienas negaliu jos pažadinti. |
| `c5.ivo2` | Ivo | everyone | I left the mitten for you. I hoped you would find my sister. | Tai aš palikau jums pirštinę. Tikėjausi, kad surasite mano sesę. |
| `c5.nell` | Nell | everyone | Ivo! I’m here! | Ivai! Aš čia! |
| `c5.hug` | Ivo | everyone | Nell! You’re home! Here, I saved the last little light. | Nele! Tu namie! Imkite, aš išsaugojau paskutinę švieselę. |
| `c5.keeper` | Storyteller | keepers | Carry the little lights to the Lamp. | Nuneškite švieseles prie Lempos. |
| `c5.child` | Storyteller | helper | Blow gently, and the little light will shine. | Švelniai papūsk, ir švieselė sušvis. |
| `c5.all` | Puff | everyone | Everyone together: good morning, Lamp! | Visi kartu: labas rytas, Lempa! |
| `c5.awake` | Storyteller | everyone | The Lamp is awake! Now every fogling can find the way home. | Lempa pabudo! Dabar kiekvienas rūkutis ras kelią namo. |
| `c5.party` | Puff | everyone | Hooray! Time for cake and dancing! | Valio! Metas tortui ir šokiams! |
| `idle.1` | Puff | everyone | I’m over here! | Aš čia! |
| `idle.2` | Puff | everyone | Shall we look together? | Paieškokime kartu? |
| `idle.3` | Puff | everyone | You’re doing so well. | Jums puikiai sekasi. |

## 5. Game flow

```
Title ──► Who are you? ──► Chapter 1 ──► Map ──► Chapter 2 ──► Map ──► … ──► Chapter 5 ──► Party (free play) ──► Title
```

| Screen | Picture | What it does |
|---|---|---|
| Title | `01-title` | Play (or Continue if there is a saved game), LT/EN switch, Settings. The first click also unlocks sound |
| Who are you? | `02-choose` | Click a character in the 3D picture, type a name, press Start. Nobody waits for the others: each player enters the room when ready |
| Chapter | `03` to `08` | The room with the interface on top |
| Map | `09-map` | The tower with its floors in tonight's order. Finished floors have a flame, the next floor has a gold frame. Any player presses `ui.go`. The game is already saved here |
| Party | `08-lamp-room` | Free play without an end. `ui.again` returns to the title |
| Pause | none, use the style of `09-map` | Opened with Esc or the gear icon. Only for that player. The game goes on for the others |

**Floor order on the map:** the Lamp room is always on top. Shuffle the other four with the saved random seed plus the chapter number, so that every player sees the same tower. Animate the floors sliding to their new places for 1.5 seconds. The chapter order never changes.

## 6. The five chapters

### Coordinates

All rooms are round. The numbers below use the same world as `reference/src/scenes.js`, in meters, with y pointing up.

- Angle `a` is in degrees. 0 is the back wall, and it grows to the right. `x = r · sin(a)`, `z = −r · cos(a)`
- "At (x, z)" means on the floor at that place
- The helper's radius is 0.28, a keeper's is 0.34, and a fogling's is 0.40

Every chapter is a list of **steps**. A step has an id, a condition that ends it, and lines that play when it starts. Only the server moves the game to the next step.

A step with several lines plays them one after another. Players can walk while a line plays. Pressing the button or clicking the line skips to the next one.

---

### Chapter 1: The green mitten (dormitory)

Picture: `03-dormitory`. Reference scene: `f_dorm`. The keepers have the **Light** spell.

**Room:** radius 6.1. Walkable inside radius 5.5, except the furniture:

| Object | Place | Blocks |
|---|---|---|
| Four beds | angles −66, −33, 31, 67 at distance 4.68, pointing to the center | box 1.5 × 2.5 |
| Four trunks | same angles at distance 3.05 | box 0.95 × 0.65 |
| Stove | (−1.0, −5.2) | circle 0.6 |
| Bedside tables | angles 48.5 and −49.5 at distance 5.35 | circle 0.35 |
| Bookshelf, barrels | right and left wall | already outside radius 5.5, or circle 0.45 |
| Hatch (exit) | (−3.0, 1.7) | open only at the end |

The mitten lies on the pillow of the green bed, at (2.84, −4.70), height 0.97.

| Step | What happens | Ends when | Lines |
|---|---|---|---|
| `c1.s1` | Players appear on the rug at (0.1, 1.2), 0.9 apart | 4 s have passed | `c1.intro` |
| `c1.s2` | The mitten glows. Anyone can pick it up. It then shows at the top of the screen for everyone | Mitten picked up | `c1.mitten` |
| `c1.s3` | Seven glowing footprints appear, **only on the helper's screen** (list below). They must be stepped on in order. Each one rings a rising note and lights up more. Three lanterns are dark. Footprints 3, 5, and 7 only wake up when the lantern beside them is lit | All 7 stepped on | `c1.prints`, `c1.dark` |
| `c1.s4` | The trunk at angle −33 shakes and giggles | The helper is within 1.6 of (−2.4, −2.0) | `c1.giggle` |
| `c1.s5` | Puff's ears peek out from behind the trunk | The helper presses the big button (wave) | `c1.wave` |
| `c1.s6` | Puff hops out to (−1.7, −0.9), looks around, and hops once around the helper. From now on, Puff follows her in every chapter | Line finished | `c1.puff` |
| `c1.s7` | A little light floats out of the trunk to the light counter. The hatch opens | Any player is on the hatch, or 15 s have passed | `c1.light`, `c1.exit` |

**Footprints:** (−0.45, −4.9), (−0.3, −4.2), (−0.25, −3.45), (−0.45, −2.7), (−0.8, −2.05), (−1.3, −1.55), (−1.95, −1.25). The helper touches one when she is within 0.55.

**Dark lanterns:** L1 (0.75, −3.9) wakes footprint 3, L2 (0.8, −2.3) wakes footprint 5, L3 (−0.6, −0.4) wakes footprint 7. A keeper lights one by clicking on it with the Light spell from any distance.

**Parents' view:** they see a dark patch on the floor where a sleeping footprint is, with a dark lantern beside it. When the helper steps on a footprint, a small sparkle shows on every screen.

---

### Chapter 2: The color bridge (great staircase)

Pictures: `04-staircase-helper-view`, `05-staircase-keeper-view`. Reference scene: `f_stairs`. New spell for the keepers: **Move**.

**Room:** a ring around a deep well. Walkable between radius 4.25 and 6.5. Players start at the front (angle 180) and go around the right side, over the back, to the left side.

| Part of the ring | Angles |
|---|---|
| Start floor | 99 to 240 (a rope barrier at 235 blocks the short way) |
| **Gap 1** | 69 to 99 |
| Floor | 45 to 69 |
| **Gap 2** | 15 to 45 |
| Floor | −9 to 15 |
| **Gap 3** | −39 to −9 |
| Floor | −63 to −39 |
| **Gap 4** | −93 to −63 |
| End floor with the sleeping fogling at −110 and the exit door at −116 | −120 to −93 |

The reference picture shows one gap. Build all four with the same `ringFloor` helper. The spiral stairs in the well and the four wall doors are decoration.

**The puzzle, once for each gap:**

1. Three round pieces hang on ropes above the well, at (−1.55, 1.3, 0.4), (1.35, 1.75, 1.35), and (0.1, 1.5, −1.3). Each has a color **and** a shape: red circle, yellow star, blue moon, or green heart. For gap 1, only two pieces hang there.
2. **Only the helper sees** Puff's bubble with the picture of the right piece. The bubble stays there. Pressing the big button makes it bounce and Puff squeaks.
3. She tells the parents. A keeper clicks on that piece with the Move spell.
4. **Right:** the piece glides to the gap in 1.6 s, unfolds into a floor piece with a burst of sparkles, and the way is open. **Wrong:** it wobbles, says "boing," and swings back in 1 s.

The right answers are random but never the same twice in a row. The pieces' places are random too.

| Step | Ends when | Lines |
|---|---|---|
| `c2.s1` | 4 s have passed | `c2.intro` |
| `c2.s2` to `c2.s5` | The gap is closed **and** at least one player is past it. The next bubble appears at once | first time: `c2.child`, `c2.keeper`; on success `c2.yes`; on a mistake `c2.no` |
| `c2.s6` | The helper presses the button within 1.5 of the sleeping peach fogling | `c2.sleeper` |
| `c2.s7` | The peach fogling yawns, stretches, and gives the second light. Then any player is at the exit door, or 15 s have passed | `c2.peach`, `c2.exit` |

If a player is left behind when others reach the end, nothing happens to them. All gaps stay closed after they are solved, so they can walk.

---

### Chapter 3: The shy paper moths (library)

Picture: `06-library`. Reference scene: `f_library`. New spell for the keepers: **Freeze**.

**Room:** a ring of floor around a pool. Walkable between radius 4.95 and 6.3. The pool has radius 4.55, with an island at (0.7, −1.6), radius 1.0. The water is an invisible wall except on ice stones and the island. The shore edge has a wooden rim, so players step down to the ice (height −0.26).

**Ice stones:** S0 (−1.9, 3.95) is frozen from the start, as an example. S1 (−1.3, 3.1), S2 (−0.7, 2.2), S3 (−0.2, 1.5), S4 (0.2, 0.8), S5 (0.5, 0.1), S6 (0.65, −0.45). Each has radius 0.62 for walking.

**Moths:** six paper moths hide in six random places out of these eight: angles −150, −100, −60, −25, 25, 60, 100, 150 at radius 5.9, between 0.5 and 1.3 high, half behind a book, a lantern, or a barrel.

1. **Only the helper sees** the moth's glimmer, and she hears soft paper fluttering that gets louder as she comes closer. Each moth peeks out for 1 s every 5 s.
2. She walks to within 0.9 and presses the button. The moth flies in a spiral to the closest hanging lantern and drops one **cold star**, which everyone sees.
3. Each cold star lets a keeper freeze the next stone. The place for the next stone shows as a faint glowing ring on the water. A keeper clicks there with Freeze, and the ice grows in 1.2 s with a tinkling sound.

If she can't find a moth for 20 s, Puff hops toward the closest one.

| Step | Ends when | Lines |
|---|---|---|
| `c3.s1` | 4 s have passed | `c3.intro` |
| `c3.s2` | Six moths found and six stones frozen | `c3.child`, `c3.keeper`; for each moth `c3.moth` |
| `c3.s3` | Any player is within 1.2 of the book and presses the button or clicks on it | none, the book glows |
| `c3.s4` | The book opens on every screen, big, with two pictures: Nell walking after a small fogling into the fog, and Nell with one green mitten. Draw them with the 3D models in front of a paper background. Then lines finished | `c3.book`, `c3.book2` |
| `c3.s5` | The third light floats out of the book. A bookshelf at angle 0 slides aside and shows the exit. Any player is there, or 15 s have passed | `c3.light` |

---

### Chapter 4: The humming door (music room)

Picture: `07-music-room`. Reference scene: `f_music`. Someone hums softly behind the big door for the whole chapter.

**Room:** radius 6.3, walkable inside 5.6. Things in it:

| Object | Place | Blocks |
|---|---|---|
| Two rope wheels | (−3.35, −2.45) and (3.35, −2.45). Keepers stand at (−3.0, −1.62) and (3.0, −1.62) | circle 0.55 |
| Bell frame | from (−2.45, 0.2) to (2.45, 0.2) | box 5.0 × 0.3, walk around it |
| Four floor pads | x = −1.65, −0.55, 0.55, 1.65 at z = 1.15 | nothing |
| Door | (0, −6.2) | opens in three parts |
| Drum | (−4.3, 1.6) | circle 0.6. Press the button beside it for a "bum" |
| Trunk with a lantern | (4.4, 1.5) | circle 0.6 |

**Bells and notes:** red circle = C5, yellow star = E5, blue moon = G5, green heart = A5. Any order of these notes sounds nice.

**The puzzle, three rounds with 2, 3, and 4 notes:**

1. Both wheels must be held. A keeper holds a wheel by standing at it and pressing or clicking on it once. They let go by walking away. While a wheel isn't held, Puff's song waits, and the wheel glows.
2. Puff sings the tune. The bells swing and glow in order, 0.7 s apart. **Only the helper sees and hears** which bells they are. Keepers see Puff singing, with notes in the air but no colors.
3. The helper repeats the tune. She steps on a pad and presses the button, or simply taps the bell. Standing on a pad does nothing until she presses.
4. **Right:** the door opens one third more. **Wrong:** a funny "bwong," `c4.again`, and Puff sings again, 0.2 s slower per note (up to 1.3 s). After two mistakes in a round, the next correct pad glows for her.

The first round never uses the same bell twice. Later rounds may.

| Step | Ends when | Lines |
|---|---|---|
| `c4.s1` | 4 s have passed | `c4.intro` |
| `c4.s2` | Both wheels are held for the first time | `c4.keeper` |
| `c4.s3` to `c4.s5` | The round's tune is played correctly | first time `c4.child`; on a mistake `c4.again`; on success `c4.good` |
| `c4.s6` | The door opens fully. Warm light. Nell comes out with three foglings and waves. She gets her mitten back and puts it on. Lines finished | `c4.nell`, `c4.light` |
| `c4.s7` | The fourth light goes to the counter. Any player is in the doorway, or 15 s have passed. Nell comes along | none |

---

### Chapter 5: Good morning, Lamp (Lamp room)

Picture: `08-lamp-room` (this is the party at the end). Reference scene: `f_lamp`.

**Room:** radius 6.3 with glass windows all around. Walkable between radius 1.95 and 5.8. The Lamp stands in the middle. At the start it is dim: lens glow at 15%, no beams, no flags, no cake, a slow "breathing" light. Moonlight makes sure that everything is easy to see.

**Five light holders** stand around the Lamp at radius 1.75, at angles 180, 252, 324, 36, and 108. The **basket** with the little lights stands at (0, 4.8).

| Step | What happens | Ends when | Lines |
|---|---|---|---|
| `c5.s1` | Ivo sits on a trunk at (−4.1, −1.35) with his head down | Any player is within 2 of him, or 12 s have passed | `c5.ivo` |
| `c5.s2` | Nell runs to him from the entrance. They hug. Ivo stands up and gives the fifth light | Lines finished | `c5.ivo2`, `c5.nell`, `c5.hug` |
| `c5.s3` | A keeper picks up a light at the basket (click or button within 1.2), carries it, and puts it into any empty holder. Then the helper goes to that holder and presses the button. She blows, and the light shines. The Lamp gets 12% brighter each time | All five lights shine | `c5.keeper`, `c5.child` |
| `c5.s4` | All players come within 3.2 of the Lamp and press their button or click on it. Each player's part of the lens lights up and stays lit. No time limit | Every connected player has pressed | `c5.all` |
| `c5.s5` | **The big moment, 9 s:** everything is quiet for 1 s. The Lamp yawns, stretches, and grows bright over 3 s. The beams start and turn slowly. Outside, small lights wake in the fog, and foglings float home | 9 s have passed | `c5.awake` |
| `c5.s6` | Party. Flags and cake appear with a "pop," confetti falls, and six foglings hop in | Never | `c5.party` |

**Party toys, all without an end:** the helper's button makes everyone near her dance (three dances in turn). Clicking the cake blows out the candles, and they light up again after 5 s. Clicking a fogling makes it giggle and jump. The Light spell makes small fireworks outside the windows (soft, no bangs). Freeze makes snowflakes. Move makes the flags swing.

## 7. Controls and camera

| Action | Helper | Keeper |
|---|---|---|
| Walk | Arrow keys or WASD, or click or touch the floor | The same |
| Main action | Space, Enter, or the **big button** on the screen | Click or touch an object |
| Choose a spell | none | 1, 2, 3, or click the spell |
| Hear the line again | The speaker button in the speech bar | The same |
| Pause | none (a parent can do it) | Esc or the gear icon |

- **Walking speed:** helper 2.6 m/s, keepers 2.9 m/s. Speed up and slow down in 0.12 s. Characters turn smoothly and slide along walls.
- **Click to walk:** straight line first, and around obstacles with a simple grid search (cell 0.25 m) if something is in the way.
- **The big button always does the most useful thing nearby.** Its icon changes to show it: hand (wave, touch, pick up), speech bubble (Puff's picture), bell, music note (dance), or a puff of air (blow). With nothing nearby she waves. Reach is generous: 1.4 m, and she turns to the object by herself.
- **Keepers can't choose wrongly.** If a keeper clicks on an object with the wrong spell, the right spell jumps and glows for 1 s and is selected. The next click works.
- A cast always works from any distance in the room. The character turns, raises the brass wand ("wick"), and a trail of light flies to the object in 0.5 s.
- **Keyboard and touch** must both be enough on their own. Everything on a touch screen is at least 64 px, and the big button is at least 140 px.

**Camera:** always from above at the angle from the reference scene (`eye`, `look`, `fov` that each scene returns). It doesn't rotate.

- The camera moves with its own player: `target = look + 0.35 · (player − look)`, smoothed over 0.4 s, at most 1.6 m from `look`.
- The bottom 220 px at 1080p belong to the interface. Aim the camera so that the player is never behind the speech bar.
- On narrower or wider screens, change the distance so that the whole room width fits at 16:9, and at least 70% of it on a 4:3 tablet. On a phone held upright, show a rotating phone icon.
- Players must stay visible. If a hanging object, bookshelf, or the Lamp is between the camera and a player, fade it to 25%.

## 8. Look: characters, rooms, effects

**The pictures in `designs/` are the goal.** The game should look like them while it moves. `reference/` contains the code that drew them, with Three.js 0.180.0. Copy it into the game and change it as described here.

### What to take from the reference

| File | Contents |
|---|---|
| `lib.js` | Colors (`C`), materials (`M`), block walls, plank and ring floors, lanterns, books, barrels, trunks, windows, fog, light shafts, sparkles |
| `people.js` | `student()` for every human, `fogling()` for creatures, painted faces, hair styles, cloth, folds in coats |
| `scenes.js` | The rooms: `dorm`, `stairs`, `library`, `lamp`, plus `title` and `creator` |
| `family.js` | The family version: who stands where, the music room (`f_music`), signs, bells, platforms, party things, and the functions `ula`, `nell`, `ivo` |
| `main.js` | Renderer settings, ambient shadows, bloom, and the final color adjustment |

Use `node render.mjs` in `reference/` to draw the pictures again. In `scenes.js`, code inside `if (!FAM)` belongs to an older version of the story. Leave it out of the game.

### Making it fast

The reference draws still pictures and is too heavy for a game: 900 to 1,400 separate meshes, 0.5 to 1.2 million triangles, and up to 13 lights in each room. The game needs:

| Limit for each room | High | Low |
|---|---|---|
| Draw calls (`renderer.info.render.calls`, main pass) | 250 | 150 |
| Triangles | 450,000 | 200,000 |
| Lights with shadows | 2 | 1 |
| All lights | 8 | 5 |
| Fur tufts for each fogling | 1,800 | 600 |
| Target on a normal home laptop | 60 fps | 30 fps |

How to get there:

1. When a room is built, merge everything that never moves into one geometry per material (`BufferGeometryUtils.mergeGeometries`). Keep instanced meshes for blocks, planks, and books.
2. Merge each character's parts for each bone and material. Use at most 14 draw calls for one character.
3. Use fewer segments for things that look small on the screen. Lower the 84 and 60 segment loops in `people.js` by half.
4. Bake the lanterns that never change into fewer, stronger lights. Shadows only from the main light and one hero light. Shadows of the room itself can be drawn once.
5. Create geometry and textures once, and share them. Remove everything from memory when leaving a room (`dispose`).
6. **Automatic quality:** start at High. If the average is below 40 fps for 4 s, go down one step at a time: ambient shadows off, half fog and sparkles, pixel ratio 1, bloom off, then Low. Never go up again in the same chapter.

### Making the characters move

`student()` builds a still figure with its pose already inside the shapes. Rebuild it as a figure with joints, and keep the look the same:

- **Joints:** hips, chest, head, left and right shoulder, left and right elbow, left and right hip joint, left and right knee. Each joint is a `THREE.Group` at the joint's position, and the shapes are built relative to it.
- The coat stays one shape on the hips and chest. The legs move under it. While walking, tilt the lower coat by up to 6° and let it follow with a delay of 0.1 s.
- Overlap sleeves and trousers inside each other at the elbows and knees so that no gaps appear.
- Hair and scarf ends are separate groups with a simple spring, up to 10°.
- **Faces:** draw three textures for each face: open eyes, closed eyes, and happy eyes. Blink every 3 to 6 s for 0.12 s.

| Animation | Used by | How |
|---|---|---|
| Idle | all | Chest breathes 1.5%, small weight shift, looks around sometimes |
| Walk | all | Legs ±28°, arms ±20°, body up and down 3 cm, 2.1 steps/s (helper 2.9) |
| Wave | helper, Nell | The pose from the reference, hand ±20°, 1.2 s |
| Cast | keepers | Wand arm forward, small step, 0.6 s |
| Hold | keepers | Both hands on the wheel, leaning back 8° |
| Carry | keepers | Hands in front, the light floats between them |
| Blow | helper | Leans forward 12°, cheeks round, 0.8 s |
| Sit, stand up, hug | Ivo, Nell | Simple poses, blended over 0.4 s |
| Dance ×3 | all | Bounce, turn, arms up, in time with the music |
| Hop | foglings | Jump 0.35 m, squash to 80% when landing, stretch to 112% in the air |
| Sleep, wake, giggle | foglings | Slow breathing, yawn, fast wobble |

**Fallback** if joints cost too much time: keep legs, arms, and head as separate rigid parts turning at hip, shoulder, and neck. A character that slides without moving its legs isn't acceptable.

### Colors

| Use | Color |
|---|---|
| Plates and dark background | `#09242A` at 90%, `#0B2A31` |
| Second plate color | `#1D4A52` |
| Text | `#EEF0E4` |
| Quiet text | `#C3D6D1` |
| Active, next, light | `#FFC46B` |
| Text on gold | `#152522` |
| Red circle | `#D2553B` |
| Yellow star | `#EFB93A` |
| Blue moon | `#4A90C4` |
| Green heart | `#6FA54A` |
| Helper label | `#FFD76A` |
| Juno label | `#93B850` |
| Milo label | `#4F9AD0` |
| Ada label | `#E8673F` |
| Theo label | `#D8B26A` |

Every color that carries meaning has its own shape as well: red circle, yellow star, blue moon, green heart. Never use a color alone.

### Effects

- **Magic** is warm gold (`#FFD98A`) for Light and Move, and icy blue (`#A8F0FF`) for Freeze
- Dust in the light, slow fog around the room, and the sound of the sea are always there
- Between rooms, fog rolls over the picture and away again (0.8 s), never a hard cut or a black screen

## 9. Interface

Copy sizes, colors, and icons from `designs/html/`. The numbers are for 1920×1080. Scale everything with the screen height, and never let text become smaller than 16 px.

| Element | Where | Notes |
|---|---|---|
| Chapter name | top left | Shows for 6 s at the start, then fades to 60% |
| Five little lights | top right | A new light flies in from the room and pops |
| Mitten | beside the lights | From `c1.s2` until Nell gets it back in chapter 4 |
| Name labels | above each character | Colored line below the name. Hide after 8 s without movement |
| Speech bar | bottom left | Portrait, text, speaker button. Stays until the next line or for 8 s |
| Big button | bottom right, helper only | 208 px, gold, icon changes |
| Three spells | bottom right, keepers only | The chosen spell is bigger and gold. Spells not learned yet are empty rings |
| "Read aloud" line | above the speech bar, keepers only | When a line is for the helper: small text with a speaker icon |
| Gear | below the lights | Opens the pause screen: resume, language, sound, music, read aloud, picture quality, main menu (the game is kept, the character is free again), start from the beginning |

- **Fonts:** Grenze for titles and speech, Alegreya Sans for everything else. Both are in `game-content/fonts/` with Lithuanian letters
- **Style:** dark sea-green plates, light text, gold only for what is active or next. No other accent colors
- **Loading:** a small flame that grows. No numbers, no text
- **Accessible:** real `<button>` elements, visible focus, labels for screen readers from the string files, contrast at least 4.5:1

## 10. Sound and voice

All sounds are made in the browser with the Web Audio API. There are no audio files to find or license.

| Sound | How to make it |
|---|---|
| Footsteps | Short filtered noise, 60 ms, different for wood, ice, and stone |
| Footprint, bells, correct | Sine plus a quiet octave, fast attack, 1.2 s decay. Footprints rise C5 D5 E5 G5 A5 C6 D6 |
| Boing | Sine from 180 to 420 Hz with wobble, 0.4 s |
| Giggle | Five short sines from 700 to 1100 Hz with random gaps |
| Light spell | Soft noise swell plus a fifth (G4 and D5) |
| Move spell | Low hum that slides up 4 semitones, wooden "clonk" at the end |
| Freeze spell | 12 random high sines (2 to 5 kHz), quiet, falling |
| Paper moth | Noise at 4 kHz, on and off 14 times per second, volume by distance, panned left and right |
| Lamp wakes | Chord C G C E swells over 3 s, then small bells |
| Sea and wind | Slow filtered noise, always on, very quiet |

**Music:** a slow, quiet tune made by code in C major pentatonic, 72 beats per minute, soft triangle and sine tones. A new 8-bar pattern for each chapter from a fixed seed. For the party, 112 beats per minute with a simple beat. Music goes down by 8 dB while someone speaks.

**Default volume:** 60% for sounds, 35% for music. Put a limiter at the end so that nothing is ever suddenly loud.

### Voice

Use the first option that works for each line and language:

1. **A recorded file.** If the server finds `game/voice/<lt or en>/<line id>.mp3` (for example `voice/lt/c1.puff.mp3`), play it. The family can record their own voices later. The server makes the list of files at startup. Missing files are normal and must not cause errors or warnings.
2. **The browser's own voice** (`speechSynthesis`), only if there is a voice whose language starts with `lt` or `en`. Never let an English voice read Lithuanian. Rate 0.9, pitch 1.0 for people and 1.5 for Puff.
3. **No voice.** The text shows on the screen, and the "read aloud" line on the keepers' screens tells a parent to read it. Puff makes his small sounds so that something is always heard. Many devices have no Lithuanian voice, so this option must feel good, not broken.

Each player hears only the lines that are for them or for everyone. The setting "Read aloud" turns options 1 and 2 off.

## 11. Languages

- **Lithuanian (`lt`) and English (`en`).** Every text comes from the two string files. No text is written in the code.
- At the first start, use Lithuanian if the browser's language starts with `lt`, otherwise English. The LT/EN switch on the title screen and in the settings changes it at once, without loading the page again. Remember the choice on that device.
- **Each player chooses their own language.** The server sends line ids, never texts.
- **Never put a player's name inside a sentence.** Lithuanian names change their endings, so names stand alone, on labels or after a colon, as in `ui.away`.
- Lithuanian texts are often longer. Every button and bar must grow or wrap. Compare with `designs/lt/`.
- Set `<html lang>` to the active language.

## 12. Technology

| Part | Choice |
|---|---|
| Server | Node.js 20 or newer, plain JavaScript modules, `ws` for the connection, `node:http` for files. No framework |
| Client | Three.js **0.180.0**, plain JavaScript modules, HTML and CSS for the interface. No framework |
| Build | `esbuild` into `game/dist/` |
| Tests | `node:test` for the rules, Playwright with Chromium for the browser |
| Runtime packages | Only `ws` and `three`. Everything else is for development |

Three.js is fixed at 0.180.0 because the pictures use `GTAOPass`, which newer versions such as 0.188 no longer include.

```
game/
  server/    index.js (http and ws)  room.js  save.js  voice.js
  shared/    sim/ (all game rules, no browser or network code)  layout/ (room numbers from section 6)  protocol.js
  client/    main.js  net.js  input.js  audio.js  voice.js  i18n.js  ui/  world/ (from reference)  rooms/  actors/
  content/   strings and fonts, copied from game-content
  voice/     lt/  en/  (empty, with a short README)
  test/      unit/  e2e/
  data/      save.json (created by the game, ignored by git)
```

**The most important rule for the code:** all game rules live in `shared/sim/` as pure functions: `next = step(state, inputs, dt)`. No timers, no `Math.random()`, no browser code. Random numbers come from a seeded generator inside the state. This makes it possible to test the whole game without a browser.

## 13. Network and saving

- One server runs **one family game**. There are no rooms or codes. Whoever opens the address joins.
- The server is the boss. It runs the rules 20 times per second and sends the state. Clients send only what the player does.
- A client moves its own character at once and corrects softly when the server disagrees (more than 0.5 m: slide back over 0.2 s). Other characters are shown 100 ms behind, with smooth movement in between.
- Listen on `0.0.0.0`, port **8080**, changed with the `PORT` variable. At startup, print every address that the family can open, such as `http://192.168.1.20:8080`.

**Client to server** (JSON, each at most 1 KB, at most 40 per second):

| `t` | Fields | Meaning |
|---|---|---|
| `hello` | `token?`, `v` | First message. The token brings a player back to their character |
| `pick` | `char`, `name` | Choose a character: `helper`, `juno`, `milo`, `ada`, `theo` |
| `move` | `n`, `x`, `z` | Direction −1 to 1, with a counter |
| `walkTo` | `x`, `z` | Click or touch on the floor |
| `act` | `n` | Main action (the big button) |
| `cast` | `n`, `spell`, `target` | Spell on an object id |
| `ui` | `do` | `go`, `skip`, `again`, `newGame`, `menu` |
| `ping` | `at` | Every 2 s |

**Server to client:**

| `t` | Fields | Meaning |
|---|---|---|
| `welcome` | `id`, `token`, `v`, `voice`, `hasSave` | After `hello` |
| `state` | `n`, `tick`, `ch`, `step`, `players`, `actors`, `objects`, `lights` | Full state after joining and every 2 s, otherwise only what changed |
| `event` | `kind`, … | Things that happen once: `line`, `cast`, `right`, `wrong`, `found`, `light`, `dance` |
| `taken` | `char` | The chosen character is in use |
| `pong` | `at` | Answer to `ping` |

- **Secrets stay on the server.** The bubble, moth places, footprints, and bell order go only to the helper, or to everyone if there is no helper. Check this with a test.
- **Safety:** check every message. Ignore wrong ones without stopping. Names: at most 12 characters, only letters, digits, spaces, and hyphens, and always shown as text, never as HTML. At most 8 connections.
- **Connection lost:** the character sits down and sleeps for others to see. The client tries again after 0.5, 1, 2, and then every 4 s. Everything continues where it was.
- **Saving:** write `data/save.json` after every chapter and when a player changes a name. Write to a temporary file first and then rename it. Contents: version, finished chapter, random seed, names and characters. If the file is broken, keep it as `save.broken.json` and start a new game.
- After a restart of the server, the game continues at the start of the current chapter.

## 14. Milestones and checks

Do them in this order. A milestone is done when all checks pass and the work is committed.

| | Build | Checks |
|---|---|---|
| **M0** | Project, build, empty server, `DECISIONS.md`, `PROGRESS.md` | All commands from `CLAUDE.md` exist. `npm start` answers on port 8080 |
| **M1** | All game rules in `shared/sim/` for all five chapters, without graphics | Robot players finish the whole game with 1 helper, 1 keeper, 1+1, 1+2, and 0+2 players, each with 50 different seeds. A robot that gives only wrong answers for 2 minutes and then the right ones also finishes. No robot ever leaves the walkable area |
| **M2** | Network, joining, choosing characters, leaving, coming back, saving | Four connections at once. Kill one in the middle of a puzzle and connect it again. Restart the server and continue. Secrets test from section 13. 1,000 random broken messages don't stop the server |
| **M3** | Dormitory with camera, walking, lights, two characters with animation | Screenshots next to `03-dormitory`. Draw calls and triangles below the High limits |
| **M4** | Interface: title, character choice, speech bar, big button, spells, map, pause, both languages | Screenshots of every screen in LT and EN at 1920×1080, 1366×768, 1024×768 (touch), and 844×390. No text is cut off or overlaps. A test finds no text in the code |
| **M5** | Chapter 1 complete in the browser, with sound and voice. Puff | Playwright plays the chapter with three browser windows at once: one helper, two keepers |
| **M6** | Chapters 2 to 5 and the party | Playwright plays the whole game with three windows, from the title to the party, in LT and EN |
| **M7** | Polish: help after 20 s, reduced motion, automatic quality, room transitions, everything in section 3 | A test for each rule in section 3. All room limits pass. Compare every room with its picture twice and write down the differences you fixed |
| **M8** | `Dockerfile`, systemd file, `README.md` in Lithuanian and English, `REPORT.md` | A fresh copy of `game/` in a new folder installs, builds, starts, and passes all tests. A browser test sees no request to any address except the game server |

**Tips for testing**

- Chromium without a graphics card: start it with `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`. It is slow, so use Low quality, a small window, and long time limits for the full playthrough. Don't measure fps there. Check draw calls and triangles instead.
- With `EMBERWICK_TEST=1`, the server accepts a speed factor and a fixed seed, and the client offers `window.__game` with the state and a way to jump to a step. Without that variable, none of this exists.
- If Playwright's browser can't be installed, look for an installed Chrome or Chromium. If there is none, test the client's logic with `node:test`, write this in `BLOCKERS.md`, and go on.

**The game is finished when** M0 to M8 are done, all tests pass twice in a row, and `REPORT.md` is written.

## 15. Running it at home

`game/README.md` explains this in simple words, in Lithuanian and English:

1. On the server: `npm install`, `npm run build`, `npm start`
2. The server prints the address. Everyone opens it in Chrome, Edge, Firefox, or Safari from the last two years
3. If other devices can't open it, port 8080 must be allowed in the server's firewall for the home network only
4. How to start it automatically: with `docker compose up -d`, or with the systemd file. Both keep `data/` and `voice/` outside of the program
5. How to add your own voice recordings: the list of file names with their texts in both languages
6. **Keep the game on the home network.** It has no passwords, so don't open its port to the internet

## 16. Not in this version

Don't build these: accounts, playing over the internet, chat, more languages, a level editor, phones held upright, the darker version of the story, any text that a five-year-old would need to read, and anything to buy.
