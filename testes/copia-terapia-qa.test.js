// QA da cópia da terapia, parte 1 (E2-F3-H2): clique no botão com DOM falso e arquivo "de fora".
// Dados FICTÍCIOS. Complementa copia-terapia.test.js (que confere o código por texto).
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const copia = await import('../app/js/terapia/copia.js');
const ui = await import('../app/js/telas/terapia-ui.js');
const { gerarCodigo } = await import('../app/js/terapia/recuperacao.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

// DOM mínimo: elementos com filhos, texto, atributos, foco e eventos de clique.
function no(tag) {
  const n = {
    tag, filhos: [], attrs: {}, ouvintes: {}, className: '', _texto: '', focado: 0,
    append(...fs) { this.filhos.push(...fs); },
    replaceChildren(...fs) { this.filhos = fs; },
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(t, f) { this.ouvintes[t] = f; },
    focus() { this.focado++; },
    get textContent() { return this._texto + this.filhos.map((f) => f.textContent ?? '').join(''); },
    set textContent(v) { this._texto = v; this.filhos = []; },
  };
  return n;
}
function instalarDom() {
  const antes = globalThis.document;
  globalThis.document = { createElement: no, createElementNS: (_ns, t) => no(t) };
  return () => { if (antes === undefined) delete globalThis.document; else globalThis.document = antes; };
}

test('clique: sucesso mostra a faixa com o nome; 2º clique refaz sem acumular; foco no botão', () => {
  const desfazer = instalarDom();
  try {
    const { faixa, botao } = ui.criarBaixarCopia(() => ({ ok: true, nome: `minha-terapia-2026-12-19.json` }));
    assert.equal(faixa.attrs.role, 'status');
    assert.equal(faixa.filhos.length, 0);
    botao.ouvintes.click();
    assert.equal(faixa.filhos.length, 1);
    assert.match(faixa.textContent, /Cópia baixada: minha-terapia-2026-12-19\.json/);
    assert.match(faixa.textContent, /restauração chega em breve/);
    assert.equal(botao.focado, 1);
    botao.ouvintes.click();
    assert.equal(faixa.filhos.length, 1, 'a faixa não acumula');
    assert.equal(botao.focado, 2);
  } finally { desfazer(); }
});

test('clique: falha mostra só a mensagem fixa, sem nome nem detalhe; sucesso depois limpa o erro', () => {
  const desfazer = instalarDom();
  try {
    let r = { ok: false, detalhe: 'TEXTO-SECRETO' };
    const { faixa, botao } = ui.criarBaixarCopia(() => r);
    botao.ouvintes.click();
    assert.match(faixa.textContent, /Não consegui preparar a cópia\. Sua terapia continua como estava\./);
    assert.doesNotMatch(faixa.textContent, /SECRETO|Cópia baixada/);
    assert.equal(botao.focado, 1);
    r = { ok: true, nome: 'minha-terapia-2026-01-01.json' };
    botao.ouvintes.click();
    assert.doesNotMatch(faixa.textContent, /Não consegui/);
    assert.match(faixa.textContent, /Cópia baixada/);
  } finally { desfazer(); }
});

test('um arquivo baixado e relido do disco (texto JSON) continua válido, e só ele muda com a mexida', async () => {
  falso.memoria.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: '482916', codigo: gerarCodigo(), dados: { nota: 'fictício' } });
  const texto = JSON.stringify(copia.montarCopiaDaTerapia('2026-12-31'), null, 2);
  assert.ok(texto.length < copia.LIMITE_BYTES_COPIA);
  assert.ok(copia.copiaValida(JSON.parse(texto)));
  // virada de ano e mês no nome
  assert.equal(copia.nomeDaCopia('2027-01-01'), 'minha-terapia-2027-01-01.json');
  // mexer em qualquer campo invalida
  const k = JSON.parse(texto); k.pin = k.recuperacao;
  assert.ok(!copia.copiaValida(k), 'campo pin extra é recusado');
});

test('limite conhecido: o fluxo de criar tranca o cofre, então o botão da "Terapia protegida" não tem cofre aberto', async () => {
  // Documenta o comportamento atual (ver relatório de QA): depois de criarCofre + trancar(),
  // montar a cópia é recusado. Se alguém abrir o cofre na tela "protegida", este teste muda.
  falso.memoria.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: '482916', codigo: gerarCodigo(), dados: {} });
  cofre.trancar();
  assert.throws(() => copia.montarCopiaDaTerapia('2026-12-19'), (e) => e.codigo === 'cofre-trancado');
});
