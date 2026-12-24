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

## Cuánto cuesta

La guía y el kit son gratuitos, y la app lista se abre sin suscripción. Para rehacer tu app, necesitas tener acceso a Claude Code o a Codex: revisa el precio en el sitio oficial. Solo hay cobro por uso si quieres una IA de pago por clave dentro de la app.

- **🧠 IA:** Claude Code o Codex lee el kit y rehace tu app. Eso gasta el límite de tu plan. La app de ejemplo no usa IA.
- **⚙️ Programa, sin IA:** La app funciona en el navegador, en el celular y en la computadora, con los datos en tu dispositivo. Usarla y probarla no gasta IA.
- **🔌 Servicio externo:** El ejemplo no llama a ninguna. Opcionales, no probados en el kit: Supabase y Composio, con plan gratis. La IA por clave dentro de la app cobra por uso.

## Qué incluye el kit

Este kit te ayuda a rehacer, con la ayuda de tu IA, la app que creaste en Claude como una app tuya, que abre sin internet en la computadora y en el celular. Para eso, recibes lo siguiente:

**Las piezas principales**

- **[App de ejemplo "Mis gastos"](app/index.html)**: anota gastos, suma el mes y separa por categoría; los datos quedan guardados en tu propio dispositivo.
- **[Copia de los datos y hoja de cálculo](app/app.js)**: descarga una copia de todos los gastos, trae esa copia de vuelta sin repetir y genera una hoja de cálculo del mes.
- **[Recordatorio de las 8 p. m.](app/app.js)**: muestra un aviso para anotar los gastos del día, si lo permites y la app está abierta a esa hora.
- **[Pieza que abre sin internet](app/sw.js)**: guarda los archivos de la app en el dispositivo en la primera visita, para que después abra sin conexión.
- **[Ficha para instalar en el celular](app/manifest.webmanifest)**: le dice al celular el nombre, el color y los íconos de la app, para que vaya a la pantalla de inicio y abra como aplicación.
- **[Programa de computadora](desktop/main.js)**: abre la misma app en ventana propia, con ícono cerca del reloj y atajo de teclado; necesita Node.js.
- **[Cinco pedidos listos (en portugués)](prompts/PEDIDOS.md)**: ayudan a tu IA a rehacer la app y ponerla en el celular y en la computadora; opcional: tener los mismos datos en todos tus dispositivos y conectarla al calendario.

**Lo que viene incluido**

- **[Manual desde la carpeta vacía hasta la app](PLAYBOOK.es.md)**: muestra cada paso, cómo comprobar que salió bien y qué hacer en los errores más comunes.
- **[Pruebas de las cuentas y de las piezas](testes/app.test.js)**: revisan sumas, fechas, hoja de cálculo, copia e instalación, y que no haya quedado ninguna conexión con Claude; usan Node.js.
- **[Prueba con internet cortado](testes/navegador.mjs)**: anota un gasto en un navegador real, corta el internet y comprueba que la app vuelva a abrir con los datos; usa Playwright.
- **[Publicación automática](.github/workflows/pages.yml)**: publica la página de la app en GitHub con cada cambio enviado, después de que activas esa opción en tu cuenta.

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
