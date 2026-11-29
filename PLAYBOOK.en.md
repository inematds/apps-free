# PLAYBOOK — apps-free: from an empty folder to your app in three places

## 1. What you will build

An app of **your own**, with no dependency on Claude: the same code opens in the browser, becomes an icon on the phone
screen and becomes a desktop program. In all three places it opens without internet, and the data stays on the device.
The example is "Meus gastos" ("My expenses"); swap in your own app in step 2.

```
             app/  (HTML + JS, no build)
   ┌──────────────┼───────────────────────────┐
   │              │                           │
browser       phone (PWA)               computer (Electron)
GitHub Pages  manifest + sw.js         desktop/main.js opens app/ from disk
   │              │                           │
   └── data on the device (localStorage) + JSON/CSV copy ──┘
```

## 2. Before you start

| You need | Tested version |
|---|---|
| Node.js | 24 (Electron ships its own browser) |
| Python 3 | 3.12 (only to serve the folder in the local test) |
| Git and a free GitHub account | to publish to the phone |
| Claude Code or Codex | to rebuild YOUR app (step 2) |

Cost: zero (GitHub Pages and Electron are free), as of 29/11/2026. If your app uses AI, that part has its own cost.
Tested on Linux (Ubuntu, Chromium and Electron 33). Windows, Mac and a physical phone were not tested.

## 3. The final tree

```
apps-free/
├── app/                      the app (this is what goes to the browser and the phone)
│   ├── index.html            the screen
│   ├── app.js                connects the screen to the data; 8 pm reminder; registers sw.js
│   ├── logica.js             calculations, CSV spreadsheet, JSON copy (no screen: testable)
│   ├── sw.js                 stores the files on the device (opens without internet)
│   ├── manifest.webmanifest  name, color and icons for installing on the phone
│   └── icones/icone-192.png, icone-512.png
├── desktop/
│   ├── main.js               desktop program: window, tray, shortcut
│   └── package.json          Electron 33
├── testes/
│   ├── app.test.js           9 tests (node --test)
│   └── navegador.mjs         test in Chromium with the internet cut off
└── .github/workflows/pages.yml   publishes to GitHub Pages on every push
```

## 4. Steps

### Step 1 — Get the kit · 🧠 you

```bash
git clone https://github.com/inematds/apps-free ~/projetos/meu-app && cd ~/projetos/meu-app
node --test testes/app.test.js
```
Check: `ℹ pass 9` and `ℹ fail 0`.

### Step 2 — Swap the example for YOUR app · 🤖 Claude Code/Codex

In Claude, open your app's page (the artifact) and, in its menu, copy the code. Paste it into the request:

```text
Read this project (README.md, PLAYBOOK.en.md, app/ and desktop/). This is the code of my app made in Claude: [PASTE HERE].
Rebuild my app inside app/, in the same format as "Meus gastos": (1) screenless logic in app/logica.js, with tests
in testes/app.test.js; (2) replace window.storage with localStorage, with buttons for a JSON copy and a CSV spreadsheet;
(3) replace the Claude bridge's notifications and shortcuts with Notification (browser) and globalShortcut (desktop/main.js);
(4) if the code uses window.claude (Claude's AI), stop and show me the options (AI by key, local AI or no AI)
with the cost of each; (5) update the ARQUIVOS list in app/sw.js with all the files that index.html loads.
Run node --test testes/app.test.js at the end. Do not publish anything without my yes.
```
Check: `node --test testes/app.test.js` → `ℹ fail 0`, and the test "nada do Claude no app" ("nothing from Claude in the app") passes
(no `window.claude` or `window.storage` in `app/`).

### Step 3 — See it in the browser and cut the internet · ⚙️ script

```bash
python3 -m http.server 18765 --bind 127.0.0.1 &
NODE_PATH=<node_modules folder that has playwright> node testes/navegador.mjs http://127.0.0.1:18765/app/
kill %1
```
Check: five `ok` lines, the last one `ok   abre SEM internet, com os dados` ("opens WITHOUT internet, with the data").
No Playwright? Open `http://127.0.0.1:18765/app/`, write something down, turn off the Wi-Fi and reload: it has to open.

