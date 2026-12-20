// Testes de "Trocar o PIN" (E2-F2-H4), SEM tela, com o cofre REAL (poucas iterações) e o
// localStorage falso. Dados FICTÍCIOS. Cada teste mapeia um critério de aceite do backlog.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';
import { criarRelogioFalso } from './auxiliar-tempo.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const copiaMod = await import('../app/js/terapia/copia.js');
const { criarFluxoTrocarPin, TEXTOS_TROCAR_PIN } = await import('../app/js/terapia/fluxo-trocar-pin.js');
const { criarEntrada } = await import('../app/js/terapia/fluxo-entrar.js');
const { criarFreio, CHAVE_FREIO, ERROS_ATE_ESPERAR } = await import('../app/js/terapia/freio.js');
const { MENSAGENS_PIN } = await import('../app/js/terapia/pin-regras.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';
const PIN_NOVO = '905817';
const OUTRO = '371528';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const DADOS = { nota: 'Falei da viagem' };

// Cria o cofre, deixa ABERTO (como a terapia aberta de verdade) e monta entrada + fluxo.
async function montar({ cofreUsado = cofre, abrir = true } = {}) {
  falso.memoria.clear();
  falso.falharAoGravar = false;
  cofre.trancar();
  await cofre.criarCofre({ pin: PIN, codigo: CODIGO, dados: DADOS });
  cofre.trancar();
  const rel = criarRelogioFalso();
  const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
  const chamadas = { trocar: 0 };
  const cofreContado = {
    estaAberto: () => cofreUsado.estaAberto(),
    tipoDoPin: () => cofreUsado.tipoDoPin(),
    trocarPin: (...a) => { chamadas.trocar++; return cofreUsado.trocarPin(...a); },
    trancar: () => cofreUsado.trancar(),
    abrirComPin: (p) => cofreUsado.abrirComPin(p),
    gravarDados: (d) => cofreUsado.gravarDados(d),
  };
  const entrada = criarEntrada({
    cofre: cofreContado, freio, relogio: { agora: rel.agora, agendar: rel.agendar, cancelar: rel.cancelar },
  });
  if (abrir) assert.deepEqual(await entrada.entrar(PIN), { ok: true });
  const trocar = criarFluxoTrocarPin({ cofre: cofreContado, freio, aoGravar: (o) => entrada.aposTrocarPin(o) });
  return { entrada, trocar, freio, rel, chamadas };
}

// Anda pelos 3 passos até gravar.
async function ateGravar(trocar, atual = PIN, novo = PIN_NOVO) {
  assert.deepEqual(trocar.iniciar(), { ok: true });
  assert.deepEqual(trocar.enviarAtual(atual), { ok: true });
  assert.deepEqual(trocar.enviarNovo(novo), { ok: true });
  return trocar.enviarConfirmacao(novo);
}

// ---------- Sucesso ----------

test('sucesso: o PIN novo vale, o antigo não abre, o código continua, os dados estão lá e a terapia segue aberta', async () => {
  const { entrada, trocar, chamadas } = await montar();
  const antes = falso.getItem('minhaRotina:terapia');
  const r = await ateGravar(trocar);
  assert.deepEqual(r, { ok: true, trancou: false });
  assert.equal(chamadas.trocar, 1);
  assert.equal(cofre.estaAberto(), true);
  assert.equal(entrada.obterEstado(), 'aberta');
  assert.equal(entrada.obterRecado(), 'pin-trocado');
  assert.equal(trocar.obterPasso(), 'nenhum', 'os segredos saíram da memória do fluxo');
  assert.notEqual(falso.getItem('minhaRotina:terapia'), antes, 'a fechadura foi regravada');
  assert.equal((await cofre.lerDados()).nota, DADOS.nota, 'mesma chave: dados legíveis sem recifrar');
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN), { codigo: 'segredo-errado' });
  await cofre.abrirComPin(PIN_NOVO);
  assert.equal((await cofre.lerDados()).nota, DADOS.nota);
  cofre.trancar();
  await cofre.abrirComCodigo(CODIGO); // o código de recuperação continua o mesmo
  assert.equal((await cofre.lerDados()).nota, DADOS.nota);
  cofre.trancar();
});

test('sucesso zera o freio (erros seguidos antes da troca somem)', async () => {
  const { trocar, freio } = await montar();
  freio.aoErrar(); freio.aoErrar();
  assert.ok(falso.getItem(CHAVE_FREIO));
  await ateGravar(trocar);
  assert.equal(falso.getItem(CHAVE_FREIO), null);
  cofre.trancar();
});

