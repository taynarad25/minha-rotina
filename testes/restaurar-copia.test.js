// Restaurar a cópia da terapia (E2-F3-H2, parte 2): lógica SEM tela, com o cofre REAL
// (cripto de verdade, poucas iterações) e localStorage falso. Dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';
import { criarRelogioFalso } from './auxiliar-tempo.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const copiaMod = await import('../app/js/terapia/copia.js');
const { lerArquivoDaCopia } = await import('../app/js/terapia/ler-copia.js');
const { criarFluxoCopia, TEMPO_PARADA_COPIA_MS } = await import('../app/js/terapia/fluxo-copia.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
const { criarFreio, CHAVE_FREIO } = await import('../app/js/terapia/freio.js');
const { baixarCopiaDaTerapia } = await import('../app/js/terapia/baixar-copia.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const PIN_NOVO = '905817';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const OUTRO_CODIGO = 'ZZZZZZZZZZZZZZZZZZZZZZZZ';
const SEGREDO = { nota: 'Falei da viagem e do medo do exame' };

// Um "arquivo" como o seletor entrega: tem size e text().
const arquivoDe = (texto) => ({ size: texto.length, text: async () => texto });
// Cria um cofre com a terapia, devolve o TEXTO da cópia (como o arquivo baixado) e deixa tudo trancado.
async function fazerCopia(dados = SEGREDO, codigo = CODIGO, dia = '2026-12-19') {
  falso.memoria.clear(); falso.falharAoGravar = false; cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo, dados });
  const texto = JSON.stringify(copiaMod.montarCopiaDaTerapia(dia), null, 2);
  cofre.trancar();
  return texto;
}
const apagarAparelho = () => { falso.memoria.clear(); cofre.trancar(); };

function montar() {
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
  const chamadas = { conferir: 0, restaurar: 0 };
  const cofreContado = {
    estaAberto: () => cofre.estaAberto(),
    estadoDoCofre: () => cofre.estadoDoCofre(),
    conferirCopiaComCodigo: (...a) => { chamadas.conferir++; return cofre.conferirCopiaComCodigo(...a); },
    restaurarCopia: (...a) => { chamadas.restaurar++; return cofre.restaurarCopia(...a); },
    trancar: () => cofre.trancar(),
  };
  const entrada = criarEntrada({
    cofre: { ...cofre, abrirComPin: cofre.abrirComPin, trancar: cofre.trancar, gravarDados: cofre.gravarDados },
    freio, relogio: { agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar },
  });
  const expirou = [];
  const fluxo = criarFluxoCopia({
    cofre: cofreContado, freio, aoGravar: (o) => entrada.aposRestaurar(o), aoExpirar: () => expirou.push(1),
    relogio: { agendar: rel.agendar, cancelar: rel.cancelar },
  });
  return { fluxo, entrada, freio, rel, chamadas, expirou };
}
// Anda do arquivo até gravar.
async function ate(fluxo, texto, { codigo = CODIGO, pin = PIN_NOVO } = {}) {
  assert.deepEqual(fluxo.iniciar(), { ok: true });
  assert.deepEqual(await fluxo.escolherArquivo(arquivoDe(texto)), { ok: true });
  const c = await fluxo.conferirCodigo(codigo);
  assert.equal(c.ok, true);
  if (c.substituir) assert.deepEqual(fluxo.confirmarSubstituicao(), { ok: true });
  assert.deepEqual(fluxo.enviarPin(pin), { ok: true });
  return fluxo.enviarConfirmacao(pin);
}
const snapshot = () => JSON.stringify([...falso.memoria.entries()]);

// ---------- Ida e volta ----------

