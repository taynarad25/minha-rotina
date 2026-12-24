// Guarda de sintaxe: toda a pasta app/ precisa ser JavaScript válido.
// Motivo (PR 75): um ",," sobrando em terapia.js quebrava a tela inteira da terapia e NENHUM teste
// percebeu, porque os testes não carregam as telas (elas dependem do navegador).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function arquivosJs(pasta) {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    return statSync(caminho).isDirectory() ? arquivosJs(caminho) : caminho.endsWith('.js') ? [caminho] : [];
  });
}

test('todo arquivo .js de app/ tem sintaxe válida', () => {
  const raiz = new URL('../app', import.meta.url).pathname;
  const lista = arquivosJs(raiz);
  assert.ok(lista.length > 10);
  for (const arquivo of lista) {
    const r = spawnSync(process.execPath, ['--check', arquivo], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${arquivo}\n${r.stderr}`);
  }
});
