// Testes do fluxo "Criar o PIN da terapia" (E2-F2-H1), sem tela.
// Garantem a ordem segura: criarCofre só depois do código confirmado; nada ao cancelar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const { criarFluxo, MENSAGENS } = await import('../app/js/terapia/fluxo-criar.js');
cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });

const PIN = '482916';

// Fluxo com um criarCofre de mentira que conta as chamadas.
function fluxoFalso({ falhar = false } = {}) {
  const chamadas = [];
  let n = 0;
  const f = criarFluxo({
    criarCofre: async (args) => { chamadas.push(args); if (falhar) throw new Error('x'); },
    gerarCodigo: () => 'ABCDEFGHJKLMNPQRSTUVWXY' + String(2 + (n++ % 8)), // 24 letras, muda a cada vez
  });
  return { f, chamadas };
}
function ate(f, passo) {
  f.iniciar();
  f.continuar();
  f.enviarPin(PIN);
  f.enviarConfirmacao(PIN);
  if (passo === 'codigo') return;
  f.anotei();
}

test('caminho feliz: criarCofre só é chamado depois do código certo', async () => {
  const { f, chamadas } = fluxoFalso();
  f.iniciar();
  assert.equal(f.obterPasso(), 'explicacao');
  f.continuar();
  assert.equal(f.obterPasso(), 'pin');
  assert.deepEqual(f.enviarPin(PIN), { ok: true });
  assert.equal(f.obterPasso(), 'confirmar');
  assert.equal(f.obterCodigo(), null); // ainda não existe código
  assert.deepEqual(f.enviarConfirmacao(PIN), { ok: true });
  assert.equal(f.obterPasso(), 'codigo');
  const codigo = f.obterCodigo();
  assert.equal(codigo.length, 24);
  f.anotei();
  assert.equal(f.obterCodigo(), null); // o código some depois de "Anotei"
  assert.equal(chamadas.length, 0);
  // digitado com minúsculas, espaços e hífens
  const digitado = codigo.toLowerCase().match(/.{4}/g).join(' - ');
  assert.deepEqual(await f.conferirCodigo(digitado), { ok: true });
  assert.equal(chamadas.length, 1);
  assert.deepEqual(chamadas[0], { pin: PIN, tipo: 'pin6', codigo });
  assert.equal(f.obterPasso(), 'pronto');
});

test('PIN fácil, curto ou diferente não avança nem gera código', () => {
  const { f, chamadas } = fluxoFalso();
  f.iniciar(); f.continuar();
  assert.equal(f.enviarPin('123456').motivo, 'obvio');
  assert.equal(f.enviarPin('123').motivo, 'tamanho');
  assert.equal(f.enviarPin('12a456').motivo, 'nao-numerico');
  assert.equal(f.obterPasso(), 'pin');
  f.enviarPin(PIN);
  assert.equal(f.enviarConfirmacao('482917').motivo, 'diferentes');
  assert.equal(f.enviarConfirmacao('').motivo, 'diferentes');
  assert.equal(f.obterPasso(), 'confirmar');
  assert.equal(f.obterCodigo(), null);
  f.voltar(); // volta ao PIN com o PIN descartado
  assert.equal(f.obterPasso(), 'pin');
  assert.equal(f.enviarConfirmacao(PIN).motivo, 'passo-errado');
  assert.equal(chamadas.length, 0);
});

test('código errado não cria o cofre e deixa tentar de novo', async () => {
  const { f, chamadas } = fluxoFalso();
  ate(f, 'conferir');
  const r = await f.conferirCodigo('AAAA BBBB CCCC DDDD EEEE FFFF');
  assert.deepEqual(r, { ok: false, motivo: 'codigo-errado' });
  assert.equal(f.obterPasso(), 'conferir');
  assert.equal(chamadas.length, 0);
  assert.equal(MENSAGENS['codigo-errado'], 'Esse código não confere. Confira o papel e tente de novo.');
});

test('recomeçar gera código novo e o antigo deixa de valer', async () => {
  const { f, chamadas } = fluxoFalso();
  ate(f, 'codigo');
  const antigo = f.obterCodigo();
  f.anotei();
  f.recomecar();
  assert.equal(f.obterPasso(), 'codigo');
  const novo = f.obterCodigo();
  assert.notEqual(novo, antigo);
  f.anotei();
  assert.equal((await f.conferirCodigo(antigo)).motivo, 'codigo-errado');
  assert.equal(chamadas.length, 0);
  assert.equal((await f.conferirCodigo(novo)).ok, true);
  assert.equal(chamadas.length, 1);
});

