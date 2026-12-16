// Testes das ÁREAS (E1-F3-H2, D41 e D24): nomes, cor e ícone, migração do visual antigo,
// remover (manter ou apagar), cópia dos dados e o visual mostrado na tela.
// Usa o localStorage falso (memória): só dados inventados, nada vai para a internet.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso, CHAVE, BACKUP, TERAPIA } from './auxiliar.js';

const falso = instalarLocalStorageFalso(); // antes de importar o app
const repo = await import('../app/js/dados/repositorio.js');
const areasLib = await import('../app/js/dados/areas.js');
const { visualDaAreaUnica } = await import('../app/js/telas/areas-visual.js');

const { completarVisual, proximaCorLivre, CORES, ICONES } = areasLib;

beforeEach(() => {
  falso.clear();
  falso.falharAoGravar = false;
});

// Grava dados "antigos" direto (áreas sem cor e sem ícone), como um aparelho que já usava o app.
function gravarAntigo(areas, tarefas = [], rotinas = []) {
  falso.memoria.set(CHAVE, JSON.stringify({ versao: 1, areas, tarefas, rotinas }));
}
const lerGravado = () => JSON.parse(falso.memoria.get(CHAVE));

// ---------- Nomes ----------
test('nome vazio ou só espaços é recusado', async () => {
  for (const nome of ['', '   ', undefined, null, 42]) {
    const r = await repo.criarArea({ nome });
    assert.deepEqual([r.ok, r.motivo], [false, 'nome-vazio']);
  }
});

test('nome com 60 letras vale e com 61 é recusado', async () => {
  assert.equal((await repo.criarArea({ nome: 'a'.repeat(60) })).ok, true);
  const r = await repo.criarArea({ nome: 'b'.repeat(61) });
  assert.deepEqual([r.ok, r.motivo], [false, 'nome-grande']);
});

test('espaços nas pontas são tirados antes de contar e de guardar', async () => {
  const r = await repo.criarArea({ nome: '  ' + 'a'.repeat(58) + '  ' });
  assert.equal(r.ok, true);
  assert.equal(r.area.nome, 'a'.repeat(58));
});

test('nome repetido: outra caixa, outro acento e espaços duplos contam como repetido', async () => {
  assert.equal((await repo.criarArea({ nome: 'Saúde Mental' })).ok, true);
  for (const nome of ['SAÚDE MENTAL', 'saude mental', 'Saude   Mental', '  saúde  mental ']) {
    const r = await repo.criarArea({ nome });
    assert.deepEqual([r.ok, r.motivo], [false, 'nome-repetido'], nome);
  }
});

test('repetido também vale contra as áreas iniciais ("CASA")', async () => {
  const r = await repo.criarArea({ nome: 'CASA' });
  assert.equal(r.motivo, 'nome-repetido');
});

test('"Sem área" é nome reservado (com caixa, acento e espaços diferentes)', async () => {
  for (const nome of ['Sem área', 'sem area', 'sem  AREA', ' SEM ÁREA ']) {
    const r = await repo.criarArea({ nome });
    assert.deepEqual([r.ok, r.motivo], [false, 'nome-repetido'], nome);
  }
});

test('renomear para o próprio nome (ou só trocar a caixa) é permitido', async () => {
  const { area } = await repo.criarArea({ nome: 'Estudos' });
  assert.equal((await repo.atualizarArea(area.id, { nome: 'Estudos' })).ok, true);
  const r = await repo.atualizarArea(area.id, { nome: 'ESTUDOS' });
  assert.equal(r.ok, true);
  assert.equal(r.area.nome, 'ESTUDOS');
});

test('renomear para o nome de OUTRA área, vazio, grande ou "Sem área" é recusado', async () => {
  const { area } = await repo.criarArea({ nome: 'Estudos' });
  assert.equal((await repo.atualizarArea(area.id, { nome: 'Casa' })).motivo, 'nome-repetido');
  assert.equal((await repo.atualizarArea(area.id, { nome: ' ' })).motivo, 'nome-vazio');
  assert.equal((await repo.atualizarArea(area.id, { nome: 'x'.repeat(61) })).motivo, 'nome-grande');
  assert.equal((await repo.atualizarArea(area.id, { nome: 'sem área' })).motivo, 'nome-repetido');
  assert.equal((await repo.atualizarArea('nao-existe', { nome: 'Novo' })).motivo, 'nao-encontrada');
  // nada foi alterado
  assert.equal((await repo.listarAreas()).find((a) => a.id === area.id).nome, 'Estudos');
});