test('a troca não mexe no bloqueio por tempo: a entrada continua aberta e a faixa some ao afastar', async () => {
  const { entrada, trocar } = await montar();
  await ateGravar(trocar);
  assert.equal(entrada.obterRecado(), 'pin-trocado');
  await entrada.afastar();
  assert.equal(entrada.obterRecado(), null, 'a faixa vale só enquanto está na tela');
  cofre.trancar();
});

// ---------- Passo 1: PIN atual ----------

test('PIN atual curto ou com letra: mensagem de forma, nada vai ao cofre e NÃO conta no freio', async () => {
  const { trocar, chamadas } = await montar();
  trocar.iniciar();
  assert.deepEqual(trocar.enviarAtual('123'), { ok: false, motivo: 'tamanho' });
  assert.deepEqual(trocar.enviarAtual(''), { ok: false, motivo: 'tamanho' });
  assert.deepEqual(trocar.enviarAtual('12a456'), { ok: false, motivo: 'nao-numerico' });
  assert.deepEqual(trocar.enviarAtual(undefined), { ok: false, motivo: 'tamanho' });
  assert.equal(trocar.obterPasso(), 'atual');
  assert.equal(chamadas.trocar, 0);
  assert.equal(falso.getItem(CHAVE_FREIO), null);
  assert.equal(MENSAGENS_PIN.tamanho, 'O PIN precisa ter 6 números.');
  cofre.trancar();
});

test('PIN atual errado: só no passo 3, mensagem única, conta no freio, volta ao passo 1 sem PIN novo, nada muda', async () => {
  const { trocar, chamadas } = await montar();
  const antes = falso.getItem('minhaRotina:terapia');
  trocar.iniciar();
  assert.deepEqual(trocar.enviarAtual(OUTRO), { ok: true }, 'o passo 1 só confere a forma');
  assert.deepEqual(trocar.enviarNovo(PIN_NOVO), { ok: true });
  const r = await trocar.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: false, motivo: 'incorreto' });
  assert.equal(chamadas.trocar, 1);
  assert.equal(trocar.obterPasso(), 'atual');
  assert.equal(JSON.parse(falso.getItem(CHAVE_FREIO)).erros, 1);
  assert.equal(falso.getItem('minhaRotina:terapia'), antes, 'nada foi gravado');
  // O PIN novo foi descartado: não dá para confirmar sem passar de novo pelos passos.
  assert.deepEqual(await trocar.enviarConfirmacao(PIN_NOVO), { ok: false, motivo: 'passo' });
  assert.equal(cofre.estaAberto(), true, 'a terapia continua aberta');
  cofre.trancar();
  await cofre.abrirComPin(PIN); // o PIN antigo continua valendo
  cofre.trancar();
  assert.equal(TEXTOS_TROCAR_PIN.naoConfere, 'Esse PIN não confere. Tente de novo.');
});

test('cinco PINs atuais errados (somando outros fluxos) mandam esperar; durante a espera o cofre nem é chamado', async () => {
  const { trocar, freio, chamadas } = await montar();
  freio.aoErrar(); freio.aoErrar(); // 2 erros vindos do PIN/código
  for (let i = 0; i < ERROS_ATE_ESPERAR - 2; i++) {
    const r = await ateGravar(trocar, OUTRO);
    assert.equal(r.motivo, 'incorreto');
  }
  assert.equal(chamadas.trocar, ERROS_ATE_ESPERAR - 2);
  assert.equal(freio.podeTentar().ok, false);
  trocar.iniciar();
  const e = trocar.enviarAtual(PIN); // mesmo com o PIN certo
  assert.equal(e.ok, false);
  assert.equal(e.motivo, 'espera');
  assert.ok(e.segundos >= 1);
  assert.equal(chamadas.trocar, ERROS_ATE_ESPERAR - 2, 'o cofre não foi chamado na espera');
  cofre.trancar();
});