What makes it open without internet (`app/sw.js`, in full):
```js
const VERSAO = 'meus-gastos-v1';
const ARQUIVOS = ['./', 'index.html', 'app.js', 'logica.js', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(resp => {
    const copia = resp.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); return resp;
  }).catch(() => caches.match('index.html'))));
});
```
Changed the app? Change `VERSAO` (e.g. `meus-gastos-v2`) so that devices download the new version.

### Step 4 — Put it on the phone (GitHub Pages) · 🧠 you + ⚙️ GitHub

The kit already includes `.github/workflows/pages.yml`. Create your repository and turn on Pages:

```bash
git remote set-url origin https://github.com/<YOUR_USER>/meu-app.git
git push -u origin main
gh api -X POST repos/<YOUR_USER>/meu-app/pages -f build_type=workflow
```
Check: in ~1 min, `https://<YOUR_USER>.github.io/meu-app/app/` opens. On the phone: Android (Chrome) → menu →
"Add to Home screen"; iPhone (Safari) → Share → "Add to Home Screen".

What makes it installable (`app/manifest.webmanifest`): `"display": "standalone"` (opens full screen), `start_url`, and the
192 and 512 px icons. The test "PWA: manifesto completo" ("PWA: complete manifest") checks all three.

### Step 5 — Put it on the computer (Electron) · ⚙️ script

```bash
cd desktop
npm install                 # downloads Electron 33 (~100 MB, once)
npm start                   # opens the app; closing the window sends it to the tray; Ctrl/Cmd+Shift+G shows/hides
npm run smoke               # test: opens, checks the screen and closes
cat "$(node -e "console.log(require('os').tmpdir())")/apps-free-smoke.txt"
```
Check: `ok Meus gastos`. On Linux without a screen, run it with `DISPLAY=:99` (Xvfb).

The snippet that makes the program (`desktop/main.js`):
```js
janela = new BrowserWindow({ width: 480, height: 760, title: 'Meus gastos', icon: ICONE,
  webPreferences: { contextIsolation: true, sandbox: true } });
janela.loadFile(path.join(__dirname, '..', 'app', 'index.html'));      // the SAME app, from disk
globalShortcut.register('CommandOrControl+Shift+G', () => { janela.isVisible() ? janela.hide() : janela.show(); });
```
Installer for Windows or Mac: use request 3 in `prompts/PEDIDOS.md` (electron-builder; not tested in this kit).

### Step 6 (optional) — Same data on all devices · 🤖 Claude Code/Codex

Request 4 in `prompts/PEDIDOS.md` (Supabase, free plan). Keeps the local copy so it opens without internet.
Not tested in this kit.

### Step 7 (optional) — Calendar and other services · 🤖 Claude Code/Codex

Request 5 in `prompts/PEDIDOS.md` (Composio, free plan). The key stays outside the project. Not tested in this kit.

## 5. Scheduling and monitoring

There is no service running: the app is static. What runs on its own:
- **Publishing:** each `git push` triggers `.github/workflows/pages.yml`. To check: `gh run list --limit 3` → `completed success`.
- **Daily reminder:** the app notifies you at 8 pm while it is open (on the computer, it stays in the tray).
- **Updating the devices:** change `VERSAO` in `sw.js` and push; devices get the new version the next time they open with internet.

## 6. When something goes wrong

| Symptom | Cause | Fix |
|---|---|---|
| The browser test waits 30 s and fails | something else is already using port 8765/18765 | use another port in `http.server` and in the URL |
| The app does not open without internet | a file loaded by `index.html` is missing from the `ARQUIVOS` list | the test "service worker guarda todos os arquivos" ("service worker stores all files") points out which one |
| The phone shows the old version | `VERSAO` in `sw.js` did not change | bump the version and push |
| `npm run smoke` writes nothing | Linux without a screen | `DISPLAY=:99` with Xvfb, or run it in a session with a screen |
| Pages rejected the push | the branch went up as `master` | `git branch -M main` before the first push |

## 7. Next steps

- Swap "Meus gastos" for your app (step 2) and keep the tests passing.
- A page that several people use through a link, with versions and comments: [Artefatos Livres](https://github.com/inematds/artefatos-livres).
- Before taking an app out of Claude, see what ties it there: [claudeapps-armadilha](https://github.com/inematds/claudeapps-armadilha).
