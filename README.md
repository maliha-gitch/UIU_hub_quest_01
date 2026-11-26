# Recursive Soundscapes

**Hub's Quest · Epoch 1 · Creative Coding**

A browser-only creative coding project that turns a recursive Fibonacci call tree into a relaxing, interactive musical experience.

বাংলায় প্রজেক্ট আইডিয়া: [`IDEA_BN.md`](IDEA_BN.md)

## Challenge alignment

The Hub's Quest brief asks for a configurable recursive function, an interactive simulation, procedural music generation, user controls and playback, audio export, and a polished experience designed around relaxation and enjoyment. This project implements those requirements with a Fibonacci recursion tree.

## What is included

- **Recursive algorithm:** a recursive Fibonacci call-tree builder, configurable from `n = 3` to `n = 9`.
- **Interactive visualization:** SVG call tree showing every recursive call and its base cases.
- **Procedural music:** call order becomes rhythm, node value and branch path select scale degrees, recursion depth shifts octave, and branch side affects stereo position.
- **Audio controls:** play, pause, stop, tempo, root note, scale, timbre, ambience, and echo/space.
- **Audio export:** local stereo 16-bit PCM WAV export using `OfflineAudioContext`.
- **Presentation material:** landing page, user guide, architecture, data/privacy page, 3-minute pitch timer, technical docs, and AI prompt log.
- **Gritty visual theme:** dark plum/burgundy surfaces, muted rose accents, low-contrast halftone texture, smoky crowd imagery, and readable editorial typography across the site. The final calm editorial theme uses a system sans-serif font stack, muted plum/rose colors, clearer form fields, a naturally scrolling sidebar, responsive navigation, a responsive circular audio visualizer, visible transport labels, keyboard focus indicators, and reduced-motion support.

## Run locally

No install or build step is required.

```bash
py -3 -m http.server 8000  # Windows
# or: python3 -m http.server 8000  # macOS / Linux
```

Open <http://localhost:8000/> in a modern browser. For the interactive experience, open <http://localhost:8000/app/>.

## Project structure

```text
recursive-soundscapes/
├── index.html
├── app/index.html
├── assets/
│   ├── site.css
│   ├── app.css
│   ├── gritty.css
│   ├── final-calm.css
│   ├── crowd-grit.jpg
│   └── app.js
├── architecture/index.html
├── guide/index.html
├── data/index.html
├── presentation/index.html
├── prompt/index.html
├── docs/index.html
├── PROMPT_LOG.md
├── TEST_REPORT.md
├── CONCEPT.md
├── IDEA_BN.md
└── README.md
```

## No backend / no database

This is a static multi-page site built with vanilla HTML, CSS, and JavaScript. It uses no server-side code, database, account system, remote API, CDN, external font, or third-party JavaScript dependency. Settings, recursion nodes, and note events exist only in page memory. Audio is generated in the browser; a WAV file is downloaded only when the user explicitly exports it.

## Audio browser requirements

A modern browser with Web Audio API and OfflineAudioContext support is required for playback and WAV export. Browsers may require a user gesture before audio can start. Use localhost or HTTPS for the most reliable behaviour.

## Known scope limits

- One recursive function is implemented: Fibonacci.
- `n` is intentionally limited to 3–9 to keep the simulation and composition responsive.
- No composition is saved between visits.
- WAV is the only export format; no MP3 or MIDI export.
- This is a creative prototype, not a medical or therapeutic product.

## AI prompt-chain record

See [`CONCEPT.md`](CONCEPT.md) for the product idea and challenge mapping. See [`PROMPT_LOG.md`](PROMPT_LOG.md) and the `/prompt/` page. The log records the visible project prompts and concise summaries of the corresponding delivered responses. It is not represented as a verbatim chat export. Append exact prompts and actual responses if another coding agent is used. See [`TEST_REPORT.md`](TEST_REPORT.md) for the final static and browser checks.

## Challenge evaluation weights

As listed on page 2 of the Hub's Quest PDF:

- Relaxation and user experience — 35%
- Musical quality — 25%
- Creative use of recursion — 15%
- Visual design — 10%
- Interaction and usability — 10%
- Technical execution — 5%
