// Telas de "Restaurar uma cópia da terapia" (E2-F3-H2, parte 2): varredura do código (padrão das outras
// telas da Terapia), textos exatos do design, as quatro portas e a entrada (aposRestaurar).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarLocalStorageFalso } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const ler = (arq) => readFileSync(new URL('../app/' + arq, import.meta.url), 'utf8');
const semComentarios = (t) => t.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
function corpo(texto, nome) {
  const ini = texto.indexOf(`  function ${nome}(`);
  assert.ok(ini >= 0, `função ${nome} não achada`);
  const fim = texto.indexOf('\n  function ', ini + 10);
  return texto.slice(ini, fim === -1 ? undefined : fim);
}
const telaCopia = semComentarios(ler('js/telas/terapia-copia.js'));
const fluxo = semComentarios(ler('js/terapia/fluxo-copia.js'));
const lerCopia = semComentarios(ler('js/terapia/ler-copia.js'));
const tela = semComentarios(ler('js/telas/terapia.js'));
const entrar = semComentarios(ler('js/telas/terapia-entrar.js'));
const apagarTela = semComentarios(ler('js/telas/terapia-apagar.js'));
const ui = semComentarios(ler('js/telas/terapia-ui.js'));

const { TEXTOS_RESTAURAR } = await import('../app/js/terapia/fluxo-copia.js');
const cofre = await import('../app/js/terapia/cofre.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
const { criarFreio } = await import('../app/js/terapia/freio.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

test('arquivos novos: sem innerHTML, console, estilo inline, storage, URL, título nem variável global', () => {
  for (const [nome, f] of [['terapia-copia.js', telaCopia], ['fluxo-copia.js', fluxo], ['ler-copia.js', lerCopia]]) {
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b|new Function/.test(f), `${nome}: innerHTML`);
    assert.ok(!/console\s*\./.test(f), `${nome}: console`);
    assert.ok(!/\.style\b|setAttribute\(\s*['"]style/.test(f), `${nome}: estilo inline`);
    assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie|caches\b|createObjectURL|FileReader/.test(f), `${nome}: storage, URL ou leitor`);
    assert.ok(!/location\s*[.=]|history\s*\.|document\s*\.\s*title/.test(f), `${nome}: URL, histórico ou título`);
    assert.ok(!/globalThis\s*\.\s*\w+\s*=|window\s*\.\s*\w+\s*=/.test(f), `${nome}: global`);
  }
  // O código, o PIN e o arquivo nunca viram texto de tela, título ou armazenamento.
  assert.ok(!/(setItem|textContent\s*=|title\s*=)\s*[^;\n]*(campo.value|arquivo\.name)/.test(telaCopia));
  assert.ok(!/arquivo\.name|files\[0\]\.name/.test(telaCopia + fluxo + lerCopia), 'o nome do arquivo nunca é lido');
});

test('o arquivo: seletor escondido só .json, fora do Tab; tamanho antes de ler; nada guardado', () => {
  const c = corpo(telaCopia, 'desenharArquivo');
  assert.ok(c.includes("seletor.type = 'file'") && c.includes("seletor.accept = '.json,application/json'"));
  assert.ok(c.includes('seletor.hidden = true') && c.includes('seletor.tabIndex = -1'));
  assert.ok(c.includes("seletor.value = ''"), 'o seletor é esvaziado');
  assert.ok(c.includes('if (!arquivo || copia.estaOcupado()) return;'), 'fechar o seletor sem escolher não faz nada');
  assert.ok(c.includes('return erro ? regiao : h1;'), 'foco: a caixa do erro; senão o título');
  assert.ok(/ERROS_ARQUIVO/.test(telaCopia) && telaCopia.includes('erroNaoCopia') && telaCopia.includes('erroIlegivel') && telaCopia.includes('erroGrande'));
  // o limite vem antes de ler e antes do parse (ler-copia.js)
  const iSize = lerCopia.indexOf('arquivo.size > LIMITE_BYTES_COPIA');
  const iTexto = lerCopia.indexOf('await arquivo.text()');
  const iParse = lerCopia.indexOf('JSON.parse');
  assert.ok(iSize > -1 && iSize < iTexto && iTexto < iParse, 'tamanho -> leitura -> JSON.parse');
  assert.ok(lerCopia.includes('texto.length > LIMITE_BYTES_COPIA'), 'e o tamanho do texto lido também');
  assert.ok(lerCopia.includes('copiaValida(objeto)'), 'validador rígido');
});

test('campo do código: password, atributos, maxlength 40, rótulo real, sem <form>, sem name, sem copiar', () => {
  const c = corpo(telaCopia, 'desenharCodigo');
  assert.ok(c.includes("campo.type = 'password'"));
  assert.ok(c.includes('campo.maxLength = MAXIMO_DIGITADO_CODIGO_COPIA') && fluxo.includes('MAXIMO_DIGITADO_CODIGO_COPIA = 40'));
  for (const a of ["'autocomplete', 'off'", "'autocorrect', 'off'", "'autocapitalize', 'off'"]) assert.ok(c.includes(a), a);
  assert.ok(c.includes('campo.spellcheck = false'));
  assert.ok(c.includes('rotulo.htmlFor = ') && c.includes('TEXTOS_RESTAURAR.rotuloCodigo'));
  assert.ok(c.includes("'ajuda-copia aviso-papel-copia aviso-copia-codigo'"));
  assert.ok(!/createElement\(['"]form['"]\)|\.name\s*=|setAttribute\(\s*['"]name/.test(telaCopia), 'sem <form> nem name');
  assert.ok(!/clipboard|writeText|paste|mostrar o código/i.test(telaCopia));
  // ordem: apoio do arquivo conferido, texto, campo, aviso do papel, Continuar, Voltar (sem "Apagar" aqui)
  assert.ok(/secao\.append\(topo, h1, regiao, conferido, texto, bloco, papel, continuar, voltar\)/.test(c));
  assert.ok(!/apagar|Apagar/.test(c), 'o passo do código não tem "Apagar e recomeçar"');
  assert.ok(/painel\.iniciar\(espera\.segundos, \(\) => \{ ligar\(true\); campo\.focus\(\); \}\)/.test(c));
});

test('substituição: "Cancelar" azul com foco, "Trocar pela cópia" destrutivo (nunca azul), aviso ligado ao título', () => {
  const c = corpo(telaCopia, 'desenharSubstituir');
  assert.ok(c.includes('return cancelar;'), 'foco inicial em Cancelar');
  assert.ok(/botao\(TEXTOS_RESTAURAR\.cancelar, 'botao-salvar botao-largo'\)/.test(c));
  const linhaTrocar = c.split('\n').find((l) => l.includes("botao-apagar-agora"));
  assert.ok(linhaTrocar && !linhaTrocar.includes('botao-salvar'), 'o botão de trocar nunca é o azul');
  assert.ok(c.includes("h1.setAttribute('aria-describedby', 'aviso-substituir')"));
  assert.ok(c.includes('TEXTOS_RESTAURAR.avisoSubstituir(diaParaExibir(copia.obterDia()))'));
  assert.ok(c.includes('apoioSubstituirQuebrada') && c.includes("obterSubstituindo() === 'quebrado'"));
  assert.ok(!/Sim\b|'OK'/.test(c), 'nunca "Sim" ou "OK"');
});

test('PIN novo e repetir: mesmas mensagens da criação; "Aguarde..." e "Abrindo..."; falha com "Tentar de novo"', () => {
  assert.ok(telaCopia.includes('MENSAGENS_PIN.diferentes') && telaCopia.includes('MENSAGENS_PIN[r.motivo]') && telaCopia.includes('MENSAGENS_PIN.tamanho'));
  assert.ok(telaCopia.includes('criarCampoPin('));
  assert.equal((telaCopia.match(/if \(copia\.estaOcupado\(\)\) return;/g) || []).length >= 3, true, 'clique duplo ignorado');
  assert.ok(telaCopia.includes('MS_ABRINDO') && telaCopia.includes('TEXTOS_RESTAURAR.abrindo'));
  const f = corpo(telaCopia, 'desenharFalha');
  assert.ok(f.includes('TEXTOS_RESTAURAR.falha') && f.includes('return regiao;') && f.includes('copia.tentarDeNovo()'));
});

test('as telas do fluxo ficam sem barra de abas; Voltar, Esc e Android recuam um passo; esconder e sair descartam', () => {
  assert.ok(/const emCopia = copia\.estaAtivo\(\)/.test(tela));
  assert.ok(/const cheia = emCopia \|\| emApagar \|\|/.test(tela));
  assert.ok(/if \(emCopia\) alvo = telasCopia\.desenhar\(\);/.test(tela));
  assert.ok(/function aoVoltarDoAndroid[\s\S]*?copia\.estaAtivo\(\)\) \{ telasCopia\.voltarTeclado\(\); return; \}/.test(tela));
  assert.ok(/e\.key !== 'Escape'[\s\S]*?copia\.estaAtivo\(\)\) \{ telasCopia\.voltarTeclado\(\); return; \}/.test(tela));
  assert.ok(/copia\.aoEsconder\(\) === 'descartou'\) desenhar\(false\)/.test(tela));
  assert.ok(/secao\.aoSair[\s\S]*copia\.sair\(\)/.test(tela));
  assert.ok(tela.includes('copia.tocou()'));
  assert.ok(/criarFluxoCopia\(\{\s*cofre, freio, aoGravar: \(o\) => entrada\.aposRestaurar\(o\),/.test(tela), 'MESMO freio, e abre pela entrada');
  assert.ok(tela.includes('copia.estaAtivo() && cofre.estaAberto()) copia.cancelar()'), 'com a terapia aberta o fluxo nunca fica na tela');
  assert.ok(telaCopia.includes("copia.obterPasso() === 'substituir'") && telaCopia.includes('copia.cancelar()'), 'na troca, Esc e Android cancelam');
  assert.ok(fluxo.includes('TEMPO_PARADA_COPIA_MS = 2 * 60 * 1000'));
});

test('as portas: convite e depois de apagar, tela do PIN e espera, cofre quebrado e tela de apagar', () => {
  // 1) convite (os dois): botão secundário logo depois do principal
  const convite = tela.slice(tela.indexOf('function desenharConvite'), tela.indexOf('function desenharQuebrada'));
  assert.equal((convite.match(/criarAvisoNavegador\(\), b, tenhoCopia\)/g) || []).length, 2);
  assert.ok(/botao\(TEXTOS_RESTAURAR\.portaConvite, 'botao-secundario botao-largo'\)/.test(convite));
  assert.equal(TEXTOS_RESTAURAR.portaConvite, 'Tenho uma cópia da terapia');
  // 2) PIN e espera: Esqueci, Restaurar, Apagar (ligado na espera, desligado durante "Aguarde...")
  const e = corpo(entrar, 'desenharEntrar');
  assert.ok(/secao\.append\(h1, regiao, linha, apoio, bloco, entrar, esqueci, restaurar, apagarLink\)/.test(e));
  assert.ok(/secao\.append\([^)]*painel\.caixa[^)]*esqueci, restaurar, apagarLink\)/.test(e));
  assert.ok(e.includes('restaurar.disabled = !ligado') && e.includes('restaurar.disabled = false'));
  assert.ok(e.includes('copia.iniciar().ok'));
  // 3) cofre quebrado: frase, botão secundário, depois a oferta e "Apagar e recomeçar"
  const q = corpo(tela, 'desenharQuebrada');
  assert.ok(q.includes('secao.append(h1, aviso, fraseCopia, restaurar, oferta, apagarBotao)'));
  assert.equal(TEXTOS_RESTAURAR.fraseQuebrada, 'Se você tem uma cópia da terapia, dá para trazê-la de volta.');
  // 4) tela de apagar: no lugar do "chega em breve"
  assert.ok(/coluna\.append\(topo, h1, acolhe, caixa, serApagado, naoApagado, fraseCopia, copiaAntiga, restaurar, barra\)/.test(apagarTela));
  // nunca com a terapia aberta
  for (const nome of ['desenharDestrancada', 'desenharFalhaGravacao']) {
    assert.ok(!/copia\.iniciar|Restaurar uma cópia|portaConvite/.test(corpo(entrar, nome)), nome);
  }
  // o "Voltar" da restauração cai no apagar passo 1: o apagar continua ativo por baixo
  assert.ok(/const emApagar = !emCopia && apagar\.estaAtivo\(\)/.test(tela));
});

