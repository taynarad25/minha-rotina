// Testes de "Esqueci o PIN: entrar com o código e criar PIN novo" (E2-F2-H3), SEM tela.
// Usam o cofre de verdade (poucas iterações) com o localStorage falso, o freio de verdade e relógio falso.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';
import { criarRelogioFalso } from './auxiliar-tempo.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarFluxoEsqueci, TEXTOS_ESQUECI, TEMPO_PARADA_ESQUECI_MS } = await import('../app/js/terapia/fluxo-esqueci.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
const { criarFreio, criarFreioDoAparelho, CHAVE_FREIO, ERROS_ATE_ESPERAR } = await import('../app/js/terapia/freio.js');
const { TEMPO_PARADA_MS } = await import('../app/js/terapia/bloqueio-tempo.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const PIN_NOVO = '905817';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const CODIGO_ERRADO = 'ZZZZZZZZZZZZZZZZZZZZZZZZ';

async function cofreNovo() {
  falso.memoria.clear();
  falso.falharAoGravar = false;
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'inicial' } });
  cofre.trancar();
}

// Monta entrada + fluxo "esqueci" com cofre, freio e relógio falso; conta chamadas ao cofre.
function montar({ cofreUsado = cofre } = {}) {
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
  const chamadas = { codigo: 0, redefinir: 0 };
  const cofreContado = {
    abrirComCodigo: (c) => { chamadas.codigo++; return cofreUsado.abrirComCodigo(c); },
    redefinirPinComCodigo: (...a) => { chamadas.redefinir++; return cofreUsado.redefinirPinComCodigo(...a); },
    abrirComPin: (p) => cofreUsado.abrirComPin(p),
    trancar: () => cofreUsado.trancar(),
    gravarDados: (d) => cofreUsado.gravarDados(d),
  };
  const sozinha = [];
  const entrada = criarEntrada({
    cofre: cofreContado, freio,
    relogio: { agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar },
    aoTrancarSozinha: () => sozinha.push('redesenhar'),
  });
  const esqueci = criarFluxoEsqueci({ cofre: cofreContado, freio, aoGravar: (o) => entrada.aposRedefinir(o) });
  entrada.irParaEsqueci();
  return { entrada, esqueci, freio, rel, chamadas, sozinha };
}

// Anda pelos 3 passos até gravar.
async function ateGravar(esqueci, codigo = CODIGO, pin = PIN_NOVO) {
  assert.deepEqual(await esqueci.conferirCodigo(codigo), { ok: true });
  assert.deepEqual(esqueci.enviarPin(pin), { ok: true });
  return esqueci.enviarConfirmacao(pin);
}

// ---------- Caminho feliz com o cofre real ----------

test('código certo (minúsculas, espaços e hífens): confere, tranca, PIN novo, grava e só então abre', async () => {
  await cofreNovo();
  const { entrada, esqueci, chamadas } = montar();
  const digitado = ' abcd-efgh JKLM-npqr-stuv-wxy2 ';
  assert.deepEqual(await esqueci.conferirCodigo(digitado), { ok: true });
  assert.equal(esqueci.obterPasso(), 'pin');
  assert.equal(cofre.estaAberto(), false, 'cofre fechado entre os passos');
  assert.equal(entrada.obterEstado(), 'esqueci');
  assert.deepEqual(esqueci.enviarPin(PIN_NOVO), { ok: true });
  assert.equal(esqueci.obterPasso(), 'confirmar');
  assert.equal(cofre.estaAberto(), false);
  const r = await esqueci.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: true, escondeu: false });
  assert.equal(chamadas.codigo, 1);
  assert.equal(chamadas.redefinir, 1);
  assert.equal(cofre.estaAberto(), true);
  assert.equal(entrada.obterEstado(), 'aberta');
  assert.equal(entrada.obterRecado(), 'pin-novo');
  assert.equal(esqueci.obterPasso(), 'codigo', 'segredos saíram da memória do fluxo');
  // O PIN novo abre, o antigo não, o código (o mesmo) continua abrindo, e os dados estão lá.
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN), { codigo: 'segredo-errado' });
  await cofre.abrirComPin(PIN_NOVO);
  assert.equal((await cofre.lerDados()).nota, 'inicial');
  cofre.trancar();
  await cofre.abrirComCodigo(CODIGO);
  assert.equal((await cofre.lerDados()).nota, 'inicial');
  cofre.trancar();
});

