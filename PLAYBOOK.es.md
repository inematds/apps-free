# PLAYBOOK — apps-free: de la carpeta vacía a tu app en tres lugares

## 1. Qué vas a construir

Una app **tuya**, sin depender de Claude: el mismo código se abre en el navegador, se convierte en un icono en la pantalla del celular y se convierte en un programa
de computadora. En los tres lugares abre sin internet, y los datos se quedan en el dispositivo. El ejemplo es "Meus gastos" (mis gastos);
cámbialo por tu app en el paso 2.

```
             app/  (HTML + JS, sin build)
   ┌──────────────┼───────────────────────────┐
   │              │                           │
navegador     celular (PWA)            computadora (Electron)
GitHub Pages  manifest + sw.js         desktop/main.js abre app/ desde el disco
   │              │                           │
   └── datos en el dispositivo (localStorage) + copia JSON/CSV ──┘
```

## 2. Antes de empezar

| Necesitas | Versión probada |
|---|---|
| Node.js | 24 (Electron trae su propio navegador) |
| Python 3 | 3.12 (solo para servir la carpeta en la prueba local) |
| Git y una cuenta gratuita en GitHub | para publicar en el celular |
| Claude Code o Codex | para rehacer TU app (paso 2) |

Costo: cero (GitHub Pages y Electron son gratuitos), al 29/11/2026. Si tu app usa IA, esa parte tiene su propio costo.
Probado en Linux (Ubuntu, Chromium y Electron 33). Windows, Mac y celular físico no se probaron.

## 3. El árbol final

```
apps-free/
├── app/                      la app (esto es lo que va al navegador y al celular)
│   ├── index.html            la pantalla
│   ├── app.js                conecta la pantalla con los datos; aviso a las 20h; registra sw.js
│   ├── logica.js             cuentas, planilla CSV, copia JSON (sin pantalla: se puede probar)
│   ├── sw.js                 guarda los archivos en el dispositivo (abre sin internet)
│   ├── manifest.webmanifest  nombre, color e iconos para instalar en el celular
│   └── icones/icone-192.png, icone-512.png
├── desktop/
│   ├── main.js               programa de computadora: ventana, bandeja, atajo
│   └── package.json          Electron 33
├── testes/
│   ├── app.test.js           9 pruebas (node --test)
│   └── navegador.mjs         prueba en Chromium con internet cortado
└── .github/workflows/pages.yml   publica en GitHub Pages en cada push
```

## 4. Pasos

### Paso 1 — Consigue el kit · 🧠 tú

```bash
git clone https://github.com/inematds/apps-free ~/projetos/meu-app && cd ~/projetos/meu-app
node --test testes/app.test.js
```
Verificación: `ℹ pass 9` y `ℹ fail 0`.

### Paso 2 — Cambia el ejemplo por TU app · 🤖 Claude Code/Codex

En Claude, abre la página de tu app (el artifact) y, en su menú, copia el código. Pégalo en el pedido:

```text
Lee este proyecto (README.md, PLAYBOOK.md, app/ y desktop/). Este es el código de mi app hecha en Claude: [PEGA AQUÍ].
Rehaz mi app dentro de app/, con el mismo formato de "Meus gastos": (1) lógica sin pantalla en app/logica.js, con pruebas
en testes/app.test.js; (2) cambia window.storage por localStorage, con botones de copia JSON y planilla CSV;
(3) cambia los avisos y atajos del puente de Claude por Notification (navegador) y globalShortcut (desktop/main.js);
(4) si el código usa window.claude (la IA de Claude), detente y muéstrame las opciones (IA con clave, IA local o sin IA)
con el costo de cada una; (5) actualiza la lista ARQUIVOS de app/sw.js con todos los archivos que carga index.html.
Ejecuta node --test testes/app.test.js al final. No publiques nada sin mi sí.
```
Verificación: `node --test testes/app.test.js` → `ℹ fail 0`, y la prueba "nada do Claude no app" pasa
(ningún `window.claude` ni `window.storage` en `app/`).

### Paso 3 — Míralo en el navegador y corta internet · ⚙️ script

```bash
python3 -m http.server 18765 --bind 127.0.0.1 &
NODE_PATH=<carpeta node_modules que tenga playwright> node testes/navegador.mjs http://127.0.0.1:18765/app/
kill %1
```
Verificación: cinco líneas `ok`, la última `ok   abre SEM internet, com os dados`.
¿No tienes Playwright? Abre `http://127.0.0.1:18765/app/`, anota algo, apaga el Wi-Fi y recarga: tiene que abrir.

