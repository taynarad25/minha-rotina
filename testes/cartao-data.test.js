// Testes da E1-F1-H8 (D36): o cartão de Hoje e Amanhã não repete a data.
// A função criarCartao (app/js/telas/dia.js) monta o cartão com o DOM do navegador, e o Node
// não tem DOM. Por isso criamos aqui um "DOM de mentira" mínimo, só com o que o cartão usa.
// O que NÃO dá para testar sem navegador: se os blocos Hoje/Amanhã realmente passam
// semData (criarBloco não é exportada) e a altura de 48px (CSS). Isso foi conferido à mão no Chrome.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

// ---- DOM de mentira (só o necessário) ----
class No {
  constructor(tag) {
    this.tag = tag; this.filhos = []; this.pai = null; this.atributos = {};
    this.dataset = {}; this.className = ''; this._texto = ''; this.innerHTML = '';
    this.style = { setProperty() {} };
    this.classList = {
      add: (c) => { if (!this.className.split(' ').includes(c)) this.className = (this.className + ' ' + c).trim(); },
      toggle: (c, on) => {
        const l = this.className.split(' ').filter(Boolean).filter((x) => x !== c);
        if (on) l.push(c);
        this.className = l.join(' ');
      },
    };
  }
  append(...nos) { for (const n of nos) { n.pai = this; this.filhos.push(n); } }
  setAttribute(k, v) { this.atributos[k] = String(v); }
  addEventListener() {}
  closest(tag) { let n = this; while (n) { if (n.tag === tag) return n; n = n.pai; } return null; }
  get firstChild() { return this.filhos[0] || { textContent: '' }; }
  set textContent(v) { this._texto = String(v); this.filhos = []; }
  get textContent() { return this._texto + this.filhos.map((f) => f.textContent).join(''); }
  // Todos os descendentes com a classe pedida.
  porClasse(c) {
    const achados = [];
    for (const f of this.filhos) {
      if (f.className.split(' ').includes(c)) achados.push(f);
      achados.push(...f.porClasse(c));
    }
    return achados;
  }
}
globalThis.document = {
  createElement: (tag) => new No(tag),
  createElementNS: (_ns, tag) => new No(tag),
};
instalarLocalStorageFalso(); // o dia.js importa o repositório, que lê o localStorage
const { criarCartao } = await import('../app/js/telas/dia.js');

// ---- Dados fictícios ----
const areas = { a1: { id: 'a1', nome: 'faculdade' } };
const tarefa = { id: 't1', titulo: 'Ler capítulo 3', areaId: 'a1', data: '2026-12-31', feita: false };
const acoesBase = { aoMarcar() {}, aoEditar() {} };
const datas = (li) => li.porClasse('data-tarefa').map((p) => p.textContent);

test('Hoje e Amanhã (semData): o cartão não mostra a data', () => {
  const li = criarCartao(tarefa, areas, { ...acoesBase, semData: true });
  assert.deepEqual(datas(li), []);
});

test('sem semData (Próximas): a data continua no cartão', () => {
  const li = criarCartao(tarefa, areas, acoesBase);
  assert.deepEqual(datas(li), ['31 de dezembro']);
});

test('virada de ano: a data de 1º de janeiro continua por extenso fora de Hoje/Amanhã', () => {
  const li = criarCartao({ ...tarefa, data: '2027-01-01' }, areas, acoesBase);
  assert.deepEqual(datas(li), ['1 de janeiro de 2027']); // outro ano: o ano aparece
});

test('Atrasadas: mantém "Atrasada, ..." mesmo se semData vier ligado', () => {
  const li = criarCartao({ ...tarefa, data: '2020-01-10' }, areas, { ...acoesBase, semData: true }, true);
  assert.equal(datas(li).length, 1);
  assert.match(datas(li)[0], /^Atrasada, /);
});

test('Feitas hoje (linhaExtra): mostra "Feita às", sem data', () => {
  const li = criarCartao({ ...tarefa, feita: true }, areas, { ...acoesBase, linhaExtra: () => 'Feita às 08:30' });
  assert.deepEqual(datas(li), ['Feita às 08:30']);
});

test('histórico (mostrarDataTarefa + linhaExtra): data e "Feita às" juntas', () => {
  const li = criarCartao({ ...tarefa, feita: true }, areas,
    { ...acoesBase, mostrarDataTarefa: true, linhaExtra: () => 'Feita às 10:00' });
  assert.deepEqual(datas(li), ['31 de dezembro', 'Feita às 10:00']);
});

test('sem a data, o cartão mantém título, área e botão de marcar com rótulo', () => {
  const li = criarCartao(tarefa, areas, { ...acoesBase, semData: true });
  assert.equal(li.porClasse('texto-titulo')[0].textContent, 'Ler capítulo 3');
  assert.equal(li.porClasse('etiqueta-area')[0].textContent, 'Faculdade');
  const botao = li.porClasse('botao-feita')[0];
  assert.equal(botao.atributos['aria-label'], 'Feita: Ler capítulo 3');
  assert.equal(botao.atributos['aria-pressed'], 'false');
});

test('título muito longo entra inteiro, sem data', () => {
  const longo = 'palavra '.repeat(200).trim();
  const li = criarCartao({ ...tarefa, titulo: longo }, areas, { ...acoesBase, semData: true });
  assert.equal(li.porClasse('texto-titulo')[0].textContent, longo);
  assert.deepEqual(datas(li), []);
});