test('ida e volta: baixa, apaga o aparelho, restaura, abre com o PIN novo e com o código da cópia', async () => {
  falso.memoria.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
  // Baixa de verdade pelo caminho do app (Blob + link falsos).
  let blob = null;
  globalThis.document = { body: { append() {} }, createElement: () => ({ click() {}, remove() {} }) };
  globalThis.URL.createObjectURL = (b) => { blob = b; return 'blob:x'; };
  globalThis.URL.revokeObjectURL = () => {};
  assert.equal(baixarCopiaDaTerapia().ok, true);
  delete globalThis.document;
  const texto = await blob.text();
  assert.ok(!texto.includes(SEGREDO.nota), 'a terapia nunca aparece em texto aberto no arquivo');
  cofre.trancar();
  apagarAparelho(); // "trocou de celular"
  assert.equal(cofre.estadoDoCofre(), 'nenhum');

  const { fluxo, entrada } = montar();
  const r = await ate(fluxo, texto);
  assert.equal(r.ok, true);
  assert.equal(r.dia, copiaMod.copiaValida(JSON.parse(texto)) && JSON.parse(texto).dia);
  assert.equal(cofre.estaAberto(), true);
  assert.deepEqual(await cofre.lerDados(), SEGREDO, 'lê a MESMA terapia');
  assert.equal(entrada.obterEstado(), 'aberta');
  assert.equal(entrada.obterRecado(), 'copia-restaurada');
  assert.equal(entrada.obterDiaRestaurado(), r.dia);
  assert.equal(fluxo.estaAtivo(), false, 'o fluxo parou e esqueceu tudo');
  // abre com o PIN novo
  cofre.trancar();
  await cofre.abrirComPin(PIN_NOVO);
  assert.deepEqual(await cofre.lerDados(), SEGREDO);
  // e com o código da cópia
  cofre.trancar();
  await cofre.abrirComCodigo(CODIGO);
  assert.deepEqual(await cofre.lerDados(), SEGREDO);
  cofre.trancar();
  // o PIN antigo nem existe mais neste aparelho
  await assert.rejects(() => cofre.abrirComPin(PIN), { codigo: 'segredo-errado' });
  // nada da terapia, PIN ou código em texto aberto no armazenamento
  const tudo = [...falso.memoria.values()].join('|');
  for (const proibido of [SEGREDO.nota, PIN, PIN_NOVO, CODIGO]) assert.ok(!tudo.includes(proibido));
});

test('restaura por cima de terapia existente: substitui (nunca mescla) e o PIN antigo deixa de abrir', async () => {
  const texto = await fazerCopia({ nota: 'da cópia' });
  // Outra terapia no aparelho (a "atual").
  falso.memoria.clear();
  await cofre.criarCofre({ pin: PIN, codigo: OUTRO_CODIGO, dados: { nota: 'da atual' } });
  cofre.trancar();
  const { fluxo } = montar();
  fluxo.iniciar();
  await fluxo.escolherArquivo(arquivoDe(texto));
  const c = await fluxo.conferirCodigo(CODIGO);
  assert.deepEqual(c, { ok: true, substituir: true });
  assert.equal(fluxo.obterPasso(), 'substituir');
  assert.equal(fluxo.obterSubstituindo(), 'ok');
  assert.equal(fluxo.obterDia(), '2026-12-19');
  // Até confirmar, NADA mudou: a terapia atual ainda abre com o PIN de antes.
  await cofre.abrirComPin(PIN); assert.deepEqual(await cofre.lerDados(), { nota: 'da atual' }); cofre.trancar();
  fluxo.confirmarSubstituicao();
  fluxo.enviarPin(PIN_NOVO);
  assert.equal((await fluxo.enviarConfirmacao(PIN_NOVO)).ok, true);
  assert.deepEqual(await cofre.lerDados(), { nota: 'da cópia' });
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN), { codigo: 'segredo-errado' }, 'PIN antigo recusado');
  await assert.rejects(() => cofre.abrirComCodigo(OUTRO_CODIGO), { codigo: 'segredo-errado' }, 'código antigo recusado');
  await cofre.abrirComPin(PIN_NOVO); assert.deepEqual(await cofre.lerDados(), { nota: 'da cópia' });
});

test('cofre quebrado: a cópia terapia-quebrada só é apagada depois do sucesso', async () => {
  const texto = await fazerCopia();
  falso.memoria.clear();
  falso.memoria.set('minhaRotina:terapia', '{lixo');
  assert.equal(cofre.estadoDoCofre(), 'quebrado'); // a leitura guarda a cópia quebrada
  assert.equal(falso.memoria.get('minhaRotina:terapia-quebrada'), '{lixo');
  const { fluxo } = montar();
  fluxo.iniciar();
  await fluxo.escolherArquivo(arquivoDe(texto));
  // código errado: nada muda, a cópia quebrada continua lá
  assert.equal((await fluxo.conferirCodigo(OUTRO_CODIGO)).motivo, 'incorreto');
  assert.equal(falso.memoria.get('minhaRotina:terapia-quebrada'), '{lixo');
  assert.equal(falso.memoria.get('minhaRotina:terapia'), '{lixo');
  const c = await fluxo.conferirCodigo(CODIGO);
  assert.deepEqual(c, { ok: true, substituir: true });
  assert.equal(fluxo.obterSubstituindo(), 'quebrado');
  fluxo.confirmarSubstituicao();
  fluxo.enviarPin(PIN_NOVO);
  assert.equal(falso.memoria.get('minhaRotina:terapia-quebrada'), '{lixo', 'ainda não gravou: a cópia fica');
  assert.equal((await fluxo.enviarConfirmacao(PIN_NOVO)).ok, true);
  assert.equal(falso.memoria.has('minhaRotina:terapia-quebrada'), false, 'sucesso: a cópia quebrada sai');
  assert.equal(cofre.estadoDoCofre(), 'ok');
  assert.deepEqual(await cofre.lerDados(), SEGREDO);
});