test('o freio é conferido de novo logo antes de gravar: espera posta por outra aba descarta tudo', async () => {
  const { trocar, rel, chamadas } = await montar();
  trocar.iniciar();
  trocar.enviarAtual(PIN);
  trocar.enviarNovo(PIN_NOVO);
  // "Outra aba": outro freio sobre o mesmo armazenamento chega a 5 erros.
  const outraAba = criarFreio({ armazenamento: falso, agora: rel.agora });
  for (let i = 0; i < ERROS_ATE_ESPERAR; i++) outraAba.aoErrar();
  const r = await trocar.enviarConfirmacao(PIN_NOVO);
  assert.equal(r.motivo, 'espera');
  assert.equal(chamadas.trocar, 0);
  assert.equal(trocar.obterPasso(), 'atual', 'volta ao passo 1 com tudo descartado');
  assert.deepEqual(await trocar.enviarConfirmacao(PIN_NOVO), { ok: false, motivo: 'passo' });
  cofre.trancar();
});

// ---------- Passo 2: PIN novo ----------

test('PIN novo: mesma regra da criação (fácil, curto, com letra) e igual ao atual; nada é gravado', async () => {
  const { trocar, chamadas } = await montar();
  const antes = falso.getItem('minhaRotina:terapia');
  trocar.iniciar();
  trocar.enviarAtual(PIN);
  for (const facil of ['000000', '123456', '654321', '121212', '112233', '111111']) {
    assert.deepEqual(trocar.enviarNovo(facil), { ok: false, motivo: 'obvio' }, facil);
  }
  assert.deepEqual(trocar.enviarNovo('12345'), { ok: false, motivo: 'tamanho' });
  assert.deepEqual(trocar.enviarNovo('90581a'), { ok: false, motivo: 'nao-numerico' });
  assert.deepEqual(trocar.enviarNovo(PIN), { ok: false, motivo: 'igual' });
  assert.equal(trocar.obterPasso(), 'novo');
  assert.equal(chamadas.trocar, 0);
  assert.equal(falso.getItem('minhaRotina:terapia'), antes);
  assert.equal(falso.getItem(CHAVE_FREIO), null, 'nenhum desses conta no freio');
  assert.equal(TEXTOS_TROCAR_PIN.igual, 'Escolha um PIN diferente do atual.');
  cofre.trancar();
});

test('PIN atual "fácil" ainda vale como PIN atual (a regra de PIN fácil é só do PIN novo)', async () => {
  const { trocar } = await montar();
  trocar.iniciar();
  assert.deepEqual(trocar.enviarAtual('123456'), { ok: true });
  cofre.trancar();
});

test('repetir diferente: fica no passo 3 e não grava', async () => {
  const { trocar, chamadas } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  assert.deepEqual(await trocar.enviarConfirmacao(OUTRO), { ok: false, motivo: 'diferentes' });
  assert.deepEqual(await trocar.enviarConfirmacao('9058'), { ok: false, motivo: 'diferentes' });
  assert.equal(trocar.obterPasso(), 'confirmar');
  assert.equal(chamadas.trocar, 0);
  assert.equal(MENSAGENS_PIN.diferentes, 'Os dois PINs são diferentes. Tente de novo.');
  cofre.trancar();
});

// ---------- Falha sem perder nada ----------

test('falha na gravação: mensagem fixa, NÃO conta no freio, PIN antigo abre, dados e código intactos; tentar de novo funciona', async () => {
  const { entrada, trocar } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  falso.falharAoGravar = true; // armazenamento cheio
  const r = await trocar.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: false, motivo: 'falha' });
  assert.equal(trocar.obterPasso(), 'falha');
  assert.equal(falso.getItem(CHAVE_FREIO), null, 'falha não conta no freio');
  assert.equal(TEXTOS_TROCAR_PIN.falha, 'Não foi possível trocar o PIN. Seu PIN atual continua valendo e nada foi apagado.');
  // "Tentar de novo" com o espaço liberado.
  falso.falharAoGravar = false;
  const de = await trocar.tentarDeNovo();
  assert.deepEqual(de, { ok: true, trancou: false });
  assert.equal(entrada.obterRecado(), 'pin-trocado');
  cofre.trancar();
  await cofre.abrirComPin(PIN_NOVO);
  cofre.trancar();
});

test('falha: depois dela o PIN antigo abre, a terapia e os registros ficam legíveis e o código abre', async () => {
  const { trocar } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  falso.falharAoGravar = true;
  assert.equal((await trocar.enviarConfirmacao(PIN_NOVO)).motivo, 'falha');
  falso.falharAoGravar = false;
  assert.equal((await cofre.lerDados()).nota, DADOS.nota, 'legível com a terapia aberta');
  cofre.trancar();
  await cofre.abrirComPin(PIN);
  assert.equal((await cofre.lerDados()).nota, DADOS.nota);
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN_NOVO), { codigo: 'segredo-errado' });
  await cofre.abrirComCodigo(CODIGO);
  assert.equal((await cofre.lerDados()).nota, DADOS.nota);
  cofre.trancar();
});

