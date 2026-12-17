// Testes do cofre da terapia (E2-F1-H1): criptografia, envelope, PIN, código e vazamentos.
// Rodam no Node 22 (WebCrypto em globalThis.crypto) com um localStorage falso.
// Para ficar rápido, usamos poucas iterações (definirIteracoesSoParaTestes); os testes
// de "faixa de iterações" e do padrão do app voltam aos valores reais.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA, BACKUP } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const cripto = await import('../app/js/terapia/cripto.js');
const { gerarCodigo } = await import('../app/js/terapia/recuperacao.js');

const RAPIDO = { padrao: 1000, minimo: 500 };
const REAL = { padrao: 600000, minimo: 300000 };
const PIN = '482916';
const TEXTO = 'Falei sobre a viagem de ontem e do medo do exame';

function limpar() {
  falso.memoria.clear();
  falso.falharAoGravar = false;
  cofre.trancar();
  cofre.definirIteracoesSoParaTestes(RAPIDO);
}

// Cria um cofre pronto e devolve o código.
async function novoCofre(dados = { nota: TEXTO }) {
  const codigo = gerarCodigo();
  await cofre.criarCofre({ pin: PIN, codigo, dados });
  return codigo;
}

const envelope = () => JSON.parse(falso.getItem(TERAPIA));

test('padrao do app: 600.000 iteracoes, piso 300.000, teto 2.000.000', () => {
  assert.equal(cripto.LIMITES.padrao, 600000);
  assert.equal(cripto.LIMITES.minimo, 300000);
  assert.equal(cripto.LIMITES.maximo, 2000000);
});

test('vetor PBKDF2-SHA-256 (RFC 7914): o WebCrypto do ambiente calcula certo', async () => {
  const m = await crypto.subtle.importKey('raw', new TextEncoder().encode('passwd'), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('salt'), iterations: 1 }, m, 256);
  assert.equal(Buffer.from(bits).toString('hex'),
    '55ac046e56e3089fec1691c22544b605f94185216dde0465e68b9d57c20dacbc');
});

test('vetor do formato: um leitor independente abre o envelope (PBKDF2 + AES-GCM + AAD)', async () => {
  limpar();
  await novoCofre();
  const env = envelope();
  const b = (t) => Buffer.from(t, 'base64');
  const aad = (papel) => new TextEncoder().encode(`minhaRotina:terapia:v1:${papel}`);
  const m = await crypto.subtle.importKey('raw', new TextEncoder().encode(PIN), 'PBKDF2', false, ['deriveKey']);
  const kek = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: b(env.pin.sal), iterations: env.pin.iteracoes },
    m, { name: 'AES-GCM', length: 256 }, false, ['unwrapKey']);
  const cd = await crypto.subtle.unwrapKey('raw', b(env.pin.chaveEmbrulhada), kek,
    { name: 'AES-GCM', iv: b(env.pin.iv), additionalData: aad('pin') },
    { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const claro = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b(env.dados.iv), additionalData: aad('dados') }, cd, b(env.dados.texto));
  assert.equal(JSON.parse(new TextDecoder().decode(claro)).nota, TEXTO);
});

test('ida e volta: grava, tranca e abre com PIN e com codigo', async () => {
  limpar();
  const codigo = await novoCofre();
  assert.deepEqual(await cofre.lerDados(), { nota: TEXTO });
  cofre.trancar();
  await assert.rejects(() => cofre.lerDados(), { codigo: 'cofre-trancado' });
  await cofre.abrirComPin(PIN);
  assert.equal((await cofre.lerDados()).nota, TEXTO);
  cofre.trancar();
  // o codigo vale com hifens, espacos e minusculas
  const bonito = codigo.toLowerCase().match(/.{1,4}/g).join(' - ');
  await cofre.abrirComCodigo(bonito);
  assert.equal((await cofre.lerDados()).nota, TEXTO);
});

