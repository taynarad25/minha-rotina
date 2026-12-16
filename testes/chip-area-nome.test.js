// Teste E1-F3-H4: os chips de área mostram o nome como a usuária escreveu.
// Antes, o CSS aplicava "capitalize" e "aula de inglês" virava "Aula De Inglês".
// Só lê o texto dos arquivos: não precisa de navegador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nomeParaExibir } from '../app/js/telas/areas-visual.js';

const css = readFileSync(new URL('../app/css/componentes.css', import.meta.url), 'utf8');

test('o CSS não muda a caixa do texto dos chips de área', () => {
  assert.doesNotMatch(css, /\.chip-area[^{]*\{[^}]*text-transform/);
  assert.doesNotMatch(css, /\.chip\b[^{]*\{[^}]*text-transform/);
});

test('o nome digitado é exibido como foi escrito', () => {
  assert.equal(nomeParaExibir('aula de inglês'), 'aula de inglês');
});

test('faculdade, trabalho e casa continuam com inicial maiúscula', () => {
  for (const [id, esperado] of [['faculdade', 'Faculdade'], ['trabalho', 'Trabalho'], ['casa', 'Casa']]) {
    assert.equal(nomeParaExibir(id), esperado);
  }
});
