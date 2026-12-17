// Varredura do app inteiro (E2-F1-H1, exigencia 11 do seguranca): falha se aparecer
// innerHTML, outerHTML, insertAdjacentHTML, document.write, eval ou new Function
// que possa receber texto digitado ou vindo de arquivo.
// Excecao: os desenhos de icone, que sao textos FIXOS do proprio codigo. Cada uso
// permitido esta listado abaixo, linha por linha; qualquer outro faz o teste falhar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const RAIZ = new URL('../app/', import.meta.url).pathname;
const PERIGOSOS = /\b(innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|setHTMLUnsafe|parseFromString|srcdoc)\b|setAttribute\s*\(\s*['"`]\s*on|document\s*\.\s*write(ln)?\s*\(|\beval\s*\(|new\s+Function\b|\bFunction\s*\(|setTimeout\s*\(\s*['"`]|setInterval\s*\(\s*['"`]/;

// Usos aceitos: [arquivo, trecho exato da linha]. Todos recebem so desenhos SVG fixos.
const PERMITIDOS = [
  ['js/telas/bloco-dados.js', 'svg.innerHTML = desenho;'],
  ['js/telas/componentes-form.js', 'svg.innerHTML = desenho;'],
  ['js/telas/icone.js', 'svg.innerHTML = desenho;'],
  ['js/abas.js', 'icone.innerHTML = ICONES[aba.id];'],
];

function arquivos(pasta) {
  return readdirSync(pasta).flatMap((n) => {
    const caminho = join(pasta, n);
    if (statSync(caminho).isDirectory()) return arquivos(caminho);
    return /\.(js|html)$/.test(n) ? [caminho] : [];
  });
}

test('nenhum innerHTML/outerHTML/insertAdjacentHTML/document.write/eval/new Function fora da lista fixa', () => {
  const achados = [];
  const usos = new Map(); // quantas vezes cada uso permitido apareceu
  for (const arq of arquivos(RAIZ)) {
    const rel = relative(RAIZ, arq);
    readFileSync(arq, 'utf8').split('\n').forEach((linha, i) => {
      const codigo = linha.trim();
      if (codigo.startsWith('//') || codigo.startsWith('*') || codigo.startsWith('<!--')) return; // comentario
      if (!PERIGOSOS.test(linha)) return;
      const ok = PERMITIDOS.some(([a, t]) => a === rel && codigo === t);
      if (!ok) achados.push(`${rel}:${i + 1}: ${codigo}`);
      else usos.set(`${rel}|${codigo}`, (usos.get(`${rel}|${codigo}`) || 0) + 1);
    });
  }
  assert.deepEqual(achados, []);
  // cada uso permitido aparece EXATAMENTE 1 vez (um segundo igual, em outro lugar, falha)
  for (const [a, t] of PERMITIDOS) assert.equal(usos.get(`${a}|${t}`), 1, `${a}: ${t}`);
});

test('os usos permitidos continuam existindo (a lista nao fica velha)', () => {
  for (const [arq, trecho] of PERMITIDOS) {
    assert.ok(readFileSync(join(RAIZ, arq), 'utf8').includes(trecho), `${arq}: ${trecho}`);
  }
});

test('a pagina nao tem script inline nem onclick= (o sw.js ja entra na varredura acima)', () => {
  const html = readFileSync(join(RAIZ, 'index.html'), 'utf8');
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html));
  assert.ok(!/\son[a-z]+\s*=/i.test(html)); // onclick= etc.
});
