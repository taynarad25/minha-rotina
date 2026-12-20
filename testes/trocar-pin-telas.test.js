// Varredura estática de "Trocar o PIN" (E2-F2-H4): confere no texto do código o que não dá para ver
// sem navegador (textos exatos do design, ordem dos botões, Voltar/Esc, guarda única, nada vaza).
// (D61: telas testadas por leitura do código; o roteiro manual no celular fica com a usuária.)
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

const telaTrocar = semComentarios(ler('js/telas/terapia-trocar-pin.js'));
const fluxo = semComentarios(ler('js/terapia/fluxo-trocar-pin.js'));
const erroCofre = semComentarios(ler('js/terapia/erro-cofre.js'));
const tela = semComentarios(ler('js/telas/terapia.js'));
const entrar = semComentarios(ler('js/telas/terapia-entrar.js'));
const fluxoEntrar = semComentarios(ler('js/terapia/fluxo-entrar.js'));
const fluxoEsqueci = semComentarios(ler('js/terapia/fluxo-esqueci.js'));
const fluxoCopia = semComentarios(ler('js/terapia/fluxo-copia.js'));
const telaCopia = semComentarios(ler('js/telas/terapia-copia.js'));

const { TEXTOS_TROCAR_PIN } = await import('../app/js/terapia/fluxo-trocar-pin.js');
const { TEXTOS_RESTAURAR } = await import('../app/js/terapia/fluxo-copia.js');

