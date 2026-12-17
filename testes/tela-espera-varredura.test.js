// Varredura da parte 2 (E2-F2-H2): freio.js, tela de espera e ligações em terapia.js.
// Confere no texto do código o que não dá para ver sem navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (arq) => readFileSync(new URL('../app/' + arq, import.meta.url), 'utf8');
const semComentarios = (t) => t.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');

test('freio.js: sem console, só a chave própria do freio, nada de PIN, e só dois números gravados', () => {
  const f = semComentarios(ler('js/terapia/freio.js'));
  assert.ok(!/console\s*\./.test(f));
  assert.ok(!/sessionStorage|indexedDB|document\.cookie/.test(f));
  assert.ok(!/\bpin\b/i.test(f.replace(/['"]minhaRotina:terapia-freio['"]/, '')), 'o freio não conhece PIN');
  assert.ok(f.includes("CHAVE_FREIO = 'minhaRotina:terapia-freio'"));
  // O que vai ao armazenamento é só { erros, libera }.
  const gravacoes = f.match(/setItem\([^)]*\)/g) || [];
  assert.equal(gravacoes.length, 1);
  assert.ok(/JSON\.stringify\(estado\)/.test(gravacoes[0]));
});

test('a tela liga o freio de verdade e o aviso de trancar sozinha; sem estilo inline nem innerHTML novo', () => {
  const t = ler('js/telas/terapia.js');
  assert.ok(t.includes('criarFreioDoAparelho()'));
  assert.ok(t.includes('aoTrancarSozinha'));
  const e = ler('js/telas/terapia-entrar.js');
  assert.ok(!/\.style\b|innerHTML|outerHTML|insertAdjacentHTML/.test(semComentarios(e)));
});

test('tela de espera: contagem escondida do leitor, anúncio educado só no começo e no fim, campo desligado', () => {
  const e = semComentarios(ler('js/telas/terapia-entrar.js'));
  assert.ok(e.includes("caixa.setAttribute('aria-hidden', 'true')"), 'a contagem visível fica aria-hidden');
  assert.ok(e.includes("anuncio.setAttribute('aria-live', 'polite')"));
  assert.ok(!/assertive/.test(e + semComentarios(ler('js/telas/terapia-ui.js'))), 'nunca assertive');
  // O anúncio muda em dois pontos só (começo e fim); o tique de cada segundo só mexe na contagem.
  assert.equal((e.match(/anuncio\.textContent\s*=/g) || []).length, 2);
  assert.ok(/esqueci\.disabled = false/.test(e), '"Esqueci o PIN" continua ligado');
  assert.ok(/campo\.focus\(\)/.test(e));
  assert.ok(e.includes("'Muitas tentativas. Tente de novo em'") || e.includes('Muitas tentativas'));
});

test('a faixa de recado entra depois da região, e o campo aponta para ela (leitor de tela)', () => {
  const e = ler('js/telas/terapia-entrar.js');
  assert.ok(/function mostrarRecadoDepois[\s\S]*setTimeout[\s\S]*mostrarRecado\(regiao\)/.test(e));
  const ui = ler('js/telas/terapia-ui.js');
  assert.ok(/role', 'status'/.test(ui) && /aria-live', 'polite'/.test(ui));
  assert.ok(ui.includes("campo.setAttribute('aria-describedby', contagem.id + ' ' + regiao.id)"));
});

test('terapia.js limpa a contagem ao trocar de tela e conta toque e tecla para a parada', () => {
  const t = ler('js/telas/terapia.js');
  assert.ok(t.includes('telasEntrar.limpar()'));
  for (const ev of ["'pointerdown'", "'keydown'", "'touchstart'"]) assert.ok(t.includes(ev), ev);
  assert.ok(t.includes('entrada.tocou()'));
  assert.ok(!/FREIO_NENHUM/.test(ler('js/terapia/fluxo-entrar.js')));
});
