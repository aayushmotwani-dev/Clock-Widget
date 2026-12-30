# ChronoVerse — 23 interactive clocks in React and TypeScript

[Try the clocks](https://aayushmotwani-dev.github.io/Clock-Widget/)

Turn a watch crown, rotate the bezel or flip the cards on a desk clock. I built 23 working clocks and instruments for the browser, including dials from India, Japan and China. The controls respond directly to the parts you touch.

![Turning the bezel and crown of a watch, a stopwatch, a switch and the cards of a flip clock](docs/moving.webp)

![Archive Reader, a worn instrument with a lens and an amber screen](docs/archive-reader.jpg)

| Chronograph | Field Unit, light mode |
| --- | --- |
| ![Steel chronograph with three registers](docs/chronograph.jpg) | ![Pocket instrument with knobs and keys](docs/field-unit.jpg) |

| Samay | Jaipur, light mode |
| --- | --- |
| ![Watch with Devanagari numerals on a green dial](docs/samay.jpg) | ![Pink sandstone window with the evening sky behind it](docs/jaipur.jpg) |

| Mission HUD | Nixie Tube |
| --- | --- |
| ![Local time above a world map of day and night](docs/mission.jpg) | ![Six glowing nixie tubes on a wooden base](docs/nixie.jpg) |

| Retro Flip, light mode | Word Clock, light mode |
| --- | --- |
| ![Flip clock with a card falling](docs/flip.jpg) | ![The time written as a sentence](docs/word.jpg) |

## The clocks

- Table Top: Swiss Analog, Retro Flip, Nixie Tube
- Watches: Diver, Chronograph, Nebula Elite
- Instruments: Field Unit, Tape Reel, Archive Reader
- Modern Digital: Cupertino, Redmond, Mission HUD, Dot Matrix
- India: Samay, Yantra, Jaipur, Royal Jali, Station Board
- Cultural: Washi & Lacquer, Kyoto, Beijing
- Experimental: Word Clock, Binary Matrix

## What you can turn and press

With the mouse, a finger or the keyboard:

- Turn the crown of a watch or the wheel of Retro Flip to wind the hands or cards to another time. After a moment they run back to the real time. The knobs of the Field Unit, the disc of the Tape Reel and the lens of the Archive Reader do the same.
- The bezel of the Diver turns to mark a time and stays there.
- The pushers of the Chronograph and the orange button of the Tape Reel run a stopwatch.
- The yellow button of Swiss Analog opens the alarms, and the yellow hand points to the next one.
- The keys and switches on Field Unit, Archive Reader, Nixie Tube, Binary Matrix and Redmond change hours, seconds, date or light.

Some clocks show more than the time:

- Nebula Elite shows the current phase of the moon. Turn the moon to see other days.
- Mission HUD shows where on Earth it is day right now.
- Yantra counts in ghati, the old Indian unit of 24 minutes, starting at 6 in the morning.
- Beijing marks the current one of the twelve double hours.

## Features

- Every clock has a light and a dark version.
- 12/24-hour format, seconds, date, accent color and size can be changed. The browser remembers the settings and the chosen clock. The clicks of the keys can be switched off.
- Alarms ring once or on chosen weekdays, with three sounds and snooze. They only ring while the page is open, and some browsers stay silent until you have clicked on the page once.
- Widget Mode shows only the clock, as large as the window allows, and can shuffle through all clocks.
- Works on phones, upright and sideways.

Keyboard: arrow keys change the clock, `f` switches full screen, `Escape` closes a panel or leaves Widget Mode.

## Run locally

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

The app runs at http://localhost:3000.

### Quotes with Gemini (optional)

Cupertino, Redmond, Jaipur, Royal Jali and the three cultural clocks can show a short quote from the Gemini API (`services/geminiService.ts`). Copy `.env.example` to `.env.local` and add your own key. Without a key they show their description, as on the public page.

Do not publish a build that contains a key. Vite writes `GEMINI_API_KEY` into the browser files, so anyone could read it. A public version with quotes would need a small server in between.

## Tests

```bash
npm test
npm run typecheck
```

The tests cover `logic.ts`: when an alarm is due, which one is next, snoozing past midnight, the angles of the hands, the moon phase, day and night on Earth, ghati, double hours and the time in words. They need Node.js 22.18 or newer, which runs TypeScript directly.

Every push to `main` runs the tests, builds the app and publishes it (`.github/workflows/pages.yml`).

## Limits

- The moon phase uses the average length of a lunar month, so it can be off by some hours.
- Traditional ghati start at sunrise. Yantra always starts at 6:00, because the page does not ask for your location.

## Sources

- The watches, cases and dials were modelled and rendered in Blender for this project. Parts that move are separate pictures. The hands, digits and maps are drawn live on top.
- The coastlines come from [Natural Earth](https://www.naturalearthdata.com) (public domain).
- The fonts are Geist, Geist Mono, Newsreader, Bebas Neue, Rozha One and Noto Serif, all under the SIL Open Font License. They are served with the page, so it loads nothing from other sites.

The clocks are inspired by well-known design styles. They are not copies, and the project is not connected to any of the brands.

## License

[MIT](LICENSE). The fonts keep their own license.

---

[Aayush Motwani](https://github.com/aayushmotwani-dev) · [Engineering portfolio](https://aayushmotwani.vercel.app/)