test('falha: voltar descarta tudo e volta à terapia aberta; os segredos saem da memória', async () => {
  const { trocar } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  falso.falharAoGravar = true;
  await trocar.enviarConfirmacao(PIN_NOVO);
  assert.equal(trocar.voltar(), 'origem');
  assert.equal(trocar.obterPasso(), 'nenhum');
  assert.deepEqual(await trocar.tentarDeNovo(), { ok: false, motivo: 'passo' });
  falso.falharAoGravar = false;
  cofre.trancar();
});

test('erro do cofre que não é PIN errado (cofre quebrado, TypeError) vira "falha" fixa, sem vazar o erro, sem contar no freio', async () => {
  for (const erro of [
    Object.assign(new Error('detalhe secreto'), { name: 'ErroCofre', codigo: 'cofre-quebrado' }),
    new TypeError('detalhe secreto'),
    Object.assign(new Error('x'), { name: 'ErroCofre', codigo: 'conflito-gravacao' }),
  ]) {
    const falsoCofre = { ...cofre, estaAberto: () => true, tipoDoPin: () => 'pin6', trancar: () => {}, trocarPin: async () => { throw erro; } };
    const { trocar } = await montar({ cofreUsado: falsoCofre, abrir: false });
    trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
    const r = await trocar.enviarConfirmacao(PIN_NOVO);
    assert.deepEqual(r, { ok: false, motivo: 'falha' });
    assert.equal(JSON.stringify(r).includes('secreto'), false);
    assert.equal(falso.getItem(CHAVE_FREIO), null, 'só segredo-errado conta');
  }
  cofre.trancar();
});

test('só segredo-errado conta no freio (e conta uma vez só)', async () => {
  const erro = Object.assign(new Error('x'), { name: 'ErroCofre', codigo: 'segredo-errado' });
  const falsoCofre = { estaAberto: () => true, tipoDoPin: () => 'pin6', trancar: () => {}, trocarPin: async () => { throw erro; } };
  const { trocar } = await montar({ cofreUsado: falsoCofre, abrir: false });
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  assert.equal((await trocar.enviarConfirmacao(PIN_NOVO)).motivo, 'incorreto');
  assert.equal(JSON.parse(falso.getItem(CHAVE_FREIO)).erros, 1);
  cofre.trancar();
});

// ---------- Uma só chamada ----------

test('clique duplo e Enter repetido fazem UMA só chamada a trocarPin; durante a gravação o fluxo está ocupado', async () => {
  const { trocar, chamadas } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  const a = trocar.enviarConfirmacao(PIN_NOVO);
  assert.equal(trocar.estaOcupado(), true);
  const b = await trocar.enviarConfirmacao(PIN_NOVO);
  const c = await trocar.tentarDeNovo();
  assert.deepEqual(b, { ok: false, motivo: 'ocupado' });
  assert.deepEqual(c, { ok: false, motivo: 'ocupado' });
  assert.equal(trocar.voltar(), null, 'Voltar durante "Aguarde..." não faz nada');
  assert.equal((await a).ok, true);
  assert.equal(chamadas.trocar, 1);
  cofre.trancar();
});

// ---------- Estado do cofre depois da troca ----------

test('cofre trancou no meio: o PIN novo VALEU, mas a tela vai ao PIN com "PIN trocado. Entre com o PIN novo."', async () => {
  const { entrada, trocar } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  const p = trocar.enviarConfirmacao(PIN_NOVO);
  cofre.trancar(); // o tempo (ou outra aba) trancou durante o "Aguarde..."
  const r = await p;
  assert.deepEqual(r, { ok: true, trancou: true });
  assert.equal(cofre.estaAberto(), false, 'nunca fica aberto por trás');
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'pin-trocado-trancou');
  assert.equal(TEXTOS_TROCAR_PIN.sucessoTrancou, 'PIN trocado. Entre com o PIN novo.');
  await assert.rejects(() => cofre.abrirComPin(PIN), { codigo: 'segredo-errado' });
  await cofre.abrirComPin(PIN_NOVO);
  cofre.trancar();
});

