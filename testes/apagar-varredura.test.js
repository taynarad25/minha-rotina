// Varredura estática de "Apagar e recomeçar" (E2-F3-H3): onde o link aparece (e onde NÃO),
// e o que os arquivos novos não podem usar (innerHTML, console, estilo inline, storage direto).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (arq) => readFileSync(new URL('../app/' + arq, import.meta.url), 'utf8');
const semComentarios = (t) => t.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
// Corpo de uma função "function nome(" até a próxima função do mesmo nível (2 espaços).
function corpo(texto, nome) {
  const ini = texto.indexOf(`  function ${nome}(`);
  assert.ok(ini >= 0, `função ${nome} não achada`);
  const fim = texto.indexOf('\n  function ', ini + 10);
  return texto.slice(ini, fim === -1 ? undefined : fim);
}

const entrar = semComentarios(ler('js/telas/terapia-entrar.js'));
const tela = semComentarios(ler('js/telas/terapia.js'));
// Desde a E2-F2-H3 a tela "Esqueci o PIN" mora em terapia-esqueci.js (código e PIN novo).
const esqueciTela = semComentarios(ler('js/telas/terapia-esqueci.js'));

test('o caminho aparece nos quatro lugares: PIN, espera, "Esqueci o PIN" e cofre quebrado', () => {
  const e = corpo(entrar, 'desenharEntrar');
  // PIN e espera são a mesma tela: o link entra nas duas montagens e fica ligado na espera.
  assert.equal((e.match(/apagarLink/g) || []).length >= 5, true);
  assert.ok(/secao\.append\([^)]*painel\.caixa[^)]*esqueci, restaurar, apagarLink\)/.test(e), 'link na espera, depois de Esqueci e Restaurar');
  assert.ok(/secao\.append\(h1, regiao, linha, apoio, bloco, entrar, esqueci, restaurar, apagarLink\)/.test(e), 'link no PIN, depois de Esqueci e Restaurar (E2-F3-H2)');
  assert.ok(/apagarLink\.disabled = false/.test(e), 'ligado durante a contagem');
  assert.ok(/apagar\.iniciar\(\)/.test(e));
  // "Esqueci o PIN": o link continua ligado (inclusive na espera) e é o ÚLTIMO item da tela.
  const q = corpo(esqueciTela, 'desenharCodigo');
  assert.ok(q.includes('criarBlocoApagar()') && q.includes('apagarBloco.link.disabled = false'));
  assert.ok(/secao\.append\([^)]*continuar, voltar, apagarBloco\)/.test(q), 'último na ordem da tela');
  assert.ok(esqueciTela.includes('criarLinkApagar(') && esqueciTela.includes('apagar.iniciar()'));
  assert.ok(!/Em breve/.test(esqueciTela), 'o "Em breve" saiu');
  const quebrada = corpo(tela, 'desenharQuebrada');
  assert.ok(quebrada.includes("'Apagar e recomeçar'") && quebrada.includes('apagar.iniciar()'));
  assert.ok(!/input|criarCampoPin/.test(quebrada), 'cofre quebrado continua sem campo de PIN');
});

test('com a terapia destrancada o caminho não aparece em nenhuma tela', () => {
  for (const nome of ['desenharDestrancada', 'desenharFalhaGravacao']) {
    assert.ok(!/apagar|Apagar/.test(corpo(entrar, nome)), nome);
  }
  assert.ok(!/apagar|Apagar/.test(corpo(tela, 'desenharPronta')));
  // Defesa dupla: a tela desiste do apagar se o cofre estiver aberto, e o fluxo recusa.
  assert.ok(/apagar\.estaAtivo\(\) && cofre\.estaAberto\(\)\) apagar\.sair\(\)/.test(tela));
  assert.ok(/estaAberto\(\)\) return \{ ok: false, motivo: 'aberto' \}/.test(semComentarios(ler('js/terapia/fluxo-apagar.js'))));
  assert.ok(/chaveAberta !== null\) return \{ ok: false, motivo: 'aberto' \}/.test(semComentarios(ler('js/terapia/cofre.js'))));
});

test('"Apagar e recomeçar" nunca fica ao lado de "Entrar" e nunca é botão de destaque (azul)', () => {
  const e = corpo(entrar, 'desenharEntrar');
  assert.ok(e.includes("criarLinkApagar("));
  assert.ok(!/botao-salvar/.test(corpo(esqueciTela, 'criarBlocoApagar')), 'nunca azul na tela do código');
  const ui = ler('js/telas/terapia-ui.js');
  assert.ok(/botao-link botao-link-apagar/.test(ui));
});

