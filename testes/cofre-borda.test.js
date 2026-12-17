// Testes de borda do cofre da terapia (E2-F1-H1), feitos pelo qa na revisão do PR.
// Foco: o que os outros testes não cobrem (texto grande, acentos, emoji, localStorage
// falhando, byte a byte no envelope, PIN errado várias vezes). Dados fictícios.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { gerarCodigo } = await import('../app/js/terapia/recuperacao.js');

const PIN = '482916';

function limpar() {
  falso.memoria.clear();
  falso.falharAoGravar = false;
  cofre.trancar();
  cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
}

async function novo(dados = {}) {
  const codigo = gerarCodigo();
  await cofre.criarCofre({ pin: PIN, codigo, dados });
  return codigo;
}

async function falhaCom(fn, codigo) {
  await assert.rejects(fn, (e) => e.name === 'ErroCofre' && e.codigo === codigo);
}

test('dados vazios: ida e volta devolve objeto vazio', async () => {
  limpar();
  await novo({});
  cofre.trancar();
  await cofre.abrirComPin(PIN);
  assert.deepEqual(await cofre.lerDados(), {});
});

test('emoji, acentos NFC e NFD e quebras de linha voltam idênticos', async () => {
  limpar();
  const texto = 'Sessão 😀 café (NFC) cafe\u0301 (NFD)\n\tlinha\u2028 \ud83d\udc4d';
  await novo({ nota: texto });
  cofre.trancar();
  await cofre.abrirComPin(PIN);
  const lido = await cofre.lerDados();
  assert.equal(lido.nota, texto); // sem normalizar os DADOS (só o PIN é normalizado)
});

test('surrogate solto no texto não é trocado em silêncio', async () => {
  limpar();
  const texto = 'a\ud800b';
  await novo({ nota: texto });
  cofre.trancar();
  await cofre.abrirComPin(PIN);
  assert.equal((await cofre.lerDados()).nota, texto);
});

test('texto de 1,0 MB faz ida e volta; texto de 1,5 MB é recusado inteiro (limite de 2 MB do envelope)', async () => {
  limpar();
  await novo({ nota: 'x'.repeat(100) });
  const antes = falso.getItem(TERAPIA);
  const grande = 'ç'.repeat(500 * 1024); // ~1 MB em UTF-8
  await cofre.gravarDados({ nota: grande });
  cofre.trancar();
  await cofre.abrirComPin(PIN);
  assert.equal((await cofre.lerDados()).nota.length, grande.length);

  const bom = falso.getItem(TERAPIA);
  assert.notEqual(bom, antes);
  // 1,5 MB de texto vira mais de 2 MB em base64: recusa e mantém o anterior.
  await falhaCom(() => cofre.gravarDados({ nota: 'y'.repeat(1.5 * 1024 * 1024) }), 'dados-grandes');
  assert.equal(falso.getItem(TERAPIA), bom);
  assert.equal((await cofre.lerDados()).nota.length, grande.length);
});

test('envelope maior que 2 MB já guardado é tratado como quebrado e preservado', async () => {
  limpar();
  falso.memoria.set(TERAPIA, 'a'.repeat(2 * 1024 * 1024 + 1));
  assert.equal(cofre.estadoDoCofre(), 'quebrado');
  await falhaCom(() => cofre.abrirComPin(PIN), 'cofre-quebrado');
  assert.equal(falso.getItem(TERAPIA).length, 2 * 1024 * 1024 + 1);
});

test('mutação byte a byte: trocar qualquer campo base64 do envelope impede abrir (nunca abre com dado errado)', async () => {
  limpar();
  const codigo = await novo({ nota: 'segredo ficticio' });
  cofre.trancar();
  const original = falso.getItem(TERAPIA);
  const env = JSON.parse(original);
  const caminhos = [
    ['pin', 'sal'], ['pin', 'iv'], ['pin', 'chaveEmbrulhada'],
    ['recuperacao', 'sal'], ['recuperacao', 'iv'], ['recuperacao', 'chaveEmbrulhada'],
    ['dados', 'iv'], ['dados', 'texto'],
  ];
  for (const [a, b] of caminhos) {
    const copia = JSON.parse(original);
    const bytes = Buffer.from(copia[a][b], 'base64');
    bytes[0] ^= 0x01; // vira um bit do primeiro byte
    copia[a][b] = bytes.toString('base64');
    falso.memoria.set(TERAPIA, JSON.stringify(copia));
    // A fechadura mexida nunca abre; se o campo é dos dados, nenhuma abre.
    const falhaPin = a === 'pin' || a === 'dados';
    const falhaCod = a === 'recuperacao' || a === 'dados';
    const tenta = async (fn) => { try { await fn(); return true; } catch (e) { assert.equal(e.name, 'ErroCofre'); return false; } };
    assert.equal(await tenta(() => cofre.abrirComPin(PIN)), !falhaPin, `${a}.${b} com PIN`);
    cofre.trancar();
    assert.equal(await tenta(() => cofre.abrirComCodigo(codigo)), !falhaCod, `${a}.${b} com código`);
    cofre.trancar();
  }
  // Campos extras ou faltando são recusados.
  const extra = { ...env, intruso: 1 };
  falso.memoria.set(TERAPIA, JSON.stringify(extra));
  assert.equal(cofre.estadoDoCofre(), 'quebrado');
  const sem = { ...env };
  delete sem.versao;
  falso.memoria.set(TERAPIA, JSON.stringify(sem));
  assert.equal(cofre.estadoDoCofre(), 'quebrado');
});