test('ao abrir: o freio é zerado só depois de gravar e o bloqueio por tempo começa (10 min parada)', async () => {
  await cofreNovo();
  const { entrada, esqueci, freio, rel, sozinha } = montar();
  // 3 erros de código antes (contam no freio compartilhado).
  for (let i = 0; i < 3; i++) await esqueci.conferirCodigo(CODIGO_ERRADO);
  assert.equal(freio.tentativasRestantes(), 2);
  assert.ok(falso.getItem(CHAVE_FREIO) !== null);
  // Código certo no passo 1 NÃO zera o freio.
  assert.deepEqual(await esqueci.conferirCodigo(CODIGO), { ok: true });
  assert.ok(falso.getItem(CHAVE_FREIO) !== null, 'ainda não zerou');
  esqueci.enviarPin(PIN_NOVO);
  assert.equal((await esqueci.enviarConfirmacao(PIN_NOVO)).ok, true);
  assert.equal(falso.getItem(CHAVE_FREIO), null, 'zerou depois de gravar');
  assert.equal(entrada.obterEstado(), 'aberta');
  // Bloqueio por tempo: 10 minutos parada tranca sozinha.
  rel.passar(TEMPO_PARADA_MS + 1000);
  await Promise.resolve(); await Promise.resolve();
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
  assert.deepEqual(sozinha, ['redesenhar']);
});

// ---------- Erros do código e freio compartilhado ----------

test('código vazio, curto, longo, fora do alfabeto ou não-texto: mesma resposta, nem vai ao cofre e não conta', async () => {
  await cofreNovo();
  const { esqueci, freio, chamadas } = montar();
  const ruins = ['', '   ', 'ABC', CODIGO + 'A', 'ABCDEFGHJKLMNPQRSTUVWXY0', 'ABCDEFGHJKLMNPQRSTUVWXYI', 'ÁBCDEFGHJKLMNPQRSTUVWXY2', null, undefined, 42, {}];
  for (let rodada = 0; rodada < 3; rodada++) {
    for (const ruim of ruins) assert.deepEqual(await esqueci.conferirCodigo(ruim), { ok: false, motivo: 'incorreto' });
  }
  assert.equal(chamadas.codigo, 0, 'o cofre nunca foi chamado');
  assert.equal(falso.getItem(CHAVE_FREIO), null, 'nada contou no freio');
  assert.deepEqual(freio.podeTentar(), { ok: true });
  assert.equal(esqueci.obterPasso(), 'codigo');
});

test('código errado de verdade conta no MESMO freio do PIN; 5 erros somados (PIN e código) mandam esperar 30 s', async () => {
  await cofreNovo();
  const { entrada, esqueci, freio, chamadas } = montar();
  // Como a entrada só erra PIN no estado 'trancada', usamos um segundo "entrada" sobre o mesmo freio.
  const outra = criarEntrada({ cofre, freio });
  assert.deepEqual(await outra.entrar('111222'), { ok: false, motivo: 'incorreto' });
  assert.deepEqual(await outra.entrar('111222'), { ok: false, motivo: 'incorreto' });
  assert.deepEqual(await esqueci.conferirCodigo(CODIGO_ERRADO), { ok: false, motivo: 'incorreto' });
  assert.deepEqual(await esqueci.conferirCodigo(CODIGO_ERRADO), { ok: false, motivo: 'incorreto' });
  assert.deepEqual(await esqueci.conferirCodigo(CODIGO_ERRADO), { ok: false, motivo: 'incorreto' });
  assert.equal(chamadas.codigo, 3);
  const guardado = JSON.parse(falso.getItem(CHAVE_FREIO));
  assert.equal(guardado.erros, ERROS_ATE_ESPERAR, 'mesma chave, soma única');
  const espera = entrada.verEspera();
  assert.equal(espera.ok, false);
  assert.equal(espera.segundos, 30);
  assert.equal(entrada.verEspera().ok, false, 'a entrada vê a mesma espera');
});

test('durante a espera o código CERTO não abre nada e o cofre nem é chamado', async () => {
  await cofreNovo();
  const { esqueci, freio, rel, chamadas } = montar();
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) freio.aoErrar();
  const r = await esqueci.conferirCodigo(CODIGO);
  assert.equal(r.ok, false);
  assert.equal(r.motivo, 'espera');
  assert.equal(r.segundos, 30);
  assert.equal(chamadas.codigo, 0);
  assert.equal(cofre.estaAberto(), false);
  assert.equal(esqueci.obterPasso(), 'codigo');
  // Passada a espera, o mesmo código certo vale.
  rel.passar(31_000);
  assert.deepEqual(await esqueci.conferirCodigo(CODIGO), { ok: true });
  assert.equal(chamadas.codigo, 1);
});

