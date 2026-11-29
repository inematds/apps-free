# PLAYBOOK — apps-free: da pasta vazia ao seu app em três lugares

## 1. O que você vai construir

Um app **seu**, sem depender do Claude: o mesmo código abre no navegador, vira ícone na tela do celular e vira programa
de computador. Nos três lugares ele abre sem internet, e os dados ficam no aparelho. O exemplo é o "Meus gastos";
troque pelo seu app no passo 2.

```
             app/  (HTML + JS, sem build)
   ┌──────────────┼───────────────────────────┐
   │              │                           │
navegador     celular (PWA)            computador (Electron)
GitHub Pages  manifest + sw.js         desktop/main.js abre app/ do disco
   │              │                           │
   └── dados no aparelho (localStorage) + cópia JSON/CSV ──┘
```

## 2. Antes de começar

| Precisa | Versão testada |
|---|---|
| Node.js | 24 (o Electron traz o próprio navegador) |
| Python 3 | 3.12 (só para servir a pasta no teste local) |
| Git e uma conta grátis no GitHub | para publicar no celular |
| Claude Code ou Codex | para refazer o SEU app (passo 2) |

Custo: zero (GitHub Pages e Electron são grátis), em 29/11/2026. Se o seu app usa IA, essa parte tem custo próprio.
Testado no Linux (Ubuntu, Chromium e Electron 33). Windows, Mac e celular físico não foram testados.

## 3. A árvore final

```
apps-free/
├── app/                      o app (é isto que vai para o navegador e o celular)
│   ├── index.html            a tela
│   ├── app.js                liga a tela aos dados; aviso às 20h; registra o sw.js
│   ├── logica.js             contas, planilha CSV, cópia JSON (sem tela: testável)
│   ├── sw.js                 guarda os arquivos no aparelho (abre sem internet)
│   ├── manifest.webmanifest  nome, cor e ícones para instalar no celular
│   └── icones/icone-192.png, icone-512.png
├── desktop/
│   ├── main.js               programa de computador: janela, bandeja, atalho
│   └── package.json          Electron 33
├── testes/
│   ├── app.test.js           9 testes (node --test)
│   └── navegador.mjs         teste no Chromium com a internet cortada
└── .github/workflows/pages.yml   publica no GitHub Pages a cada push
```

## 4. Passos

### Passo 1 — Pegue o kit · 🧠 você

```bash
git clone https://github.com/inematds/apps-free ~/projetos/meu-app && cd ~/projetos/meu-app
node --test testes/app.test.js
```
Conferência: `ℹ pass 9` e `ℹ fail 0`.

### Passo 2 — Troque o exemplo pelo SEU app · 🤖 Claude Code/Codex

No Claude, abra a página do seu app (o artifact) e, no menu dela, copie o código. Cole no pedido:

```text
Leia este projeto (README.md, PLAYBOOK.md, app/ e desktop/). Este é o código do meu app feito no Claude: [COLE AQUI].
Refaça o meu app dentro de app/, no mesmo formato do "Meus gastos": (1) lógica sem tela em app/logica.js, com testes
em testes/app.test.js; (2) troque window.storage por localStorage, com botões de cópia JSON e planilha CSV;
(3) troque avisos e atalhos da ponte do Claude por Notification (navegador) e globalShortcut (desktop/main.js);
(4) se o código usa window.claude (a IA do Claude), pare e me mostre as opções (IA por chave, IA local ou sem IA)
com o custo de cada uma; (5) atualize a lista ARQUIVOS do app/sw.js com todos os arquivos que o index.html carrega.
Rode node --test testes/app.test.js no fim. Não publique nada sem o meu sim.
```
Conferência: `node --test testes/app.test.js` → `ℹ fail 0`, e o teste "nada do Claude no app" passa
(nenhum `window.claude` nem `window.storage` em `app/`).

### Passo 3 — Veja no navegador e corte a internet · ⚙️ script

```bash
python3 -m http.server 18765 --bind 127.0.0.1 &
NODE_PATH=<pasta node_modules que tenha o playwright> node testes/navegador.mjs http://127.0.0.1:18765/app/
kill %1
```
Conferência: cinco linhas `ok`, a última `ok   abre SEM internet, com os dados`.
Sem Playwright? Abra `http://127.0.0.1:18765/app/`, anote algo, desligue o Wi-Fi e recarregue: tem de abrir.

