# apps-free — la app sale de Claude

[![Tu app libre: la app que hiciste en Claude, ahora tuya](guia/assets/banner-es.jpg)](https://inematds.github.io/apps-free/guia/es/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## Qué es

La app que instalas desde Claude ("Install as app") solo se abre con inicio de sesión, internet y tu plan, y solo existe en Claude
Desktop. Este kit gratuito enseña a tu IA (Claude Code o Codex) a rehacer esa app como **tuya**: en el navegador, en la pantalla
del celular (PWA, app instalable desde la página) y como programa de computadora que se abre sin internet (Electron). Los datos
quedan en tu dispositivo, con botón de copia. Trae una app de ejemplo que funciona en los tres lugares ("Meus gastos"),
pedidos listos y el manual desde la carpeta vacía hasta la app lista.

## 📖 Guía de uso

Guía completa: **https://inematds.github.io/apps-free/guia/es/** · App de ejemplo en vivo: **https://inematds.github.io/apps-free/app/**

## Para empezar (sin programar)

Abre Claude Code o Codex en una carpeta nueva y pega:

```text
Lee el repositorio https://github.com/inematds/apps-free (README, PLAYBOOK.md, app/ y desktop/). Quiero rehacer como
app MÍA una app que hice en Claude. Aquí está el código (o la descripción): [PEGA AQUÍ]. Sigue el kit: (1) haz una lista de lo que en
el código depende de Claude (window.claude, window.storage, avisos y atajos a través del puente de Claude); (2) cambia cada cosa
por una pieza mía: datos en mi dispositivo con botón de copia, aviso del propio sistema, y para la IA muéstrame las opciones
y el costo de cada una; (3) haz que funcione sin internet y prepara la versión de celular (PWA) y la de computadora
(Electron), como la app de ejemplo del kit. Antes de empezar, muéstrame el plan y el costo de cada parte. No publiques
nada, no crees cuentas y no gastes nada sin mi sí.
```

Más pedidos (datos en una base de datos en internet, agenda, publicar): [prompts/PEDIDOS.md](prompts/PEDIDOS.md).

## apps-free × Artefatos Livres

| | apps-free | Artefatos Livres |
|---|---|---|
| Para qué | la **app tuya**, que usas todos los días | la **página compartida por enlace** |
| Dónde funciona | navegador, celular (sin señal) y computadora (sin internet) | en una computadora o servidor tuyo, abierta por enlace |
| Quién la usa | tú y a quien le des la app | varias personas desde la dirección, con versiones y comentarios |
| Enlace | este repositorio | [inematds/artefatos-livres](https://github.com/inematds/artefatos-livres) |

Antes de salir: mira qué ata tu app en [La trampa del /APPs de Claude](https://inematds.github.io/claudeapps-armadilha/guia/es/).

---

## Instalación técnica

El manual completo, desde la carpeta vacía hasta la app en los tres lugares, está en **[PLAYBOOK.es.md](PLAYBOOK.es.md)**.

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

### Cómo la app reemplaza las piezas de Claude

| En la app de Claude | En apps-free |
|---|---|
| `window.storage` (datos en Claude, hasta 100 MB) | `localStorage` del dispositivo + copia JSON y planilla CSV |
| aviso a través del puente de Claude | `Notification` del navegador o de Electron |
| atajo y barra de menús a través del puente | `globalShortcut` y `Tray` de Electron |
| solo se abre en línea | el service worker (`app/sw.js`) guarda la app en el dispositivo |
| `window.claude.complete` (IA del plan) | la IA que elijas, con costo propio, o ninguna |

### Archivos

| Archivo | Qué es |
|---|---|
| `app/` | la app de ejemplo "Meus gastos" (HTML + JS, sin build): `logica.js` (cuentas, CSV, copia), `app.js` (pantalla), `sw.js` (sin internet), `manifest.webmanifest` (instalar en el celular) |
| `desktop/` | el programa de computadora (Electron): `main.js` abre `app/` desde el disco, con bandeja y atajo |
| `testes/app.test.js` | 9 pruebas (node --test) |
| `testes/navegador.mjs` | prueba en Chromium con internet cortado |
| `prompts/PEDIDOS.md` | pedidos listos |
| `PLAYBOOK.md` | desde la carpeta vacía hasta la app funcionando |
| `guia/` | la guía (PT, `en/`, `es/`) |

## El proceso, de principio a fin

🧠 sesión con Nei · ⚙️ script · 🤖 IA de la persona (Claude Code/Codex)

| # | Paso | Comando / qué ocurre | Quién |
|---|---|---|---|
| 1 | App de ejemplo | `app/` + `desktop/` | 🧠 |
| 2 | Pruebas | `node --test testes/app.test.js` → 9 OK; `testes/navegador.mjs` → 5 ok (con internet cortado); `npm run smoke` → `ok Meus gastos` | ⚙️ |
| 3 | Guía | `guia/index.html` (PT) → `inema-traduz` → `guia/en/`, `guia/es/`; revisor independiente | 🧠 |
| 4 | Publicar | `git push` (GitHub Pages mediante Actions publica la guía y la app en `/app/`) + portal (`atualiza-portal`) | 🧠 |
| 5 | Videos | explicavideo + reel r7ex en lives8; el embed entra en el `#video` de las 3 guías | 🧠 ⚙️ |
| 6 | Telegram | tema en INEMA.VIBE con el enlace de la guía y del video | 🧠 |
| 7 | Usar | la persona pega el pedido; la IA rehace su app siguiendo el `PLAYBOOK.md` | 🤖 |

## Roadmap · Playbook · Kit

- **Roadmap** (entender): la guía.
- **Playbook** (construir): [PLAYBOOK.es.md](PLAYBOOK.es.md).
- **Kit** (funcional): `app/`, `desktop/` y `testes/`.

## Probado y no probado (29/11/2026)

- Probado: 9 pruebas de la lógica; navegador Chromium con internet cortado; Electron 33 en Linux (smoke).
- No probado: Windows y Mac, celular físico (Android/iPhone), Supabase y Composio (opcionales, descritos en los pedidos).

---

Kit gratis de [INEMA.CLUB](https://inema.club).
