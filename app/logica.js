/* Lógica pura do app "Meus gastos" (sem tela): usada pela página e pelos testes (node --test).
   Não depende do Claude nem de nenhum serviço: os dados ficam no aparelho de quem usa. */
(function (raiz) {
  'use strict';

  function hoje(d) { // data LOCAL (toISOString é UTC: depois das 21h no Brasil já seria amanhã)
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function novoGasto(descricao, valor, categoria, data) {
    const v = Number(String(valor).replace(',', '.'));
    if (!descricao || !String(descricao).trim()) throw new Error('descrição vazia');
    if (!isFinite(v) || v <= 0) throw new Error('valor inválido');
    return {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      descricao: String(descricao).trim().slice(0, 120),
      valor: Math.round(v * 100) / 100,
      categoria: (categoria && String(categoria).trim()) || 'outros',
      data: data || hoje(),
    };
  }

  function doMes(gastos, mes) { // mes = 'AAAA-MM'
    return gastos.filter(g => g.data.slice(0, 7) === mes);
  }

  function total(gastos) {
    return Math.round(gastos.reduce((s, g) => s + g.valor, 0) * 100) / 100;
  }

  function porCategoria(gastos) {
    const m = {};
    for (const g of gastos) m[g.categoria] = Math.round(((m[g.categoria] || 0) + g.valor) * 100) / 100;
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }

  function paraCSV(gastos) {
    const esc = s => '"' + String(s).replace(/"/g, '""') + '"';
    const linhas = ['data;descricao;categoria;valor'];
    for (const g of gastos) linhas.push([g.data, esc(g.descricao), esc(g.categoria), g.valor.toFixed(2).replace('.', ',')].join(';'));
    return linhas.join('\n');
  }

  function importar(texto) {
    const d = JSON.parse(texto);
    const lista = Array.isArray(d) ? d : d.gastos;
    if (!Array.isArray(lista)) throw new Error('arquivo sem lista de gastos');
    return lista.filter(g => g && g.descricao && isFinite(g.valor) && /^\d{4}-\d{2}-\d{2}$/.test(g.data))
      .map(g => ({ id: g.id || novoGasto(g.descricao, g.valor).id, descricao: String(g.descricao), valor: Number(g.valor),
                   categoria: g.categoria || 'outros', data: g.data }));
  }

  function juntar(atuais, novos) { // não duplica pelo id
    const ids = new Set(atuais.map(g => g.id));
    return atuais.concat(novos.filter(g => !ids.has(g.id)));
  }

  const api = { hoje, novoGasto, doMes, total, porCategoria, paraCSV, importar, juntar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Logica = api;
})(typeof self !== 'undefined' ? self : this);