O que faz abrir sem internet (`app/sw.js`, inteiro):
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
Mudou o app? Troque `VERSAO` (ex.: `meus-gastos-v2`) para os aparelhos baixarem a versão nova.

### Passo 4 — Ponha no celular (GitHub Pages) · 🧠 você + ⚙️ GitHub

O kit já traz `.github/workflows/pages.yml`. Crie o seu repositório e ligue o Pages:

```bash
git remote set-url origin https://github.com/<SEU_USUARIO>/meu-app.git
git push -u origin main
gh api -X POST repos/<SEU_USUARIO>/meu-app/pages -f build_type=workflow
```
Conferência: em ~1 min, `https://<SEU_USUARIO>.github.io/meu-app/app/` abre. No celular: Android (Chrome) → menu →
"Adicionar à tela inicial"; iPhone (Safari) → Compartilhar → "Adicionar à Tela de Início".

O que faz instalar (`app/manifest.webmanifest`): `"display": "standalone"` (abre em tela cheia), `start_url`, e os
ícones de 192 e 512 px. O teste "PWA: manifesto completo" confere os três.

### Passo 5 — Ponha no computador (Electron) · ⚙️ script

```bash
cd desktop
npm install                 # baixa o Electron 33 (~100 MB, uma vez)
npm start                   # abre o app; fechar a janela manda para a bandeja; Ctrl/Cmd+Shift+G mostra/esconde
npm run smoke               # teste: abre, confere a tela e fecha
cat "$(node -e "console.log(require('os').tmpdir())")/apps-free-smoke.txt"
```
Conferência: `ok Meus gastos`. No Linux sem tela, rode com `DISPLAY=:99` (Xvfb).

O trecho que faz o programa (`desktop/main.js`):
```js
janela = new BrowserWindow({ width: 480, height: 760, title: 'Meus gastos', icon: ICONE,
  webPreferences: { contextIsolation: true, sandbox: true } });
janela.loadFile(path.join(__dirname, '..', 'app', 'index.html'));      // o MESMO app, do disco
globalShortcut.register('CommandOrControl+Shift+G', () => { janela.isVisible() ? janela.hide() : janela.show(); });
```
Instalador para Windows ou Mac: use o pedido 3 de `prompts/PEDIDOS.md` (electron-builder; não testado neste kit).

### Passo 6 (opcional) — Mesmos dados em todos os aparelhos · 🤖 Claude Code/Codex

Pedido 4 de `prompts/PEDIDOS.md` (Supabase, plano grátis). Mantém a cópia local para abrir sem internet.
Não testado neste kit.

### Passo 7 (opcional) — Agenda e outros serviços · 🤖 Claude Code/Codex

Pedido 5 de `prompts/PEDIDOS.md` (Composio, plano grátis). A chave fica fora do projeto. Não testado neste kit.

## 5. Agendamento e monitoramento

Não há serviço rodando: o app é estático. O que roda sozinho:
- **Publicação:** cada `git push` dispara `.github/workflows/pages.yml`. Ver: `gh run list --limit 3` → `completed success`.
- **Aviso diário:** o app avisa às 20h enquanto estiver aberto (no computador, ele fica na bandeja).
- **Atualizar os aparelhos:** troque `VERSAO` no `sw.js` e faça push; os aparelhos pegam a versão nova na próxima abertura com internet.

## 6. Quando der errado

| Sintoma | Causa | Correção |
|---|---|---|
| O teste do navegador espera 30 s e falha | outra coisa já usa a porta 8765/18765 | use outra porta no `http.server` e na URL |
| O app não abre sem internet | um arquivo carregado pelo `index.html` faltou na lista `ARQUIVOS` | o teste "service worker guarda todos os arquivos" aponta qual |
| O celular mostra a versão velha | `VERSAO` do `sw.js` não mudou | suba a versão e faça push |
| `npm run smoke` não grava nada | Linux sem tela | `DISPLAY=:99` com Xvfb, ou rode numa sessão com tela |
| Pages recusou o push | o branch subiu como `master` | `git branch -M main` antes do primeiro push |

## 7. Próximos passos

- Troque o "Meus gastos" pelo seu app (passo 2) e mantenha os testes passando.
- Página que várias pessoas usam por link, com versões e comentários: [Artefatos Livres](https://github.com/inematds/artefatos-livres).
- Antes de tirar um app do Claude, veja o que o prende: [claudeapps-armadilha](https://github.com/inematds/claudeapps-armadilha).
