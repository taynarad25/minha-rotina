// Teste do ícone da engrenagem (D26): o botão "Gerenciar áreas" da tela Dia
// tem de usar o desenho da engrenagem (e não o do sol, como já aconteceu).
// Só lê o texto dos arquivos: não precisa de navegador. Nenhum dado é usado.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dia = readFileSync(new URL('../app/js/telas/dia.js', import.meta.url), 'utf8');
const icone = readFileSync(new URL('../app/js/telas/icone.js', import.meta.url), 'utf8');

test('o botão Gerenciar áreas da tela Dia usa ICONE_ENGRENAGEM', () => {
  assert.match(dia, /criarIcone\(ICONE_ENGRENAGEM,/);
});

test('o desenho do sol (raios soltos) não voltou para a tela Dia', () => {
  // O sol antigo era um círculo com traços "M12 2v3M12 19v3...".
  assert.doesNotMatch(dia, /M12 2v3M12 19v3/);
});

test('o desenho da engrenagem tem contorno com 8 dentes e o círculo central', () => {
  const caminho = icone.match(/ICONE_ENGRENAGEM\s*=\s*'<path d="([^"]+)"\/><circle cx="12" cy="12" r="3"\/>'/);
  assert.ok(caminho, 'ICONE_ENGRENAGEM deve ser um contorno + círculo central');
  // 8 dentes: 4 nas pontas dos eixos (trechos H/V) e 4 nas diagonais; contorno fechado (Z).
  const retos = caminho[1].match(/[HV]/g) ?? [];
  assert.equal(retos.length, 4);
  assert.match(caminho[1], /Z$/);
});
