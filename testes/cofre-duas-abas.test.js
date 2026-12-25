// E2-F2-H6: "guardar a terapia só se o cofre ainda é o mesmo".
// Simulamos DUAS ABAS: duas cópias do mesmo módulo (o "?aba=B" cria outra instância, com memória
// própria) sobre o MESMO localStorage falso. Para "mudou durante a espera": chamamos a operação SEM
// await, mexemos no armazenamento na linha seguinte (ela já parou no primeiro await) e só então
// esperamos a promessa. É determinístico, sem relógio. Dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const A = await import('../app/js/terapia/cofre.js'); // aba A (a mesma que o resto do app usa)
const B = await import('../app/js/terapia/cofre.js?aba=B'); // aba B
const copiaMod = await import('../app/js/terapia/copia.js');
const { criarFluxoCopia } = await import('../app/js/terapia/fluxo-copia.js');
const { criarFreio } = await import('../app/js/terapia/freio.js');
const { criarRelogioFalso } = await import('./auxiliar-tempo.js');
const { LIMITES, LIMITES_REAIS } = await import('../app/js/terapia/cripto.js');
const { readFileSync } = await import('node:fs');

const RAPIDO = { padrao: 1000, minimo: 500 };
A.definirIteracoesSoParaTestes(RAPIDO);
const PIN = '482916';
const PIN2 = '905817';
const CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXY2';
const CODIGO2 = 'ZZZZZZZZZZZZZZZZZZZZZZZZ';
const SEGREDO = { nota: 'Falei da viagem e do medo do exame' };

function zerar() {
  falso.memoria.clear();
  falso.falharAoGravar = false;
  A.trancar();
  B.trancar();
  A.definirIteracoesSoParaTestes(RAPIDO);
}
// Cria o cofre pela aba A e abre a aba B também. Devolve o texto do envelope.
async function duasAbertas(dados = SEGREDO) {
  zerar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados });
  await B.abrirComPin(PIN);
  assert.ok(A.estaAberto() && B.estaAberto());
  return falso.getItem(TERAPIA);
}
// Texto de OUTRO cofre (para simular "trocaram o cofre por outro").
async function textoDeOutroCofre() {
  zerar();
  await A.criarCofre({ pin: PIN2, codigo: CODIGO2, dados: { nota: 'outro cofre' } });
  const t = falso.getItem(TERAPIA);
  zerar();
  return t;
}
const codigoDoErro = (c) => (e) => e && e.name === 'ErroCofre' && e.codigo === c;

test('1. A apaga e cria cofre novo; B não grava, fecha, e o disco fica igual ao de A', async () => {
  await duasAbertas();
  A.trancar();
  falso.memoria.clear(); // apagou
  await A.criarCofre({ pin: PIN2, codigo: CODIGO2, dados: { nota: 'nova de A' } });
  const discoDeA = falso.getItem(TERAPIA);
  await assert.rejects(() => B.gravarDados({ nota: 'de B' }), codigoDoErro('cofre-mudou'));
  assert.equal(B.estaAberto(), false);
  assert.equal(falso.getItem(TERAPIA), discoDeA);
  assert.deepEqual(await A.lerDados(), { nota: 'nova de A' });
  zerar();
});

test('2. A troca o PIN ou o código: B recusa gravar e ler (cofre-mudou)', async () => {
  await duasAbertas();
  await A.trocarPin(PIN, PIN2);
  await assert.rejects(() => B.gravarDados({ x: 1 }), codigoDoErro('cofre-mudou'));
  assert.equal(B.estaAberto(), false);
  await B.abrirComPin(PIN2);
  await A.trocarPin(PIN2, PIN);
  await assert.rejects(() => B.lerDados(), codigoDoErro('cofre-mudou'));
  assert.equal(B.estaAberto(), false);
  // trocar o código (feito pela aba B, A é a antiga)
  await B.abrirComPin(PIN);
  await B.trocarCodigo(PIN, CODIGO2);
  await assert.rejects(() => A.gravarDados({ x: 1 }), codigoDoErro('cofre-mudou'));
  assert.equal(A.estaAberto(), false);
  zerar();
});