test('outro erro do cofre (TypeError, cofre quebrado, armazenamento): mensagem à parte, sem detalhe e sem contar', async () => {
  await cofreNovo();
  const erros = [
    new TypeError('texto da terapia que não pode vazar'),
    Object.assign(new Error('x'), { name: 'ErroCofre', codigo: 'cofre-quebrado' }),
    Object.assign(new Error('x'), { name: 'ErroCofre', codigo: 'cofre-inexistente' }),
    new Error('segredo-errado'), // texto igual, mas NÃO é ErroCofre: não conta
    'texto solto',
    null,
  ];
  for (const erro of erros) {
    const falsoCofre = { abrirComCodigo: async () => { throw erro; }, redefinirPinComCodigo: async () => {}, trancar: () => {} };
    const freio = criarFreio({ armazenamento: falso });
    const f = criarFluxoEsqueci({ cofre: falsoCofre, freio });
    const r = await f.conferirCodigo(CODIGO);
    assert.deepEqual(r, { ok: false, motivo: 'inesperado' });
    assert.ok(!JSON.stringify(r).includes('terapia que'));
    assert.equal(f.obterPasso(), 'codigo');
  }
  assert.equal(falso.getItem(CHAVE_FREIO), null, 'nenhum desses contou');
});

test('clique duplo: duas conferências ao mesmo tempo fazem UMA só chamada ao cofre', async () => {
  await cofreNovo();
  const { esqueci, chamadas } = montar();
  const [a, b] = await Promise.all([esqueci.conferirCodigo(CODIGO), esqueci.conferirCodigo(CODIGO)]);
  assert.equal(chamadas.codigo, 1);
  assert.equal([a, b].filter((r) => r.ok).length, 1);
  assert.equal([a, b].filter((r) => r.motivo === 'ocupado').length, 1);
  // Duas confirmações ao mesmo tempo: uma só gravação.
  esqueci.enviarPin(PIN_NOVO);
  const [c, d] = await Promise.all([esqueci.enviarConfirmacao(PIN_NOVO), esqueci.enviarConfirmacao(PIN_NOVO)]);
  assert.equal(chamadas.redefinir, 1);
  assert.equal([c, d].filter((r) => r.ok).length, 1);
});

// ---------- PIN novo ----------

test('PIN novo usa a regra da criação: fácil, curto e com letra são recusados com os mesmos motivos; confirmação diferente fica no passo', async () => {
  await cofreNovo();
  const { esqueci, chamadas } = montar();
  await esqueci.conferirCodigo(CODIGO);
  assert.deepEqual(esqueci.enviarPin('123456'), { ok: false, motivo: 'obvio' });
  assert.deepEqual(esqueci.enviarPin('000000'), { ok: false, motivo: 'obvio' });
  assert.deepEqual(esqueci.enviarPin('12345'), { ok: false, motivo: 'tamanho' });
  assert.deepEqual(esqueci.enviarPin('12a456'), { ok: false, motivo: 'nao-numerico' });
  assert.deepEqual(esqueci.enviarPin(undefined), { ok: false, motivo: 'tamanho' });
  assert.equal(esqueci.obterPasso(), 'pin');
  assert.deepEqual(esqueci.enviarPin(PIN_NOVO), { ok: true });
  assert.deepEqual(await esqueci.enviarConfirmacao('905818'), { ok: false, motivo: 'diferentes' });
  assert.deepEqual(await esqueci.enviarConfirmacao(''), { ok: false, motivo: 'diferentes' });
  assert.equal(esqueci.obterPasso(), 'confirmar');
  assert.equal(chamadas.redefinir, 0, 'nada gravado');
  // Passos fora de ordem não fazem nada.
  assert.deepEqual(esqueci.enviarPin(PIN_NOVO), { ok: false, motivo: 'passo' });
});

// ---------- Falhas no meio ----------