test('cancelar em qualquer passo nunca chama criarCofre e descarta tudo', async () => {
  for (const alvo of ['explicacao', 'pin', 'confirmar', 'codigo', 'conferir']) {
    const { f, chamadas } = fluxoFalso();
    f.iniciar();
    if (alvo !== 'explicacao') f.continuar();
    if (alvo === 'confirmar' || alvo === 'codigo' || alvo === 'conferir') f.enviarPin(PIN);
    if (alvo === 'codigo' || alvo === 'conferir') f.enviarConfirmacao(PIN);
    if (alvo === 'conferir') f.anotei();
    f.cancelar();
    assert.equal(f.obterPasso(), 'inicio');
    assert.equal(f.obterCodigo(), null);
    assert.equal((await f.conferirCodigo('X')).motivo, 'passo-errado');
    assert.equal(chamadas.length, 0, alvo);
  }
});

test('falha ao criar: mensagem fixa, tentar de novo usa o que está na memória', async () => {
  let falhar = true;
  const chamadas = [];
  const f = criarFluxo({
    criarCofre: async (a) => { chamadas.push(a); if (falhar) throw new Error('detalhe secreto ' + a.pin); },
    gerarCodigo: () => 'ABCDEFGHJKLMNPQRSTUVWXY2',
  });
  ate(f, 'conferir');
  const r = await f.conferirCodigo('ABCDEFGHJKLMNPQRSTUVWXY2');
  assert.deepEqual(r, { ok: false, motivo: 'falha' }); // sem detalhe do erro
  assert.equal(f.obterPasso(), 'falha');
  assert.equal(MENSAGENS.falha, 'Não foi possível proteger agora. Nada foi gravado. Tente de novo.');
  falhar = false;
  assert.equal((await f.tentarDeNovo()).ok, true);
  assert.equal(chamadas.length, 2);
  assert.deepEqual(chamadas[1], chamadas[0]); // mesmo PIN e mesmo código
  assert.equal(f.obterPasso(), 'pronto');
});

test('com o cofre de verdade: abre com o PIN e com o código; nada de PIN/código em claro nem console', async () => {
  falso.memoria.clear();
  const saidas = [];
  const originais = {};
  for (const m of ['log', 'info', 'warn', 'error', 'debug']) {
    originais[m] = console[m];
    console[m] = (...a) => saidas.push(a);
  }
  let codigo;
  try {
    const f = criarFluxo({ criarCofre: cofre.criarCofre, trancar: cofre.trancar });
    assert.equal(cofre.estadoDoCofre(), 'nenhum');
    ate(f, 'codigo');
    codigo = f.obterCodigo();
    f.anotei();
    // até aqui nada foi gravado
    assert.equal(falso.getItem(TERAPIA), null);
    assert.equal((await f.conferirCodigo(codigo)).ok, true);
  } finally {
    Object.assign(console, originais);
  }
  assert.equal(cofre.estadoDoCofre(), 'ok');
  assert.equal(cofre.estaAberto(), false); // trancado ao terminar
  await cofre.abrirComPin(PIN);
  cofre.trancar();
  await cofre.abrirComCodigo(codigo.toLowerCase());
  cofre.trancar();
  await assert.rejects(() => cofre.abrirComPin('111111'), { codigo: 'segredo-errado' });
  // varredura: nenhum armazenamento guarda o PIN ou o código
  for (const [chave, valor] of falso.memoria) {
    assert.ok(!valor.includes(PIN) && !valor.includes(codigo), chave);
  }
  assert.deepEqual(saidas, []); // nenhuma saída de console
  assert.equal(JSON.parse(falso.getItem(TERAPIA)).pin.tipo, 'pin6');
});

test('uma segunda criação com cofre existente falha sem sobrescrever', async () => {
  const antes = falso.getItem(TERAPIA);
  const f = criarFluxo({ criarCofre: cofre.criarCofre, trancar: cofre.trancar });
  ate(f, 'conferir');
  // o código real é desconhecido aqui; usa um fluxo com gerador fixo
  const g = criarFluxo({ criarCofre: cofre.criarCofre, gerarCodigo: () => 'ABCDEFGHJKLMNPQRSTUVWXY2' });
  ate(g, 'conferir');
  assert.equal((await g.conferirCodigo('ABCDEFGHJKLMNPQRSTUVWXY2')).motivo, 'ja-existe');
  assert.equal(falso.getItem(TERAPIA), antes);
});

test('cofre já existente: desiste, descarta PIN e código e não oferece tentar de novo', async () => {
  const { ErroCofre } = cofre;
  const f = criarFluxo({
    criarCofre: async () => { throw new ErroCofre('cofre-ja-existe'); },
    gerarCodigo: () => 'ABCDEFGHJKLMNPQRSTUVWXY2',
  });
  ate(f, 'conferir');
  const r = await f.conferirCodigo('ABCDEFGHJKLMNPQRSTUVWXY2');
  assert.deepEqual(r, { ok: false, motivo: 'ja-existe' });
  assert.equal(f.obterPasso(), 'inicio'); // a tela mostra "Terapia protegida"
  assert.equal(f.obterCodigo(), null);
  assert.equal((await f.tentarDeNovo()).motivo, 'passo-errado');
});