test('envelope: campos conhecidos, tipo do PIN, sal 16, IV 12, AAD e sem segredos', async () => {
  limpar();
  await novoCofre();
  const env = envelope();
  assert.deepEqual(Object.keys(env).sort(), ['dados', 'pin', 'recuperacao', 'versao']);
  assert.equal(env.pin.tipo, 'pin6');
  assert.equal(env.recuperacao.tipo, undefined);
  assert.equal(Buffer.from(env.pin.sal, 'base64').length, 16);
  assert.equal(Buffer.from(env.pin.iv, 'base64').length, 12);
  assert.equal(Buffer.from(env.dados.iv, 'base64').length, 12);
  assert.notEqual(env.pin.sal, env.recuperacao.sal);
});

test('AAD errado falha: trocar as fechaduras de lugar nao abre', async () => {
  limpar();
  const codigo = await novoCofre();
  const env = envelope();
  // coloca a fechadura do PIN no papel da recuperacao
  const trocado = { ...env, recuperacao: { iteracoes: env.pin.iteracoes, sal: env.pin.sal, iv: env.pin.iv, chaveEmbrulhada: env.pin.chaveEmbrulhada } };
  falso.setItem(TERAPIA, JSON.stringify(trocado));
  await assert.rejects(() => cofre.abrirComCodigo(PIN), { codigo: 'segredo-errado' });
  // e direto no cripto: papel errado nao desembrulha
  await assert.rejects(() => cripto.desembrulhar(env.pin, PIN, 'recuperacao', false));
  const chave = await cripto.desembrulhar(env.pin, PIN, 'pin', false);
  await assert.rejects(async () => {
    const c = await cripto.cifrar(chave, 'x');
    // decifrar usa AAD 'dados'; um texto cifrado com outro AAD nao pode abrir
    const iv = Buffer.from(c.iv, 'base64');
    const outro = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: cripto.aad('pin') }, chave, new TextEncoder().encode('x'));
    await cripto.decifrar(chave, { iv: c.iv, texto: Buffer.from(outro).toString('base64') });
  });
  void codigo;
});

test('IV diferente a cada gravacao', async () => {
  limpar();
  await novoCofre();
  const ivs = new Set([envelope().dados.iv]);
  for (let i = 0; i < 5; i++) {
    await cofre.gravarDados({ nota: TEXTO }); // mesmo texto, de proposito
    ivs.add(envelope().dados.iv);
  }
  assert.equal(ivs.size, 6);
});

test('PIN errado falha, codigo errado falha, e nada muda', async () => {
  limpar();
  await novoCofre();
  cofre.trancar();
  const antes = falso.getItem(TERAPIA);
  await assert.rejects(() => cofre.abrirComPin('000000'), { codigo: 'segredo-errado' });
  await assert.rejects(() => cofre.abrirComCodigo(gerarCodigo()), { codigo: 'segredo-errado' });
  assert.equal(cofre.estaAberto(), false);
  assert.equal(falso.getItem(TERAPIA), antes);
});

test('PIN novo precisa ter formato valido (6 numeros ou senha longa)', async () => {
  limpar();
  const codigo = gerarCodigo();
  for (const ruim of ['12345', '1234567', 'abcdef', '12 456', 123456]) {
    await assert.rejects(() => cofre.criarCofre({ pin: ruim, codigo }), { codigo: 'pin-invalido' });
  }
  await assert.rejects(() => cofre.criarCofre({ pin: PIN, codigo: 'CURTO' }), { codigo: 'codigo-invalido' });
  assert.equal(falso.getItem(TERAPIA), null);
});

