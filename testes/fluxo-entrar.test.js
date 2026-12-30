// Testes de "Entrar na aba Terapia com o PIN" (E2-F2-H2, parte 1), sem tela.
// Usam o cofre de verdade (com poucas iterações, para ser rápido) e também cofres de mentira.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarEntrada, MENSAGENS_ENTRAR } = await import('../app/js/terapia/fluxo-entrar.js');
const { ERROS_ATE_ESPERAR, ESPERAS_SEGUNDOS } = await import('../app/js/terapia/freio.js');
const { TEMPO_FORA_MS, TEMPO_PARADA_MS } = await import('../app/js/terapia/bloqueio-tempo.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';

// Cofre de verdade, criado e já trancado. Guarda um dado de teste para conferir a gravação.
async function cofreNovo() {
  falso.memoria.clear();
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: { nota: 'inicial' } });
  cofre.trancar();
}

// Cofre de mentira para provocar erros específicos.
function cofreFalso(abrir) {
  const chamadas = { abrir: 0, trancar: 0, gravar: [] };
  return {
    chamadas,
    abrirComPin: async (pin) => { chamadas.abrir++; return abrir(pin); },
    trancar: () => { chamadas.trancar++; },
    estaAberto: () => true, // o cofre de mentira continua aberto (o de verdade responde isso)
    gravarDados: async (d) => { chamadas.gravar.push(d); },
  };
}
const erroCofre = (codigo) => Object.assign(new Error('detalhe secreto'), { name: 'ErroCofre', codigo });

test('PIN certo abre o cofre de verdade; PIN errado não, com a mesma mensagem', async () => {
  await cofreNovo();
  const e = criarEntrada({ cofre });
  assert.equal(e.obterEstado(), 'trancada');
  assert.deepEqual(await e.entrar('000001'), { ok: false, motivo: 'incorreto' });
  assert.equal(cofre.estaAberto(), false);
  assert.equal(e.obterEstado(), 'trancada');
  assert.deepEqual(await e.entrar('999999'), { ok: false, motivo: 'incorreto' }); // outro errado: igual
  assert.equal(MENSAGENS_ENTRAR.incorreto, 'PIN incorreto. Tente de novo.');
  assert.deepEqual(await e.entrar(PIN), { ok: true });
  assert.equal(e.obterEstado(), 'aberta');
  assert.equal(cofre.estaAberto(), true);
  assert.deepEqual(await cofre.lerDados(), { nota: 'inicial' });
});

test('formato inválido nem chega ao cofre', async () => {
  const c = cofreFalso(async () => {});
  const e = criarEntrada({ cofre: c });
  assert.equal((await e.entrar('12345')).motivo, 'tamanho');
  assert.equal((await e.entrar('12a456')).motivo, 'nao-numerico');
  assert.equal((await e.entrar(undefined)).motivo, 'tamanho');
  assert.equal(c.chamadas.abrir, 0);
  // PIN "fácil" é aceito para entrar (a regra do óbvio é só para criar).
  assert.equal((await e.entrar('123456')).ok, true);
});

test('erro inesperado (inclusive TypeError e cofre quebrado) vira mensagem fixa, sem vazar', async () => {
  const erros = [new TypeError('x is not a function: ' + PIN), erroCofre('cofre-quebrado'), erroCofre('cofre-inexistente'), 'texto solto', null];
  for (const erro of erros) {
    const e = criarEntrada({ cofre: cofreFalso(async () => { throw erro; }) });
    const r = await e.entrar(PIN);
    assert.deepEqual(r, { ok: false, motivo: 'inesperado' }); // só o motivo: nada do erro original
    assert.equal(JSON.stringify(r).includes('detalhe'), false);
    assert.equal(e.obterEstado(), 'trancada');
    assert.equal((await e.entrar(PIN)).motivo, 'inesperado'); // não travou: dá para tentar de novo
  }
  assert.equal(MENSAGENS_ENTRAR.inesperado, 'Não foi possível abrir agora. Tente de novo.');
});