test('falha ao gravar: PIN antigo continua valendo, cofre trancado, nada apagado; "Tentar de novo" funciona', async () => {
  await cofreNovo();
  const { entrada, esqueci, freio } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  falso.falharAoGravar = true; // armazenamento cheio ou bloqueado
  const r = await esqueci.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: false, motivo: 'falha' });
  assert.equal(esqueci.obterPasso(), 'falha');
  assert.equal(cofre.estaAberto(), false);
  assert.equal(entrada.obterEstado(), 'esqueci');
  assert.deepEqual(freio.podeTentar(), { ok: true }, 'falha de gravação não conta');
  falso.falharAoGravar = false;
  cofre.trancar();
  await cofre.abrirComPin(PIN); // o PIN antigo continua valendo
  assert.equal((await cofre.lerDados()).nota, 'inicial');
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN_NOVO), { codigo: 'segredo-errado' });
  // Tentar de novo com o PIN novo que ainda estava na memória.
  assert.deepEqual(await esqueci.tentarDeNovo(), { ok: true, escondeu: false });
  assert.equal(entrada.obterEstado(), 'aberta');
  cofre.trancar();
  await cofre.abrirComPin(PIN_NOVO);
});

test('falha com erro de qualquer tipo (TypeError no cofre): mensagem fixa, sem detalhe, cofre trancado', async () => {
  const falsoCofre = {
    abrirComCodigo: async () => {},
    redefinirPinComCodigo: async () => { throw new TypeError('PIN 905817 e texto da terapia'); },
    trancar: () => {},
  };
  const f = criarFluxoEsqueci({ cofre: falsoCofre, freio: criarFreio({ armazenamento: falso }) });
  falso.memoria.clear();
  await f.conferirCodigo(CODIGO);
  f.enviarPin(PIN_NOVO);
  const r = await f.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: false, motivo: 'falha' });
  assert.ok(!JSON.stringify(r).includes('905817'));
  assert.equal(falso.getItem(CHAVE_FREIO), null, 'não conta no freio');
});

test('o código deixa de conferir no último passo (outra aba o trocou): vale a mensagem do código errado e conta no freio', async () => {
  await cofreNovo();
  const { entrada, esqueci, freio } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  // Outra aba troca o código (exige o PIN antigo).
  await cofre.trocarCodigo(PIN, 'KLMNPQRSTUVWXYZ234567892');
  cofre.trancar();
  const r = await esqueci.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: false, motivo: 'incorreto' });
  assert.equal(JSON.parse(falso.getItem(CHAVE_FREIO)).erros, 1, 'contou');
  assert.equal(esqueci.obterPasso(), 'codigo');
  assert.equal(entrada.obterEstado(), 'esqueci');
  assert.equal(cofre.estaAberto(), false);
  await cofre.abrirComPin(PIN); // o PIN antigo continua valendo
  assert.equal(freio.podeTentar().ok, true);
});

test('o freio é conferido de novo antes de gravar: espera posta por outra aba descarta tudo e não grava', async () => {
  await cofreNovo();
  const { esqueci, freio, chamadas } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) freio.aoErrar(); // "outra aba" errou 5 vezes
  const r = await esqueci.enviarConfirmacao(PIN_NOVO);
  assert.equal(r.motivo, 'espera');
  assert.equal(chamadas.redefinir, 0);
  assert.equal(esqueci.obterPasso(), 'codigo');
  await cofre.abrirComPin(PIN); // PIN antigo intacto
});

// ---------- Voltar, esconder e descartar ----------

test('Voltar recua um passo e descarta: confirmar -> PIN novo -> código (precisa digitar o código de novo) -> PIN', async () => {
  await cofreNovo();
  const { esqueci } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  assert.equal(esqueci.voltar(), 'pin');
  assert.equal(esqueci.voltar(), 'codigo');
  assert.equal(esqueci.obterPasso(), 'codigo');
  // O código sumiu da memória: não dá para seguir sem digitá-lo de novo.
  assert.deepEqual(esqueci.enviarPin(PIN_NOVO), { ok: false, motivo: 'passo' });
  assert.equal(esqueci.voltar(), 'origem');
});

test('Voltar na falha vai à tela do PIN e descarta o PIN novo e o código; durante conferir/gravar não faz nada', async () => {
  await cofreNovo();
  const { esqueci } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  falso.falharAoGravar = true;
  await esqueci.enviarConfirmacao(PIN_NOVO);
  falso.falharAoGravar = false;
  assert.equal(esqueci.voltar(), 'origem');
  assert.deepEqual(await esqueci.tentarDeNovo(), { ok: false, motivo: 'passo' });
  // Durante a conferência: Voltar devolve null.
  const promessa = esqueci.conferirCodigo(CODIGO);
  assert.equal(esqueci.estaOcupado(), true);
  assert.equal(esqueci.voltar(), null);
  await promessa;
});