test('cofre quebrado e a gravação falha: a cópia quebrada e o original continuam', async () => {
  const texto = await fazerCopia();
  falso.memoria.clear();
  falso.memoria.set('minhaRotina:terapia', '{lixo');
  cofre.estadoDoCofre();
  const { fluxo } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto));
  await fluxo.conferirCodigo(CODIGO); fluxo.confirmarSubstituicao(); fluxo.enviarPin(PIN_NOVO);
  falso.falharAoGravar = true;
  const r = await fluxo.enviarConfirmacao(PIN_NOVO);
  falso.falharAoGravar = false;
  assert.deepEqual(r, { ok: false, motivo: 'falha' });
  assert.equal(falso.memoria.get('minhaRotina:terapia'), '{lixo');
  assert.equal(falso.memoria.get('minhaRotina:terapia-quebrada'), '{lixo');
  assert.equal(cofre.estaAberto(), false);
  assert.equal(fluxo.obterPasso(), 'falha');
  // "Tentar de novo" com espaço de novo: grava.
  const de_novo = await fluxo.tentarDeNovo();
  assert.equal(de_novo.ok, true);
  assert.equal(cofre.estadoDoCofre(), 'ok');
});

// ---------- Falhas: nada é gravado ----------

test('falha ao gravar (sem espaço) em aparelho com terapia: o que estava continua igual e abre com o PIN antigo', async () => {
  const texto = await fazerCopia({ nota: 'da cópia' });
  falso.memoria.clear();
  await cofre.criarCofre({ pin: PIN, codigo: OUTRO_CODIGO, dados: { nota: 'da atual' } });
  cofre.trancar();
  const antes = snapshot();
  const { fluxo } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto));
  await fluxo.conferirCodigo(CODIGO); fluxo.confirmarSubstituicao(); fluxo.enviarPin(PIN_NOVO);
  falso.falharAoGravar = true;
  const r = await fluxo.enviarConfirmacao(PIN_NOVO);
  falso.falharAoGravar = false;
  assert.deepEqual(r, { ok: false, motivo: 'falha' });
  assert.equal(snapshot(), antes);
  assert.equal(cofre.estaAberto(), false);
  await cofre.abrirComPin(PIN); assert.deepEqual(await cofre.lerDados(), { nota: 'da atual' });
});

test('código errado: não grava nada, não abre o cofre e conta no freio; 5º erro dá a espera de 30 s', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo, freio, chamadas } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto));
  for (let i = 1; i <= 5; i++) {
    const r = await fluxo.conferirCodigo(OUTRO_CODIGO);
    assert.deepEqual(r, { ok: false, motivo: 'incorreto' }, `erro ${i}`);
    assert.equal(cofre.estaAberto(), false);
    assert.deepEqual([...falso.memoria.keys()], [CHAVE_FREIO], 'só o freio é gravado, nunca a terapia');
  }
  const espera = await fluxo.conferirCodigo(CODIGO); // com o código CERTO, mas em espera
  assert.deepEqual(espera, { ok: false, motivo: 'espera', segundos: 30 });
  assert.equal(chamadas.conferir, 5, 'durante a espera o cofre nem foi chamado');
  assert.equal(freio.podeTentar().ok, false);
});

test('freio COMPARTILHADO: erros do PIN e do "Esqueci" somam com os da restauração', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo, freio } = montar();
  for (let i = 0; i < 4; i++) freio.aoErrar(); // 4 erros vindos de outra tela
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto));
  assert.equal((await fluxo.conferirCodigo(OUTRO_CODIGO)).motivo, 'incorreto'); // o 5º
  assert.equal(freio.podeTentar().ok, false);
  assert.equal((await fluxo.conferirCodigo(CODIGO)).motivo, 'espera');
});