test('erro inesperado não é contado como PIN errado (gancho do freio)', async () => {
  const eventos = [];
  const freio = { podeTentar: () => ({ ok: true }), aoErrar: () => eventos.push('erro'), aoAcertar: () => eventos.push('acerto') };
  let n = 0;
  const c = cofreFalso(async () => { n++; if (n === 1) throw new TypeError('x'); if (n === 2) throw erroCofre('segredo-errado'); });
  const e = criarEntrada({ cofre: c, freio });
  await e.entrar(PIN); await e.entrar(PIN); await e.entrar(PIN);
  assert.deepEqual(eventos, ['erro', 'acerto']); // inesperado não conta; errado conta; certo zera
});

test('o freio da parte 2 pode mandar esperar sem chamar o cofre (só o gancho)', async () => {
  const c = cofreFalso(async () => {});
  const e = criarEntrada({ cofre: c, freio: { podeTentar: () => ({ ok: false, segundos: 30 }), aoErrar() {}, aoAcertar() {} } });
  assert.equal((await e.entrar(PIN)).motivo, 'espera');
  assert.equal(c.chamadas.abrir, 0);
  // As constantes da parte 2 moram em freio.js e bloqueio-tempo.js (um lugar só cada).
  assert.equal(ERROS_ATE_ESPERAR, 5);
  assert.deepEqual(ESPERAS_SEGUNDOS, [30, 60, 300, 900]);
  assert.equal(TEMPO_FORA_MS, 60000);
  assert.equal(TEMPO_PARADA_MS, 600000);
});

test('clique duplo não chama abrirComPin duas vezes', async () => {
  let liberar;
  const c = cofreFalso(() => new Promise((ok) => { liberar = ok; }));
  const e = criarEntrada({ cofre: c });
  const a = e.entrar(PIN);
  assert.equal(e.obterEstado(), 'abrindo');
  assert.equal(e.estaOcupada(), true);
  assert.deepEqual(await e.entrar(PIN), { ok: false, motivo: 'ocupado' });
  liberar();
  assert.equal((await a).ok, true);
  assert.equal(c.chamadas.abrir, 1);
  assert.equal((await e.entrar(PIN)).motivo, 'ocupado'); // já está aberta
  assert.equal(c.chamadas.abrir, 1);
});

test('trancar grava ANTES de descartar a chave (dado de teste, cofre de verdade)', async () => {
  await cofreNovo();
  let pendente = { nota: 'escrita agora' };
  const e = criarEntrada({ cofre, obterPendente: () => pendente });
  await e.entrar(PIN);
  assert.deepEqual(await e.trancarAgora(), { ok: true });
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.obterRecado(), null); // ela mesma trancou: sem faixa
  assert.equal(cofre.estaAberto(), false);
  // O que foi gravado só aparece depois de entrar de novo.
  await e.entrar(PIN);
  assert.deepEqual(await cofre.lerDados(), { nota: 'escrita agora' });
  // Nada de texto da terapia em claro no armazenamento.
  assert.equal(falso.memoria.get(TERAPIA).includes('escrita agora'), false);
});

test('ordem: gravarDados roda antes de trancar()', async () => {
  const ordem = [];
  const c = cofreFalso(async () => {});
  c.gravarDados = async () => { ordem.push('gravar'); };
  const trancarOriginal = c.trancar;
  c.trancar = () => { ordem.push('trancar'); trancarOriginal(); };
  const e = criarEntrada({ cofre: c, obterPendente: () => ({ x: 1 }) });
  await e.entrar(PIN);
  await e.trancarAgora();
  assert.deepEqual(ordem, ['gravar', 'trancar']);
});

test('sem dado pendente, trancar não grava nada', async () => {
  const c = cofreFalso(async () => {});
  const e = criarEntrada({ cofre: c });
  await e.entrar(PIN);
  await e.trancarAgora();
  assert.equal(c.chamadas.gravar.length, 0);
  assert.equal(c.chamadas.trancar, 1);
});

