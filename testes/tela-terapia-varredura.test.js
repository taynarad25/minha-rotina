// Varredura da tela da Terapia e do fluxo (E2-F2-H1): o PIN e o código não podem
// ir para console, storage, URL, title nem estilo inline (CSP sem 'unsafe-inline').
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ARQUIVOS = ['js/telas/terapia.js', 'js/terapia/fluxo-criar.js', 'js/terapia/pin-regras.js'];
const PROIBIDO = [
  [/console\s*\./, 'console'],
  [/localStorage|sessionStorage|indexedDB/, 'storage'],
  [/location\s*[.=]|history\s*\.\s*(push|replace)State/, 'URL'],
  [/document\s*\.\s*title/, 'title'],
  [/\.style\b|setAttribute\(\s*['"]style/, 'estilo inline'],
  [/clipboard|navigator\s*\.\s*share|window\s*\.\s*print|execCommand/, 'copiar/compartilhar/imprimir'],
  [/globalThis\s*\.\s*\w+\s*=|window\s*\.\s*\w+\s*=/, 'variável global'],
];

test('tela e fluxo da Terapia não usam console, storage, URL, title, estilo inline nem copiar', () => {
  for (const arq of ARQUIVOS) {
    const linhas = readFileSync(new URL('../app/' + arq, import.meta.url), 'utf8').split('\n');
    linhas.forEach((linha, i) => {
      const codigo = linha.trim();
      if (codigo.startsWith('//')) return;
      for (const [regra, nome] of PROIBIDO) {
        // "clipboardData" do evento de colar é só leitura do que ela colou: permitido.
        if (nome.startsWith('copiar') && /clipboardData/.test(codigo) && !/navigator/.test(codigo)) continue;
        assert.ok(!regra.test(codigo), `${arq}:${i + 1} usa ${nome}: ${codigo}`);
      }
    });
  }
});

test('o campo de PIN tem os atributos exigidos e não há <form> na tela', () => {
  const fonte = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  for (const trecho of ["campo.type = 'password'", "campo.inputMode = 'numeric'", "'autocomplete', 'off'", "'autocorrect', 'off'", 'campo.spellcheck = false']) {
    assert.ok(fonte.includes(trecho), trecho);
  }
  assert.ok(!/createElement\(\s*['"]form['"]/.test(fonte));
});