// ---------- Cor e ícone hostis ----------
const HOSTIS = ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'x'.repeat(5000), 7, {}, [], ['azul'], null, true];

test('completarVisual: qualquer valor estranho de cor ou ícone vira o padrão', () => {
  for (const v of HOSTIS) {
    const r = completarVisual({ nome: 'Estudos', cor: v, icone: v });
    assert.deepEqual(r, { cor: 'azul', icone: 'livro' }, String(v).slice(0, 20));
  }
  // entradas que nem são área
  for (const a of [null, undefined, 5, 'texto', []]) {
    assert.deepEqual(completarVisual(a), { cor: 'azul', icone: 'livro' });
  }
});

test('completarVisual não vaza nada para fora das listas fixas', () => {
  const r = completarVisual({ nome: 'x', cor: '__proto__', icone: 'constructor' });
  assert.ok(CORES.includes(r.cor));
  assert.ok(ICONES.includes(r.icone));
});

test('criar/atualizar área com cor ou ícone fora da lista é recusado (não consertado)', async () => {
  for (const v of ['__proto__', 'constructor', 'toString', 'vermelho', 7, {}, null]) {
    assert.equal((await repo.criarArea({ nome: 'A' + String(v).length, cor: v })).motivo, 'visual-invalido');
    assert.equal((await repo.criarArea({ nome: 'B' + String(v).length, icone: v })).motivo, 'visual-invalido');
  }
  const { area } = await repo.criarArea({ nome: 'Ok' });
  assert.equal((await repo.atualizarArea(area.id, { nome: 'Ok', cor: '__proto__' })).motivo, 'visual-invalido');
  assert.equal((await repo.atualizarArea(area.id, { nome: 'Ok', icone: 'faculdade' })).motivo, 'visual-invalido');
});

test('cópia com cor/ícone hostis NÃO é recusada: viram o padrão', async () => {
  for (const v of HOSTIS) {
    const texto = JSON.stringify({ versao: 1, areas: [{ id: 'a1', nome: 'Estudos', cor: v, icone: v }], tarefas: [], rotinas: [] });
    const r = await repo.conferirCopia(texto);
    assert.equal(r.ok, true, String(v).slice(0, 20));
    assert.deepEqual([r.dados.areas[0].cor, r.dados.areas[0].icone], ['azul', 'livro']);
  }
});

test('cópia com texto __proto__ como cor, escrito cru no JSON, não contamina nada', async () => {
  const texto = '{"versao":1,"areas":[{"id":"a1","nome":"X","cor":"__proto__","icone":"constructor","__proto__":{"polui":1}}],"tarefas":[],"rotinas":[]}';
  const r = await repo.conferirCopia(texto);
  assert.equal(r.ok, true);
  assert.equal({}.polui, undefined);
  assert.equal(Object.hasOwn(r.dados.areas[0], 'polui'), false);
});

// ---------- Migração do visual antigo ----------
test('áreas antigas (sem cor e ícone) mantêm o visual por nome, em qualquer caixa', () => {
  const casos = [
    ['faculdade', 'azul', 'livro'], ['Faculdade', 'azul', 'livro'],
    ['trabalho', 'verde-azulado', 'maleta'], ['TRABALHO', 'verde-azulado', 'maleta'],
    ['casa', 'marrom', 'casa'], ['  Casa ', 'marrom', 'casa'],
    ['Outra coisa', 'azul', 'livro'],
  ];
  for (const [nome, cor, icone] of casos) {
    assert.deepEqual(completarVisual({ nome }), { cor, icone }, nome);
  }
});

test('ícones antigos "faculdade" e "trabalho" são lidos como livro e maleta', () => {
  assert.equal(completarVisual({ nome: 'Y', cor: 'roxo', icone: 'faculdade' }).icone, 'livro');
  assert.equal(completarVisual({ nome: 'Y', cor: 'roxo', icone: 'trabalho' }).icone, 'maleta');
  assert.equal(completarVisual({ nome: 'Y', cor: 'roxo', icone: 'faculdade' }).cor, 'roxo');
});