test('trocar o PIN nao perde dados, exige o atual e usa sal e IV novos', async () => {
  limpar();
  const codigo = await novoCofre();
  const antes = envelope();
  await assert.rejects(() => cofre.trocarPin('111111', '739104'), { codigo: 'segredo-errado' });
  assert.equal(JSON.stringify(envelope()), JSON.stringify(antes)); // nada mudou
  await cofre.trocarPin(PIN, '739104');
  const depois = envelope();
  assert.notEqual(depois.pin.sal, antes.pin.sal);
  assert.notEqual(depois.pin.iv, antes.pin.iv);
  assert.equal(depois.dados.texto, antes.dados.texto); // dados nao foram recifrados
  assert.equal(depois.recuperacao.sal, antes.recuperacao.sal); // outra fechadura intacta
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin(PIN), { codigo: 'segredo-errado' });
  await cofre.abrirComPin('739104');
  assert.equal((await cofre.lerDados()).nota, TEXTO);
  cofre.trancar();
  await cofre.abrirComCodigo(codigo); // o codigo continua valendo
});

test('trocar para senha longa muda so o tipo, sem recifrar', async () => {
  limpar();
  await novoCofre();
  const antes = envelope();
  await cofre.trocarPin(PIN, 'uma senha bem longa', 'senha');
  assert.equal(envelope().pin.tipo, 'senha');
  assert.equal(cofre.tipoDoPin(), 'senha');
  assert.equal(envelope().dados.texto, antes.dados.texto);
  cofre.trancar();
  await cofre.abrirComPin('uma senha bem longa');
  assert.equal((await cofre.lerDados()).nota, TEXTO);
});

test('trocar o codigo exige o PIN; o antigo deixa de abrir a fechadura atual', async () => {
  limpar();
  const velho = await novoCofre();
  const novo = gerarCodigo();
  await assert.rejects(() => cofre.trocarCodigo('111111', novo), { codigo: 'segredo-errado' });
  await cofre.trocarCodigo(PIN, novo);
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComCodigo(velho), { codigo: 'segredo-errado' });
  await cofre.abrirComCodigo(novo);
  assert.equal((await cofre.lerDados()).nota, TEXTO);
});

test('esqueci o PIN: o codigo cria um PIN novo sem perder dados', async () => {
  limpar();
  const codigo = await novoCofre();
  cofre.trancar();
  await cofre.redefinirPinComCodigo(codigo, '905817');
  cofre.trancar();
  await cofre.abrirComPin('905817');
  assert.equal((await cofre.lerDados()).nota, TEXTO);
  await assert.rejects(() => cofre.redefinirPinComCodigo(gerarCodigo(), '111222'), { codigo: 'segredo-errado' });
});

test('envelope adulterado e recusado e preservado em chave propria (sem apagar)', async () => {
  limpar();
  await novoCofre();
  cofre.trancar();
  const env = envelope();
  const alterar = (f) => { const c = structuredClone(env); f(c); return JSON.stringify(c); };
  const ruins = {
    'campo extra': alterar((c) => { c.extra = 1; }),
    'campo extra na fechadura': alterar((c) => { c.pin.extra = 1; }),
    'versao 2': alterar((c) => { c.versao = 2; }),
    'iteracoes baixas': alterar((c) => { c.pin.iteracoes = 499; }),
    'iteracoes altas': alterar((c) => { c.recuperacao.iteracoes = 2000001; }),
    'iteracoes texto': alterar((c) => { c.pin.iteracoes = '1000'; }),
    'iteracoes quebradas': alterar((c) => { c.pin.iteracoes = 1000.5; }),
    'sal curto': alterar((c) => { c.pin.sal = Buffer.alloc(8).toString('base64'); }),
    'iv longo': alterar((c) => { c.dados.iv = Buffer.alloc(16).toString('base64'); }),
    'base64 invalido': alterar((c) => { c.pin.chaveEmbrulhada = '***'; }),
    'tipo desconhecido': alterar((c) => { c.pin.tipo = 'x'; }),
    'texto cifrado curto': alterar((c) => { c.dados.texto = Buffer.alloc(4).toString('base64'); }),
    'nao e objeto': '[1,2]',
    'json quebrado': '{"versao":1,',
    'grande demais (2 MB)': 'x'.repeat(2 * 1024 * 1024 + 1),
  };
  for (const [nome, texto] of Object.entries(ruins)) {
    falso.memoria.delete('minhaRotina:terapia-quebrada');
    falso.setItem(TERAPIA, texto);
    await assert.rejects(() => cofre.abrirComPin(PIN), { codigo: 'cofre-quebrado' }, nome);
    assert.equal(falso.getItem(TERAPIA), texto, `${nome}: original apagado`);
    assert.equal(falso.getItem(cofre.CHAVE_TERAPIA_QUEBRADA), texto, `${nome}: sem copia`);
    assert.equal(falso.getItem(BACKUP), null, `${nome}: usou dados-corrompidos`);
    assert.equal(cofre.estadoDoCofre(), 'quebrado');
  }
});