test('código fora do formato (vazio, curto, longo, letra fora do alfabeto) não vai ao cofre nem conta no freio', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo, freio, chamadas } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto));
  for (const ruim of ['', 'ABC', CODIGO + 'AB', 'ABCDEFGHJKLMNPQRSTUVWXY0', 'ÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇÇ', null, 42]) {
    assert.deepEqual(await fluxo.conferirCodigo(ruim), { ok: false, motivo: 'incorreto' });
  }
  assert.equal(chamadas.conferir, 0);
  assert.equal(falso.memoria.size, 0, 'nada gravado, nem o freio');
  assert.equal(freio.tentativasRestantes(), null);
});

test('código certo com espaços, hífens e minúsculas; e o sucesso zera os erros do freio', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo, freio, entrada } = montar();
  freio.aoErrar(); freio.aoErrar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto));
  const c = await fluxo.conferirCodigo(' abcd-efgh JKLM-npqr-stuv-wxy2 ');
  assert.deepEqual(c, { ok: true, substituir: false });
  fluxo.enviarPin(PIN_NOVO);
  assert.equal((await fluxo.enviarConfirmacao(PIN_NOVO)).ok, true);
  assert.equal(falso.memoria.has(CHAVE_FREIO), false, 'erros zerados');
  assert.equal(entrada.obterEstado(), 'aberta');
});

test('PIN novo: mesmas recusas da criação; PINs diferentes ficam no passo; nada gravado até o fim', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto)); await fluxo.conferirCodigo(CODIGO);
  assert.equal(fluxo.enviarPin('123').motivo, 'tamanho');
  assert.equal(fluxo.enviarPin('12a456').motivo, 'nao-numerico');
  assert.equal(fluxo.enviarPin('123456').motivo, 'obvio');
  assert.equal(fluxo.enviarPin('000000').motivo, 'obvio');
  assert.deepEqual(fluxo.enviarPin(PIN_NOVO), { ok: true });
  assert.deepEqual(await fluxo.enviarConfirmacao('905818'), { ok: false, motivo: 'diferentes' });
  assert.equal(fluxo.obterPasso(), 'confirmar');
  assert.equal(falso.memoria.size, 0, 'nada gravado antes de confirmar');
  assert.equal(cofre.estadoDoCofre(), 'nenhum');
});

test('a gate do cofre recusa PIN inválido, cópia mexida, código errado e cofre aberto, sem gravar', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const c = JSON.parse(texto);
  await assert.rejects(() => cofre.restaurarCopia(c, CODIGO, '12'), { codigo: 'pin-invalido' });
  await assert.rejects(() => cofre.restaurarCopia(c, 'curto', PIN_NOVO), { codigo: 'codigo-invalido' });
  await assert.rejects(() => cofre.restaurarCopia({ ...c, pin: c.recuperacao }, CODIGO, PIN_NOVO), { codigo: 'dados-invalidos' });
  await assert.rejects(() => cofre.restaurarCopia(c, OUTRO_CODIGO, PIN_NOVO), { codigo: 'segredo-errado' });
  assert.equal(falso.memoria.size, 0);
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} });
  const antes = snapshot();
  await assert.rejects(() => cofre.restaurarCopia(c, CODIGO, PIN_NOVO), { codigo: 'cofre-aberto' });
  assert.equal(snapshot(), antes);
});

test('outra aba criou terapia depois do passo "sem terapia": volta a pedir a confirmação, sem trocar', async () => {
  const texto = await fazerCopia({ nota: 'da cópia' });
  apagarAparelho();
  const { fluxo } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto)); await fluxo.conferirCodigo(CODIGO);
  fluxo.enviarPin(PIN_NOVO);
  // "outra aba" cria uma terapia agora
  await cofre.criarCofre({ pin: PIN, codigo: OUTRO_CODIGO, dados: { nota: 'outra aba' } }); cofre.trancar();
  const r = await fluxo.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: false, motivo: 'substituir' });
  assert.equal(fluxo.obterPasso(), 'substituir');
  await cofre.abrirComPin(PIN); assert.deepEqual(await cofre.lerDados(), { nota: 'outra aba' });
});

// ---------- Arquivos inválidos ----------

