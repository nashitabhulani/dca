# MochiPop — Chat Handoff & Project Summary

Use this file to continue this exact project and conversation context in a new Antigravity chat on another device (just attach it with `@CHAT_HANDOFF.md`).

> **Why this file exists:** Antigravity stores chat histories locally on each machine by default. Logging into the same Google account on another device does not automatically sync past chat threads, so keeping this handoff inside the project folder lets you pick up right where you left off anywhere.

---

## Original Request & PRD

- **Reference link (not yet inspected—no browser/DevTools MCP was connected):** `https://canva.link/nb5e7zh7t72tcx9`
- **Scope:** One page is enough
- **Project:** Random Team Activity Generator (**MochiPop**)
- **Problem:** Meeting breaks and icebreakers take time to plan
- **Users:** Any team member, no technical skills needed
- **Features:** 4 games, Generate button, timer, score counter, reset
- **Design:** Pastel, kawaii, gamified, animated; works on phone and projector
- **Out of scope:** Login, database, saving personal data
- **Success:** A game starts within two clicks
- **Extra constraints:** Four playable games (**Spin a Challenge**, **Emoji Guess**, **This or That**, **Word Rush**), each with at least 15 built-in questions, no backend or database.

---

## CSS Library Decision

- **Chosen & integrated:** **Bootstrap 5.3.3 (via CDN)** + custom `styles.css` with CSS custom properties.
- **Why:** Zero build step, readable semantic HTML, reliable responsive grid/modal primitives for phones and projectors, easy to layer a custom pastel kawaii theme on top.
- **Alternatives considered:** Tailwind CSS Play CDN (runtime JS compiler, not recommended for production) and pure CSS frameworks like Bulma/Pico CSS (fewer ready-made interactive widgets like modals).

---

## Project Files

- `index.html` — Single-page shell: sticky HUD (score counter, solo / 2-team toggle, Projector Mode, sound mute, reset modal), persistent **Generate Random Activity!** button + countdown timer ribbon, 4-game home grid, dynamic game stage.
- `styles.css` — Pastel kawaii theme (`Fredoka` + `Nunito` with system fallbacks), floating blobs & inline SVG stickers, chunky tactile cards/buttons, Projector Mode sizing boost, animations, `prefers-reduced-motion` support.
- `questions.js` — 78 built-in prompts exposed on `window.GAME_DATA` (classic script so `file://` double-click works without CORS issues):
  - **Spin a Challenge (`spin`):** 18 prompts
  - **Emoji Guess (`emoji`):** 20 puzzles (4 choices, category, hint, answer)
  - **This or That (`thisOrThat`):** 20 dilemmas (live voting tally + discussion spark)
  - **Word Rush (`wordRush`):** 20 rounds (category, starting letter, difficulty, examples)
- `app.js` — Non-repeating shuffled decks, animated high-DPI Canvas wheel with pointer ticks, drift-free countdown timer (`15s` / `30s` / `45s` / `60s`), Web Audio API sound effects, Canvas confetti bursts, keyboard shortcuts (`G`, `Space`, `N`, `R`, `P`, `M`, `Esc`), pure in-memory state (no login, DB, or personal data stored).

---

## Verification Completed

- `node --check questions.js` and `node --check app.js` passed with no errors.
- Question counts verified: `{"spin":18,"emoji":20,"thisOrThat":20,"wordRush":20}`.
- Invalid items: `0` across all 4 games.
- Missing static DOM IDs: `[]`.
- Minor fix already applied: corrected typo `"loses a imaginary cookie"` -> `"loses an imaginary cookie"` in `questions.js`, and tracked `picked` choice in Emoji Guess so wrong picks stay highlighted pink after reveal.

---

## How to Preview

- **Direct open:** Double-click `index.html` in a browser (works over `file://`).
- **Local server (optional, for Wi-Fi sharing):**
  - `npx --yes serve .`
  - or `python -m http.server 8000`
- Press `P` (or click **Projector**) for big-screen readability.

---

## Prompt to Resume on Another Device

Paste this into a new Antigravity chat with this folder open:

> Read `@CHAT_HANDOFF.md` to restore our context for the **MochiPop** Random Team Activity Generator. Everything is already built and verified in this folder. Let's continue from here: [describe your next tweak, e.g., "match colors from my Canva link" or "add a new game"].