test('texto cifrado alterado (bit trocado) e recusado pelo GCM', async () => {
  limpar();
  await novoCofre();
  cofre.trancar();
  const env = envelope();
  const bytes = Buffer.from(env.dados.texto, 'base64');
  bytes[0] ^= 1;
  env.dados.texto = bytes.toString('base64');
  falso.setItem(TERAPIA, JSON.stringify(env));
  await assert.rejects(() => cofre.abrirComPin(PIN), { codigo: 'cofre-quebrado' });
  assert.equal(cofre.estaAberto(), false);
});

test('iteracoes: 299.999 recusado e 300.000 aceito com os limites reais', async () => {
  limpar();
  await novoCofre();
  const env = envelope();
  cofre.definirIteracoesSoParaTestes(REAL);
  try {
    for (const [n, esperado] of [[299999, false], [300000, true], [2000000, true], [2000001, false]]) {
      const c = structuredClone(env);
      c.pin.iteracoes = n;
      c.recuperacao.iteracoes = 600000;
      assert.equal(cofre.envelopeValido(c), esperado, `iteracoes ${n}`);
    }
  } finally {
    cofre.definirIteracoesSoParaTestes(RAPIDO);
  }
});

test('com os valores reais do app o envelope sai com 600.000 iteracoes e abre', async () => {
  limpar();
  cofre.definirIteracoesSoParaTestes(REAL);
  try {
    await cofre.criarCofre({ pin: PIN, codigo: gerarCodigo(), dados: { a: 1 } });
    assert.equal(envelope().pin.iteracoes, 600000);
    assert.equal(envelope().recuperacao.iteracoes, 600000);
    cofre.trancar();
    await cofre.abrirComPin(PIN);
    assert.deepEqual(await cofre.lerDados(), { a: 1 });
  } finally {
    cofre.definirIteracoesSoParaTestes(RAPIDO);
  }
});

test('gravacao atomica: se gravar falha, o envelope antigo fica e abre', async () => {
  limpar();
  await novoCofre();
  const antes = falso.getItem(TERAPIA);
  falso.falharAoGravar = true;
  await assert.rejects(() => cofre.gravarDados({ nota: 'novo texto secreto' }), { codigo: 'falha-gravar' });
  await assert.rejects(() => cofre.trocarPin(PIN, '739104'), { codigo: 'falha-gravar' });
  falso.falharAoGravar = false;
  assert.equal(falso.getItem(TERAPIA), antes);
  cofre.trancar();
  await cofre.abrirComPin(PIN); // o PIN antigo continua valendo
  assert.equal((await cofre.lerDados()).nota, TEXTO);
});

test('criar cofre onde ja existe e recusado e nao mexe no existente', async () => {
  limpar();
  await novoCofre();
  const antes = falso.getItem(TERAPIA);
  await assert.rejects(() => cofre.criarCofre({ pin: '111222', codigo: gerarCodigo() }), { codigo: 'cofre-ja-existe' });
  assert.equal(falso.getItem(TERAPIA), antes);
});

