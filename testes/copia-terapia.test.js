// Cópia da terapia, parte 1: baixar (E2-F3-H2). Usa o cofre REAL (cripto de verdade, localStorage falso).
// Dados FICTÍCIOS. Conferimos: formato do arquivo, só com a terapia aberta, nome, nada de texto
// aberto nem fechadura do PIN, validador rígido (a parte 2 reaproveita), telas e "nada novo em storage".
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarLocalStorageFalso } from './auxiliar.js';

const falso = instalarLocalStorageFalso();
const cofre = await import('../app/js/terapia/cofre.js');
const copia = await import('../app/js/terapia/copia.js');
const { baixarCopiaDaTerapia } = await import('../app/js/terapia/baixar-copia.js');
const { gerarCodigo } = await import('../app/js/terapia/recuperacao.js');
const ui = await import('../app/js/telas/terapia-ui.js');

cofre.definirIteracoesSoParaTestes({ padrao: 1000, minimo: 500 });
const PIN = '482916';
const SEGREDO = 'Falei da viagem e do medo do exame';

async function novoCofre() {
  falso.memoria.clear();
  cofre.trancar();
  const codigo = gerarCodigo();
  await cofre.criarCofre({ pin: PIN, codigo, dados: { nota: SEGREDO } });
  return codigo;
}
const ler = (arq) => readFileSync(new URL('../app/js/' + arq, import.meta.url), 'utf8');

test('a cópia tem só os campos combinados e passa no validador rígido', async () => {
  await novoCofre();
  const c = copia.montarCopiaDaTerapia('2026-12-19');
  assert.deepEqual(Object.keys(c), ['versao', 'tipo', 'dia', 'recuperacao', 'dados']);
  assert.equal(c.versao, 1);
  assert.equal(c.tipo, 'copia-terapia');
  assert.equal(c.dia, '2026-12-19');
  assert.deepEqual(Object.keys(c.recuperacao).sort(), ['chaveEmbrulhada', 'iteracoes', 'iv', 'sal']);
  assert.deepEqual(Object.keys(c.dados).sort(), ['iv', 'texto']);
  assert.ok(copia.copiaValida(c));
  // sobrevive a ser salva e lida como texto (é o que o arquivo faz)
  assert.ok(copia.copiaValida(JSON.parse(JSON.stringify(c, null, 2))));
});

test('sem fechadura do PIN, sem texto aberto, sem PIN nem código', async () => {
  const codigo = await novoCofre();
  const env = JSON.parse(falso.getItem('minhaRotina:terapia'));
  const texto = JSON.stringify(copia.montarCopiaDaTerapia('2026-12-19'));
  assert.ok(!('pin' in JSON.parse(texto)));
  assert.ok(!texto.includes(env.pin.sal) && !texto.includes(env.pin.chaveEmbrulhada), 'fechadura do PIN vazou');
  assert.ok(!texto.includes('pin6'));
  assert.ok(!texto.includes(SEGREDO) && !texto.includes('nota'));
  assert.ok(!texto.includes(PIN));
  assert.ok(!texto.includes(codigo) && !texto.includes(codigo.replace(/-/g, '')));
});

test('a fechadura do código e os dados cifrados são os do cofre', async () => {
  await novoCofre();
  const env = JSON.parse(falso.getItem('minhaRotina:terapia'));
  const c = copia.montarCopiaDaTerapia('2026-12-19');
  assert.deepEqual(c.recuperacao, env.recuperacao);
  assert.deepEqual(c.dados, env.dados);
});

test('só funciona com a terapia aberta; trancado, sem cofre e quebrado dão erro fixo', async () => {
  await novoCofre();
  cofre.trancar();
  assert.throws(() => copia.montarCopiaDaTerapia(), (e) => e.codigo === 'cofre-trancado');
  falso.memoria.clear();
  assert.throws(() => copia.montarCopiaDaTerapia(), (e) => e.codigo === 'cofre-trancado');
  // aberto na memória mas sem envelope guardado
  await novoCofre();
  falso.memoria.delete('minhaRotina:terapia');
  assert.throws(() => copia.montarCopiaDaTerapia(), (e) => e.codigo === 'cofre-mudou'); // aberto + envelope sumiu: tranca e recusa (E2-F2-H6)
  // envelope ilegível
  await novoCofre();
  falso.setItem('minhaRotina:terapia', '{"lixo":1}');
  assert.throws(() => copia.montarCopiaDaTerapia(), (e) => e.codigo === 'cofre-mudou'); // ilegível com a aba aberta: também "mudou"
  cofre.trancar();
});

test('o nome do arquivo é minha-terapia-AAAA-MM-DD.json', () => {
  assert.equal(copia.nomeDaCopia('2026-12-19'), 'minha-terapia-2026-12-19.json');
});