test('ler áreas antigas não regrava nada (sem efeito colateral)', async () => {
  gravarAntigo([{ id: 'a1', nome: 'casa', atualizadaEm: '2026-01-01T00:00:00.000Z' }]);
  const antes = falso.memoria.get(CHAVE);
  await repo.listarAreas();
  assert.equal(falso.memoria.get(CHAVE), antes);
});

test('renomear uma área antiga mantém a cor e o ícone dela e passa a gravá-los', async () => {
  gravarAntigo([{ id: 'a1', nome: 'casa', atualizadaEm: '2026-01-01T00:00:00.000Z' }]);
  const r = await repo.atualizarArea('a1', { nome: 'Moradia' });
  assert.equal(r.ok, true);
  const gravada = lerGravado().areas[0];
  assert.equal(gravada.nome, 'Moradia');
  assert.equal(gravada.cor, 'marrom');
  assert.equal(gravada.icone, 'casa');
});

test('instalação nova já grava cor e ícone nas áreas iniciais', async () => {
  const areas = await repo.listarAreas();
  const por = Object.fromEntries(areas.map((a) => [a.nome, [a.cor, a.icone]]));
  assert.deepEqual(por, {
    faculdade: ['azul', 'livro'], trabalho: ['verde-azulado', 'maleta'], casa: ['marrom', 'casa'],
  });
});

// ---------- Primeira cor livre ----------
test('área nova recebe a primeira cor ainda não usada e o primeiro ícone', async () => {
  // iniciais usam azul, verde-azulado e marrom
  const a = (await repo.criarArea({ nome: 'Quarta' })).area;
  assert.equal(a.cor, 'roxo');
  assert.equal(a.icone, 'livro');
  const b = (await repo.criarArea({ nome: 'Quinta' })).area;
  assert.equal(b.cor, 'vinho');
});

test('com todas as cores usadas, volta ao começo da lista (6 ou mais áreas)', async () => {
  await repo.criarArea({ nome: 'Quarta' });
  await repo.criarArea({ nome: 'Quinta' });
  const sexta = (await repo.criarArea({ nome: 'Sexta' })).area;
  assert.equal(sexta.cor, 'azul');
  const setima = (await repo.criarArea({ nome: 'Sétima' })).area;
  assert.equal(setima.cor, 'verde-azulado');
});

test('proximaCorLivre: sem áreas é azul; área sem cor conta pela cor resolvida', () => {
  assert.equal(proximaCorLivre([]), 'azul');
  assert.equal(proximaCorLivre([{ nome: 'faculdade' }]), 'verde-azulado');
});

test('cor e ícone escolhidos valem e ficam guardados', async () => {
  const r = await repo.criarArea({ nome: 'Coração', cor: 'vinho', icone: 'coracao' });
  assert.equal(r.area.cor, 'vinho');
  assert.equal(lerGravado().areas.at(-1).icone, 'coracao');
});

// ---------- contarUsoDaArea ----------
async function cenario() {
  const { area } = await repo.criarArea({ nome: 'Estudos' });
  const outra = (await repo.criarArea({ nome: 'Outra' })).area;
  await repo.criarTarefa({ titulo: 'T1', data: '2026-12-17', areaId: area.id, feita: false });
  await repo.criarTarefa({ titulo: 'T2', data: '2026-12-17', areaId: area.id, feita: true });
  await repo.criarTarefa({ titulo: 'T3', data: '2026-12-17', areaId: outra.id, feita: false });
  await repo.criarTarefa({ titulo: 'T4', data: '2026-12-17', areaId: null, feita: false });
  await repo.criarRotina({ titulo: 'R1', data: '2026-12-17', areaId: area.id });
  await repo.criarRotina({ titulo: 'R2', data: '2026-12-17', areaId: outra.id });
  return { area, outra };
}

test('contarUsoDaArea conta tarefas (inclusive feitas) e rotinas só da área', async () => {
  const { area, outra } = await cenario();
  assert.deepEqual(await repo.contarUsoDaArea(area.id), { tarefas: 2, feitas: 1, rotinas: 1 });
  assert.deepEqual(await repo.contarUsoDaArea(outra.id), { tarefas: 1, feitas: 0, rotinas: 1 });
  assert.deepEqual(await repo.contarUsoDaArea('nao-existe'), { tarefas: 0, feitas: 0, rotinas: 0 });
});