test('3. só os dados mudaram: conflito-gravacao sem trancar; ler atualiza; gravar de novo passa', async () => {
  await duasAbertas();
  await A.gravarDados({ nota: 'de A' });
  await assert.rejects(() => B.gravarDados({ nota: 'de B' }), codigoDoErro('conflito-gravacao'));
  assert.equal(B.estaAberto(), true);
  assert.deepEqual(await B.lerDados(), { nota: 'de A' }, 'a gravação de A não foi apagada');
  await B.gravarDados({ nota: 'de B' });
  assert.deepEqual(await B.lerDados(), { nota: 'de B' });
  // agora A é a defasada
  await assert.rejects(() => A.gravarDados({ nota: 'A de novo' }), codigoDoErro('conflito-gravacao'));
  assert.deepEqual(await A.lerDados(), { nota: 'de B' });
  zerar();
});

test('4. abrir com PIN ou código: disco trocado ou apagado durante a espera não abre', async () => {
  const outro = await textoDeOutroCofre();
  for (const [abrir, nome] of [[() => B.abrirComPin(PIN), 'pin'], [() => B.abrirComCodigo(CODIGO), 'codigo']]) {
    for (const mexer of [() => falso.setItem(TERAPIA, outro), () => falso.memoria.delete(TERAPIA)]) {
      zerar();
      await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
      A.trancar();
      const promessa = abrir(); // parou na espera da derivação
      mexer(); // a outra aba mexeu
      await assert.rejects(promessa, codigoDoErro('cofre-mudou'), nome);
      assert.equal(B.estaAberto(), false, nome);
    }
  }
  zerar();
});

test('5. gravarDados: disco trocado durante a espera do cifrar -> cofre-mudou e o disco fica intacto', async () => {
  const outro = await textoDeOutroCofre();
  await duasAbertas();
  const promessa = B.gravarDados({ nota: 'de B' });
  falso.setItem(TERAPIA, outro);
  await assert.rejects(promessa, codigoDoErro('cofre-mudou'));
  assert.equal(falso.getItem(TERAPIA), outro);
  assert.equal(B.estaAberto(), false);
  zerar();
});

test('6. baixar (lerEnvelopeParaCopia): outro tranca e recusa; só dados entrega o envelope novo', async () => {
  const outro = await textoDeOutroCofre();
  await duasAbertas();
  await A.gravarDados({ nota: 'de A' });
  const env = B.lerEnvelopeParaCopia();
  assert.equal(JSON.stringify(env), falso.getItem(TERAPIA), 'a cópia sai com o texto mais novo');
  // baixar NÃO faz B conhecer o texto novo: gravar ainda dá conflito, e só passa depois de ler
  await assert.rejects(() => B.gravarDados({ nota: 'de B' }), codigoDoErro('conflito-gravacao'));
  assert.deepEqual(await B.lerDados(), { nota: 'de A' });
  await B.gravarDados({ nota: 'de B' });
  falso.setItem(TERAPIA, outro);
  assert.throws(() => B.lerEnvelopeParaCopia(), codigoDoErro('cofre-mudou'));
  assert.equal(B.estaAberto(), false);
  assert.throws(() => B.lerEnvelopeParaCopia(), codigoDoErro('cofre-trancado'));
  zerar();
});

test('7. trocarCodigo e trocarPin na própria aba: ela continua gravando e lendo', async () => {
  zerar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
  await A.trocarCodigo(PIN, CODIGO2);
  await A.gravarDados({ nota: 'depois do código' });
  assert.deepEqual(await A.lerDados(), { nota: 'depois do código' });
  await A.trocarPin(PIN, PIN2);
  await A.gravarDados({ nota: 'depois do PIN' });
  assert.deepEqual(await A.lerDados(), { nota: 'depois do PIN' });
  await A.redefinirPinComCodigo(CODIGO2, PIN);
  await A.gravarDados({ nota: 'depois do esqueci' });
  assert.deepEqual(await A.lerDados(), { nota: 'depois do esqueci' });
  zerar();
});

test('8. criarCofre: só resto -> cofre-resto; com envelope -> cofre-ja-existe; só freio -> cria', async () => {
  zerar();
  falso.setItem('minhaRotina:terapia-quebrada', 'lixo');
  await assert.rejects(() => A.criarCofre({ pin: PIN, codigo: CODIGO }), codigoDoErro('cofre-resto'));
  zerar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO });
  A.trancar();
  await assert.rejects(() => A.criarCofre({ pin: PIN2, codigo: CODIGO2 }), codigoDoErro('cofre-ja-existe'));
  zerar();
  falso.setItem('minhaRotina:terapia-freio', '{"erros":1,"libera":0}');
  await A.criarCofre({ pin: PIN, codigo: CODIGO });
  assert.ok(A.estaAberto());
  zerar();
});

