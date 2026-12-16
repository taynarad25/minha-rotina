// Teste de exemplo: prova que o comando de testes funciona.
// formatarParaExibir é uma função "pura" (só recebe texto e devolve texto), sem tela.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatarParaExibir, hoje } from '../app/js/dados/datas.js';

test('formatarParaExibir escreve a data por extenso, sem o ano atual', () => {
  const ano = hoje().slice(0, 4);
  assert.equal(formatarParaExibir(`${ano}-12-17`), '17 de dezembro');
});

test('formatarParaExibir mostra o ano quando não é o atual', () => {
  const outroAno = String(Number(hoje().slice(0, 4)) + 1);
  assert.equal(formatarParaExibir(`${outroAno}-12-17`), `17 de dezembro de ${outroAno}`);
});