// ---------- removerArea ----------
test('remover área sem itens: sai sem perguntar e ignora "itens"', async () => {
  const { area } = await repo.criarArea({ nome: 'Vazia' });
  const r = await repo.removerArea(area.id);
  assert.deepEqual(r, { ok: true, tarefas: 0, rotinas: 0 });
  assert.equal((await repo.listarAreas()).some((a) => a.id === area.id), false);
});

test('remover área inexistente devolve nao-encontrada', async () => {
  assert.deepEqual(await repo.removerArea('nao-existe', { itens: 'apagar' }), { ok: false, motivo: 'nao-encontrada' });
});

test('remover área com itens sem dizer manter/apagar é recusado e nada muda', async () => {
  const { area } = await cenario();
  const antes = falso.memoria.get(CHAVE);
  for (const itens of [undefined, 'outro', 'APAGAR', null]) {
    assert.deepEqual(await repo.removerArea(area.id, { itens }), { ok: false, motivo: 'opcao-invalida' });
  }
  assert.equal(falso.memoria.get(CHAVE), antes);
});

test('manter: tarefas (feitas também) e rotinas da área ficam com areaId null; nada some', async () => {
  const { area } = await cenario();
  const r = await repo.removerArea(area.id, { itens: 'manter' });
  assert.deepEqual(r, { ok: true, tarefas: 2, rotinas: 1 });
  const tarefas = await repo.listarTarefas();
  const rotinas = await repo.listarRotinas();
  assert.equal(tarefas.length, 4);
  assert.equal(rotinas.length, 2);
  for (const t of tarefas.filter((x) => ['T1', 'T2'].includes(x.titulo))) assert.equal(t.areaId, null);
  assert.equal(rotinas.find((x) => x.titulo === 'R1').areaId, null);
  assert.equal(tarefas.find((x) => x.titulo === 'T2').feita, true); // continua feita
  assert.notEqual(tarefas.find((x) => x.titulo === 'T3').areaId, null); // de outra área: intacta
});

test('apagar: somem só as tarefas e rotinas da área (as feitas também)', async () => {
  const { area, outra } = await cenario();
  const r = await repo.removerArea(area.id, { itens: 'apagar' });
  assert.deepEqual(r, { ok: true, tarefas: 2, rotinas: 1 });
  assert.deepEqual((await repo.listarTarefas()).map((t) => t.titulo).sort(), ['T3', 'T4']);
  assert.deepEqual((await repo.listarRotinas()).map((t) => t.titulo), ['R2']);
  assert.equal((await repo.listarAreas()).some((a) => a.id === outra.id), true);
  assert.equal((await repo.listarAreas()).some((a) => a.id === area.id), false);
});

test('falha de gravação ao remover: lança erro e os dados antigos ficam intactos (manter e apagar)', async () => {
  const { area } = await cenario();
  const antes = falso.memoria.get(CHAVE);
  falso.falharAoGravar = true;
  for (const itens of ['manter', 'apagar']) {
    await assert.rejects(() => repo.removerArea(area.id, { itens }));
  }
  falso.falharAoGravar = false;
  assert.equal(falso.memoria.get(CHAVE), antes);
  assert.deepEqual(await repo.contarUsoDaArea(area.id), { tarefas: 2, feitas: 1, rotinas: 1 });
});

test('falha de gravação ao criar e ao renomear área não muda nada', async () => {
  const { area } = await repo.criarArea({ nome: 'Estudos' });
  const antes = falso.memoria.get(CHAVE);
  falso.falharAoGravar = true;
  await assert.rejects(() => repo.criarArea({ nome: 'Nova' }));
  await assert.rejects(() => repo.atualizarArea(area.id, { nome: 'Renomeada' }));
  falso.falharAoGravar = false;
  assert.equal(falso.memoria.get(CHAVE), antes);
});

test('remover não toca no backup de dados corrompidos nem na terapia', async () => {
  const { area } = await cenario();
  falso.memoria.set(BACKUP, 'texto quebrado de mentira');
  falso.memoria.set(TERAPIA, 'registro-ficticio-criptografado');
  await repo.removerArea(area.id, { itens: 'apagar' });
  await repo.criarArea({ nome: 'Mais uma' });
  assert.equal(falso.memoria.get(BACKUP), 'texto quebrado de mentira');
  assert.equal(falso.memoria.get(TERAPIA), 'registro-ficticio-criptografado');
});