test('falha ao gravar: não tranca; "tentar de novo" tranca se der certo; "mesmo assim" tranca', async () => {
  let falhar = true;
  const c = cofreFalso(async () => {});
  c.gravarDados = async () => { if (falhar) throw new Error('disco cheio ' + PIN); };
  const e = criarEntrada({ cofre: c, obterPendente: () => ({ x: 1 }) });
  await e.entrar(PIN);
  const r = await e.trancarAgora();
  assert.deepEqual(r, { ok: false, motivo: 'gravacao' });
  assert.equal(e.obterEstado(), 'falha-gravacao');
  assert.equal(c.chamadas.trancar, 0); // continua aberta
  // Tentar de novo ainda falha: continua aberta.
  assert.equal((await e.trancarAgora()).motivo, 'gravacao');
  assert.equal(c.chamadas.trancar, 0);
  // Agora dá certo: tranca.
  falhar = false;
  assert.equal((await e.trancarAgora()).ok, true);
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(c.chamadas.trancar, 1);

  // "Trancar mesmo assim": tranca sem salvar.
  falhar = true;
  await e.entrar(PIN);
  await e.trancarAgora();
  assert.equal(e.obterEstado(), 'falha-gravacao');
  e.trancarMesmoAssim();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(c.chamadas.trancar, 2);
  assert.equal(e.obterRecado(), null);
});

test('esconder o app tranca na hora, mesmo se a gravação falhar, e mostra a faixa', async () => {
  const c = cofreFalso(async () => {});
  let falhar = false;
  c.gravarDados = async () => { if (falhar) throw new Error('x'); };
  const e = criarEntrada({ cofre: c, obterPendente: () => ({ x: 1 }) });
  await e.entrar(PIN);
  const p = e.aoEsconder();
  assert.notEqual(e.obterEstado(), 'aberta'); // o estado muda antes de salvar: a tela já não mostra a terapia
  assert.equal(e.estaAberta(), false);
  await p;
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.obterRecado(), 'trancada');
  assert.equal(c.chamadas.trancar, 1);
  assert.equal(MENSAGENS_ENTRAR.trancada, 'A terapia foi trancada.');

  falhar = true;
  await e.entrar(PIN);
  await e.aoEsconder();
  assert.equal(e.obterEstado(), 'trancada'); // trancou mesmo com a falha
  assert.equal(e.obterRecado(), 'trancada-sem-salvar');
  assert.equal(c.chamadas.trancar, 2);
  e.limparRecado();
  assert.equal(e.obterRecado(), null);
});

test('esconder o app enquanto o PIN é conferido: não fica aberto', async () => {
  let liberar;
  const c = cofreFalso(() => new Promise((ok) => { liberar = ok; }));
  const e = criarEntrada({ cofre: c });
  const a = e.entrar(PIN);
  await e.aoEsconder();
  liberar();
  assert.equal((await a).motivo, 'escondido');
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(c.chamadas.trancar, 1);
});

test('esconder com a terapia já trancada não faz nada; trancarJa descarta a chave', async () => {
  const c = cofreFalso(async () => {});
  const e = criarEntrada({ cofre: c });
  await e.aoEsconder();
  assert.equal(c.chamadas.trancar, 0);
  await e.entrar(PIN);
  e.trancarJa();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(c.chamadas.trancar, 1);
});

test('cofre de verdade: depois de trancar, ler e gravar falham', async () => {
  await cofreNovo();
  const e = criarEntrada({ cofre });
  await e.entrar(PIN);
  await e.trancarAgora();
  await assert.rejects(() => cofre.lerDados(), { codigo: 'cofre-trancado' });
  await assert.rejects(() => cofre.gravarDados({ a: 1 }), { codigo: 'cofre-trancado' });
});

test('recarregar tranca: um módulo novo nasce trancado e a chave só vive em memória', async () => {
  await cofreNovo();
  const e = criarEntrada({ cofre });
  await e.entrar(PIN);
  cofre.trancar(); // o que o recarregar faz (memória descartada)
  assert.equal(cofre.estaAberto(), false);
  assert.equal(criarEntrada({ cofre }).obterEstado(), 'trancada');
});

test('cofre já existe (outra aba): avisa, tranca e mostra a faixa; nada é sobrescrito', async () => {
  await cofreNovo();
  const antes = falso.memoria.get(TERAPIA);
  await assert.rejects(() => cofre.criarCofre({ pin: '135792', codigo: 'BBBBCCCCDDDDEEEEFFFFGGG2' }), { codigo: 'cofre-ja-existe' });
  const e = criarEntrada({ cofre });
  e.avisarJaExiste();
  assert.equal(e.obterRecado(), 'ja-existe');
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(falso.memoria.get(TERAPIA), antes);
  assert.equal(MENSAGENS_ENTRAR['ja-existe'],
    'Já havia uma terapia protegida neste aparelho. O código que você acabou de anotar não vale; use o PIN e o código antigos.');
  assert.equal((await e.entrar(PIN)).ok, true); // o PIN antigo continua valendo
});