// Faz uma cópia da terapia (texto do arquivo) e deixa o aparelho vazio e trancado.
async function fazerCopiaEDeixarVazio() {
  zerar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
  const copia = JSON.parse(JSON.stringify(copiaMod.montarCopiaDaTerapia('2026-12-19')));
  A.trancar();
  zerar();
  return copia;
}
const tudoNoStorage = () => [...falso.memoria.entries()].flat().join('\n');

test('9. restaurar por cima de cofre bom e de quebrado: nada do envelope antigo fica no storage', async () => {
  const copia = await fazerCopiaEDeixarVazio();
  // cofre bom, com segredo próprio, e a cópia quebrada + freio de antes
  await A.criarCofre({ pin: PIN2, codigo: CODIGO2, dados: { nota: 'ANTIGO-SECRETO' } });
  const antigo = falso.getItem(TERAPIA);
  const envAntigo = JSON.parse(antigo);
  A.trancar();
  falso.setItem('minhaRotina:terapia-quebrada', 'resto-quebrado');
  falso.setItem('minhaRotina:terapia-freio', '{"erros":2,"libera":0}');
  await A.restaurarCopia(copia, CODIGO, PIN);
  const tudo = tudoNoStorage();
  assert.ok(!tudo.includes(antigo), 'texto do envelope antigo');
  assert.ok(!tudo.includes(envAntigo.pin.chaveEmbrulhada) && !tudo.includes(envAntigo.recuperacao.chaveEmbrulhada));
  assert.ok(!tudo.includes(envAntigo.dados.texto));
  assert.equal(falso.getItem('minhaRotina:terapia-quebrada'), null);
  assert.equal(falso.getItem('minhaRotina:terapia-freio'), null);
  assert.deepEqual(await A.lerDados(), SEGREDO);
  A.trancar();

  // cofre quebrado: o texto ilegível e a cópia dele somem
  falso.setItem(TERAPIA, '{"lixo":"TEXTO-ILEGIVEL"}');
  assert.equal(A.estadoDoCofre(), 'quebrado'); // isto cria a cópia 'terapia-quebrada'
  assert.ok(tudoNoStorage().includes('TEXTO-ILEGIVEL'));
  await A.restaurarCopia(copia, CODIGO, PIN);
  assert.ok(!tudoNoStorage().includes('TEXTO-ILEGIVEL'));
  assert.equal(falso.getItem('minhaRotina:terapia-quebrada'), null);

  // o removeItem da cópia quebrada falha na 1a vez: tenta de novo
  A.trancar();
  falso.setItem(TERAPIA, '{"lixo":"OUTRO-ILEGIVEL"}');
  A.estadoDoCofre();
  const remover = falso.removeItem;
  let falhou = 0;
  falso.removeItem = (k) => { if (k === 'minhaRotina:terapia-quebrada' && falhou++ === 0) throw new Error('x'); return remover(k); };
  try {
    await A.restaurarCopia(copia, CODIGO, PIN);
  } finally { falso.removeItem = remover; }
  assert.equal(falhou, 2, 'tentou duas vezes');
  assert.equal(falso.getItem('minhaRotina:terapia-quebrada'), null);
  zerar();
});

test('9b. restaurar que falha: o antigo fica intacto e o cofre trancado', async () => {
  const copia = await fazerCopiaEDeixarVazio();
  await A.criarCofre({ pin: PIN2, codigo: CODIGO2, dados: { nota: 'antigo' } });
  const antigo = falso.getItem(TERAPIA);
  A.trancar();
  falso.falharAoGravar = true;
  await assert.rejects(() => A.restaurarCopia(copia, CODIGO, PIN), codigoDoErro('falha-gravar'));
  falso.falharAoGravar = false;
  assert.equal(falso.getItem(TERAPIA), antigo);
  assert.equal(A.estaAberto(), false);
  // outra aba mexeu durante a espera: conflito, o que ela gravou fica
  const outro = await textoDeOutroCofre();
  await A.criarCofre({ pin: PIN2, codigo: CODIGO2, dados: { nota: 'antigo' } });
  A.trancar();
  const promessa = A.restaurarCopia(copia, CODIGO, PIN);
  falso.setItem(TERAPIA, outro);
  await assert.rejects(promessa, codigoDoErro('conflito-gravacao'));
  assert.equal(falso.getItem(TERAPIA), outro);
  assert.equal(A.estaAberto(), false);
  zerar();
});