test('textos do design, exatos', () => {
  const T = TEXTOS_RESTAURAR;
  assert.equal(T.tituloArquivo, 'Restaurar uma cópia da terapia');
  assert.equal(T.acolhimento, 'Tudo bem, dá para trazer sua terapia de volta.');
  assert.equal(T.explicaArquivo, 'Escolha o arquivo da cópia, chamado minha-terapia-...json. Depois você vai digitar o código de recuperação do papel.');
  assert.equal(T.copiaAntiga, 'Uma cópia antiga continua abrindo com o código com que foi feita.');
  assert.equal(T.vaiConferir, 'Você poderá conferir antes de a terapia deste aparelho ser trocada.');
  assert.equal(T.escolher, 'Escolher o arquivo');
  assert.equal(T.escolherOutro, 'Escolher outro arquivo');
  assert.equal(T.erroNaoCopia, 'Este arquivo não é uma cópia da terapia. Escolha um arquivo chamado minha-terapia-...json.');
  assert.equal(T.erroIlegivel, 'Não consegui ler esta cópia. Sua terapia continua como estava. Tente outra cópia.');
  assert.equal(T.erroGrande, 'Este arquivo é grande demais para ser uma cópia da terapia. Sua terapia continua como estava. Escolha outra cópia.');
  assert.equal(T.tituloCodigo, 'Digite o código de recuperação');
  assert.equal(T.arquivoConferido, 'Arquivo conferido.');
  assert.equal(T.avisoPapel, 'Quem tem o código e o arquivo abre a terapia. Guarde os dois em lugares diferentes.');
  assert.equal(T.incorreto, 'Esse código não confere. Confira o papel e tente de novo.');
  assert.equal(T.inesperado, 'Não foi possível conferir agora. Tente de novo.');
  assert.equal(T.tituloSubstituir, 'Trocar a terapia deste aparelho?');
  assert.equal(T.avisoSubstituir('19/12/2026'), 'Isto troca a terapia que está neste aparelho pela da cópia de 19/12/2026. O que foi escrito depois dessa data e não está na cópia some. Não dá para desfazer.');
  assert.equal(T.apoioSubstituir, 'Seu PIN de agora deixa de abrir. Você vai criar um PIN novo no próximo passo.');
  assert.equal(T.apoioSubstituirQuebrada, 'A terapia guardada aqui não abre. A cópia de segurança que o app guarda dela só é apagada depois que tudo der certo.');
  assert.equal(T.trocar, 'Trocar pela cópia');
  assert.equal(T.tituloPinNovo, 'Escolha um PIN novo');
  assert.equal(T.codigoConferido, 'Código conferido. Agora escolha um PIN novo.');
  assert.equal(T.restaurar, 'Restaurar a terapia');
  assert.equal(T.falha, 'Não consegui guardar a terapia. O que estava no aparelho continua como estava. Libere espaço e tente de novo.');
  assert.equal(T.sucesso('19/12/2026'), 'Terapia restaurada da cópia de 19/12/2026.');
  assert.equal(T.sucessoApoio1, 'Seu PIN novo já vale. Vale o código de recuperação desta cópia.');
  assert.equal(T.sucessoApoio2, 'Se você trocou de código depois dessa cópia, guarde o papel certo.');
  assert.match(T.sucessoApoio3, /código de recuperação vazou, apague as cópias antigas/);
  assert.equal(T.sucessoEscondeu, 'Terapia restaurada. Entre com o PIN novo.');
  // nunca promete o que não existe, nem exagera
  const todos = JSON.stringify(Object.values(T).filter((v) => typeof v === 'string'));
  assert.ok(!/inviolável|100%|ninguém acessa|código novo|novo código|em breve/i.test(todos));
});

