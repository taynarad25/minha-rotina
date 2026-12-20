// Varredura estática de "Esqueci o PIN" (E2-F2-H3): confere no texto do código o que não dá para
// ver sem navegador (atributos do campo, ordem da tela, Voltar/Esc, esconder o app, nada vaza).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (arq) => readFileSync(new URL('../app/' + arq, import.meta.url), 'utf8');
const semComentarios = (t) => t.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
function corpo(texto, nome) {
  const ini = texto.indexOf(`  function ${nome}(`);
  assert.ok(ini >= 0, `função ${nome} não achada`);
  const fim = texto.indexOf('\n  function ', ini + 10);
  return texto.slice(ini, fim === -1 ? undefined : fim);
}

const esq = semComentarios(ler('js/telas/terapia-esqueci.js'));
const fluxo = semComentarios(ler('js/terapia/fluxo-esqueci.js'));
const tela = semComentarios(ler('js/telas/terapia.js'));
const entrar = semComentarios(ler('js/telas/terapia-entrar.js'));
const fluxoEntrar = semComentarios(ler('js/terapia/fluxo-entrar.js'));

test('arquivos novos: sem innerHTML, console, estilo inline, storage, URL, título nem variável global', () => {
  for (const [nome, f] of [['terapia-esqueci.js', esq], ['fluxo-esqueci.js', fluxo]]) {
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b|new Function/.test(f), `${nome}: innerHTML`);
    assert.ok(!/console\s*\./.test(f), `${nome}: console`);
    assert.ok(!/\.style\b|setAttribute\(\s*['"]style/.test(f), `${nome}: estilo inline`);
    assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(f), `${nome}: storage`);
    assert.ok(!/location\s*[.=]|history\s*\.|document\s*\.\s*title/.test(f), `${nome}: URL, histórico ou título`);
    assert.ok(!/globalThis\s*\.\s*\w+\s*=|window\s*\.\s*\w+\s*=/.test(f), `${nome}: global`);
  }
  // O código e o PIN nunca viram texto de tela, título ou armazenamento.
  assert.ok(!/(setItem|textContent\s*=|title\s*=)\s*[^;\n]*campo\.value/.test(esq));
});

test('campo do código: password, atributos da H1, maxlength 40, rótulo real, sem <form>, sem name', () => {
  const c = corpo(esq, 'desenharCodigo');
  assert.ok(c.includes("campo.type = 'password'"));
  assert.ok(c.includes('campo.maxLength = MAXIMO_DIGITADO_CODIGO'));
  assert.ok(fluxo.includes('MAXIMO_DIGITADO_CODIGO = 40'));
  for (const a of ["'autocomplete', 'off'", "'autocorrect', 'off'", "'autocapitalize', 'off'"]) assert.ok(c.includes(a), a);
  assert.ok(c.includes('campo.spellcheck = false'));
  assert.ok(c.includes('rotulo.htmlFor = ') && c.includes('TEXTOS_ESQUECI.rotuloCodigo'));
  assert.ok(c.includes("'ajuda-esqueci aviso-papel-esqueci aviso-esqueci'"), 'aria-describedby: ajuda, aviso do papel e região');
  assert.ok(!/createElement\(['"]form['"]\)|\.name\s*=|setAttribute\(\s*['"]name/.test(esq), 'sem <form> nem name');
  assert.ok(!/copiar|clipboard|writeText|paste/i.test(esq.replace(/'Código'/g, '')), 'sem botão de copiar ou colar especial');
});

test('ordem da tela do código: Continuar, Voltar e, por último, "Apagar e recomeçar" sempre ligado', () => {
  const c = corpo(esq, 'desenharCodigo');
  assert.ok(/secao\.append\(topo, h1, regiao, texto, bloco, papel, continuar, voltar, apagarBloco\)/.test(c));
  assert.ok(/secao\.append\(topo, h1, regiao, painel\.caixa, painel\.anuncio, texto, bloco, papel, continuar, voltar, apagarBloco\)/.test(c));
  // Na espera: campo e Continuar desligados; Voltar e Apagar ligados.
  assert.ok(c.includes('voltar.disabled = false') && c.includes('apagarBloco.link.disabled = false'));
  assert.ok(/painel\.iniciar\(espera\.segundos, \(\) => \{ ligar\(true\); campo\.focus\(\); \}\)/.test(c), 'ao fim da espera o campo volta e recebe o foco');
  assert.ok(c.includes('return h1;'), 'campo desligado: o foco vai ao título');
  assert.ok(!/botao-salvar/.test(corpo(esq, 'criarBlocoApagar')), 'o link de apagar nunca é azul');
});

test('clique duplo e Enter repetido: o envio confere se já está ocupado, e a tela usa "Aguarde..." / "Abrindo..."', () => {
  assert.equal((esq.match(/if \(esqueci\.estaOcupado\(\)\) return;/g) || []).length >= 3, true);
  assert.ok(esq.includes('TEXTOS_ESQUECI.aguarde') && esq.includes('TEXTOS_ESQUECI.abrindo') && esq.includes('MS_ABRINDO'));
  assert.ok(esq.includes("'aria-live', 'polite'") && !/assertive/.test(esq));
  // O código sai do campo direto para o fluxo e o campo termina vazio, certo ou errado.
  assert.ok(esq.includes('esqueci.conferirCodigo(campo.value)'));
  assert.ok(/campo\.value = '';/.test(esq));
});

test('o fluxo nunca repassa o erro do cofre, só motivos fixos; o freio vem antes do cofre', () => {
  assert.ok(!/(reject|throw)\s+erro|motivo:\s*erro|mensagem:\s*erro|erro\.message/.test(fluxo));
  const i = fluxo.indexOf('async conferirCodigo');
  const trecho = fluxo.slice(i);
  assert.ok(trecho.indexOf('barradoPeloFreio()') < trecho.indexOf('cofre.abrirComCodigo'), 'freio antes do cofre');
  assert.ok(trecho.indexOf('codigoValido(normalizado)') < trecho.indexOf('cofre.abrirComCodigo'), 'forma errada nem vai ao cofre');
  // Só segredo-errado conta.
  assert.equal((fluxo.match(/freio\.aoErrar\(\)/g) || []).length, 2, 'conferir e gravar');
  // (E2-F2-H4) a pergunta mora numa função só, em erro-cofre.js; aqui só se usa.
  assert.ok(fluxo.includes("ehSegredoErrado(erro)") && fluxo.includes("from './erro-cofre.js'"));
  // Tranca logo depois de conferir; grava com a função única do cofre.
  const confere = fluxo.slice(fluxo.indexOf('async conferirCodigo'));
  assert.ok(confere.indexOf('await cofre.abrirComCodigo(') < confere.indexOf('cofre.trancar()'), 'abre e tranca em seguida');
  assert.ok(fluxo.includes("cofre.redefinirPinComCodigo(codigo, pinNovo, 'pin6')"));
  // Regras reaproveitadas, nunca copiadas.
  assert.ok(fluxo.includes("from './recuperacao.js'") && fluxo.includes("from './pin-regras.js'"));
});

test('Voltar do Android, Esc e esconder o app: um passo por vez, sem sair da aba, descartando tudo', () => {
  // Android e Esc recuam um passo pela mesma função (e ficam sem efeito durante "Aguarde...").
  assert.ok(/function aoVoltarDoAndroid[\s\S]*?entrada\.obterEstado\(\) === 'esqueci'\) \{ telasEsqueci\.voltarUmPasso\(\); return; \}/.test(tela));
  assert.ok(/e\.key !== 'Escape'[\s\S]*?entrada\.obterEstado\(\) === 'esqueci'\) \{ telasEsqueci\.voltarUmPasso\(\); return; \}/.test(tela));
  assert.ok(/function voltarUmPasso\(\) \{\s*\n\s*const r = esqueci\.voltar\(\);\s*\n\s*if \(r === null\) return;/.test(esq));
  // A guarda do histórico liga nas telas do "esqueci" (tela cheia, sem abas) sem mexer no histórico direto.
  assert.ok(tela.includes("const emEsqueci = !emApagar && entrada.obterEstado() === 'esqueci'"));
  assert.ok(/const cheia = emCopia \|\| emApagar \|\| emEsqueci \|\|/.test(tela));
  // Esconder o app, pagehide, pageshow e sair da aba descartam.
  assert.ok(/function descartarSeAtivo\(\) \{[\s\S]*?\n\s*descartarEsqueci\(\);/.test(tela));
  assert.ok(/function descartarEsqueci\(\)[\s\S]*esqueci\.aoEsconder\(\) === 'ocupado'\) return;[\s\S]*entrada\.voltarDoEsqueci\(\)/.test(tela));
  assert.ok(/secao\.aoSair[\s\S]*esqueci\.aoEsconder\(\) !== 'ocupado'\) entrada\.voltarDoEsqueci\(\)/.test(tela));
  // O fluxo usa o MESMO freio e abre a terapia só pela entrada, depois de gravar.
  assert.ok(/criarFluxoEsqueci\(\{\s*cofre, freio, aoGravar: \(o\) => entrada\.aposRedefinir\(o\),/.test(tela));
  // Parada de 2 min: o fluxo avisa a tela, que volta ao PIN; toque e tecla reiniciam a contagem.
  assert.ok(/aoExpirar: \(\) => \{[\s\S]*entrada\.voltarDoEsqueci\(\);/.test(tela));
  assert.ok(tela.includes('entrada.tocou(); esqueci.tocou(); copia.tocou();'));
  assert.ok(fluxo.includes('TEMPO_PARADA_ESQUECI_MS = 2 * 60 * 1000'));
});

test('o botão "Esqueci o PIN" leva à tela nova; o "Em breve" e a tela antiga saíram', () => {
  assert.ok(entrar.includes("botao('Esqueci o PIN', 'botao-link')") && entrar.includes('entrada.irParaEsqueci()'));
  assert.ok(!/desenharEsqueci|Em breve|TEXTO_OFERTA_APAGAR/.test(entrar));
  assert.ok(tela.includes('telasEsqueci.desenhar()'));
  assert.ok(!/telasEntrar\.desenharEsqueci/.test(tela));
  // Cofre quebrado continua sem "Esqueci o PIN".
  assert.ok(!/Esqueci|esqueci/.test(corpo(tela, 'desenharQuebrada')));
});

test('faixa de sucesso: só na terapia aberta, com a frase "o código continua o mesmo"; o texto antigo continua', () => {
  const d = corpo(entrar, 'desenharDestrancada');
  assert.ok(d.includes("entrada.obterRecado() === 'pin-novo'"));
  assert.ok(d.includes('TEXTOS_ESQUECI.sucesso') && d.includes('TEXTOS_ESQUECI.sucessoApoio'));
  assert.ok(!d.includes('guarde nada de verdade'), 'saiu na parte 2 da E2-F3-H2 (D57 cumprida)');
  const f = ler('js/terapia/fluxo-esqueci.js');
  assert.ok(f.includes('Seu código de recuperação continua o mesmo. Guarde o papel em lugar seguro: quem tem o código abre sua terapia.'));
  assert.ok(f.includes('PIN novo criado. Sua terapia está aberta.') && f.includes('PIN novo criado. Entre com ele.'));
  assert.ok(!/código novo|novo código/.test(f.replace(/PIN novo/g, '')), 'nunca promete código novo (é a E2-F7-H1)');
  // A tela do PIN mostra o recado de "escondeu".
  assert.ok(entrar.includes("r === 'pin-novo-escondeu'") && entrar.includes('TEXTOS_ESQUECI.sucessoEscondeu'));
  // Terapia aberta: a faixa some ao afastar; o PIN antigo/novo nunca aparece.
  assert.ok(fluxoEntrar.includes("if (recado === 'pin-novo') recado = null"));
});

test('entrada.aposRedefinir: zera o freio, abre, começa o bloqueio e respeita "escondeu"', () => {
  const i = fluxoEntrar.indexOf('aposRedefinir(');
  const trecho = fluxoEntrar.slice(i, i + 900);
  assert.ok(trecho.includes("estado !== 'esqueci'") && trecho.includes('cofre.trancar()'));
  assert.ok(trecho.includes('freio.aoAcertar()') && trecho.includes('bloqueio.iniciar()'));
  assert.ok(trecho.includes("trancarDeVez('pin-novo-escondeu')"));
});

test('acesso ao localStorage do freio é feito com try (armazenamento bloqueado não derruba a tela)', () => {
  const f = semComentarios(ler('js/terapia/freio.js'));
  assert.ok(/export function criarFreioDoAparelho\(\) \{[\s\S]*try \{[\s\S]*globalThis\.localStorage[\s\S]*\} catch/.test(f));
});

test('textos novos centralizados: a tela não escreve frases soltas', () => {
  // Toda frase da tela vem de TEXTOS_ESQUECI, MENSAGENS_PIN ou textoTentativas.
  // Frase = texto entre aspas que começa com maiúscula e tem 16 ou mais caracteres.
  const literais = esq.match(/'[A-ZÀ-Ú][^'\n]{15,}'/g) || [];
  assert.deepEqual(literais, [], 'frases soltas na tela: ' + literais.join(' | '));
});
