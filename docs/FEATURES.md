# Features

| Feature | What the user can do | Code | Tests | Since |
|---------|----------------------|------|-------|-------|
| Join the family game | Open the address, choose the little helper or a keeper, play together | `server/`, `client/ui/screens.js` | `test/unit/server.test.js`, `test/e2e/ui.test.js` | 0.2.0 |
| Five chapters and a party | Play the whole story with puzzles nobody can lose | `shared/sim/`, `client/rooms/` | `test/unit/playthrough.test.js`, `test/e2e/playthrough.test.js` | 0.2.0 |
| Saving | Continue where the family stopped, or start again | `server/save.js` | `test/unit/server.test.js` | 0.2.0 |
| Back to the main menu | Leave the room from the pause screen without losing progress, and come back as any free character | `client/main.js`, `shared/sim/game.js` | `test/unit/server.test.js`, `test/e2e/ui.test.js` | 0.3.0 |
| Two languages | Lithuanian and English, chosen per device | `content/`, `client/i18n.js` | `test/unit/client.test.js`, `test/e2e/ui.test.js` | 0.2.0 |
| Spoken lines | Hear own recordings or the browser's voice, or read the text | `client/voice.js`, `server/voice.js` | `test/e2e/chapter1.test.js` | 0.2.0 |
| Sound and music | Generated in the browser, never sudden or loud | `client/audio/` | `test/unit/client.test.js`, `test/e2e/chapter1.test.js` | 0.2.0 |
| Controls | Touch, mouse or keyboard | `client/input.js`, `client/ui/hud.js` | `test/e2e/ui.test.js` | 0.2.0 |
| Help when stuck | Puff hops and speaks after 20 s, the next thing glows after 40 s | `shared/sim/game.js` | `test/unit/playthrough.test.js` | 0.2.0 |
| Graphics quality | High, Low or automatic | `client/world/renderer.js`, `client/world/budget.js` | `test/unit/budget.test.js`, `test/e2e/playthrough.test.js`, `test/e2e/performance.test.js` | 0.2.0 |
| Comfort | Fog between places, reduced motion, turn-your-phone picture | `client/main.js`, `client/style.css` | `test/e2e/polish.test.js` | 0.2.0 |

Paths are inside `game/`.