test('esconder o app descarta código, PIN novo e confirmação (volta ao repouso, PIN antigo vale)', async () => {
  await cofreNovo();
  const { esqueci } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  assert.equal(esqueci.aoEsconder(), 'descartou');
  assert.equal(esqueci.obterPasso(), 'codigo');
  assert.deepEqual(await esqueci.enviarConfirmacao(PIN_NOVO), { ok: false, motivo: 'passo' });
  await cofre.abrirComPin(PIN);
});

test('escondeu durante a conferência do código: o código certo não segue adiante e o cofre fica trancado', async () => {
  await cofreNovo();
  const { esqueci } = montar();
  const promessa = esqueci.conferirCodigo(CODIGO);
  assert.equal(esqueci.aoEsconder(), 'ocupado');
  assert.deepEqual(await promessa, { ok: false, motivo: 'escondido' });
  assert.equal(esqueci.obterPasso(), 'codigo');
  assert.equal(cofre.estaAberto(), false);
});

test('escondeu durante a gravação: o PIN novo vale, a terapia tranca em seguida e a tela do PIN avisa', async () => {
  await cofreNovo();
  const { entrada, esqueci, freio } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  const promessa = esqueci.enviarConfirmacao(PIN_NOVO);
  assert.equal(esqueci.aoEsconder(), 'ocupado');
  assert.deepEqual(await promessa, { ok: true, escondeu: true });
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'pin-novo-escondeu');
  assert.equal(cofre.estaAberto(), false, 'nada aberto por trás de tela escondida');
  assert.equal(freio.podeTentar().ok, true);
  await cofre.abrirComPin(PIN_NOVO); // o PIN novo vale
  cofre.trancar();
  assert.deepEqual(await entrada.entrar(PIN_NOVO), { ok: true });
});

test('aposRedefinir fora do estado "esqueci" só tranca (nunca abre a terapia por engano)', async () => {
  await cofreNovo();
  await cofre.abrirComPin(PIN);
  const rel = criarRelogioFalso();
  const entrada = criarEntrada({ cofre, relogio: { agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar } });
  assert.deepEqual(entrada.aposRedefinir(), { ok: false, motivo: 'passo' });
  assert.equal(cofre.estaAberto(), false);
  assert.equal(entrada.obterEstado(), 'trancada');
});

test('trancarJa durante "esqueci" não deixa chave aberta', async () => {
  await cofreNovo();
  const { entrada } = montar();
  await cofre.abrirComPin(PIN);
  entrada.trancarJa();
  assert.equal(cofre.estaAberto(), false);
});

// ---------- Nada vaza, armazenamento bloqueado ----------

test('depois de tudo, o único rastro no armazenamento é o cofre e o freio: nenhum código nem PIN em texto aberto', async () => {
  await cofreNovo();
  const { esqueci, freio } = montar();
  await esqueci.conferirCodigo(CODIGO_ERRADO);
  await ateGravar(esqueci);
  freio.aoErrar();
  for (const chave of falso.memoria.keys()) assert.ok(chave.startsWith('minhaRotina:terapia'), chave);
  for (const [, valor] of falso.memoria) {
    assert.ok(!valor.includes(PIN_NOVO) && !valor.includes(CODIGO) && !valor.includes(CODIGO_ERRADO));
  }
});

test('criarFreioDoAparelho: ler "localStorage" que lança erro não derruba; o freio vale só na memória', () => {
  const guardado = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('SecurityError'); } });
    const freio = criarFreioDoAparelho(); // não pode lançar
    assert.deepEqual(freio.podeTentar(), { ok: true });
    for (let i = 0; i < ERROS_ATE_ESPERAR; i++) freio.aoErrar();
    assert.equal(freio.podeTentar().ok, false, 'a espera vale na memória da página');
    freio.aoAcertar();
    assert.deepEqual(freio.podeTentar(), { ok: true });
  } finally {
    Object.defineProperty(globalThis, 'localStorage', guardado);
  }
});

test('freio com armazenamento que lança erro em tudo continua funcionando na memória', () => {
  const quebrado = {
    getItem() { throw new Error('bloqueado'); },
    setItem() { throw new Error('bloqueado'); },
    removeItem() { throw new Error('bloqueado'); },
  };
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: quebrado, agora: rel.agora });
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) freio.aoErrar();
  assert.equal(freio.podeTentar().ok, false);
});