test('mudar a versão, o tipo do PIN ou as iterações do envelope é recusado', async () => {
  limpar();
  await novo({});
  cofre.trancar();
  const original = JSON.parse(falso.getItem(TERAPIA));
  const variacoes = [
    (e) => { e.versao = 2; },
    (e) => { e.pin.tipo = 'outro'; },
    (e) => { e.pin.iteracoes = 499; },
    (e) => { e.recuperacao.iteracoes = 2000001; },
    (e) => { e.pin.iteracoes = '1000'; },
    (e) => { e.pin.iteracoes = 1000.5; },
    (e) => { e.dados.texto = ''; },
  ];
  for (const mexer of variacoes) {
    const e = structuredClone(original);
    mexer(e);
    falso.memoria.set(TERAPIA, JSON.stringify(e));
    assert.equal(cofre.estadoDoCofre(), 'quebrado');
    await falhaCom(() => cofre.abrirComPin(PIN), 'cofre-quebrado');
  }
});

test('PIN errado 10 vezes seguidas: sempre falha igual, cofre continua trancado e o certo ainda abre', async () => {
  limpar();
  await novo({ nota: 'ok' });
  cofre.trancar();
  const antes = falso.getItem(TERAPIA);
  for (let i = 0; i < 10; i++) {
    await falhaCom(() => cofre.abrirComPin(String(100000 + i)), 'segredo-errado');
    assert.equal(cofre.estaAberto(), false);
  }
  assert.equal(falso.getItem(TERAPIA), antes); // nada foi regravado
  await cofre.abrirComPin(PIN);
  assert.equal((await cofre.lerDados()).nota, 'ok');
});

test('trocar o PIN e depois abrir com o código: dados intactos; PIN antigo não abre mais', async () => {
  limpar();
  const codigo = await novo({ nota: 'dado' });
  await cofre.trocarPin(PIN, '135790');
  cofre.trancar();
  await cofre.abrirComCodigo(codigo);
  assert.equal((await cofre.lerDados()).nota, 'dado');
  cofre.trancar();
  await falhaCom(() => cofre.abrirComPin(PIN), 'segredo-errado');
  await cofre.abrirComPin('135790');
});

test('localStorage falhando em toda gravação: gravarDados e trocarPin recusam e o anterior continua abrindo', async () => {
  limpar();
  await novo({ nota: 'antes' });
  const guardado = falso.getItem(TERAPIA);
  falso.falharAoGravar = true;
  await falhaCom(() => cofre.gravarDados({ nota: 'depois' }), 'falha-gravar');
  await falhaCom(() => cofre.trocarPin(PIN, '111222'), 'falha-gravar');
  falso.falharAoGravar = false;
  assert.equal(falso.getItem(TERAPIA), guardado);
  cofre.trancar();
  await cofre.abrirComPin(PIN); // o PIN antigo segue valendo
  assert.equal((await cofre.lerDados()).nota, 'antes');
});

test('criarCofre com localStorage cheio: erro fixo e nada fica guardado', async () => {
  limpar();
  falso.falharAoGravar = true;
  await falhaCom(() => cofre.criarCofre({ pin: PIN, codigo: gerarCodigo(), dados: {} }), 'falha-gravar');
  falso.falharAoGravar = false;
  assert.equal(falso.getItem(TERAPIA), null);
  assert.equal(cofre.estadoDoCofre(), 'nenhum');
});

test('cofre quebrado e armazenamento cheio: não apaga o original nem lança erro de armazenamento', async () => {
  limpar();
  falso.memoria.set(TERAPIA, '{quebrado');
  falso.falharAoGravar = true; // a cópia de segurança não cabe
  await falhaCom(() => cofre.abrirComPin(PIN), 'cofre-quebrado');
  assert.equal(falso.getItem(TERAPIA), '{quebrado');
  falso.falharAoGravar = false;
});

test('criarCofre não sobrescreve cofre quebrado', async () => {
  limpar();
  falso.memoria.set(TERAPIA, '[]');
  await falhaCom(() => cofre.criarCofre({ pin: PIN, codigo: gerarCodigo(), dados: {} }), 'cofre-quebrado');
  assert.equal(falso.getItem(TERAPIA), '[]');
});

test('dados com referência circular ou BigInt: recusa sem gravar nada e sem trancar', async () => {
  limpar();
  await novo({ nota: 'a' });
  const guardado = falso.getItem(TERAPIA);
  const circ = {};
  circ.eu = circ;
  await assert.rejects(() => cofre.gravarDados(circ));
  await assert.rejects(() => cofre.gravarDados({ n: 1n }));
  assert.equal(falso.getItem(TERAPIA), guardado);
  assert.equal(cofre.estaAberto(), true);
});

test('IV de dados nunca se repete em 30 gravações seguidas', async () => {
  limpar();
  await novo({});
  const ivs = new Set();
  for (let i = 0; i < 30; i++) {
    await cofre.gravarDados({ i });
    ivs.add(JSON.parse(falso.getItem(TERAPIA)).dados.iv);
  }
  assert.equal(ivs.size, 30);
});

test('gravações concorrentes de dados: uma vence, a outra recebe conflito, e o cofre abre', async () => {
  limpar();
  await novo({ n: 0 });
  const r = await Promise.allSettled([cofre.gravarDados({ n: 1 }), cofre.gravarDados({ n: 2 })]);
  assert.equal(r.filter((x) => x.status === 'fulfilled').length >= 1, true);
  for (const x of r) {
    if (x.status === 'rejected') assert.equal(x.reason.codigo, 'conflito-gravacao');
  }
  cofre.trancar();
  await cofre.abrirComPin(PIN);
  assert.ok([1, 2].includes((await cofre.lerDados()).n));
});