test('arquivos inválidos: cada um recusado com motivo fixo, nada muda e nada do arquivo vaza', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const bom = JSON.parse(texto);
  const comum = JSON.stringify({ versao: 1, exportadoEm: '2026-12-16T10:00:00', areas: [], tarefas: [], rotinas: [] });
  const TOKEN = 'SEGREDO-NO-ARQUIVO-123';
  const casos = [
    ['cópia comum dos dados', comum, 'nao-copia'],
    ['vazio', '', 'nao-copia'],
    ['não é JSON', 'isto não é json ' + TOKEN, 'nao-copia'],
    ['lista', '[1,2]', 'nao-copia'],
    ['número', '42', 'nao-copia'],
    ['null', 'null', 'nao-copia'],
    ['tipo errado', JSON.stringify({ ...bom, tipo: 'outra-coisa' }), 'nao-copia'],
    ['campo a mais', JSON.stringify({ ...bom, extra: TOKEN }), 'ilegivel'],
    ['com pin presente', JSON.stringify({ ...bom, pin: bom.recuperacao }), 'ilegivel'],
    ['sem campo', JSON.stringify({ versao: bom.versao, tipo: bom.tipo, dia: bom.dia, recuperacao: bom.recuperacao }), 'ilegivel'],
    ['versão desconhecida', JSON.stringify({ ...bom, versao: 2 }), 'ilegivel'],
    ['versão como texto', JSON.stringify({ ...bom, versao: '1' }), 'ilegivel'],
    ['dia que não existe', JSON.stringify({ ...bom, dia: '2026-02-31' }), 'ilegivel'],
    ['fechadura mexida', JSON.stringify({ ...bom, recuperacao: { ...bom.recuperacao, sal: 'AAAA' } }), 'ilegivel'],
    ['dados mexidos', JSON.stringify({ ...bom, dados: { ...bom.dados, texto: '!!!' } }), 'ilegivel'],
  ];
  const { fluxo, chamadas } = montar();
  for (const [nome, conteudo, motivo] of casos) {
    fluxo.iniciar();
    const r = await fluxo.escolherArquivo(arquivoDe(conteudo));
    assert.deepEqual(r, { ok: false, motivo }, nome);
    assert.equal(fluxo.obterPasso(), 'arquivo', nome);
    assert.equal(fluxo.obterErroArquivo(), motivo, nome);
    assert.ok(!JSON.stringify(r).includes(TOKEN), nome + ': nada do arquivo no resultado');
    fluxo.cancelar();
  }
  assert.equal(chamadas.conferir, 0);
  assert.equal(falso.memoria.size, 0);
});

test('arquivo grande demais: recusado pelo tamanho ANTES de ler e antes do JSON.parse', async () => {
  let leu = false;
  const grande = { size: copiaMod.LIMITE_BYTES_COPIA + 1, text: async () => { leu = true; return '{}'; } };
  assert.deepEqual(await lerArquivoDaCopia(grande), { ok: false, motivo: 'grande' });
  assert.equal(leu, false, 'nem leu o arquivo');
  const antes = JSON.parse;
  let parseou = false;
  JSON.parse = (...a) => { parseou = true; return antes(...a); };
  try {
    assert.deepEqual(await lerArquivoDaCopia({ size: 10, text: async () => 'x'.repeat(copiaMod.LIMITE_BYTES_COPIA + 1) }), { ok: false, motivo: 'grande' });
    assert.equal(parseou, false, 'o tamanho do texto lido também é conferido antes do parse');
  } finally { JSON.parse = antes; }
  // exatamente no limite ainda passa pela checagem de tamanho (e cai no formato)
  assert.equal((await lerArquivoDaCopia({ size: copiaMod.LIMITE_BYTES_COPIA, text: async () => '{}' })).motivo, 'nao-copia');
});

test('erro ao ler o arquivo (o leitor lança): motivo fixo, sem repassar a mensagem do erro', async () => {
  const r = await lerArquivoDaCopia({ size: 5, text: async () => { throw new Error('TRECHO-DO-ARQUIVO'); } });
  assert.deepEqual(r, { ok: false, motivo: 'ilegivel' });
  assert.deepEqual(await lerArquivoDaCopia(null), { ok: false, motivo: 'ilegivel' });
  assert.deepEqual(await lerArquivoDaCopia({}), { ok: false, motivo: 'ilegivel' });
});

test('a cópia comum (D34) continua recusando o arquivo de terapia', async () => {
  const texto = await fazerCopia();
  const { conferirCopia } = await import('../app/js/dados/repositorio.js');
  const r = await conferirCopia(texto);
  assert.equal(r.ok, false);
  assert.ok(!JSON.stringify(r).includes('copia-terapia'));
});