test('chave de dados nao e extraivel no dia a dia', async () => {
  limpar();
  await novoCofre();
  const env = envelope();
  const chave = await cripto.desembrulhar(env.pin, PIN, 'pin', false);
  assert.equal(chave.extractable, false);
  await assert.rejects(() => crypto.subtle.exportKey('raw', chave));
  const temporaria = await cripto.desembrulhar(env.pin, PIN, 'pin', true);
  assert.equal(temporaria.extractable, true); // so para reembrulhar
});

test('varredura: nada de PIN, codigo, chave ou texto da terapia em claro no armazenamento', async () => {
  limpar();
  const sessionFalso = new Map();
  globalThis.sessionStorage = { setItem: (k, v) => sessionFalso.set(k, v), getItem: (k) => sessionFalso.get(k) ?? null };
  const codigo = await novoCofre({ nota: TEXTO, outra: 'palavra-secreta-unica' });
  await cofre.gravarDados({ nota: TEXTO, outra: 'palavra-secreta-unica' });
  await cofre.trocarPin(PIN, '739104');
  await cofre.trocarCodigo('739104', gerarCodigo());
  // um erro de PIN tambem nao pode deixar rastro
  await assert.rejects(() => cofre.abrirComPin('000000'));
  const tudo = [...falso.memoria.entries(), ...sessionFalso.entries()].map(([k, v]) => k + '=' + v).join('\n');
  for (const proibido of [PIN, '739104', codigo, 'palavra-secreta-unica', 'viagem', 'exame', 'pin6="']) {
    assert.ok(!tudo.includes(proibido), `apareceu: ${proibido}`);
  }
  assert.deepEqual([...falso.memoria.keys()], [TERAPIA]); // so a chave propria
  assert.equal(sessionFalso.size, 0);
  assert.ok(!Buffer.from(envelope().dados.texto, 'base64').toString('latin1').includes('viagem'));
  delete globalThis.sessionStorage;
});

test('nenhuma saida de console em nenhum fluxo do cofre (nem em erro)', async () => {
  limpar();
  const chamadas = [];
  const original = {};
  for (const m of Object.keys(console)) {
    if (typeof console[m] !== 'function') continue;
    original[m] = console[m];
    console[m] = (...a) => chamadas.push(m);
  }
  try {
    const codigo = await novoCofre();
    await cofre.gravarDados({ x: 1 });
    await assert.rejects(() => cofre.abrirComPin('000000'));
    await cofre.trocarPin(PIN, '739104');
    await cofre.trocarCodigo('739104', gerarCodigo());
    await cofre.redefinirPinComCodigo(codigo, '905817').catch(() => {});
    falso.setItem(TERAPIA, '{quebrado');
    await assert.rejects(() => cofre.abrirComPin(PIN));
  } finally {
    Object.assign(console, original);
  }
  assert.deepEqual(chamadas, []);
});

test('o fonte de app/js/terapia/ nao tem console, terapia em URL/title/localStorage aberto', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const pasta = new URL('../app/js/terapia/', import.meta.url);
  for (const nome of readdirSync(pasta)) {
    const fonte = readFileSync(new URL(nome, pasta), 'utf8')
      .split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    assert.ok(!/console\./.test(fonte), `${nome}: console`);
    assert.ok(!/sessionStorage|location\.|document\.title|dados-corrompidos|Math\.random/.test(fonte), `${nome}: proibido`);
  }
});

test('textos de erro nao prometem "inviolavel", "ninguem acessa" nem "criptografia forte"', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const pasta = new URL('../app/js/terapia/', import.meta.url);
  for (const nome of readdirSync(pasta)) {
    const fonte = readFileSync(new URL(nome, pasta), 'utf8');
    assert.ok(!/inviol|ninguém acessa|criptografia forte/i.test(fonte), nome);
  }
});