test('baixar: Blob com a cópia, nome com o dia, URL revogado, nada novo em storage', async () => {
  await novoCofre();
  const antes = JSON.stringify([...falso.memoria]);
  const g = globalThis;
  const guardado = { document: g.document, createObjectURL: URL.createObjectURL, revoke: URL.revokeObjectURL, setTimeout: g.setTimeout };
  let blob; let link; let revogado = null; let clicou = false;
  URL.createObjectURL = (b) => { blob = b; return 'blob:teste'; };
  URL.revokeObjectURL = (u) => { revogado = u; };
  g.setTimeout = (fn) => { fn(); return 0; };
  g.document = {
    createElement: () => (link = { click() { clicou = true; }, remove() {} }),
    body: { append() {} },
  };
  try {
    const r = baixarCopiaDaTerapia();
    assert.equal(r.ok, true);
    assert.match(r.nome, /^minha-terapia-\d{4}-\d{2}-\d{2}\.json$/);
    assert.equal(link.download, r.nome);
    assert.ok(clicou);
    assert.equal(revogado, 'blob:teste');
    const conteudo = JSON.parse(await blob.text());
    assert.ok(copia.copiaValida(conteudo));
    assert.equal(blob.type, 'application/json');
    // trancado: não baixa, sem detalhe
    cofre.trancar();
    clicou = false;
    assert.deepEqual(baixarCopiaDaTerapia(), { ok: false });
    assert.equal(clicou, false);
  } finally {
    g.document = guardado.document;
    URL.createObjectURL = guardado.createObjectURL;
    URL.revokeObjectURL = guardado.revoke;
    g.setTimeout = guardado.setTimeout;
    if (g.document === undefined) delete g.document;
  }
  assert.equal(JSON.stringify([...falso.memoria]), antes, 'baixar não pode gravar nada');
});

test('validador rígido: recusa campo a mais, a menos, versão, tipo, dia e fechadura ruins', async () => {
  await novoCofre();
  const boa = () => JSON.parse(JSON.stringify(copia.montarCopiaDaTerapia('2026-12-19')));
  const env = JSON.parse(falso.getItem('minhaRotina:terapia'));
  const ruins = [
    null, [], 'texto', 1,
    { ...boa(), extra: 1 },
    { ...boa(), pin: env.pin },                       // a fechadura do PIN não pode vir
    { ...boa(), versao: 2 }, { ...boa(), versao: '1' },
    { ...boa(), tipo: 'outra' }, { ...boa(), tipo: undefined },
    { ...boa(), dia: '2026-02-31' }, { ...boa(), dia: '19/12/2026' }, { ...boa(), dia: 20261219 },
    { ...boa(), recuperacao: null }, { ...boa(), recuperacao: { ...boa().recuperacao, tipo: 'pin6' } },
    { ...boa(), recuperacao: { ...boa().recuperacao, sal: 'xx' } },
    { ...boa(), recuperacao: { ...boa().recuperacao, iteracoes: 1 } },
    { ...boa(), dados: { iv: 'x', texto: 'y' } }, { ...boa(), dados: {} },
  ];
  ruins.forEach((r, i) => assert.equal(copia.copiaValida(r), false, 'ruim #' + i + ' passou'));
  const semDados = boa(); delete semDados.dados;
  assert.equal(copia.copiaValida(semDados), false);
  // a cópia dos dados comum (minha-rotina-...) nunca vale
  assert.equal(copia.copiaValida({ versao: 1, exportadoEm: '2026-12-16T10:00:00', areas: [], tarefas: [], rotinas: [] }), false);
});