test('arquivos novos: sem innerHTML, console, estilo inline, storage, URL, título nem variável global', () => {
  for (const [nome, f] of [['terapia-trocar-pin.js', telaTrocar], ['fluxo-trocar-pin.js', fluxo], ['erro-cofre.js', erroCofre]]) {
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b|new Function/.test(f), `${nome}: innerHTML`);
    assert.ok(!/console\s*\./.test(f), `${nome}: console`);
    assert.ok(!/\.style\b|setAttribute\(\s*['"]style/.test(f), `${nome}: estilo inline`);
    assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(f), `${nome}: storage`);
    assert.ok(!/location\s*[.=]|history\s*\.|document\s*\.\s*title/.test(f), `${nome}: URL, histórico ou título`);
    assert.ok(!/globalThis\s*\.\s*\w+\s*=|window\s*\.\s*\w+\s*=/.test(f), `${nome}: global`);
  }
  // Nenhum PIN vira texto de tela, título ou armazenamento.
  assert.ok(!/(setItem|textContent\s*=|title\s*=)\s*[^;\n]*campo\.value/.test(telaTrocar));
});

test('textos exatos do design (docs/design.md, "Trocar o PIN")', () => {
  assert.deepEqual(
    {
      botao: TEXTOS_TROCAR_PIN.botao, titulo: TEXTOS_TROCAR_PIN.titulo, acolhimento: TEXTOS_TROCAR_PIN.acolhimento,
      rotuloAtual: TEXTOS_TROCAR_PIN.rotuloAtual, apoioCodigo: TEXTOS_TROCAR_PIN.apoioCodigo,
      naoConfere: TEXTOS_TROCAR_PIN.naoConfere, rotuloNovo: TEXTOS_TROCAR_PIN.rotuloNovo,
      apoioNovo: TEXTOS_TROCAR_PIN.apoioNovo, igual: TEXTOS_TROCAR_PIN.igual,
      apoioConfirmar: TEXTOS_TROCAR_PIN.apoioConfirmar, rotuloConfirmar: TEXTOS_TROCAR_PIN.rotuloConfirmar,
      trocar: TEXTOS_TROCAR_PIN.trocar, falha: TEXTOS_TROCAR_PIN.falha, tentarDeNovo: TEXTOS_TROCAR_PIN.tentarDeNovo,
      indisponivel: TEXTOS_TROCAR_PIN.indisponivel, sucesso: TEXTOS_TROCAR_PIN.sucesso,
      sucessoApoio: TEXTOS_TROCAR_PIN.sucessoApoio, sucessoTrancou: TEXTOS_TROCAR_PIN.sucessoTrancou,
      continuar: TEXTOS_TROCAR_PIN.continuar, voltar: TEXTOS_TROCAR_PIN.voltar,
      aguarde: TEXTOS_TROCAR_PIN.aguarde, abrindo: TEXTOS_TROCAR_PIN.abrindo,
    },
    {
      botao: 'Trocar o PIN', titulo: 'Trocar o PIN', acolhimento: 'Para trocar, digite o PIN que você usa hoje.',
      rotuloAtual: 'PIN atual', apoioCodigo: 'Seu código de recuperação não muda e continua abrindo a terapia.',
      naoConfere: 'Esse PIN não confere. Tente de novo.', rotuloNovo: 'PIN novo de 6 números',
      apoioNovo: 'Use 6 números que você lembre, mas que outra pessoa não adivinhe.',
      igual: 'Escolha um PIN diferente do atual.', apoioConfirmar: 'Só para ter certeza.',
      rotuloConfirmar: 'Repita o PIN novo', trocar: 'Trocar o PIN',
      falha: 'Não foi possível trocar o PIN. Seu PIN atual continua valendo e nada foi apagado.',
      tentarDeNovo: 'Tentar de novo', indisponivel: 'Não foi possível trocar o PIN agora.',
      sucesso: 'PIN trocado. Sua terapia continua aberta.', sucessoApoio: 'Seu código de recuperação continua o mesmo.',
      sucessoTrancou: 'PIN trocado. Entre com o PIN novo.', continuar: 'Continuar', voltar: 'Voltar',
      aguarde: 'Aguarde...', abrindo: 'Abrindo...',
    },
  );
});

test('título próprio da falha da restauração, com o mesmo corpo de antes', () => {
  assert.equal(TEXTOS_RESTAURAR.tituloFalha, 'Não foi possível restaurar a cópia');
  assert.equal(TEXTOS_RESTAURAR.falha, 'Não consegui guardar a terapia. O que estava no aparelho continua como estava. Libere espaço e tente de novo.');
  const falha = corpo(telaCopia, 'desenharFalha');
  assert.ok(falha.includes('criarTitulo(TEXTOS_RESTAURAR.tituloFalha)'));
  assert.ok(!falha.includes('tituloConfirmar'), 'não reaproveita mais o título da confirmação');
});

test('"Trocar o PIN" na terapia aberta: secundário, sem ícone, entre "Baixar cópia" e "Trancar agora"; só nessa tela', () => {
  const d = corpo(entrar, 'desenharDestrancada');
  assert.ok(d.includes("botao(TEXTOS_TROCAR_PIN.botao, 'botao-secundario botao-largo')"));
  assert.ok(d.includes('baixar.faixa, baixar.botao, trocarPin, trancar, ir'), 'ordem do design');
  assert.ok(d.includes('trocar.iniciar()'));
  // Não existe na terapia trancada, na falha de gravar, na espera nem no cofre quebrado.
  for (const outra of ['desenharEntrar', 'desenharFalhaGravacao']) {
    assert.ok(!corpo(entrar, outra).includes('trocar'), outra);
  }
  assert.ok(!/TEXTOS_TROCAR_PIN\.botao/.test(corpo(tela, 'desenharQuebrada')));
  // Ao voltar sem trocar, o foco fica no botão.
  assert.ok(d.includes('focoNoBotaoTrocar') && d.includes('foco = trocarPin'));
  // Só uma faixa por vez: baixar a cópia tira a faixa do PIN trocado.
  assert.ok(d.includes("entrada.obterRecado() === 'pin-trocado'") && d.includes('entrada.limparRecado()'));
});

test('faixas: sucesso (✓, role=status, foco nela) na terapia aberta e "Entre com o PIN novo" na tela do PIN', () => {
  const d = corpo(entrar, 'desenharDestrancada');
  assert.ok(d.includes("criarRegiaoAviso('aviso-pin-trocado')") && d.includes('faixa.tabIndex = -1') && d.includes('foco = faixa'));
  assert.ok(d.includes('mostrarFaixaPronta(faixa, TEXTOS_TROCAR_PIN.sucesso, [TEXTOS_TROCAR_PIN.sucessoApoio])'));
  const m = corpo(entrar, 'mostrarRecado');
  assert.ok(m.includes("'pin-trocado-trancou'") && m.includes('TEXTOS_TROCAR_PIN.sucessoTrancou') && m.includes('ICONE_CHECK'));
});

test('campos: criarCampoPin (password, numérico, sem form nem name), rótulos reais e foco no campo', () => {
  assert.ok(!/createElement\(['"]form['"]\)|\.name\s*=|setAttribute\(\s*['"]name/.test(telaTrocar));
  assert.ok(telaTrocar.includes("criarCampoPin(TEXTOS_TROCAR_PIN.rotuloAtual, 'pin-trocar-atual'"));
  assert.ok(telaTrocar.includes("criarCampoPin(TEXTOS_TROCAR_PIN.rotuloNovo, 'pin-trocar-novo'"));
  assert.ok(telaTrocar.includes("criarCampoPin(TEXTOS_TROCAR_PIN.rotuloConfirmar, 'pin-trocar-confirmar'"));
  assert.ok(/return campo;/.test(corpo(telaTrocar, 'desenharAtual')) && /return campo;/.test(corpo(telaTrocar, 'desenharNovo')));
  assert.ok(telaTrocar.includes('regiao.tabIndex = -1'), 'falha: foco na caixa');
  assert.ok(!/assertive/.test(telaTrocar), 'só aria-live educado');
  // As regras do PIN novo vêm de pin-regras.js (nada de texto de PIN fácil duplicado aqui).
  assert.ok(fluxo.includes("from './pin-regras.js'") && telaTrocar.includes("from '../terapia/pin-regras.js'"));
  assert.ok(!/fácil de adivinhar/.test(telaTrocar + fluxo));
});

test('passo 1: espera com campo e "Continuar" desligados e só "Voltar" ligado; erro com "Mais N tentativas"; sem "Apagar"', () => {
  const c = corpo(telaTrocar, 'desenharAtual');
  assert.ok(c.includes('entrada.verEspera()') && c.includes('criarEspera()'));
  assert.ok(c.includes('painel.iniciar(espera.segundos'));
  assert.ok(c.includes('campo.disabled = !ligado') && c.includes('continuar.disabled = !ligado'));
  assert.ok(!/voltar\.disabled|topo\.disabled/.test(c), '"Voltar" nunca é desligado na espera');
  assert.ok(c.includes('entrada.tentativasRestantes()') && c.includes('textoTentativas(faltam)'));
  assert.ok(c.includes('TEXTOS_TROCAR_PIN.naoConfere'));
  assert.ok(!/apagar|Apagar/.test(telaTrocar), 'sem "Apagar e recomeçar" nesta tela');
});

test('passo 3: "Aguarde..." e "Abrindo...", tudo desligado, uma só chamada, campo limpo ao terminar', () => {
  const c = corpo(telaTrocar, 'desenharConfirmar');
  assert.ok(c.includes('if (trocar.estaOcupado()) return;'));
  assert.ok(c.includes('ligar(false)') && c.includes('aguardar(principal)'));
  assert.ok(c.includes('campo.disabled = !ligado') && c.includes('principal.disabled = !ligado') && c.includes('topo.disabled = !ligado'));
  assert.ok(c.includes('trocar.enviarConfirmacao(campo.value)') && /campo\.limpar\(\);/.test(c));
  assert.ok(c.includes("'aria-live', 'polite'"));
  const a = corpo(telaTrocar, 'aguardar');
  assert.ok(a.includes('TEXTOS_TROCAR_PIN.aguarde') && a.includes('TEXTOS_TROCAR_PIN.abrindo') && a.includes('MS_ABRINDO'));
  // Falha: "Tentar de novo" e "Voltar", sem detalhe.
  const f = corpo(telaTrocar, 'desenharFalha');
  assert.ok(f.includes('TEXTOS_TROCAR_PIN.falha') && f.includes('TEXTOS_TROCAR_PIN.tentarDeNovo') && f.includes('voltarUmPasso'));
});

test('guarda do Voltar do Android ÚNICA: terapia.js liga uma vez para o fluxo; a tela da troca não mexe nela', () => {
  assert.ok(!/\bguarda\b|historico|history|popstate/.test(telaTrocar), 'terapia-trocar-pin.js não liga nem desliga a guarda');
  const d = corpo(tela, 'desenhar');
  assert.ok(d.includes('const emTrocar =') && /const cheia = [^;]*emTrocar/.test(d), 'a troca faz parte do "cheia" (sem barra de abas)');
  assert.equal((tela.match(/guarda\.ligar\(\)/g) || []).length, 1, 'um único ponto liga a guarda');
  assert.equal((tela.match(/criarGuardaVoltar\(/g) || []).length, 1, 'uma só guarda');
  assert.ok(d.includes('else if (emTrocar) alvo = telasTrocar.desenhar()'));
});

test('Voltar do Android e Esc recuam um passo; esconder o app e sair da aba descartam tudo', () => {
  const android = corpo(tela, 'aoVoltarDoAndroid');
  assert.ok(android.includes('trocar.estaAtivo()') && android.includes('telasTrocar.voltarUmPasso()'));
  assert.ok(/trocar\.estaAtivo\(\)\) \{ telasTrocar\.voltarUmPasso\(\); return; \}/.test(tela.slice(tela.indexOf("e.key !== 'Escape'"))), 'Esc');
  const desc = corpo(tela, 'descartarSeAtivo');
  assert.ok(desc.includes('trocar.aoEsconder()'));
  assert.ok(tela.includes('secao.aoSair = () => {') && /secao\.aoSair[\s\S]*trocar\.aoEsconder\(\)/.test(tela));
  // O tempo trancou: o desenho descarta a troca (gravando, o fluxo termina e a entrada decide).
  const d = corpo(tela, 'desenhar');
  assert.ok(d.includes("trocar.estaAtivo() && !(entrada.obterEstado() === 'aberta' && cofre.estaAberto())"));
  assert.ok(d.includes("entrada.obterEstado() === 'aberta' && cofre.estaAberto()") );
});

test('o fluxo nunca repassa o erro do cofre; o freio vem antes do cofre; só ehSegredoErrado conta', () => {
  assert.ok(!/(reject|throw)\s+erro|motivo:\s*erro|mensagem:\s*erro|erro\.message/.test(fluxo));
  const g = fluxo.slice(fluxo.indexOf('async function gravar'));
  assert.ok(g.indexOf('barradoPeloFreio()') < g.indexOf('cofre.trocarPin'), 'freio antes do cofre');
  assert.equal((fluxo.match(/freio\.aoErrar\(\)/g) || []).length, 1);
  assert.ok(/if \(ehSegredoErrado\(erro\)\) \{\s*freio\.aoErrar\(\)/.test(fluxo));
  assert.ok(fluxo.includes('cofre.trocarPin(pinAtual, pinNovo, \'pin6\')'));
  assert.ok(fluxo.includes('cofre.tipoDoPin()') && fluxo.includes("tipo === 'pin6'"));
  assert.ok(fluxo.includes('cofre.estaAberto()'), 'confere o cofre depois da troca');
});

test('ehSegredoErrado: UMA função só, num módulo comum, usada pelos 4 fluxos; as cópias antigas sumiram', () => {
  assert.ok(/export function ehSegredoErrado\(erro\)/.test(erroCofre));
  for (const [nome, f] of [['fluxo-entrar', fluxoEntrar], ['fluxo-esqueci', fluxoEsqueci], ['fluxo-copia', fluxoCopia], ['fluxo-trocar-pin', fluxo]]) {
    assert.ok(f.includes("import { ehSegredoErrado } from './erro-cofre.js'"), `${nome} importa`);
    assert.ok(!/function ehSegredoErrado/.test(f), `${nome} não tem cópia própria`);
    assert.ok(!/codigo === 'segredo-errado'/.test(f), `${nome} não repete a comparação`);
  }
});

test('guarda de verdade: os 4 passos da troca usam UMA entrada no histórico e o Voltar do Android é avisado', async () => {
  const { criarGuardaVoltar } = await import('../app/js/terapia/guarda-voltar.js');
  const h = { pilha: [null], ouvinte: null };
  h.pushState = (e) => { h.pilha.push(e); };
  h.back = () => { h.pilha.pop(); };
  const avisos = [];
  const g = criarGuardaVoltar({ historico: h, aoVoltar: () => avisos.push('voltou') });
  // terapia.js chama guarda.ligar() a cada redesenho de um passo da troca: só a primeira vale.
  for (let passo = 0; passo < 4; passo++) g.ligar();
  assert.equal(h.pilha.length, 2, 'uma entrada só');
  h.pilha.pop(); // o Android gasta a entrada
  g.aoPopstate();
  assert.deepEqual(avisos, ['voltou']);
  assert.equal(h.pilha.length, 2, 'a guarda recoloca a entrada, sem sair da aba');
});

test('tela: trancou antes de gravar usa aposTrocarNaoGravou e a tela do PIN mostra o recado novo', () => {
  assert.ok(corpo(telaTrocar, 'tratarGravacao').includes('entrada.aposTrocarNaoGravou()'));
  assert.ok(!/trancarJa/.test(telaTrocar));
  const m = corpo(entrar, 'mostrarRecado');
  assert.ok(m.includes("'pin-nao-trocado'") && m.includes("MENSAGENS_ENTRAR['pin-nao-trocado']"));
  assert.ok(!/cofre\.estaAberto\(\)/.test(fluxo.replace(/function cofreAberto[\s\S]*?\n}\n/, '')), 'só cofreAberto() pergunta ao cofre');
});

test('QA: a faixa "PIN trocado" é trazida para a vista (em tela pequena a página volta rolada para baixo)', () => {
  const d = corpo(entrar, 'desenharDestrancada');
  const ini = d.indexOf("criarRegiaoAviso('aviso-pin-trocado')");
  const trecho = d.slice(ini, d.indexOf('caixa.append(faixa)', ini));
  assert.ok(/faixa\.scrollIntoView\(\{ block: 'center' \}\)/.test(trecho));
});