test('D57 cumprida: "não guarde nada de verdade" não existe mais em nenhum texto do app (nem variações)', () => {
  const arquivos = ['js/telas/terapia.js', 'js/telas/terapia-entrar.js', 'js/telas/terapia-ui.js', 'js/telas/terapia-esqueci.js',
    'js/telas/terapia-apagar.js', 'js/telas/terapia-copia.js', 'js/terapia/fluxo-apagar.js', 'js/terapia/fluxo-esqueci.js',
    'js/terapia/fluxo-copia.js', 'js/terapia/fluxo-entrar.js', 'js/terapia/fluxo-criar.js'];
  for (const a of arquivos) {
    assert.ok(!/guarde nada de verdade|ainda não guarde|dados de teste|de teste\b|chega em breve|restauração chega/i.test(ler(a)), a);
  }
  assert.ok(!/Por enquanto/.test(ler('js/telas/terapia.js') + ler('js/telas/terapia-entrar.js') + ler('js/terapia/fluxo-apagar.js')));
});

test('textos que mudam: aviso do navegador, bloco do código, "Terapia protegida" (D64) e o convite depois de apagar', async () => {
  const U = await import('../app/js/telas/terapia-ui.js');
  const final = 'Só uma cópia em arquivo ajuda: baixe uma na terapia aberta e, para devolvê-la, use Restaurar uma cópia com o código de recuperação.';
  assert.ok(U.TEXTO_AVISO_NAVEGADOR.endsWith(final) && U.TEXTO_AVISO_NAVEGADOR_LONGO.endsWith(final));
  assert.ok(tela.includes('Ele serve para esquecer o PIN e para abrir uma cópia da terapia em outro aparelho.'));
  assert.ok(tela.includes('Sua terapia agora está protegida por PIN e criptografia no aparelho. Entre com o PIN para baixar uma cópia.'));
  const { TEXTOS_APAGAR } = await import('../app/js/terapia/fluxo-apagar.js');
  assert.equal(TEXTOS_APAGAR.sucessoApoio, 'A nova terapia terá PIN e código de recuperação novos. Os antigos deixam de valer para ela; uma cópia em arquivo antiga continua abrindo com o código antigo.');
});