test('telas: botão na terapia aberta (e NÃO na "protegida" trancada), acima de Trancar; textos exatos; "não guarde" fica', () => {
  const entrar = ler('telas/terapia-entrar.js');
  const tela = ler('telas/terapia.js');
  const T = ui.TEXTOS_COPIA;
  assert.equal(T.botao, 'Baixar cópia da terapia');
  assert.equal(T.sucessoTitulo('minha-terapia-2026-12-19.json'), 'Cópia baixada: minha-terapia-2026-12-19.json');
  assert.equal(T.erro, 'Não consegui preparar a cópia. Sua terapia continua como estava.');
  assert.equal(T.sucessoEmBreve, undefined, 'a linha "chega em breve" saiu na parte 2');
  assert.match(T.sucesso1, /só abre com o código de recuperação \(o do papel\); o PIN não abre a cópia\.$/);
  assert.match(T.sucesso2, /fora do celular/);
  assert.match(T.sucesso3, /Cópias antigas continuam abrindo com o código antigo/);
  // ordem: aviso, faixa da cópia, botão da cópia, Trancar agora, Ir para o Dia
  assert.ok(entrar.includes('caixa.append(h1, texto, cartaoHumor.cartao, avisoNavegador, baixar.faixa, baixar.botao, trocarPin, trancar, ir)'));
  // Terapia protegida (logo após criar) está TRANCADA: sem botão (D63).
  const pronta = tela.slice(tela.indexOf('function desenharPronta'), tela.indexOf('// ---------- Folhas'));
  assert.ok(!/criarBaixarCopia|baixarCopiaDaTerapia|copia\.botao/.test(pronta), 'desenharPronta não pode ter o botão');
  assert.ok(!/criarBaixarCopia|baixarCopiaDaTerapia/.test(tela), 'terapia.js não usa mais o botão da cópia');
  // nunca na tela trancada, na quebrada, nem no bloco "Meus dados"
  assert.ok(!entrar.slice(entrar.indexOf('function desenharEntrar'), entrar.indexOf('function desenharDestrancada')).includes('criarBaixarCopia'));
  assert.ok(!tela.slice(tela.indexOf('function desenharQuebrada'), tela.indexOf('// 2. Como funciona')).includes('criarBaixarCopia'));
  assert.ok(!ler('telas/bloco-dados.js').includes('Baixar cópia da terapia'));
  // "não guarde" saiu na parte 2 (D57 cumprida)
  assert.ok(!entrar.includes('guarde nada de verdade'));
  assert.ok(!tela.includes('guarde nada de verdade'));
  // textos escritos só em terapia-ui.js
  assert.ok(!entrar.includes('Baixar cópia da terapia') && !tela.includes('Baixar cópia da terapia'));
});

test('o botão usa textContent, faixa role=status, foco volta ao botão; sem storage, console ou innerHTML', () => {
  const trecho = ler('telas/terapia-ui.js');
  const f = trecho.slice(trecho.indexOf('export function criarBaixarCopia'));
  assert.match(f, /b\.focus\(\)/);
  assert.match(f, /criarRegiaoAviso\(id\)/); // role=status vem da região
  assert.doesNotMatch(f, /innerHTML|localStorage|sessionStorage|indexedDB|console|cookie|\.style/);
  for (const arq of ['terapia/copia.js', 'terapia/baixar-copia.js']) {
    const cod = ler(arq).split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    assert.doesNotMatch(cod, /localStorage|sessionStorage|indexedDB|cookie|console|innerHTML|location/, arq);
  }
});

test('a versão da cópia é fixa em 1 (D62) e o limite de tamanho é exportado', () => {
  assert.equal(copia.VERSAO_COPIA, 1);
  assert.equal(copia.LIMITE_BYTES_COPIA, 2 * 1024 * 1024);
  assert.doesNotMatch(ler('terapia/copia.js'), /import \{ VERSAO \}/);
});

test('dia: 2028-02-29 (bissexto) vale e 2027-02-29 não', async () => {
  await novoCofre();
  assert.ok(copia.copiaValida({ ...copia.montarCopiaDaTerapia('2028-02-29') }));
  assert.equal(copia.copiaValida({ ...copia.montarCopiaDaTerapia('2027-02-29') }), false);
});

test('chaves herdadas e __proto__ não enganam o validador', async () => {
  await novoCofre();
  const boa = copia.montarCopiaDaTerapia('2026-12-19');
  // objeto cujos campos vêm do protótipo (nenhuma chave própria)
  assert.equal(copia.copiaValida(Object.create(boa)), false);
  // "__proto__" como chave própria (JSON.parse cria de verdade) no lugar de um campo
  const texto = JSON.stringify(boa).replace('"tipo"', '"__proto__"');
  assert.equal(copia.copiaValida(JSON.parse(texto)), false);
  // "__proto__" a mais, mantendo todos os campos
  const extra = JSON.parse(JSON.stringify(boa).replace('{', '{"__proto__":{"pin":1},'));
  assert.equal(copia.copiaValida(extra), false);
});

test('integração: criar pelo fluxo-criar tranca e recusa a cópia; depois de abrirComPin a cópia vale (D63)', async () => {
  falso.memoria.clear(); cofre.trancar();
  const { criarFluxo } = await import('../app/js/terapia/fluxo-criar.js');
  const codigo = gerarCodigo();
  const f = criarFluxo({ criarCofre: cofre.criarCofre, trancar: cofre.trancar, gerarCodigo: () => codigo });
  f.iniciar(); f.continuar(); f.enviarPin(PIN); f.enviarConfirmacao(PIN); f.anotei();
  assert.equal((await f.conferirCodigo(codigo)).ok, true);
  assert.equal(f.obterPasso(), 'pronto');
  assert.equal(cofre.estaAberto(), false, 'o fluxo tranca depois de criar');
  assert.throws(() => copia.montarCopiaDaTerapia('2026-12-19'), (e) => e.codigo === 'cofre-trancado');
  await cofre.abrirComPin(PIN);
  assert.ok(copia.copiaValida(copia.montarCopiaDaTerapia('2026-12-19')));
  cofre.trancar();
});