Lo que hace que abra sin internet (`app/sw.js`, completo):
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
¿Cambiaste la app? Cambia `VERSAO` (ej.: `meus-gastos-v2`) para que los dispositivos descarguen la versión nueva.

### Paso 4 — Ponla en el celular (GitHub Pages) · 🧠 tú + ⚙️ GitHub

El kit ya trae `.github/workflows/pages.yml`. Crea tu repositorio y activa Pages:

```bash
git remote set-url origin https://github.com/<TU_USUARIO>/meu-app.git
git push -u origin main
gh api -X POST repos/<TU_USUARIO>/meu-app/pages -f build_type=workflow
```
Verificación: en ~1 min, `https://<TU_USUARIO>.github.io/meu-app/app/` abre. En el celular: Android (Chrome) → menú →
"Añadir a pantalla de inicio"; iPhone (Safari) → Compartir → "Añadir a pantalla de inicio".

Lo que permite instalarla (`app/manifest.webmanifest`): `"display": "standalone"` (abre en pantalla completa), `start_url`, y los
iconos de 192 y 512 px. La prueba "PWA: manifesto completo" verifica los tres.

### Paso 5 — Ponla en la computadora (Electron) · ⚙️ script

```bash
cd desktop
npm install                 # descarga Electron 33 (~100 MB, una sola vez)
npm start                   # abre la app; cerrar la ventana la manda a la bandeja; Ctrl/Cmd+Shift+G muestra/oculta
npm run smoke               # prueba: abre, verifica la pantalla y cierra
cat "$(node -e "console.log(require('os').tmpdir())")/apps-free-smoke.txt"
```
Verificación: `ok Meus gastos`. En Linux sin pantalla, ejecútalo con `DISPLAY=:99` (Xvfb).

El fragmento que crea el programa (`desktop/main.js`):
```js
janela = new BrowserWindow({ width: 480, height: 760, title: 'Meus gastos', icon: ICONE,
  webPreferences: { contextIsolation: true, sandbox: true } });
janela.loadFile(path.join(__dirname, '..', 'app', 'index.html'));      // la MISMA app, desde el disco
globalShortcut.register('CommandOrControl+Shift+G', () => { janela.isVisible() ? janela.hide() : janela.show(); });
```
Instalador para Windows o Mac: usa el pedido 3 de `prompts/PEDIDOS.md` (electron-builder; no probado en este kit).

### Paso 6 (opcional) — Los mismos datos en todos los dispositivos · 🤖 Claude Code/Codex

Pedido 4 de `prompts/PEDIDOS.md` (Supabase, plan gratuito). Mantiene la copia local para abrir sin internet.
No probado en este kit.

### Paso 7 (opcional) — Agenda y otros servicios · 🤖 Claude Code/Codex

Pedido 5 de `prompts/PEDIDOS.md` (Composio, plan gratuito). La clave queda fuera del proyecto. No probado en este kit.

## 5. Programación y monitoreo

No hay ningún servicio en ejecución: la app es estática. Lo que funciona solo:
- **Publicación:** cada `git push` dispara `.github/workflows/pages.yml`. Para verlo: `gh run list --limit 3` → `completed success`.
- **Aviso diario:** la app avisa a las 20h mientras esté abierta (en la computadora, se queda en la bandeja).
- **Actualizar los dispositivos:** cambia `VERSAO` en `sw.js` y haz push; los dispositivos toman la versión nueva la próxima vez que se abra con internet.

## 6. Cuando algo salga mal

| Síntoma | Causa | Corrección |
|---|---|---|
| La prueba del navegador espera 30 s y falla | otra cosa ya usa el puerto 8765/18765 | usa otro puerto en `http.server` y en la URL |
| La app no abre sin internet | un archivo cargado por `index.html` faltó en la lista `ARQUIVOS` | la prueba "service worker guarda todos os arquivos" indica cuál |
| El celular muestra la versión vieja | `VERSAO` de `sw.js` no cambió | sube la versión y haz push |
| `npm run smoke` no graba nada | Linux sin pantalla | `DISPLAY=:99` con Xvfb, o ejecútalo en una sesión con pantalla |
| Pages rechazó el push | la rama se subió como `master` | `git branch -M main` antes del primer push |

## 7. Próximos pasos

- Cambia "Meus gastos" por tu app (paso 2) y mantén las pruebas pasando.
- Página que varias personas usan mediante un enlace, con versiones y comentarios: [Artefatos Livres](https://github.com/inematds/artefatos-livres).
- Antes de sacar una app de Claude, mira qué la ata: [claudeapps-armadilha](https://github.com/inematds/claudeapps-armadilha).