test('telas de apagar: sem barra de abas, Voltar/Esc/Android sem apagar, foco e aria como no design', () => {
  const a = semComentarios(ler('js/telas/terapia-apagar.js'));
  assert.ok(a.includes("campo.type = 'text'"));
  assert.ok(a.includes("'autocapitalize', 'characters'") && a.includes("'autocorrect', 'off'") && a.includes("'autocomplete', 'off'"));
  assert.ok(a.includes('campo.spellcheck = false'));
  assert.ok(!/createElement\(['"]form['"]\)|type = 'password'/.test(a), 'sem <form> e sem campo de senha');
  assert.ok(a.includes("'aria-live', 'polite'") && !/assertive/.test(a));
  assert.ok(a.includes("h1.setAttribute('aria-describedby', 'aviso-irreversivel')"));
  assert.ok(a.includes('return nao;'), 'passo 1: foco em "Não apagar"');
  assert.ok(a.includes('return campo;'), 'passo 2: foco no campo');
  const linhaAgora = a.split('\n').find((l) => l.includes('botao-apagar-agora'));
  assert.ok(linhaAgora && !linhaAgora.includes('botao-salvar'), '"Apagar agora" nunca é o botão de destaque');
  assert.ok(a.includes('TEXTOS_APAGAR.fraseCopia') && !a.includes('chega em breve'), 'a frase vem de TEXTOS_APAGAR');
  // Tela cheia (sem barra de abas), Voltar do Android e Esc.
  assert.ok(/const cheia = emCopia \|\| emApagar \|\|/.test(tela) && tela.includes('emApagar = !emCopia && apagar.estaAtivo()'));
  assert.ok(/function aoVoltarDoAndroid\(\) \{[\s\S]*?apagar\.estaAtivo\(\)\) \{ if \(apagar\.voltar\(\) !== null\) desenhar\(true\); return; \}/.test(tela));
  assert.ok(/apagar\.estaAtivo\(\)\) \{ if \(apagar\.voltar\(\) !== null\) desenhar\(true\); return; \}\s*\n\s*if \(entrada\.obterEstado\(\) === 'esqueci'/.test(tela));
  // O gesto passa por guarda-voltar.js; as telas de apagar não mexem no histórico.
  assert.ok(!/history|pushState/.test(a + semComentarios(ler('js/terapia/fluxo-apagar.js'))));
  // Esconder o app ou sair da aba reinicia no passo 1.
  assert.ok(/apagar\.reiniciar\(\); desenhar\(false\)/.test(tela));
  assert.ok(/apagar\.reiniciar\(\);\s*\n\s*if \(entrada\.obterEstado\(\) === 'esqueci'\)/.test(tela));
});

test('o texto "Por enquanto, não guarde nada de verdade aqui" SAIU (D57 cumprida, E2-F3-H2 parte 2)', () => {
  assert.ok(!ler('js/telas/terapia.js').includes('não guarde nada de verdade'));
  assert.ok(!ler('js/telas/terapia-entrar.js').includes('não guarde nada de verdade'));
  assert.ok(!ler('js/terapia/fluxo-apagar.js').includes('guarde nada de verdade'));
});

test('arquivos novos: sem innerHTML, console, estilo inline, storage direto, URL, title nem global', () => {
  for (const arq of ['js/telas/terapia-apagar.js', 'js/terapia/fluxo-apagar.js']) {
    const f = semComentarios(ler(arq));
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML/.test(f), `${arq}: innerHTML`);
    assert.ok(!/console\s*\./.test(f), `${arq}: console`);
    assert.ok(!/\.style\b|setAttribute\(\s*['"]style/.test(f), `${arq}: estilo inline`);
    assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(f), `${arq}: storage`);
    assert.ok(!/location\s*[.=]|document\s*\.\s*title/.test(f), `${arq}: URL/title`);
    assert.ok(!/globalThis\s*\.\s*\w+\s*=|window\s*\.\s*\w+\s*=/.test(f), `${arq}: global`);
  }
  // A palavra digitada e o PIN nunca vão para fora: só passam como argumento.
  const a = semComentarios(ler('js/telas/terapia-apagar.js'));
  assert.ok(!/(setItem|textContent\s*=|title\s*=)\s*[^;\n]*campo\.value/.test(a));
  // Nenhuma chave, token ou segredo escrito nos arquivos novos.
  for (const arq of ['js/telas/terapia-apagar.js', 'js/terapia/fluxo-apagar.js']) {
    assert.ok(!/AIza|sk-[A-Za-z0-9]|BEGIN [A-Z ]*KEY|password\s*[:=]/i.test(ler(arq)), arq);
  }
});

test('o fluxo-apagar.js nunca pede o PIN (a pessoa pode tê-lo esquecido)', () => {
  const f = semComentarios(ler('js/terapia/fluxo-apagar.js') + ler('js/telas/terapia-apagar.js'));
  assert.ok(!/abrirComPin|entrar\(|criarCampoPin|pin-entrar/.test(f));
});