test('aba defasada (outra aba só gravou dados): o PIN novo valeu, o cofre tranca e a tela vai ao PIN com a faixa', async () => {
  // Uma SEGUNDA cópia do módulo do cofre faz o papel da outra aba (estado próprio, mesmo disco).
  const outraAba = await import('../app/js/terapia/cofre.js?aba-defasada');
  outraAba.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
  const { entrada, trocar } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  await outraAba.abrirComPin(PIN);
  await outraAba.gravarDados({ nota: 'escrito na outra aba' });
  outraAba.trancar();
  const r = await trocar.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: true, trancou: true });
  assert.equal(cofre.estaAberto(), false, 'nunca mostra terapia aberta por trás');
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'pin-trocado-trancou');
  await cofre.abrirComPin(PIN_NOVO);
  assert.equal((await cofre.lerDados()).nota, 'escrito na outra aba', 'o que a outra aba escreveu não foi sobrescrito');
  cofre.trancar();
});

test('ela escondeu o app durante "Aguarde...": a troca termina, o PIN novo vale e a terapia tranca', async () => {
  const { entrada, trocar } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  const p = trocar.enviarConfirmacao(PIN_NOVO);
  assert.equal(trocar.aoEsconder(), 'ocupado');
  const r = await p;
  assert.deepEqual(r, { ok: true, trancou: true });
  assert.equal(cofre.estaAberto(), false);
  assert.equal(entrada.obterRecado(), 'pin-trocado-trancou');
  await cofre.abrirComPin(PIN_NOVO);
  cofre.trancar();
});

test('a entrada trancada pelo tempo no meio da gravação também mostra a tela do PIN com a faixa', async () => {
  const { entrada, trocar, rel } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  const p = trocar.enviarConfirmacao(PIN_NOVO);
  await entrada.afastar(); // sai da tela (a chave fica) e o fluxo está gravando
  const r = await p;
  assert.equal(r.trancou, true);
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'pin-trocado-trancou');
  void rel;
  cofre.trancar();
});

test('cofre já trancado antes de gravar: nada é gravado e a terapia não fica aberta', async () => {
  const { trocar, chamadas } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  cofre.trancar();
  const r = await trocar.enviarConfirmacao(PIN_NOVO);
  assert.deepEqual(r, { ok: false, motivo: 'trancada' });
  assert.equal(chamadas.trocar, 0);
  assert.equal(cofre.estaAberto(), false);
  assert.equal(trocar.obterPasso(), 'nenhum');
  assert.deepEqual(trocar.iniciar(), { ok: false, motivo: 'trancada' });
});

test('se avisar a terapia lançar erro, não dizemos "falha": o PIN novo valeu e o cofre tranca', async () => {
  const { freio } = await montar();
  const trocar = criarFluxoTrocarPin({ cofre, freio, aoGravar: () => { throw new Error('boom'); } });
  const r = await ateGravar(trocar);
  assert.deepEqual(r, { ok: true, trancou: true });
  assert.equal(cofre.estaAberto(), false);
  await cofre.abrirComPin(PIN_NOVO);
  cofre.trancar();
});

// ---------- Tipo da fechadura ----------

test('fechadura que não é pin6: mensagem fixa "agora", nada é gravado e nenhum passo funciona', async () => {
  const falsoCofre = { estaAberto: () => true, tipoDoPin: () => 'senha', trancar: () => {}, trocarPin: async () => { throw new Error('não deveria gravar'); } };
  const { trocar } = await montar({ cofreUsado: falsoCofre, abrir: false });
  const antes = falso.getItem('minhaRotina:terapia');
  assert.deepEqual(trocar.iniciar(), { ok: true });
  assert.equal(trocar.obterPasso(), 'indisponivel');
  assert.deepEqual(trocar.enviarAtual(PIN), { ok: false, motivo: 'passo' });
  assert.deepEqual(await trocar.enviarConfirmacao(PIN), { ok: false, motivo: 'passo' });
  assert.equal(falso.getItem('minhaRotina:terapia'), antes);
  assert.equal(TEXTOS_TROCAR_PIN.indisponivel, 'Não foi possível trocar o PIN agora.');
  assert.equal(trocar.voltar(), 'origem');
  // Se nem der para saber o tipo (cofre quebrado), é o mesmo.
  const quebrado = { ...falsoCofre, tipoDoPin: () => { throw new Error('quebrado'); } };
  const { trocar: t2 } = await montar({ cofreUsado: quebrado, abrir: false });
  t2.iniciar();
  assert.equal(t2.obterPasso(), 'indisponivel');
  cofre.trancar();
});