test('textos novos: a mensagem do código é única e sem palavra de culpa', () => {
  assert.equal(TEXTOS_ESQUECI.incorreto, 'Esse código não confere. Confira o papel e tente de novo.');
  assert.equal(TEXTOS_ESQUECI.inesperado, 'Não foi possível conferir agora. Tente de novo.');
  assert.equal(TEXTOS_ESQUECI.falha, 'Não foi possível criar o PIN novo. Seu PIN antigo continua valendo e nada foi apagado.');
  for (const t of Object.values(TEXTOS_ESQUECI)) assert.ok(!/erro seu|você errou|inviolável|ninguém acessa/i.test(t));
});

// ---------- Ajustes da revisão técnica do PR 66 ----------

test('falha, esconder o app: volta ao repouso e "Tentar de novo" responde passo; depois falha, tentar de novo e abre', async () => {
  await cofreNovo();
  const { entrada, esqueci } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  falso.falharAoGravar = true;
  assert.equal((await esqueci.enviarConfirmacao(PIN_NOVO)).motivo, 'falha');
  falso.falharAoGravar = false;
  assert.equal(esqueci.aoEsconder(), 'descartou');
  assert.equal(esqueci.obterPasso(), 'codigo');
  assert.deepEqual(await esqueci.tentarDeNovo(), { ok: false, motivo: 'passo' });
  // Nova rodada completa: falha, tentar de novo, sucesso.
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  falso.falharAoGravar = true;
  assert.equal((await esqueci.enviarConfirmacao(PIN_NOVO)).motivo, 'falha');
  falso.falharAoGravar = false;
  assert.deepEqual(await esqueci.tentarDeNovo(), { ok: true, escondeu: false });
  assert.equal(entrada.obterEstado(), 'aberta');
  cofre.trancar();
});

test('aoGravar que lança erro: o PIN novo já foi gravado, então tranca e devolve ok com escondeu (sem mentir "falha")', async () => {
  await cofreNovo();
  const freio = criarFreio({ armazenamento: falso });
  const esqueci = criarFluxoEsqueci({ cofre, freio, aoGravar: () => { throw new TypeError('detalhe que não pode sair'); } });
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  const r = await esqueci.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: true, escondeu: true });
  assert.equal(cofre.estaAberto(), false, 'cofre trancado');
  assert.equal(esqueci.obterPasso(), 'codigo');
  await cofre.abrirComPin(PIN_NOVO); // o PIN novo vale
  cofre.trancar();
});

test('código que deixa de conferir na gravação com o app escondido: devolve incorreto, conta no freio e descarta tudo', async () => {
  await cofreNovo();
  const { esqueci } = montar();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  await cofre.trocarCodigo(PIN, 'KLMNPQRSTUVWXYZ234567892'); // "outra aba"
  cofre.trancar();
  const promessa = esqueci.enviarConfirmacao(PIN_NOVO);
  assert.equal(esqueci.aoEsconder(), 'ocupado');
  const r = await promessa;
  assert.deepEqual(r, { ok: false, motivo: 'incorreto' }); // comportamento aceito (dívida 1.2 do arquiteto)
  assert.equal(JSON.parse(falso.getItem(CHAVE_FREIO)).erros, 1);
  assert.equal(esqueci.obterPasso(), 'codigo');
  assert.equal(cofre.estaAberto(), false);
  await cofre.abrirComPin(PIN); // PIN antigo intacto
  cofre.trancar();
});

// ---------- Parada de 2 minutos nos passos do PIN novo (exigência do seguranca, PR 66) ----------

// Monta entrada + fluxo com relógio falso também no fluxo; "expirou" conta os avisos à tela.
function montarComParada() {
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
  const relogio = { agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar };
  const entrada = criarEntrada({ cofre, freio, relogio });
  const expirou = [];
  const esqueci = criarFluxoEsqueci({
    cofre, freio, relogio,
    aoGravar: (o) => entrada.aposRedefinir(o),
    aoExpirar: () => { entrada.voltarDoEsqueci(); expirou.push(1); },
  });
  entrada.irParaEsqueci();
  return { entrada, esqueci, rel, expirou };
}

