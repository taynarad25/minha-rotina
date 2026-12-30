// Varredura da tela da Terapia e do fluxo (E2-F2-H1): o PIN e o código não podem
// ir para console, storage, URL, title nem estilo inline (CSP sem 'unsafe-inline').
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// E2-F2-H2: a tela foi repartida; todos os pedaços entram na varredura.
const ARQUIVOS = [
  'js/telas/terapia.js', 'js/telas/terapia-ui.js', 'js/telas/terapia-entrar.js',
  'js/terapia/fluxo-criar.js', 'js/terapia/fluxo-entrar.js', 'js/terapia/pin-regras.js', 'js/terapia/guarda-voltar.js',
  'js/terapia/bloqueio-tempo.js',
  // E2-F2-H4: trocar o PIN
  'js/telas/terapia-trocar-pin.js', 'js/terapia/fluxo-trocar-pin.js', 'js/terapia/erro-cofre.js',
  // E2-F4-H1: humor do dia (o humor nunca vai para console, storage, URL nem título)
  'js/telas/terapia-humor.js', 'js/terapia/fluxo-humor.js', 'js/terapia/humor.js',
];
// Só o guarda-voltar.js (Voltar do Android) mexe no histórico do navegador.
const MEXE_NO_HISTORICO = ['js/terapia/guarda-voltar.js'];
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
        if (nome === 'URL' && MEXE_NO_HISTORICO.includes(arq)) continue;
        // "clipboardData" do evento de colar é só leitura do que ela colou: permitido.
        if (nome.startsWith('copiar') && /clipboardData/.test(codigo) && !/navigator/.test(codigo)) continue;
        assert.ok(!regra.test(codigo), `${arq}:${i + 1} usa ${nome}: ${codigo}`);
      }
    });
  }
});

test('o campo de PIN tem os atributos exigidos e não há <form> na tela', () => {
  const fonte = readFileSync(new URL('../app/js/telas/terapia-ui.js', import.meta.url), 'utf8');
  for (const trecho of ["campo.type = 'password'", "campo.inputMode = 'numeric'", "'autocomplete', 'off'", "'autocorrect', 'off'", 'campo.spellcheck = false']) {
    assert.ok(fonte.includes(trecho), trecho);
  }
  assert.ok(!/createElement\(\s*['"]form['"]/.test(fonte));
});

test('visibilitychange não cancela o fluxo enquanto o cofre está sendo criado', () => {
  const fonte = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  // O descarte (usado por visibilitychange, pagehide e pageshow) respeita "ocupada".
  const bloco = fonte.slice(fonte.indexOf('function descartarSeAtivo'));
  const trecho = bloco.slice(0, bloco.indexOf('\n  }\n'));
  assert.ok(trecho.indexOf('if (ocupada) return') !== -1 && trecho.indexOf('if (ocupada) return') < trecho.indexOf('fluxo.cancelar()'));
});

test('a contagem do PIN usa TAMANHO_PIN, sem o 6 escrito direto', () => {
  const fonte = readFileSync(new URL('../app/js/telas/terapia-ui.js', import.meta.url), 'utf8');
  assert.ok(!/de 6 números['`]/.test(fonte.split('\n').filter((l) => l.includes('contagem')).join('\n')));
});

test('a tela descarta o fluxo em visibilitychange, pagehide e pageshow(persisted)', () => {
  const fonte = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  for (const trecho of ["'visibilitychange'", "'pagehide'", "'pageshow'", 'e.persisted', 'descartarSeAtivo', 'aoEsconderApp', 'entrada.trancarJa()']) {
    assert.ok(fonte.includes(trecho), trecho);
  }
});

test('o código digitado de volta fica escondido (password) e há aviso na tela', () => {
  const fonte = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  const i = fonte.indexOf("campo.id = 'codigo-volta'");
  const bloco = fonte.slice(i, i + 700);
  for (const trecho of ["campo.type = 'password'", "'autocomplete', 'off'", "'autocorrect', 'off'", "'autocapitalize', 'off'", 'campo.spellcheck = false']) {
    assert.ok(bloco.includes(trecho), trecho);
  }
  assert.ok(fonte.includes('As letras ficam escondidas'));
});

// ---------- E2-F2-H2 ----------

test('a tela de entrar: só textContent, textos exatos e sem a frase provisória antiga', () => {
  const entrar = readFileSync(new URL('../app/js/telas/terapia-entrar.js', import.meta.url), 'utf8');
  const tela = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  const ui = readFileSync(new URL('../app/js/telas/terapia-ui.js', import.meta.url), 'utf8');
  for (const fonte of [entrar, tela, ui]) {
    const codigo = fonte.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b|new Function/.test(codigo));
  }
  // E2-F3-H2 parte 2: nada de "chega em breve" nem "não guarde nada de verdade" (D57 cumprida).
  assert.ok(!/Entrar com o PIN chega em breve/.test(entrar + tela + ui));
  assert.ok(!/em breve|guarde nada de verdade/i.test(entrar + tela + ui));
  for (const trecho of ['Entrar', 'Esqueci o PIN', 'Aguarde...', 'Abrindo...', 'Trancar agora', 'Ir para o Dia',
    'Tentar guardar de novo', 'Trancar mesmo assim', 'Digite seu PIN para entrar.', 'PIN de 6 números']) {
    assert.ok(entrar.includes(trecho), trecho);
  }
  // O campo de PIN da tela de entrar usa o mesmo componente da criação (um lugar só).
  assert.ok(entrar.includes('criarCampoPin('));
  assert.ok(!entrar.includes('createElement'));
});

test('el() e botao() existem num lugar só (terapia-ui.js), sem duplicar', () => {
  for (const arq of ['js/telas/terapia.js', 'js/telas/terapia-entrar.js']) {
    const fonte = readFileSync(new URL('../app/' + arq, import.meta.url), 'utf8');
    assert.ok(!/function el\(|function botao\(/.test(fonte), arq);
  }
});

test('o Voltar do Android passa pela guarda e o histórico só é tocado no guarda-voltar.js', () => {
  const tela = readFileSync(new URL('../app/js/telas/terapia.js', import.meta.url), 'utf8');
  assert.ok(tela.includes('criarGuardaVoltar') && tela.includes("'popstate'"));
  assert.ok(tela.includes('perguntarSair') && tela.includes('perguntarRecomecar'));
  const guarda = readFileSync(new URL('../app/js/terapia/guarda-voltar.js', import.meta.url), 'utf8');
  assert.ok(/pushState/.test(guarda));
});