// ---------- Exportar e restaurar ----------
test('exportar e restaurar mantém nome, cor e ícone das áreas', async () => {
  await repo.criarArea({ nome: 'Coração', cor: 'vinho', icone: 'coracao' });
  const texto = JSON.stringify(await repo.montarCopia());
  falso.clear();
  const conf = await repo.conferirCopia(texto);
  assert.equal(conf.ok, true);
  assert.equal((await repo.restaurarCopia(conf.dados)).ok, true);
  const a = (await repo.listarAreas()).find((x) => x.nome === 'Coração');
  assert.deepEqual([a.cor, a.icone], ['vinho', 'coracao']);
});

test('cópia antiga sem cor e ícone restaura com o visual antigo por nome', async () => {
  const texto = JSON.stringify({
    versao: 1,
    areas: [{ id: 'a1', nome: 'Trabalho' }, { id: 'a2', nome: 'Casa' }, { id: 'a3', nome: 'Qualquer' }],
    tarefas: [], rotinas: [],
  });
  const conf = await repo.conferirCopia(texto);
  assert.equal(conf.ok, true);
  assert.equal(conf.dados.versao, 1);
  await repo.restaurarCopia(conf.dados);
  const por = Object.fromEntries((await repo.listarAreas()).map((a) => [a.nome, [a.cor, a.icone]]));
  assert.deepEqual(por, { Trabalho: ['verde-azulado', 'maleta'], Casa: ['marrom', 'casa'], Qualquer: ['azul', 'livro'] });
});

test('cópia com cor e ícone inválidos restaura com o padrão, sem recusar', async () => {
  const texto = JSON.stringify({ versao: 1, areas: [{ id: 'a1', nome: 'Estudos', cor: 'neon', icone: 'x'.repeat(500) }], tarefas: [], rotinas: [] });
  const conf = await repo.conferirCopia(texto);
  assert.equal(conf.ok, true);
  await repo.restaurarCopia(conf.dados);
  const a = (await repo.listarAreas())[0];
  assert.deepEqual([a.cor, a.icone], ['azul', 'livro']);
});

test('cópia com ícone antigo "faculdade" restaura como livro', async () => {
  const texto = JSON.stringify({ versao: 1, areas: [{ id: 'a1', nome: 'Z', cor: 'roxo', icone: 'faculdade' }], tarefas: [], rotinas: [] });
  const conf = await repo.conferirCopia(texto);
  assert.equal(conf.dados.areas[0].icone, 'livro');
  assert.equal(conf.dados.areas[0].cor, 'roxo');
});

// ---------- Visual mostrado na tela ----------
test('visualDaAreaUnica: área válida usa a cor da chave (variável CSS) e o desenho do ícone', () => {
  const v = visualDaAreaUnica({ nome: 'Estudos', cor: 'roxo', icone: 'folha' });
  assert.equal(v.nome, 'Estudos');
  assert.equal(v.cor, 'var(--area-roxo)');
  assert.equal(v.semArea, false);
  assert.match(v.desenho, /^<path/);
});

test('visualDaAreaUnica: ausente, sem nome ou dados quebrados viram "Sem área"', () => {
  for (const a of [null, undefined, {}, { nome: '' }, { nome: '   ' }, { nome: 5 }, 'texto']) {
    const v = visualDaAreaUnica(a);
    assert.equal(v.nome, 'Sem área');
    assert.equal(v.semArea, true);
    assert.equal(v.cor, 'var(--area-sem)');
  }
});

test('visualDaAreaUnica: cor hostil nunca chega ao estilo, só variáveis fixas', () => {
  for (const v of HOSTIS) {
    const r = visualDaAreaUnica({ nome: 'X', cor: v, icone: v });
    assert.equal(r.cor, 'var(--area-azul)');
  }
  // área antiga pelo nome
  assert.equal(visualDaAreaUnica({ nome: 'casa' }).cor, 'var(--area-marrom)');
});

test('renomear mantém a cor na tela (a cor vem do campo, não do nome)', async () => {
  const { area } = await repo.criarArea({ nome: 'Casa nova', cor: 'vinho' });
  const r = await repo.atualizarArea(area.id, { nome: 'Faculdade extra' });
  assert.equal(visualDaAreaUnica(r.area).cor, 'var(--area-vinho)');
});