test('cópia com o código certo mas dados que não abrem: volta ao passo do arquivo, "ilegível", sem gravar', async () => {
  // Dados cifrados de OUTRA terapia com a fechadura desta: o código abre a fechadura, mas os dados não.
  const a = JSON.parse(await fazerCopia({ nota: 'A' }));
  const b = JSON.parse(await fazerCopia({ nota: 'B' }, OUTRO_CODIGO));
  apagarAparelho();
  const mexida = { ...a, dados: b.dados };
  const { fluxo } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(JSON.stringify(mexida)));
  assert.deepEqual(await fluxo.conferirCodigo(CODIGO), { ok: false, motivo: 'ilegivel' });
  assert.equal(fluxo.obterPasso(), 'arquivo');
  assert.equal(fluxo.obterErroArquivo(), 'ilegivel');
  assert.equal(falso.memoria.size, 0);
});

// ---------- Voltar, esconder e tempo ----------

test('Voltar recua um passo e descarta: confirmar -> pin -> código -> arquivo -> origem; só no código o arquivo sai', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto)); await fluxo.conferirCodigo(CODIGO);
  fluxo.enviarPin(PIN_NOVO);
  assert.equal(fluxo.voltar(), 'pin');
  assert.equal(fluxo.voltar(), 'codigo');
  assert.equal(fluxo.obterDia(), '2026-12-19', 'o arquivo conferido segue na memória no passo do código');
  assert.equal((await fluxo.enviarConfirmacao(PIN_NOVO)).motivo, 'passo', 'o PIN novo e o código sumiram');
  assert.equal(fluxo.voltar(), 'arquivo');
  assert.equal(fluxo.obterDia(), null, 'o arquivo saiu da memória');
  assert.equal(fluxo.voltar(), 'origem');
  assert.equal(fluxo.estaAtivo(), false);
  assert.equal(falso.memoria.size, 0);
});

test('cancelar na confirmação da troca descarta tudo; Voltar do cabeçalho volta ao código', async () => {
  const texto = await fazerCopia();
  falso.memoria.clear();
  await cofre.criarCofre({ pin: PIN, codigo: OUTRO_CODIGO, dados: {} }); cofre.trancar();
  const antes = snapshot();
  const { fluxo } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto)); await fluxo.conferirCodigo(CODIGO);
  assert.equal(fluxo.voltar(), 'codigo');
  await fluxo.conferirCodigo(CODIGO);
  assert.equal(fluxo.cancelar(), true);
  assert.equal(fluxo.estaAtivo(), false);
  assert.equal(snapshot(), antes);
});

test('esconder o app: do código em diante descarta tudo; no passo do arquivo não descarta (o seletor esconde o app)', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo } = montar();
  fluxo.iniciar();
  assert.equal(fluxo.aoEsconder(), 'ignorou');
  assert.equal(fluxo.obterPasso(), 'arquivo');
  await fluxo.escolherArquivo(arquivoDe(texto));
  assert.equal(fluxo.aoEsconder(), 'descartou');
  assert.equal(fluxo.estaAtivo(), false);
  assert.equal(fluxo.obterDia(), null);
  // em cada passo seguinte também
  for (const ate_ of ['pin', 'confirmar']) {
    fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto)); await fluxo.conferirCodigo(CODIGO);
    if (ate_ === 'confirmar') fluxo.enviarPin(PIN_NOVO);
    assert.equal(fluxo.aoEsconder(), 'descartou', ate_);
    assert.equal(fluxo.estaAtivo(), false);
  }
  assert.equal(falso.memoria.size, 0);
});

test('esconder durante a gravação: termina, o PIN novo vale e a terapia tranca ("Entre com o PIN novo")', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo, entrada } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto)); await fluxo.conferirCodigo(CODIGO);
  fluxo.enviarPin(PIN_NOVO);
  const p = fluxo.enviarConfirmacao(PIN_NOVO);
  assert.equal(fluxo.aoEsconder(), 'ocupado');
  const r = await p;
  assert.equal(r.ok, true); assert.equal(r.escondeu, true);
  assert.equal(cofre.estaAberto(), false);
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'copia-escondeu');
  await cofre.abrirComPin(PIN_NOVO);
});