test('10. gravarDados com setItem falhando: falha-gravar, antigo intacto, o próximo gravar funciona', async () => {
  zerar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
  const antes = falso.getItem(TERAPIA);
  falso.falharAoGravar = true;
  await assert.rejects(() => A.gravarDados({ nota: 'nova' }), codigoDoErro('falha-gravar'));
  falso.falharAoGravar = false;
  assert.equal(falso.getItem(TERAPIA), antes);
  assert.ok(A.estaAberto());
  await A.gravarDados({ nota: 'nova' }); // a aba não se confundiu: continua sabendo o texto certo
  assert.deepEqual(await A.lerDados(), { nota: 'nova' });
  zerar();
});

test('11. cofre feito com número velho de voltas abre depois de subir o padrão; trocar o PIN sobe a fechadura', async () => {
  zerar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
  assert.equal(JSON.parse(falso.getItem(TERAPIA)).pin.iteracoes, 1000);
  A.trancar();
  A.definirIteracoesSoParaTestes({ padrao: 2000, minimo: 500 });
  await A.abrirComPin(PIN);
  await A.trocarPin(PIN, PIN2);
  const env = JSON.parse(falso.getItem(TERAPIA));
  assert.equal(env.pin.iteracoes, 2000);
  assert.equal(env.recuperacao.iteracoes, 1000, 'a fechadura do código segue como era');
  A.trancar();
  await A.abrirComCodigo(CODIGO);
  // D79: padrão real 1.200.000 (medido no celular, E2-F2-H8); pisos por papel e teto não mudaram.
  assert.equal(LIMITES_REAIS.padrao, 1200000);
  assert.equal(LIMITES_REAIS.minimoPin, 300000);
  assert.equal(LIMITES_REAIS.minimoCodigo, 300000);
  assert.equal(LIMITES_REAIS.maximo, 2000000);
  assert.ok(LIMITES.maximo === 2000000);
  zerar();
});

test('12. fluxo-copia: aoGravar devolvendo { ok:false } vira "restaurada, entre com o PIN novo"', async () => {
  const copia = await fazerCopiaEDeixarVazio();
  const texto = JSON.stringify(copia);
  const arquivo = { size: texto.length, text: async () => texto };
  async function rodar(aoGravar) {
    zerar();
    const rel = criarRelogioFalso();
    const freio = criarFreio({ armazenamento: falso, agora: rel.agora });
    const fluxo = criarFluxoCopia({ cofre: A, freio, aoGravar, relogio: { agendar: rel.agendar, cancelar: rel.cancelar } });
    assert.deepEqual(fluxo.iniciar(), { ok: true });
    assert.deepEqual(await fluxo.escolherArquivo(arquivo), { ok: true });
    assert.equal((await fluxo.conferirCodigo(CODIGO)).ok, true);
    assert.deepEqual(fluxo.enviarPin(PIN2), { ok: true });
    return fluxo.enviarConfirmacao(PIN2);
  }
  const ruim = await rodar(() => { A.trancar(); return { ok: false, motivo: 'passo' }; });
  assert.equal(ruim.ok, true);
  assert.equal(ruim.escondeu, true);
  assert.equal(A.estaAberto(), false);
  assert.ok(falso.getItem(TERAPIA), 'a restauração gravou de verdade');
  for (const retorno of [undefined, { ok: true }]) {
    const r = await rodar(() => retorno);
    assert.equal(r.ok, true);
    assert.equal(r.escondeu, false);
    assert.equal(A.estaAberto(), true);
  }
  zerar();
});