test('parado 2 min no passo do PIN novo: descarta o código, volta ao PIN e o cofre segue trancado', async () => {
  await cofreNovo();
  const { entrada, esqueci, rel, expirou } = montarComParada();
  await esqueci.conferirCodigo(CODIGO);
  assert.equal(esqueci.obterPasso(), 'pin');
  rel.passar(TEMPO_PARADA_ESQUECI_MS - 1000);
  assert.equal(esqueci.obterPasso(), 'pin', 'ainda não venceu');
  rel.passar(1000);
  assert.equal(esqueci.obterPasso(), 'codigo');
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(cofre.estaAberto(), false);
  assert.equal(expirou.length, 1);
  assert.deepEqual(esqueci.enviarPin(PIN_NOVO), { ok: false, motivo: 'passo' }, 'o código sumiu da memória');
  assert.equal(rel.pendentes(), 0, 'nenhum cronômetro vivo');
});

test('parado 2 min na confirmação e na falha: mesmo descarte', async () => {
  await cofreNovo();
  const a = montarComParada();
  await a.esqueci.conferirCodigo(CODIGO);
  a.esqueci.enviarPin(PIN_NOVO);
  assert.equal(a.esqueci.obterPasso(), 'confirmar');
  a.rel.passar(TEMPO_PARADA_ESQUECI_MS);
  assert.equal(a.esqueci.obterPasso(), 'codigo');
  assert.equal(a.entrada.obterEstado(), 'trancada');
  assert.deepEqual(await a.esqueci.enviarConfirmacao(PIN_NOVO), { ok: false, motivo: 'passo' });
  assert.equal(a.rel.pendentes(), 0);

  const b = montarComParada();
  await b.esqueci.conferirCodigo(CODIGO);
  b.esqueci.enviarPin(PIN_NOVO);
  falso.falharAoGravar = true;
  assert.equal((await b.esqueci.enviarConfirmacao(PIN_NOVO)).motivo, 'falha');
  falso.falharAoGravar = false;
  b.rel.passar(TEMPO_PARADA_ESQUECI_MS);
  assert.equal(b.esqueci.obterPasso(), 'codigo');
  assert.equal(b.entrada.obterEstado(), 'trancada');
  assert.deepEqual(await b.esqueci.tentarDeNovo(), { ok: false, motivo: 'passo' });
  assert.equal(cofre.estaAberto(), false);
  await cofre.abrirComPin(PIN); // PIN antigo intacto
  cofre.trancar();
});

test('toque ou tecla reinicia a contagem; só conta nos passos do PIN novo', async () => {
  await cofreNovo();
  const { esqueci, rel, expirou } = montarComParada();
  esqueci.tocou();
  assert.equal(rel.pendentes(), 0, 'no passo do código não há cronômetro');
  await esqueci.conferirCodigo(CODIGO);
  rel.passar(TEMPO_PARADA_ESQUECI_MS - 1000);
  esqueci.tocou(); // reinicia
  rel.passar(TEMPO_PARADA_ESQUECI_MS - 1000);
  assert.equal(esqueci.obterPasso(), 'pin');
  rel.passar(1000);
  assert.equal(esqueci.obterPasso(), 'codigo');
  assert.equal(expirou.length, 1);
});

test('nenhum cronômetro fica vivo depois de voltar, esconder ou gravar', async () => {
  await cofreNovo();
  const { esqueci, rel } = montarComParada();
  await esqueci.conferirCodigo(CODIGO);
  assert.equal(rel.pendentes(), 1);
  esqueci.voltar(); // pin -> código
  assert.equal(rel.pendentes(), 0);
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  esqueci.voltar(); // confirmar -> pin (recomeça a contar, um só)
  assert.equal(rel.pendentes(), 1);
  esqueci.aoEsconder();
  assert.equal(rel.pendentes(), 0);
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  await esqueci.enviarConfirmacao(PIN_NOVO); // grava e abre
  assert.equal(rel.pendentes() , 1, 'só o cronômetro de 10 min da terapia aberta');
  cofre.trancar();
});

test('durante a gravação o cronômetro não existe (nada dispara no meio)', async () => {
  await cofreNovo();
  const { esqueci, rel } = montarComParada();
  await esqueci.conferirCodigo(CODIGO);
  esqueci.enviarPin(PIN_NOVO);
  const promessa = esqueci.enviarConfirmacao(PIN_NOVO);
  assert.equal(rel.pendentes(), 0);
  await promessa;
  cofre.trancar();
});