// ---------- Voltar, Esc e esconder o app ----------

test('Voltar recua um passo e descarta o que ficou para trás; do passo 1 sai para a terapia aberta', async () => {
  const { trocar } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  assert.equal(trocar.voltar(), 'novo');       // confirmar -> PIN novo (descarta o PIN novo)
  assert.deepEqual(await trocar.enviarConfirmacao(PIN_NOVO), { ok: false, motivo: 'passo' });
  trocar.enviarNovo(PIN_NOVO);
  trocar.voltar();                              // confirmar -> novo
  assert.equal(trocar.voltar(), 'atual');       // novo -> atual (descarta PIN novo E atual)
  assert.deepEqual(trocar.enviarNovo(OUTRO), { ok: false, motivo: 'passo' });
  assert.equal(trocar.voltar(), 'origem');      // atual -> terapia aberta
  assert.equal(trocar.estaAtivo(), false);
  cofre.trancar();
});

test('esconder o app (ou trocar de aba) fora da gravação descarta tudo', async () => {
  const { trocar, chamadas } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  assert.equal(trocar.aoEsconder(), 'descartou');
  assert.equal(trocar.estaAtivo(), false);
  assert.deepEqual(await trocar.enviarConfirmacao(PIN_NOVO), { ok: false, motivo: 'passo' });
  assert.equal(chamadas.trocar, 0);
  cofre.trancar();
});

// ---------- Cópia antiga ----------

test('uma cópia baixada ANTES da troca continua restaurando com o código (e cria PIN novo, como sempre)', async () => {
  const { trocar } = await montar();
  const copia = JSON.parse(JSON.stringify(copiaMod.montarCopiaDaTerapia('2026-12-19')));
  await ateGravar(trocar);
  cofre.trancar();
  falso.memoria.clear(); // outro aparelho
  await cofre.restaurarCopia(copia, CODIGO, OUTRO);
  assert.equal((await cofre.lerDados()).nota, DADOS.nota);
  cofre.trancar();
  await cofre.abrirComPin(OUTRO);
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN_NOVO), { codigo: 'segredo-errado' });
});

test('cofre trancado antes de gravar: a entrada mostra o recado "pin-nao-trocado" (não "trancada-sem-salvar")', async () => {
  const { entrada, trocar } = await montar();
  trocar.iniciar(); trocar.enviarAtual(PIN); trocar.enviarNovo(PIN_NOVO);
  cofre.trancar();
  const r = await trocar.enviarConfirmacao(PIN_NOVO);
  assert.equal(r.motivo, 'trancada');
  entrada.aposTrocarNaoGravou(); // o que a tela faz
  assert.equal(entrada.obterEstado(), 'trancada');
  assert.equal(entrada.obterRecado(), 'pin-nao-trocado');
  const { MENSAGENS_ENTRAR } = await import('../app/js/terapia/fluxo-entrar.js');
  assert.equal(MENSAGENS_ENTRAR['pin-nao-trocado'], 'A terapia foi trancada antes de trocar o PIN. Seu PIN continua o mesmo. Digite-o para entrar.');
  await cofre.abrirComPin(PIN); // o PIN antigo continua valendo
  cofre.trancar();
});

// ---------- QA (passada do qa, PR 74) ----------

test('QA: app escondido durante "Aguarde..." com PIN atual ERRADO: conta no freio, nada muda e volta à terapia aberta (sem recado pendente)', async () => {
  const { trocar } = await montar();
  const antes = falso.getItem('minhaRotina:terapia');
  trocar.iniciar(); trocar.enviarAtual(OUTRO); trocar.enviarNovo(PIN_NOVO);
  const p = trocar.enviarConfirmacao(PIN_NOVO);
  assert.equal(trocar.aoEsconder(), 'ocupado');
  const r = await p;
  assert.deepEqual(r, { ok: false, motivo: 'escondido' }, 'volta à terapia aberta, não ao passo 1');
  assert.equal(JSON.parse(falso.getItem(CHAVE_FREIO)).erros, 1, 'o erro conta no freio mesmo assim');
  assert.equal(trocar.obterPasso(), 'nenhum');
  assert.equal(trocar.estaAtivo(), false);
  assert.equal(falso.getItem('minhaRotina:terapia'), antes, 'nada foi gravado');
  assert.equal(cofre.estaAberto(), true);
  cofre.trancar();
  await cofre.abrirComPin(PIN); // o PIN antigo continua valendo
  cofre.trancar();
});