test('"Esqueci o PIN" vai e volta sem tocar no cofre', async () => {
  const c = cofreFalso(async () => {});
  const e = criarEntrada({ cofre: c });
  e.irParaEsqueci();
  assert.equal(e.obterEstado(), 'esqueci');
  e.voltarDoEsqueci();
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(c.chamadas.abrir, 0);
});

test('nada de PIN, código nem texto da terapia em storage, e nenhuma saída de console', async () => {
  const saidas = [];
  const originais = {};
  for (const m of ['log', 'info', 'warn', 'error', 'debug']) {
    originais[m] = console[m];
    console[m] = (...a) => saidas.push(a.join(' '));
  }
  try {
    await cofreNovo();
    const e = criarEntrada({ cofre, obterPendente: () => ({ nota: 'texto-secreto-da-terapia' }) });
    await e.entrar('111110');
    await e.entrar(PIN);
    await e.trancarAgora();
    await e.entrar(PIN);
    await e.aoEsconder();
  } finally {
    for (const m of Object.keys(originais)) console[m] = originais[m];
  }
  assert.deepEqual(saidas, []);
  for (const [chave, valor] of falso.memoria) {
    for (const proibido of [PIN, CODIGO, 'texto-secreto-da-terapia', '111110']) {
      assert.equal(valor.includes(proibido), false, `${chave} contém dado secreto`);
    }
  }
  assert.deepEqual([...falso.memoria.keys()], [TERAPIA]); // só o envelope cifrado
});

// ---------- Corridas: app escondido no meio de uma operação (revisão do arquiteto) ----------

test('esconder o app durante a gravação de "Trancar agora": fica trancada com o recado de não salvo', async () => {
  const pendentes = []; // cada gravação (a do "Trancar agora" e a do "esconder") fica esperando
  const c = cofreFalso(async () => {});
  c.gravarDados = () => new Promise((_, no) => { pendentes.push(no); });
  const e = criarEntrada({ cofre: c, obterPendente: () => ({ x: 1 }) });
  await e.entrar(PIN);
  const trancando = e.trancarAgora();           // fica esperando a gravação
  const escondendo = e.aoEsconder();            // o app é escondido no meio
  assert.equal(e.obterEstado(), 'trancando');
  pendentes.forEach((no) => no(new Error('x')));  // as gravações falham
  assert.deepEqual(await trancando, { ok: false, motivo: 'ocupado' });
  await escondendo;
  // Não pode voltar para 'falha-gravacao' nem 'aberta', e o recado não pode ser apagado.
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.obterRecado(), 'trancada-sem-salvar');
  assert.equal(c.chamadas.trancar, 1);
});

test('esconder durante a gravação de "Trancar agora" que dá certo: não tranca duas vezes', async () => {
  const pendentes = [];
  const c = cofreFalso(async () => {});
  c.gravarDados = () => new Promise((ok) => { pendentes.push(ok); });
  const e = criarEntrada({ cofre: c, obterPendente: () => ({ x: 1 }) });
  await e.entrar(PIN);
  const trancando = e.trancarAgora();
  const escondendo = e.aoEsconder();
  pendentes.forEach((ok) => ok());
  assert.equal((await trancando).ok, false);
  await escondendo;
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.estaAberta(), false);
});

test('trancarJa durante "abrindo": o entrar() termina trancado, nunca aberto', async () => {
  let liberar;
  const c = cofreFalso(() => new Promise((ok) => { liberar = ok; }));
  const e = criarEntrada({ cofre: c });
  const a = e.entrar(PIN);
  e.trancarJa();
  assert.equal(e.obterEstado(), 'abrindo'); // quem tranca é o entrar(), ao terminar
  liberar();
  assert.equal((await a).motivo, 'escondido');
  assert.equal(e.obterEstado(), 'trancada');
  assert.equal(e.estaAberta(), false);
  assert.equal(c.chamadas.trancar, 1);
});
