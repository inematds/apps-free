# apps-free — the app leaves Claude

[![Your app set free: the app you made in Claude, now yours](guia/assets/banner-en.jpg)](https://inematds.github.io/apps-free/guia/en/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## What it is

The app you install through Claude ("Install as app") only opens with a login, internet and your plan, and only exists in
Claude Desktop. This free kit teaches your AI (Claude Code or Codex) to rebuild that app as **yours**: in the browser, on
the phone's home screen (PWA, an app you install from the page) and as a desktop program that opens without internet
(Electron). The data stays on your device, with a backup button. It includes a sample app working in all three places
("Meus gastos", an expense tracker), ready-made requests and the manual from empty folder to finished app.

## 📖 User guide

Full guide: **https://inematds.github.io/apps-free/guia/en/** · Live sample app: **https://inematds.github.io/apps-free/app/**

## Getting started (no coding)

Open Claude Code or Codex in a new folder and paste:

```text
Read the repository https://github.com/inematds/apps-free (README, PLAYBOOK.en.md, app/ and desktop/). I want to rebuild
as MY OWN app an app that I made in Claude. Here is the code (or the description): [PASTE HERE]. Follow the kit: (1) list
what in the code depends on Claude (window.claude, window.storage, notifications and shortcuts through the Claude bridge);
(2) replace each one with a piece of my own: data on my device with a backup button, notifications from the system itself,
and for the AI show me the options and the cost of each one; (3) make it work without internet and prepare the phone
version (PWA) and the desktop version (Electron), like the kit's sample app. Before you start, show me the plan and the
cost of each part. Do not publish anything, do not create any account and do not spend anything without my yes.
```

More requests (data in an online database, calendar, publishing): [prompts/PEDIDOS.md](prompts/PEDIDOS.md).

## apps-free × Artefatos Livres

| | apps-free | Artefatos Livres |
|---|---|---|
| What it is for | **your own app**, which you use every day | the **page shared by link** |
| Where it runs | browser, phone (no signal) and computer (no internet) | on a computer or server of yours, opened by link |
| Who uses it | you and whoever you give the app to | several people through the address, with versions and comments |
| Link | this repository | [inematds/artefatos-livres](https://github.com/inematds/artefatos-livres) |

Before you leave: see what ties your app down in [The Claude /APPs trap](https://inematds.github.io/claudeapps-armadilha/guia/en/).

## How much it costs

The guide and the kit are free, and the ready-made app opens without a subscription. To rebuild your app, you need access to Claude Code or Codex: check the price on the official site. You only pay per use if you want a paid AI with an API key inside the app.

- **🧠 AI:** Claude Code or Codex reads the kit and rebuilds your app. That uses up your plan's limit. The example app doesn't use AI.
- **⚙️ Software, no AI:** The app runs in the browser, on your phone and on your computer, with the data on your device. Using and testing it doesn't use any AI.
- **🔌 External service:** The example doesn't call any. Optional, not tested in the kit: Supabase and Composio, with a free plan. AI with an API key inside the app charges per use.

## What’s in the kit

This kit helps you rebuild, with the help of your AI, the app you created in Claude as your own app, one that opens without internet on your computer and on your phone. Here’s what you get:

**The main pieces**

- **[Example app "My expenses"](app/index.html)**: records expenses, totals the month and splits it by category; the data stays stored on the device itself.
- **[Data copy and spreadsheet](app/app.js)**: downloads a copy of all your expenses, brings that copy back in without duplicates and creates a spreadsheet for the month.
- **[8 p.m. reminder](app/app.js)**: shows an alert to record the day's expenses, if you allow it and the app is open at that time.
- **[The piece that opens without internet](app/sw.js)**: stores the app's files on the device on the first visit, so it opens later with no connection.
- **[Info sheet for installing on your phone](app/manifest.webmanifest)**: tells your phone the app's name, color and icons, so it goes on the home screen and opens like an app.
- **[Computer program](desktop/main.js)**: opens the same app in its own window, with an icon near the clock and a keyboard shortcut; requires Node.js.
- **[Five ready-made prompts (in Portuguese)](prompts/PEDIDOS.md)**: help your AI rebuild the app and put it on your phone and on your computer; you can also keep the same data on all your devices (optional) and connect it to your calendar (optional).

**What comes with it**

- **[Manual from an empty folder to a working app](PLAYBOOK.en.md)**: shows every step, how to check that it worked and what to do about the most common errors.
- **[Tests for the math and the pieces](testes/app.test.js)**: check totals, dates, the spreadsheet, the copy and the installation, and that no tie to Claude is left; they use Node.js.
- **[Test with the internet cut off](testes/navegador.mjs)**: records an expense in a real browser, cuts the internet and checks that the app reopens with the data; uses Playwright.
- **[Automatic publishing](.github/workflows/pages.yml)**: publishes the app's page on GitHub with every change you send, once you turn this option on in your account.

---

## Technical setup

The full manual, from empty folder to the app in all three places, is in **[PLAYBOOK.en.md](PLAYBOOK.en.md)**.

```bash
git clone https://github.com/inematds/apps-free && cd apps-free

# testes da lógica, do PWA e "nada do Claude no código" (9)
node --test testes/app.test.js

# navegador de verdade: anota, recarrega, corta a internet e reabre (5 conferências; precisa do playwright)
python3 -m http.server 18765 --bind 127.0.0.1 &
NODE_PATH=<node_modules com playwright> node testes/navegador.mjs http://127.0.0.1:18765/app/

# programa de computador (Electron 33)
cd desktop && npm install && npm start        # abre o app; Ctrl/Cmd+Shift+G mostra/esconde
npm run smoke                                  # abre, confere a tela e fecha (grava "ok Meus gastos")
```

### How the app replaces the Claude pieces

| In the Claude app | In apps-free |
|---|---|
| `window.storage` (data in Claude, up to 100 MB) | the device's `localStorage` + JSON backup and CSV spreadsheet |
| notification through the Claude bridge | `Notification` from the browser or Electron |
| shortcut and menu bar through the bridge | Electron's `globalShortcut` and `Tray` |
| only opens online | service worker (`app/sw.js`) keeps the app on the device |
| `window.claude.complete` (the plan's AI) | the AI you choose, at its own cost, or none |

### Files

| File | What it is |
|---|---|
| `app/` | the sample app "Meus gastos" (HTML + JS, no build): `logica.js` (calculations, CSV, backup), `app.js` (screen), `sw.js` (offline), `manifest.webmanifest` (install on the phone) |
| `desktop/` | the desktop program (Electron): `main.js` opens `app/` from disk, with tray and shortcut |
| `testes/app.test.js` | 9 tests (node --test) |
| `testes/navegador.mjs` | test in Chromium with the internet cut off |
| `prompts/PEDIDOS.md` | ready-made requests |
| `PLAYBOOK.md` | from empty folder to working app |
| `guia/` | the guide (PT, `en/`, `es/`) |

## The process, from start to finish

🧠 session with Nei · ⚙️ script · 🤖 the person's AI (Claude Code/Codex)

| # | Step | Command / what happens | Who |
|---|---|---|---|
| 1 | Sample app | `app/` + `desktop/` | 🧠 |
| 2 | Tests | `node --test testes/app.test.js` → 9 OK; `testes/navegador.mjs` → 5 ok (with the internet cut off); `npm run smoke` → `ok Meus gastos` | ⚙️ |
| 3 | Guide | `guia/index.html` (PT) → `inema-traduz` → `guia/en/`, `guia/es/`; independent reviewer | 🧠 |
| 4 | Publish | `git push` (GitHub Pages via Actions publishes the guide and the app at `/app/`) + portal (`atualiza-portal`) | 🧠 |
| 5 | Videos | explicavideo + r7ex reel on lives8; the embed goes into the `#video` of the 3 guides | 🧠 ⚙️ |
| 6 | Telegram | topic in INEMA.VIBE with the link to the guide and the video | 🧠 |
| 7 | Use | the person pastes the request; the AI rebuilds their app following `PLAYBOOK.md` | 🤖 |

## Roadmap · Playbook · Kit

- **Roadmap** (understand): the guide.
- **Playbook** (build): [PLAYBOOK.en.md](PLAYBOOK.en.md).
- **Kit** (working): `app/`, `desktop/` and `testes/`.

## Tested and not tested (29/11/2026)

- Tested: 8 logic tests; Chromium browser with the internet cut off; Electron 33 on Linux (smoke).
- Not tested: Windows and Mac, physical phone (Android/iPhone), Supabase and Composio (optional, described in the requests).

---

Free kit from [INEMA.CLUB](https://inema.club).
