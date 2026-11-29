/* Tela do "Meus gastos". Guarda no próprio aparelho (localStorage), sem conta e sem servidor.
   No lugar das três pontes que o app do Claude usa: dados = localStorage + cópia JSON; aviso = Notification do
   navegador (ou do Electron); funcionar sem internet = service worker (sw.js) no celular/navegador. */
(function () {
  'use strict';
  const L = window.Logica, CHAVE = 'apps-free:gastos';
  const $ = id => document.getElementById(id);
  let gastos = ler(), mes = new Date().toISOString().slice(0, 7);

  function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch (e) { return []; } }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(gastos)); } catch (e) { aviso('Não deu para salvar neste aparelho.'); } }
  function aviso(t) { $('estado').textContent = t; }
  const reais = v => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  function desenhar() {
    const doMes = L.doMes(gastos, mes).sort((a, b) => b.data.localeCompare(a.data));
    const [a, m] = mes.split('-');
    $('mesTxt').textContent = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][+m - 1] + '/' + a;
    $('tot').textContent = reais(L.total(doMes));
    const cats = L.porCategoria(doMes), max = cats.length ? cats[0][1] : 1;
    $('cats').innerHTML = '';
    for (const [c, v] of cats) {
      const li = document.createElement('li'); li.style.display = 'block';
      li.innerHTML = '<div style="display:flex;justify-content:space-between"><span></span><span></span></div><div class="barra"></div>';
      li.querySelectorAll('span')[0].textContent = c; li.querySelectorAll('span')[1].textContent = reais(v);
      li.querySelector('.barra').style.width = Math.max(4, v / max * 100) + '%';
      $('cats').appendChild(li);
    }
    $('lista').innerHTML = '';
    for (const g of doMes) {
      const li = document.createElement('li');
      li.innerHTML = '<div><div></div><small></small></div><div style="display:flex;gap:8px;align-items:center"><b></b><button type="button" aria-label="Apagar">✕</button></div>';
      li.querySelector('div div').textContent = g.descricao;
      li.querySelector('small').textContent = g.data.split('-').reverse().join('/') + ' · ' + g.categoria;
      li.querySelector('b').textContent = reais(g.valor);
      li.querySelector('button').onclick = () => { gastos = gastos.filter(x => x.id !== g.id); salvar(); desenhar(); };
      $('lista').appendChild(li);
    }
    if (!doMes.length) $('lista').innerHTML = '<li><small>Nada anotado neste mês.</small></li>';
  }

  $('f').addEventListener('submit', e => {
    e.preventDefault();
    try {
      gastos.push(L.novoGasto($('desc').value, $('valor').value, $('cat').value));
      salvar(); $('desc').value = ''; $('valor').value = ''; mes = new Date().toISOString().slice(0, 7); desenhar(); aviso('Anotado.');
    } catch (err) { aviso('Confira: ' + err.message + '.'); }
  });
  function trocaMes(d) { const [a, m] = mes.split('-').map(Number); const x = new Date(a, m - 1 + d, 1); mes = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); desenhar(); }
  $('ant').onclick = () => trocaMes(-1); $('prox').onclick = () => trocaMes(1);

  function baixar(nome, texto, tipo) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
  }
  $('csv').onclick = () => baixar('gastos-' + mes + '.csv', L.paraCSV(L.doMes(gastos, mes)), 'text/csv');
  $('exp').onclick = () => baixar('meus-gastos-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ gastos }, null, 1), 'application/json');
  $('imp').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => { const n = L.importar(t); const antes = gastos.length; gastos = L.juntar(gastos, n); salvar(); desenhar(); aviso((gastos.length - antes) + ' gasto(s) trazidos da cópia.'); })
      .catch(() => aviso('Esse arquivo não é uma cópia do Meus gastos.'));
  };

  // Lembrete: aviso do sistema às 20h enquanto o app estiver aberto (no computador, o Electron mantém aberto na bandeja).
  $('lembrar').onclick = () => {
    if (!('Notification' in window)) return aviso('Este aparelho não mostra avisos.');
    Notification.requestPermission().then(p => {
      if (p !== 'granted') return aviso('Sem permissão para avisar.');
      try { localStorage.setItem(CHAVE + ':lembrete', '20:00'); } catch (e) {}
      aviso('Combinado: aviso às 20h para anotar os gastos do dia.');
    });
  };
  setInterval(() => {
    let h; try { h = localStorage.getItem(CHAVE + ':lembrete'); } catch (e) {}
    const agora = new Date(), hoje = agora.toISOString().slice(0, 10);
    if (h && agora.getHours() === 20 && localStorage.getItem(CHAVE + ':avisado') !== hoje && Notification.permission === 'granted') {
      new Notification('Meus gastos', { body: 'Anote os gastos de hoje.' });
      localStorage.setItem(CHAVE + ':avisado', hoje);
    }
  }, 60000);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  desenhar();
  window.__appsFreePronto = true;
})();
