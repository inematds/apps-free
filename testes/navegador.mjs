// Teste no navegador de verdade (Playwright/Chromium): anota um gasto, recarrega, corta a internet e reabre.
// Uso: node testes/navegador.mjs <url-do-app>   (ex.: http://127.0.0.1:18765/app/)
// Precisa do pacote playwright (NODE_PATH apontando para um node_modules que o tenha).
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://127.0.0.1:18765/app/';
const passos = [];
const ok = (nome, cond) => { passos.push(`${cond ? 'ok  ' : 'FALHOU'} ${nome}`); if (!cond) process.exitCode = 1; };

const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 800 } });
const pg = await ctx.newPage();
await pg.goto(URL);
await pg.waitForFunction(() => window.__appsFreePronto === true);
ok('abre e desenha a tela', (await pg.title()) === 'Meus gastos');
await pg.evaluate(() => navigator.serviceWorker.ready);
ok('service worker ativo (guarda o app no aparelho)', await pg.evaluate(() => !!navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(r => !!r.active)));
await pg.fill('#desc', 'mercado'); await pg.fill('#valor', '42,50'); await pg.click('button[type=submit]');
ok('anota o gasto e soma', (await pg.textContent('#tot')).includes('42,50'));
await pg.reload(); await pg.waitForFunction(() => window.__appsFreePronto === true);
ok('dados continuam depois de recarregar', (await pg.textContent('#tot')).includes('42,50'));
await ctx.setOffline(true);
await pg.reload(); await pg.waitForFunction(() => window.__appsFreePronto === true, null, { timeout: 8000 });
ok('abre SEM internet, com os dados', (await pg.textContent('#tot')).includes('42,50'));
await pg.screenshot({ path: process.env.SHOT || 'testes/app-offline.png' });
await nav.close();
console.log(passos.join('\n'));
