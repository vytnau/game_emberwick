# Emberwick

[Lietuviškai](#lietuviškai) · [English](#english)

## Lietuviškai

Bendras nuotykis švyturio mokykloje šeimai viename namų tinkle: vienas mažasis pagalbininkas ir sergėtojai. Niekas negali pralaimėti, o vaikui nereikia mokėti skaityti.

### 1. Paleidimas serveryje

Reikia Node.js 20 arba naujesnės versijos. Aplanke `game/`:

```bash
npm install
```

```bash
npm run build
```

```bash
npm start
```

### 2. Prisijungimas

Serveris parašo adresą, pavyzdžiui `http://192.168.1.20:8080`. Visi jį atidaro naršyklėje Chrome, Edge, Firefox arba Safari (ne senesnėje kaip dvejų metų).

### 3. Jei kiti įrenginiai negali atidaryti

Serverio ugniasienėje leiskite prievadą 8080 **tik namų tinklui**, pavyzdžiui (pakeiskite į savo tinklo adresą):

```bash
sudo ufw allow from 192.168.1.0/24 to any port 8080 proto tcp
```

Kitą prievadą galima nurodyti kintamuoju `PORT`.

### 4. Automatinis paleidimas

Pasirinkite vieną būdą.

**Docker** (saugyklos pagrindiniame aplanke):

```bash
docker compose up -d
```

Išsaugoti žaidimai lieka Docker tome `emberwick-data`, o įrašai skaitomi iš `game/voice/`. Abu lieka programos išorėje.

**systemd**: atidarykite `emberwick.service`, pakeiskite naudotoją ir aplanką, sukurkite aplanką `/var/lib/emberwick-voice`, tada:

```bash
sudo cp emberwick.service /etc/systemd/system/ && sudo systemctl enable --now emberwick
```

Išsaugoti žaidimai bus `/var/lib/emberwick`.

### 5. Savi balso įrašai

Įrašykite MP3 failus ir sudėkite į `voice/lt/` (lietuviškai) arba `voice/en/` (angliškai) aplanką (su systemd: `/var/lib/emberwick-voice/lt/` ir `en/`). Failo vardas turi būti toks, kaip lentelėje žemiau. Po to perkraukite serverį. Trūkstamus sakinius skaito naršyklės balsas, o jei tinkamo balso nėra, rodomas tik tekstas.

### 6. Tik namų tinkle

**Žaidime nėra slaptažodžių. Neatverkite jo prievado į internetą** (jokio „port forwarding“ maršrutizatoriuje).

## English

A cooperative adventure in a lighthouse school for a family on one home network: one little helper and the keepers. Nobody can lose, and the child never needs to read.

### 1. Start it on the server

Node.js 20 or newer is needed. In the `game/` folder run `npm install`, then `npm run build`, then `npm start`.

### 2. Open it

The server prints an address such as `http://192.168.1.20:8080`. Everyone opens it in Chrome, Edge, Firefox or Safari from the last two years.

### 3. If other devices can't open it

Allow port 8080 in the server's firewall **for the home network only** (see the `ufw` command above). The `PORT` variable changes the port.

### 4. Start it automatically

Either `docker compose up -d` in the repository root (saves are in the Docker volume `emberwick-data`, recordings are read from `game/voice/`), or the systemd file `emberwick.service`: set the user and folder in it, create `/var/lib/emberwick-voice`, copy it to `/etc/systemd/system/` and run `sudo systemctl enable --now emberwick`. Saves and recordings stay outside the program either way.

### 5. Your own voice recordings

Put MP3 files in `voice/lt/` or `voice/en/` (with systemd: `/var/lib/emberwick-voice/`), named as in the table below, and restart the server. A missing line is read by the browser's voice, or only shown as text.

### 6. Keep it at home

**The game has no passwords. Don't open its port to the internet.**

## Failų sąrašas / File list

| Failas / File | Lietuviškai | English |
|---|---|---|
| `c1.intro.mp3` | Tai jūsų pirmoji naktis Emberwick švyturio mokykloje. Ant pagalvės guli kažkas žalio. | It’s your first night at Emberwick, the lighthouse school. Something green is lying on a pillow. |
| `c1.mitten.mp3` | Maža žalia pirštinė! Ji šlapia. Kieno ji? | A little green mitten! It’s wet. Whose is it? |
| `c1.prints.mp3` | Žiūrėk, šviečiančios pėdutės! Lipk ant jų. | Look, glowing footprints! Step on them. |
| `c1.dark.mp3` | Čia tamsu. Uždekite žibintus palei kelią. | It’s dark here. Light the lanterns along the way. |
| `c1.giggle.mp3` | Chi chi! Už skrynios kažkas slepiasi. | Hee hee! Someone is hiding behind the trunk. |
| `c1.wave.mp3` | Pamojuok ir pasisveikink! | Wave and say hello! |
| `c1.puff.mp3` | Aš – Pūkis. Aš esu rūkutis. Mūsų Lempa užmiega. Ar padėsite man ją pažadinti? | I’m Puff. I’m a fogling. Our Lamp is falling asleep. Will you help me wake it? |
| `c1.light.mp3` | Radote pirmąją švieselę! | You found the first little light! |
| `c1.exit.mp3` | Liukas atidarytas. Keliaujame! | The hatch is open. Let’s go! |
| `c2.intro.mp3` | Oi! Grindyse yra tarpų. Trūkstamos dalys kabo ant virvių. | Oh! There are gaps in the floor. The pieces are hanging on ropes. |
| `c2.child.mp3` | Pūkis rodo tau paveikslėlį. Pasakyk kitiems, kuri tai dalis! | Puff is showing you a picture. Tell the others which piece it is! |
| `c2.keeper.mp3` | Paklauskite mažosios pagalbininkės, kurios dalies reikia. | Ask your little helper which piece comes next. |
| `c2.yes.mp3` | Taip! Tinka! | Yes! It fits! |
| `c2.no.mp3` | Boing! Ne ta. Bandykite kitą. | Boing! Not that one. Try another. |
| `c2.sleeper.mp3` | Ššš. Čia miega rūkutis. Pažadinkite jį švelniai. | Shh. A fogling is asleep here. Wake it gently. |
| `c2.peach.mp3` | Aaach... Labas rytas! Ši švieselė – jums. | Yaaawn. Good morning! This little light is for you. |
| `c2.exit.mp3` | Jau dvi švieselės! Keliaujame toliau. | Two little lights! Let’s go on. |
| `c3.intro.mp3` | Į biblioteką atėjo jūra! Didžioji knyga guli saloje. | The sea has come into the library! The big book is on the island. |
| `c3.child.mp3` | Popieriniai drugiai slepiasi. Surask juos ir paliesk. | Paper moths are hiding. Find them and touch them. |
| `c3.keeper.mp3` | Vienas drugys – vienas ledo akmuo. Užšaldykite vandenį! | One moth makes one ice stone. Freeze the water! |
| `c3.moth.mp3` | Vieną radai! | You found one! |
| `c3.book.mp3` | Čia Nelė. Ji nusekė paskui rūkutį į rūką ir dabar neranda kelio namo. | This is Nell. She followed a fogling into the fog, and now she can’t find her way home. |
| `c3.book2.mp3` | Žalia pirštinė – jos! Paklausykite. Kažkas niūniuoja. | The green mitten is hers! Listen. Someone is humming. |
| `c3.light.mp3` | Tarp puslapių – švieselė! | There’s a little light between the pages! |
| `c4.intro.mp3` | Už durų kažkas niūniuoja. Šios durys labai mėgsta muziką. | Someone is humming behind the door. This door loves music. |
| `c4.keeper.mp3` | Laikykite ratus, kad durys galėtų atsidaryti. | Hold the wheels so the door can open. |
| `c4.child.mp3` | Paklausyk Pūkio. Tada paskambink tais pačiais varpeliais. | Listen to Puff. Then ring the same bells. |
| `c4.again.mp3` | Paklausykime dar kartą. | Let’s listen one more time. |
| `c4.good.mp3` | Kokia graži daina! | What a lovely song! |
| `c4.nell.mp3` | Labas! Aš – Nelė. Jūs radote mano pirštinę! Noriu namo, pas savo brolį Ivą. | Hello! I’m Nell. You found my mitten! I want to go home to my brother, Ivo. |
| `c4.light.mp3` | Šią švieselę man padovanojo rūkučiai. Pasiimkite ją. | The foglings gave me this little light. Take it with you. |
| `c5.ivo.mp3` | Lempa užmiega, o aš vienas negaliu jos pažadinti. | The Lamp is falling asleep, and I can’t wake it alone. |
| `c5.ivo2.mp3` | Tai aš palikau jums pirštinę. Tikėjausi, kad surasite mano sesę. | I left the mitten for you. I hoped you would find my sister. |
| `c5.nell.mp3` | Ivai! Aš čia! | Ivo! I’m here! |
| `c5.hug.mp3` | Nele! Tu namie! Imkite, aš išsaugojau paskutinę švieselę. | Nell! You’re home! Here, I saved the last little light. |
| `c5.keeper.mp3` | Nuneškite švieseles prie Lempos. | Carry the little lights to the Lamp. |
| `c5.child.mp3` | Švelniai papūsk, ir švieselė sušvis. | Blow gently, and the little light will shine. |
| `c5.all.mp3` | Visi kartu: labas rytas, Lempa! | Everyone together: good morning, Lamp! |
| `c5.awake.mp3` | Lempa pabudo! Dabar kiekvienas rūkutis ras kelią namo. | The Lamp is awake! Now every fogling can find the way home. |
| `c5.party.mp3` | Valio! Metas tortui ir šokiams! | Hooray! Time for cake and dancing! |
| `idle.1.mp3` | Aš čia! | I’m over here! |
| `idle.2.mp3` | Paieškokime kartu? | Shall we look together? |
| `idle.3.mp3` | Jums puikiai sekasi. | You’re doing so well. |

## Kūrėjams / For developers

`npm test` builds the game and runs all tests (rules, server, and browsers with Playwright's Chromium: `npx playwright install chromium` once). In Docker, from the repository root: `docker compose run --rm --build test`.