test('a faixa de sucesso: foco, role=status, data da cópia, só na terapia aberta; variação "escondeu" na tela do PIN', () => {
  const d = corpo(entrar, 'desenharDestrancada');
  assert.ok(d.includes("entrada.obterRecado() === 'copia-restaurada'"));
  assert.ok(d.includes('faixa.tabIndex = -1') && d.includes('foco = faixa'));
  assert.ok(d.includes('TEXTOS_RESTAURAR.sucesso(diaParaExibir(dia))') && d.includes('mostrarFaixaPronta'));
  assert.ok(/caixa\.append\(faixa\);\s*\n\s*foco = faixa;/.test(d));
  assert.ok(entrar.includes("r === 'copia-escondeu'") && entrar.includes('TEXTOS_RESTAURAR.sucessoEscondeu'));
  assert.ok(ui.includes('export function mostrarFaixaPronta') && ui.includes("el('span', 'titulo-aviso', titulo)"));
  // a faixa de baixar continua depois do aviso do navegador; botão "Baixar" segue acima de "Trancar agora"
  assert.ok(d.includes('caixa.append(h1, texto, cartaoHumor.cartao, avisoNavegador, baixar.faixa, baixar.botao, trocarPin, trancar, ir)'));
});

// ---------- A entrada: aposRestaurar ----------

