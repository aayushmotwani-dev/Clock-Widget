# ChronoVerse Clock Widget

A multi-themed clock built with React, TypeScript and Vite. Pick from 14 clock faces inspired by well-known design languages (Apple, Microsoft, NASA) and by Japanese, Indian and Chinese aesthetics. An optional Gemini call adds a short cultural quote for the selected theme.

| Retro Flip | Jaipur, light mode |
| --- | --- |
| ![Flip clock with hours, minutes and seconds](docs/flip.jpg) | ![Jaipur face in front of the Taj Mahal](docs/jaipur.jpg) |

| Word Clock | Nixie Tube |
| --- | --- |
| ![Word clock that spells out the time](docs/word.jpg) | ![Glowing nixie tubes](docs/nixie.jpg) |

## Features

- **14 themes**: Swiss Analog, Retro Flip, Nixie Tube, Nebula Elite, Cupertino, Redmond, Mission HUD, Washi & Lacquer, Kyoto, Jaipur, Royal Jali, Beijing, Word Clock, Binary Matrix
- **Settings**: 12/24-hour format, seconds, date, accent color and scale. The browser remembers them, together with the chosen face
- **Alarms**: one-time or on chosen weekdays, with three sounds (Web Audio API) and a snooze time. They only ring while the page is open, and some browsers stay silent until you have clicked on the page once
- **Widget Mode**: only the clock, as large as the window allows. The control bar hides after 3 seconds
- **AI cultural quotes**: the cultural themes can fetch a short quote through the Gemini API (`services/geminiService.ts`)

## Run locally

Requires Node.js 20.19 or newer.

```bash
npm install
cp .env.example .env.local   # then add your own Gemini key (optional)
npm run dev
```

The app runs at http://localhost:3000. Without a key, the clocks and alarms work and each theme shows its description instead of a quote.

> **Do not deploy publicly with a real key.** Vite inlines `GEMINI_API_KEY` into the browser bundle, so anyone could read it. For a public deployment, move the Gemini call behind a small server function.

## Build

```bash
npm run build
npm run preview
```

## Tests

```bash
npm test
npm run typecheck
```

The tests cover the logic in `logic.ts`: when an alarm is due, snoozing past midnight, 12/24-hour text and the angles of the hands. They need Node.js 22.18 or newer, which runs TypeScript directly.

## Sources

Background photos come from [Unsplash](https://unsplash.com), textures from [Transparent Textures](https://www.transparenttextures.com) and fonts from Google Fonts. They load from the web, so the faces look plainer offline.
