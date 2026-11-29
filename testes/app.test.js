// Testes do app de exemplo. Rodar: node --test testes/
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const L = require('../app/logica.js');
const APP = path.join(__dirname, '..', 'app');

test('novoGasto aceita vírgula e arredonda', () => {
  const g = L.novoGasto(' mercado ', '12,345', 'mercado', '2026-11-29');
  assert.equal(g.valor, 12.35); assert.equal(g.descricao, 'mercado'); assert.equal(g.data, '2026-11-29');
});
test('data é a do relógio local, não UTC (gasto das 22h fica no dia certo)', () => {
  assert.equal(L.hoje(new Date(2026, 10, 29, 22, 30)), '2026-11-29');
  assert.equal(L.hoje(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
});
test('novoGasto recusa vazio e valor inválido', () => {
  assert.throws(() => L.novoGasto('', '10'));
  assert.throws(() => L.novoGasto('x', '-1'));
  assert.throws(() => L.novoGasto('x', 'abc'));
});
test('total e categorias do mês', () => {
  const gs = [L.novoGasto('a', 10, 'casa', '2026-11-01'), L.novoGasto('b', 5.5, 'lazer', '2026-11-02'),
              L.novoGasto('c', 2, 'casa', '2026-11-03'), L.novoGasto('d', 99, 'casa', '2026-10-30')];
  const nov = L.doMes(gs, '2026-11');
  assert.equal(nov.length, 3); assert.equal(L.total(nov), 17.5);
  assert.deepEqual(L.porCategoria(nov), [['casa', 12], ['lazer', 5.5]]);
});
test('CSV com ponto e vírgula, aspas e vírgula decimal', () => {
  const csv = L.paraCSV([L.novoGasto('pão "francês"', 3.2, 'mercado', '2026-11-29')]);
  assert.equal(csv.split('\n')[1], '2026-11-29;"pão ""francês""";"mercado";3,20');
});
test('cópia: exporta, importa e não duplica', () => {
  const gs = [L.novoGasto('a', 1, 'casa', '2026-11-01')];
  const volta = L.importar(JSON.stringify({ gastos: gs }));
  assert.equal(volta.length, 1);
  assert.equal(L.juntar(gs, volta).length, 1);
  assert.throws(() => L.importar('{"x":1}'));
});
test('PWA: manifesto completo para instalar no celular', () => {
  const m = JSON.parse(fs.readFileSync(path.join(APP, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.display, 'standalone'); assert.ok(m.start_url && m.name && m.short_name);
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(APP, i.src)), i.src);
  assert.ok(m.icons.some(i => i.sizes === '512x512') && m.icons.some(i => i.sizes === '192x192'));
});
test('PWA: o service worker guarda todos os arquivos do app (abre sem internet)', () => {
  const sw = fs.readFileSync(path.join(APP, 'sw.js'), 'utf8');
  const lista = JSON.parse(sw.match(/ARQUIVOS = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
  for (const f of lista.filter(f => f !== './')) assert.ok(fs.existsSync(path.join(APP, f)), f);
  const html = fs.readFileSync(path.join(APP, 'index.html'), 'utf8');
  for (const s of html.match(/src="([^"]+)"/g).map(x => x.slice(5, -1))) assert.ok(lista.includes(s), 'falta no cache: ' + s);
});
test('nada do Claude no app: sem window.claude nem window.storage', () => {
  for (const f of ['index.html', 'app.js', 'logica.js', 'sw.js']) {
    const t = fs.readFileSync(path.join(APP, f), 'utf8');
    assert.ok(!/window\.claude|window\.storage\b/.test(t), f);
  }
});