function montarEntrada() {
  const freio = criarFreio({ armazenamento: falso });
  const entrada = criarEntrada({ cofre, freio });
  return { entrada, freio };
}
async function aberto() {
  falso.memoria.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: '482916', codigo: 'ABCDEFGHJKLMNPQRSTUVWXY2', dados: {} });
}

test('entrada.aposRestaurar: abre, zera o freio, guarda só a data para a faixa; "escondeu" tranca com o recado', async () => {
  const { entrada, freio } = montarEntrada();
  for (let i = 0; i < 3; i++) freio.aoErrar();
  await aberto();
  assert.deepEqual(entrada.aposRestaurar({ escondeu: false, dia: '2026-12-19' }), { ok: true, escondeu: false });
  assert.equal(entrada.obterEstado(), 'aberta');
  assert.equal(entrada.obterRecado(), 'copia-restaurada');
  assert.equal(entrada.obterDiaRestaurado(), '2026-12-19');
  assert.equal(freio.tentativasRestantes(), null, 'erros zerados');
  assert.equal(cofre.estaAberto(), true);
  // esconder tira a faixa (vale só enquanto está na tela)
  await entrada.afastar();
  assert.equal(entrada.obterRecado(), null);
  entrada.trancarJa();

  const b = montarEntrada();
  await aberto();
  assert.deepEqual(b.entrada.aposRestaurar({ escondeu: true, dia: '2026-12-19' }), { ok: true, escondeu: true });
  assert.equal(b.entrada.obterEstado(), 'trancada');
  assert.equal(b.entrada.obterRecado(), 'copia-escondeu');
  assert.equal(cofre.estaAberto(), false);
});

test('entrada.aposRestaurar fora do estado "trancada": só tranca e recusa', async () => {
  const { entrada } = montarEntrada();
  await aberto();
  entrada.irParaEsqueci(); // estado 'esqueci'
  assert.deepEqual(entrada.aposRestaurar({ dia: '2026-12-19' }), { ok: false, motivo: 'passo' });
  assert.equal(cofre.estaAberto(), false);
});