test('13. mensagens do cofre nunca carregam texto da terapia; cofre.js não usa console nem a chave em disco', async () => {
  const erros = [];
  const pegar = async (f) => { try { await f(); } catch (e) { erros.push(e); } };
  await duasAbertas({ nota: 'SEGREDO-DA-TERAPIA' });
  await A.gravarDados({ nota: 'SEGREDO-DA-TERAPIA 2' });
  await pegar(() => B.gravarDados({ nota: 'SEGREDO-DA-TERAPIA 3' }));
  await A.trocarPin(PIN, PIN2);
  await pegar(() => B.gravarDados({ nota: 'SEGREDO-DA-TERAPIA 4' }));
  await pegar(() => B.lerDados());
  assert.ok(erros.length >= 2);
  for (const e of erros) assert.ok(!/SEGREDO|viagem/.test(e.message + e.codigo));
  // "jwk" solto e sem aspas casava, por acaso, com trechos do base64 aleatório do envelope (~5% das
  // rodadas): a chave extraída em JWK sempre apareceria como nome de campo, entre aspas ("jwk", "kty").
  assert.ok(!/SEGREDO-DA-TERAPIA|"chave"\s*:|"jwk"|"kty"/i.test(tudoNoStorage().replace(/"dados":\{[^}]*\}/, '')));
  const fonte = readFileSync(new URL('../app/js/terapia/cofre.js', import.meta.url), 'utf8')
    .split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
  assert.ok(!/console\s*\./.test(fonte));
  assert.ok(!/(setItem|sessionStorage)[^\n]*(aberto|chave\b)/.test(fonte.replace(/localStorage\.setItem\(CHAVE_TERAPIA[^\n]*/g, '')));
  zerar();
});

test('14. trocar PIN ou código com a aba defasada (outra só gravou dados): tranca, sem sobrescrever', async () => {
  await duasAbertas();
  await B.gravarDados({ nota: 'dado de B' });
  await A.trocarPin(PIN, PIN2); // A não conhecia o texto de B
  assert.equal(A.estaAberto(), false, 'A tranca em vez de adotar o texto novo');
  assert.deepEqual(JSON.parse(falso.getItem(TERAPIA)).pin.iteracoes, 1000);
  await A.abrirComPin(PIN2);
  assert.deepEqual(await A.lerDados(), { nota: 'dado de B' }, 'o dado de B continua no disco');
  // o mesmo com trocar o código
  await B.abrirComPin(PIN2);
  await B.gravarDados({ nota: 'de B de novo' });
  await A.trocarCodigo(PIN2, CODIGO2);
  assert.equal(A.estaAberto(), false);
  await A.abrirComPin(PIN2);
  assert.deepEqual(await A.lerDados(), { nota: 'de B de novo' });
  zerar();
});

test('15. dois gravarDados ao mesmo tempo na mesma aba: o segundo dá conflito, sem sobrescrever', async () => {
  zerar();
  await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
  const p1 = A.gravarDados({ nota: 'primeira' });
  const p2 = A.gravarDados({ nota: 'segunda' });
  const r = await Promise.allSettled([p1, p2]);
  assert.equal(r[0].status, 'fulfilled');
  assert.equal(r[1].status, 'rejected');
  assert.equal(r[1].reason.codigo, 'conflito-gravacao');
  assert.deepEqual(await A.lerDados(), { nota: 'primeira' });
  zerar();
});

test('16. fluxo-esqueci: aoGravar devolvendo { ok:false } vira "PIN novo gravado, entre com ele"', async () => {
  const { criarFluxoEsqueci } = await import('../app/js/terapia/fluxo-esqueci.js');
  async function rodar(aoGravar) {
    zerar();
    await A.criarCofre({ pin: PIN, codigo: CODIGO, dados: SEGREDO });
    A.trancar();
    const freio = criarFreio({ armazenamento: falso });
    const fluxo = criarFluxoEsqueci({ cofre: A, freio, aoGravar });
    assert.equal((await fluxo.conferirCodigo(CODIGO)).ok, true);
    assert.deepEqual(fluxo.enviarPin(PIN2), { ok: true });
    return fluxo.enviarConfirmacao(PIN2);
  }
  const ruim = await rodar(() => { A.trancar(); return { ok: false, motivo: 'passo' }; });
  assert.deepEqual(ruim, { ok: true, escondeu: true });
  assert.equal(A.estaAberto(), false);
  await A.abrirComPin(PIN2); // o PIN novo vale
  A.trancar();
  for (const retorno of [undefined, { ok: true }]) {
    const r = await rodar(() => retorno);
    assert.deepEqual(r, { ok: true, escondeu: false });
    assert.equal(A.estaAberto(), true);
  }
  zerar();
});