test('2 minutos parada (do código em diante) descarta tudo e avisa a tela; tocar reinicia a contagem', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo, rel, expirou } = montar();
  fluxo.iniciar();
  await fluxo.escolherArquivo(arquivoDe(texto));
  rel.passar(TEMPO_PARADA_COPIA_MS - 1000);
  fluxo.tocou();
  rel.passar(TEMPO_PARADA_COPIA_MS - 1000);
  assert.equal(fluxo.estaAtivo(), true);
  assert.equal(expirou.length, 0);
  rel.passar(1000);
  assert.equal(fluxo.estaAtivo(), false);
  assert.equal(expirou.length, 1);
  assert.equal(fluxo.obterDia(), null);
  // no passo do arquivo não há cronômetro
  fluxo.iniciar();
  assert.equal(rel.pendentes(), 0);
  rel.passar(10 * TEMPO_PARADA_COPIA_MS);
  assert.equal(fluxo.obterPasso(), 'arquivo');
});

test('só com a terapia trancada: com o cofre aberto o fluxo não começa', async () => {
  falso.memoria.clear(); cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} }); // deixa aberto
  const { fluxo } = montar();
  assert.deepEqual(fluxo.iniciar(), { ok: false, motivo: 'aberto' });
  cofre.trancar();
  assert.deepEqual(fluxo.iniciar(), { ok: true });
});

test('sair da aba enquanto lê o arquivo: o resultado é jogado fora', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo } = montar();
  fluxo.iniciar();
  let solta;
  const demorado = { size: 10, text: () => new Promise((r) => { solta = () => r(texto); }) };
  const p = fluxo.escolherArquivo(demorado);
  assert.equal(fluxo.sair(), 'descartou');
  solta();
  assert.deepEqual(await p, { ok: false, motivo: 'cancelado' });
  assert.equal(fluxo.obterDia(), null);
});

test('cópia antiga abre com o código antigo depois de trocarCodigo', async () => {
  const texto = await fazerCopia(); // faz a cópia com CODIGO
  falso.memoria.clear();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
  await cofre.trocarCodigo(PIN, OUTRO_CODIGO); // a troca (a E2-F7-H1 vai girar a chave)
  cofre.trancar();
  apagarAparelho();
  const { fluxo } = montar();
  const r = await ate(fluxo, texto, { codigo: CODIGO });
  assert.equal(r.ok, true, 'o código com que a cópia foi feita ainda vale para ela');
});

// ---------- Ajustes da revisão técnica do PR 71 ----------

test('criarCofre com freio velho: o freio some (disco) e não passa para a terapia nova', async () => {
  falso.memoria.clear(); cofre.trancar();
  const freio = criarFreio({ armazenamento: falso });
  for (let i = 0; i < 5; i++) freio.aoErrar();
  assert.equal(freio.podeTentar().ok, false);
  assert.equal(cofre.estadoDoCofre(), 'nenhum');
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: {} });
  assert.equal(falso.memoria.has(CHAVE_FREIO), false);
  cofre.trancar();
});

test('leitura velha: sair do fluxo e começar outro enquanto o 1º arquivo ainda lê não aceita o resultado velho', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
  const soltar = [];
  const fluxo = criarFluxoCopia({
    cofre: { estaAberto: () => false, estadoDoCofre: () => 'nenhum', trancar() {} }, freio,
    lerArquivo: () => new Promise((r) => soltar.push(r)),
    relogio: { agendar: rel.agendar, cancelar: rel.cancelar },
  });
  fluxo.iniciar();
  const velha = fluxo.escolherArquivo({});
  fluxo.sair(); // zera: nova geração
  fluxo.iniciar();
  const nova = fluxo.escolherArquivo({}); // de novo em 'lendo'
  const copiaVelha = JSON.parse(texto);
  soltar[0]({ ok: true, copia: copiaVelha });
  assert.deepEqual(await velha, { ok: false, motivo: 'cancelado' });
  assert.equal(fluxo.obterPasso(), 'lendo', 'a leitura velha não mexeu no passo');
  assert.equal(fluxo.obterDia(), null);
  soltar[1]({ ok: true, copia: copiaVelha });
  assert.deepEqual(await nova, { ok: true });
});

test('terapia restaurada com a entrada em estado "esqueci": recusa e só tranca', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  const { fluxo, entrada } = montar();
  entrada.irParaEsqueci();
  const r = await ate(fluxo, texto);
  assert.equal(r.ok, true, 'o cofre gravou');
  assert.equal(cofre.estaAberto(), false, 'mas a entrada não abriu a terapia: trancou');
  assert.equal(entrada.obterEstado(), 'esqueci');
  await cofre.abrirComPin(PIN_NOVO);
});

