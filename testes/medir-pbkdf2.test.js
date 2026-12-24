// Página descartável de medição do PBKDF2 (E2-F2-H8, parte 1, D78).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const app = new URL('../app/', import.meta.url).pathname;
const html = readFileSync(join(app, 'medir-pbkdf2.html'), 'utf8');
const js = readFileSync(join(app, 'js/medir-pbkdf2.js'), 'utf8');

function arquivos(pasta) {
  return readdirSync(pasta).flatMap((n) => {
    const c = join(pasta, n);
    return statSync(c).isDirectory() ? arquivos(c) : [c];
  });
}

test('a página existe, não é indexada e usa script externo', () => {
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.match(html, /<script type="module" src="js\/medir-pbkdf2\.js"><\/script>/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/); // nenhum script inline
  assert.doesNotMatch(html, /\son[a-z]+=/i); // nenhum onclick etc.
  assert.doesNotMatch(html, /\sstyle=/i); // sem style inline (CSP)
});

test('o código usa o cripto.js real e não guarda nem envia nada', () => {
  assert.match(js, /from '\.\/terapia\/cripto\.js'/);
  assert.match(js, /derivarChaveFechadura/);
  for (const proibido of [/innerHTML/, /localStorage/, /sessionStorage/, /indexedDB/, /document\.cookie/, /fetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /navigator\.userAgent/]) {
    assert.doesNotMatch(js, proibido);
  }
});

test('nenhum outro arquivo do app aponta para a página (sem link)', () => {
  for (const f of arquivos(app)) {
    if (f.endsWith('medir-pbkdf2.html') || f.endsWith('medir-pbkdf2.js')) continue;
    if (!/\.(html|js|webmanifest)$/.test(f)) continue;
    assert.ok(!readFileSync(f, 'utf8').includes('medir-pbkdf2'), f);
  }
});

test('a medição cobre as 4 contagens de voltas do pedido', () => {
  assert.match(js, /\[300000, 600000, 1200000, 2000000\]/);
});
