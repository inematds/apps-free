# apps-free — o app sai do Claude

[![Seu app livre: o app que você fez no Claude, agora seu](guia/assets/banner.jpg)](https://inematds.github.io/apps-free/guia/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

## O que é

O app que você instala pelo Claude ("Install as app") só abre com login, internet e o seu plano, e só existe no Claude
Desktop. Este kit gratuito ensina a sua IA (Claude Code ou Codex) a refazer esse app como **seu**: no navegador, na tela
do celular (PWA, app instalável pela página) e como programa de computador que abre sem internet (Electron). Os dados
ficam no seu aparelho, com botão de cópia. Traz um app de exemplo funcionando nos três lugares ("Meus gastos"),
pedidos prontos e o manual da pasta vazia ao app pronto.

## 📖 Guia de uso

Guia completo: **https://inematds.github.io/apps-free/guia/** · App de exemplo ao vivo: **https://inematds.github.io/apps-free/app/**

## Para começar (sem programar)

Abra o Claude Code ou o Codex numa pasta nova e cole:

```text
Leia o repositório https://github.com/inematds/apps-free (README, PLAYBOOK.md, app/ e desktop/). Quero refazer como
app MEU um app que eu fiz no Claude. Aqui está o código (ou a descrição): [COLE AQUI]. Siga o kit: (1) liste o que no
código depende do Claude (window.claude, window.storage, avisos e atalhos pela ponte do Claude); (2) troque cada coisa
por uma peça minha: dados no meu aparelho com botão de cópia, aviso do próprio sistema, e para a IA me mostre as opções
e o custo de cada uma; (3) faça funcionar sem internet e prepare a versão de celular (PWA) e a de computador
(Electron), como o app de exemplo do kit. Antes de começar, me mostre o plano e o custo de cada parte. Não publique
nada, não crie conta e não gaste nada sem o meu sim.
```

Mais pedidos (dados em banco na internet, agenda, publicar): [prompts/PEDIDOS.md](prompts/PEDIDOS.md).

## apps-free × Artefatos Livres

| | apps-free | Artefatos Livres |
|---|---|---|
| Para quê | o **app seu**, que você usa todo dia | a **página compartilhada por link** |
| Onde roda | navegador, celular (sem sinal) e computador (sem internet) | num computador ou servidor seu, aberto por link |
| Quem usa | você e quem você der o app | várias pessoas pelo endereço, com versões e comentários |
| Link | este repositório | [inematds/artefatos-livres](https://github.com/inematds/artefatos-livres) |

Antes de sair: veja o que prende o seu app em [A armadilha do /APPs do Claude](https://inematds.github.io/claudeapps-armadilha/guia/).

---

## Instalação técnica

O manual completo, da pasta vazia ao app nos três lugares, está no **[PLAYBOOK.md](PLAYBOOK.md)**.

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

### Como o app troca as peças do Claude

| No app do Claude | No apps-free |
|---|---|
| `window.storage` (dados no Claude, até 100 MB) | `localStorage` do aparelho + cópia JSON e planilha CSV |
| aviso pela ponte do Claude | `Notification` do navegador ou do Electron |
| atalho e barra de menus pela ponte | `globalShortcut` e `Tray` do Electron |
| só abre online | service worker (`app/sw.js`) guarda o app no aparelho |
| `window.claude.complete` (IA do plano) | a IA que você escolher, com custo próprio, ou nenhuma |

### Arquivos

| Arquivo | O que é |
|---|---|
| `app/` | o app de exemplo "Meus gastos" (HTML + JS, sem build): `logica.js` (contas, CSV, cópia), `app.js` (tela), `sw.js` (sem internet), `manifest.webmanifest` (instalar no celular) |
| `desktop/` | o programa de computador (Electron): `main.js` abre o `app/` do disco, com bandeja e atalho |
| `testes/app.test.js` | 9 testes (node --test) |
| `testes/navegador.mjs` | teste no Chromium com a internet cortada |
| `prompts/PEDIDOS.md` | pedidos prontos |
| `PLAYBOOK.md` | da pasta vazia ao app funcionando |
| `guia/` | o guia (PT, `en/`, `es/`) |

## O processo, do início ao fim

🧠 sessão com o Nei · ⚙️ script · 🤖 IA da pessoa (Claude Code/Codex)

| # | Passo | Comando / o que acontece | Quem |
|---|---|---|---|
| 1 | App de exemplo | `app/` + `desktop/` | 🧠 |
| 2 | Testes | `node --test testes/app.test.js` → 9 OK; `testes/navegador.mjs` → 5 ok (com a internet cortada); `npm run smoke` → `ok Meus gastos` | ⚙️ |
| 3 | Guia | `guia/index.html` (PT) → `inema-traduz` → `guia/en/`, `guia/es/`; revisor independente | 🧠 |
| 4 | Publicar | `git push` (GitHub Pages via Actions publica o guia e o app em `/app/`) + portal (`atualiza-portal`) | 🧠 |
| 5 | Vídeos | explicavideo + reel r7ex no lives8; o embed entra no `#video` dos 3 guias | 🧠 ⚙️ |
| 6 | Telegram | tópico no INEMA.VIBE com o link do guia e do vídeo | 🧠 |
| 7 | Usar | a pessoa cola o pedido; a IA refaz o app dela seguindo o `PLAYBOOK.md` | 🤖 |

## Roadmap · Playbook · Kit

- **Roadmap** (entender): o guia.
- **Playbook** (construir): [PLAYBOOK.md](PLAYBOOK.md).
- **Kit** (funcional): `app/`, `desktop/` e `testes/`.

## Testado e não testado (29/11/2026)

- Testado: 9 testes da lógica; navegador Chromium com a internet cortada; Electron 33 no Linux (smoke).
- Não testado: Windows e Mac, celular físico (Android/iPhone), Supabase e Composio (opcionais, descritos nos pedidos).

---

Kit grátis do [INEMA.CLUB](https://inema.club).