test('outra aba criou terapia DURANTE a gravação (conflito): nada é trocado e volta a pedir a confirmação', async () => {
  const texto = await fazerCopia({ nota: 'da cópia' });
  apagarAparelho();
  const { fluxo } = montar();
  fluxo.iniciar(); await fluxo.escolherArquivo(arquivoDe(texto)); await fluxo.conferirCodigo(CODIGO);
  fluxo.enviarPin(PIN_NOVO);
  const promessa = fluxo.enviarConfirmacao(PIN_NOVO); // parou na espera da conta
  // "outra aba" grava um envelope por cima do que o cofre achava que era nada
  await fazerCopia({ nota: 'outra aba' }, OUTRO_CODIGO); // deixa um cofre bom no armazenamento
  const r = await promessa;
  assert.deepEqual(r, { ok: false, motivo: 'substituir' });
  assert.equal(fluxo.obterPasso(), 'substituir');
  assert.equal(fluxo.obterSubstituindo(), 'ok');
  assert.equal(cofre.estaAberto(), false);
  assert.deepEqual(fluxo.confirmarSubstituicao(), { ok: true }); // precisa confirmar de novo
});

test('restaurar cópia cuja fechadura do código tem 600.000 voltas: PIN novo sai em 1.200.000 e o código segue em 600.000 (D79)', async () => {
  falso.memoria.clear(); falso.falharAoGravar = false; cofre.trancar();
  cofre.definirIteracoesSoParaTestes({ padrao: 600000, minimo: 300000 }); // "app antigo"
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
  const copia = copiaMod.montarCopiaDaTerapia('2026-12-25');
  cofre.trancar();
  apagarAparelho();
  cofre.definirIteracoesSoParaTestes({ padrao: 1200000, minimo: 300000 }); // "app novo"
  try {
    await cofre.restaurarCopia(copia, CODIGO, PIN_NOVO);
    const env = JSON.parse(falso.getItem(cofre.CHAVE_TERAPIA));
    assert.equal(env.pin.iteracoes, 1200000);
    assert.equal(env.recuperacao.iteracoes, 600000);
    cofre.trancar();
    await cofre.abrirComPin(PIN_NOVO);
    assert.deepEqual(await cofre.lerDados(), SEGREDO);
  } finally {
    cofre.trancar();
    cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
  }
});

// Voltas fora da faixa na fechadura do CÓDIGO da cópia: recusa o arquivo ANTES de derivar a chave
// (sem gastar a conta lenta do PBKDF2 e sem tocar no armazenamento). A prova de "não derivou" é:
// o erro é 'dados-invalidos' (o formato falhou), e não 'segredo-errado' (que só vem depois da
// derivação), e a recusa é imediata mesmo com o código certo.
for (const [nome, voltas] of [
  ['acima do teto (2.000.001)', 2000001],
  ['abaixo do piso do código', 499], // piso ativo nos testes: 500
  ['zero', 0],
]) {
  test(`restaurar cópia com fechadura do código ${nome}: recusa antes de derivar e não grava (D79)`, async () => {
    const texto = await fazerCopia();
    const copia = JSON.parse(texto);
    copia.recuperacao.iteracoes = voltas;
    apagarAparelho();
    falso.setItem('marca-qa', 'intacta');
    const antes = JSON.stringify([...falso.memoria.entries()]);
    const t0 = Date.now();
    await assert.rejects(
      () => cofre.conferirCopiaComCodigo(copia, CODIGO),
      (e) => e.codigo === 'dados-invalidos' || e.message === 'dados-invalidos' || /dados-invalidos/.test(String(e.codigo ?? e.message)),
    );
    await assert.rejects(
      () => cofre.restaurarCopia(copia, CODIGO, PIN_NOVO),
      (e) => /dados-invalidos/.test(String(e.codigo ?? e.message)),
    );
    assert.ok(Date.now() - t0 < 200, 'a recusa deve ser imediata (sem derivar)');
    assert.equal(JSON.stringify([...falso.memoria.entries()]), antes, 'nada muda no armazenamento');
    assert.equal(cofre.estaAberto(), false);
  });
}

test('controle: a mesma cópia com voltas válidas restaura (garante que a recusa acima vem das voltas)', async () => {
  const texto = await fazerCopia();
  apagarAparelho();
  await cofre.restaurarCopia(JSON.parse(texto), CODIGO, PIN_NOVO);
  assert.equal(cofre.estaAberto(), true);
  cofre.trancar();
});
