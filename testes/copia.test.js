// Testes da cópia dos dados: conferirCopia (validar-copia.js) e a ida e volta
// montarCopia -> conferirCopia -> restaurarCopia.
// O arquivo de cópia é "entrada não confiável": pode vir quebrado ou até mal-intencionado.
// Todos os dados abaixo são FICTÍCIOS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { instalarLocalStorageFalso } from './auxiliar.js';

const falso = instalarLocalStorageFalso(); // antes de importar o app
const repo = await import('../app/js/dados/repositorio.js');
const { conferirTexto } = await import('../app/js/dados/validar-copia.js');

// Uma cópia boa de exemplo. Cada teste pega uma versão nova (JSON.parse) para poder estragar.
const COPIA_BOA = JSON.stringify({
  versao: 1,
  exportadoEm: '2026-12-16T10:00:00',
  areas: [{ id: 'a1', nome: 'estudos', atualizadaEm: '2026-12-01T10:00:00.000Z' }],
  tarefas: [{
    id: 't1', titulo: 'Ler capítulo 3', data: '2026-12-17', areaId: 'a1',
    observacao: 'teste', feita: true, feitaEm: '2026-12-16T09:30:00',
    atualizadaEm: '2026-12-16T12:30:00.000Z',
  }],
  rotinas: [],
});
const boa = () => JSON.parse(COPIA_BOA);

// Atalho: confere um objeto (vira texto) ou um texto direto.
const conferir = (valor) => conferirTexto(typeof valor === 'string' ? valor : JSON.stringify(valor));
// Devolve uma cópia boa depois de aplicar "estraga" nela.
const mudar = (estraga) => { const c = boa(); estraga(c); return c; };

// ---- 1. Cópia válida ----
test('cópia válida é aceita e traz o resumo', () => {
  const r = conferir(COPIA_BOA);
  assert.equal(r.ok, true);
  assert.deepEqual(r.resumo, { areas: 1, tarefas: 1, rotinas: 0, data: '2026-12-16' });
  assert.equal(r.dados.tarefas[0].feitaEm, '2026-12-16T09:30:00');
});

// ---- 2. Cópias recusadas (tabela: nome, o que enviar, motivo esperado) ----
// motivo: 'invalido' | 'versao-nova' | 'vazia' | 'grande'
const recusadas = [
  // arquivo quebrado
  ['texto vazio', '', 'invalido'],
  ['não é JSON', 'PNG\u0000\u0001 não sou json', 'invalido'],
  ['JSON cortado', COPIA_BOA.slice(0, 40), 'invalido'],
  ['null', 'null', 'invalido'],
  ['lista no lugar de objeto', '[]', 'invalido'],
  ['número', '42', 'invalido'],
  ['texto JSON', '"oi"', 'invalido'],
  // versão
  ['sem versão', { areas: [], tarefas: [], rotinas: [] }, 'invalido'],
  ['versão em texto', mudar((c) => { c.versao = '1'; }), 'invalido'],
  ['versão 0', mudar((c) => { c.versao = 0; }), 'invalido'],
  ['versão negativa', mudar((c) => { c.versao = -1; }), 'invalido'],
  ['versão decimal', mudar((c) => { c.versao = 1.5; }), 'invalido'],
  ['versão nova (2)', mudar((c) => { c.versao = 2; }), 'versao-nova'],
  ['versão nova (999)', mudar((c) => { c.versao = 999; }), 'versao-nova'],
  // vazia
  ['tudo vazio', { versao: 1, areas: [], tarefas: [], rotinas: [] }, 'vazia'],
  // listas
  ['falta a lista de rotinas', { versao: 1, areas: [], tarefas: [] }, 'invalido'],
  ['tarefas é objeto', mudar((c) => { c.tarefas = {}; }), 'invalido'],
  ['areas é texto', mudar((c) => { c.areas = 'x'; }), 'invalido'],
  ['item null', mudar((c) => { c.tarefas = [null]; }), 'invalido'],
  ['item número', mudar((c) => { c.areas = [5]; }), 'invalido'],
  ['item é lista', mudar((c) => { c.areas = [[]]; }), 'invalido'],
  ['5001 tarefas', mudar((c) => {
    c.tarefas = Array.from({ length: 5001 }, (_, i) => ({ id: `i${i}`, titulo: 'a', data: '2026-12-17' }));
  }), 'invalido'],
  // ids
  ['id repetido', mudar((c) => { c.tarefas.push({ ...c.tarefas[0] }); }), 'invalido'],
  ['id ausente', mudar((c) => { delete c.tarefas[0].id; }), 'invalido'],
  ['id só espaços', mudar((c) => { c.tarefas[0].id = '   '; }), 'invalido'],
  ['id número', mudar((c) => { c.tarefas[0].id = 7; }), 'invalido'],
  ['id enorme', mudar((c) => { c.tarefas[0].id = 'x'.repeat(101); }), 'invalido'],
  // datas da tarefa
  ['data 31/02', mudar((c) => { c.tarefas[0].data = '2026-02-31'; }), 'invalido'],
  ['data formato errado', mudar((c) => { c.tarefas[0].data = '17/12/2026'; }), 'invalido'],
  ['data ausente', mudar((c) => { delete c.tarefas[0].data; }), 'invalido'],
  ['data número', mudar((c) => { c.tarefas[0].data = 20261217; }), 'invalido'],
  ['data antes de 2020', mudar((c) => { c.tarefas[0].data = '2019-12-31'; }), 'invalido'],
  ['data além de 10 anos', mudar((c) => { c.tarefas[0].data = '2099-01-01'; }), 'invalido'],
  ['feitaEm impossível', mudar((c) => { c.tarefas[0].feitaEm = '2026-13-01T10:00:00'; }), 'invalido'],
  ['feitaEm hora 25', mudar((c) => { c.tarefas[0].feitaEm = '2026-12-16T25:00:00'; }), 'invalido'],
  ['feitaEm número', mudar((c) => { c.tarefas[0].feitaEm = 5; }), 'invalido'],
  // textos
  ['título com 121 caracteres', mudar((c) => { c.tarefas[0].titulo = 'x'.repeat(121); }), 'invalido'],
  ['título só espaços', mudar((c) => { c.tarefas[0].titulo = '   '; }), 'invalido'],
  ['título ausente', mudar((c) => { delete c.tarefas[0].titulo; }), 'invalido'],
  ['título número', mudar((c) => { c.tarefas[0].titulo = 123; }), 'invalido'],
  ['título objeto', mudar((c) => { c.tarefas[0].titulo = { a: 1 }; }), 'invalido'],
  ['observação com 501 caracteres', mudar((c) => { c.tarefas[0].observacao = 'x'.repeat(501); }), 'invalido'],
  ['observação número', mudar((c) => { c.tarefas[0].observacao = 9; }), 'invalido'],
  ['nome de área com 61 caracteres', mudar((c) => { c.areas[0].nome = 'x'.repeat(61); }), 'invalido'],
  ['nome de área vazio', mudar((c) => { c.areas[0].nome = ''; }), 'invalido'],
  ['ícone enorme', mudar((c) => { c.areas[0].icone = 'x'.repeat(31); }), 'invalido'],
  ['feita em texto', mudar((c) => { c.tarefas[0].feita = 'sim'; }), 'invalido'],
  ['feita número', mudar((c) => { c.tarefas[0].feita = 1; }), 'invalido'],
  ['areaId número', mudar((c) => { c.tarefas[0].areaId = 3; }), 'invalido'],
  // rotinas
  ['rotina sem título', mudar((c) => { c.rotinas = [{ id: 'r1' }]; }), 'invalido'],
  ['rotina com título enorme', mudar((c) => { c.rotinas = [{ id: 'r1', titulo: 'x'.repeat(121) }]; }), 'invalido'],
  // tamanho do arquivo (2 MB)
  ['arquivo maior que 2 MB', ' '.repeat(2 * 1024 * 1024 + 1), 'grande'],
  // não é texto
  ['entrada que não é texto (objeto)', { versao: 1 }, 'invalido'],
];
for (const [nome, entrada, motivo] of recusadas) {
  test(`recusa: ${nome}`, () => {
    // O último caso passa um objeto direto (não texto) para provar que isso também é recusado.
    const r = nome.startsWith('entrada que não é texto') ? conferirTexto(entrada) : conferir(entrada);
    assert.equal(r.ok, false);
    assert.equal(r.motivo, motivo);
    assert.equal(typeof r.erro, 'string');
  });
}

test('exatamente 2 MB ainda passa da regra de tamanho (a recusa vem por outro motivo)', () => {
  const r = conferirTexto(' '.repeat(2 * 1024 * 1024));
  assert.notEqual(r.motivo, 'grande');
});

// ---- 3. Limites exatos que devem ser ACEITOS (a borda de cada regra) ----
const aceitas = [
  ['título com 120 caracteres', mudar((c) => { c.tarefas[0].titulo = 'x'.repeat(120); })],
  ['observação com 500 caracteres', mudar((c) => { c.tarefas[0].observacao = 'x'.repeat(500); })],
  ['nome de área com 60 caracteres', mudar((c) => { c.areas[0].nome = 'x'.repeat(60); })],
  ['data 01/01/2020', mudar((c) => { c.tarefas[0].data = '2020-01-01'; })],
  ['data 29/02 de ano bissexto', mudar((c) => { c.tarefas[0].data = '2024-02-29'; })],
  ['5000 tarefas', mudar((c) => {
    c.tarefas = Array.from({ length: 5000 }, (_, i) => ({ id: `i${i}`, titulo: 'a', data: '2026-12-17' }));
  })],
  ['sem exportadoEm', mudar((c) => { delete c.exportadoEm; })],
  ['tarefa antiga sem feitaEm', mudar((c) => { delete c.tarefas[0].feitaEm; })],
  ['só áreas (sem tarefas)', mudar((c) => { c.tarefas = []; })],
  ['textos longos com emoji e acento', mudar((c) => { c.tarefas[0].titulo = 'Reunião ✓ 😀 ação'; })],
];
for (const [nome, entrada] of aceitas) {
  test(`aceita: ${nome}`, () => assert.equal(conferir(entrada).ok, true));
}

// ---- 4. Arquivo hostil: campos extras, terapia, __proto__, área inexistente ----
const SUJO = '{"__proto__":{"x":1},"versao":1,"terapia":[{"texto":"segredo fictício"}],'
  + '"areas":[{"id":"a","nome":"A","__proto__":{"y":2},"extra":1}],'
  + '"tarefas":[{"id":"t","titulo":"T","data":"2026-12-17","areaId":"naoexiste",'
  + '"constructor":{"z":1},"prototype":1,"feita":false,"hack":"x"}],"rotinas":[]}';

test('hostil: campos extras e terapia são jogados fora', () => {
  const r = conferir(SUJO);
  assert.equal(r.ok, true);
  const t = r.dados.tarefas[0];
  assert.equal('hack' in t, false);
  assert.equal(Object.hasOwn(t, 'constructor'), false);
  assert.equal(Object.hasOwn(t, 'prototype'), false);
  assert.equal('terapia' in r.dados, false);
  assert.deepEqual(Object.keys(t).sort(), ['areaId', 'atualizadaEm', 'data', 'feita', 'id', 'observacao', 'titulo']);
  assert.deepEqual(Object.keys(r.dados).sort(), ['areas', 'rotinas', 'tarefas', 'versao']);
});

test('hostil: área que não existe vira "sem área" (null), não é erro', () => {
  assert.equal(conferir(SUJO).dados.tarefas[0].areaId, null);
});

test('hostil: __proto__ não polui os objetos do app', () => {
  const r = conferir(SUJO);
  assert.equal(({}).x, undefined);
  assert.equal(({}).y, undefined);
  assert.equal(({}).z, undefined);
  assert.equal(Object.hasOwn(r.dados.areas[0], '__proto__'), false);
  assert.equal(Object.getPrototypeOf(r.dados.tarefas[0]), Object.prototype);
});

test('hostil: __proto__ como único dado também não polui', () => {
  const r = conferir('{"versao":1,"__proto__":{"polui":true},"areas":[{"id":"a","nome":"A"}],"tarefas":[],"rotinas":[]}');
  assert.equal(r.ok, true);
  assert.equal(({}).polui, undefined);
  assert.equal(Object.hasOwn(r.dados, 'polui'), false);
});

test('hostil: título com HTML é guardado como texto, sem ser alterado', () => {
  const r = conferir(mudar((c) => { c.tarefas[0].titulo = '<img src=x onerror=alert(1)>'; }));
  assert.equal(r.ok, true);
  assert.equal(r.dados.tarefas[0].titulo, '<img src=x onerror=alert(1)>');
});

test('feitaEm em tarefa NÃO feita é descartado', () => {
  const r = conferir(mudar((c) => { c.tarefas[0].feita = false; }));
  assert.equal(r.ok, true);
  assert.equal('feitaEm' in r.dados.tarefas[0], false);
});

test('areaId com espaços nas pontas continua ligado à área', () => {
  const r = conferir({
    versao: 1,
    areas: [{ id: ' a1 ', nome: 'A' }],
    tarefas: [{ id: 't', titulo: 'T', data: '2026-12-17', areaId: '  a1 ' }],
    rotinas: [{ id: 'r', titulo: 'R', areaId: ' a1' }],
  });
  assert.equal(r.ok, true);
  assert.equal(r.dados.areas[0].id, 'a1');
  assert.equal(r.dados.tarefas[0].areaId, 'a1');
  assert.equal(r.dados.rotinas[0].areaId, 'a1');
});

// ---- 5. Restaurar só aceita o que foi conferido ----
test('restaurarCopia recusa objeto que não passou pela conferência', async () => {
  const r = await repo.restaurarCopia({ versao: 1, areas: [], tarefas: [], rotinas: [] });
  assert.equal(r.ok, false);
});

test('restaurarCopia recusa texto e valores estranhos', async () => {
  for (const v of [COPIA_BOA, null, undefined, 5, []]) {
    assert.equal((await repo.restaurarCopia(v)).ok, false);
  }
});

// ---- 6. Ida e volta: montarCopia -> conferirCopia -> restaurarCopia ----
test('ida e volta devolve os mesmos dados, inclusive feitaEm', async () => {
  falso.clear();
  const [a0] = await repo.listarAreas(); // as 3 áreas iniciais nascem na primeira leitura
  const t1 = await repo.criarTarefa({ titulo: 'Ler <b>x</b>', areaId: a0.id, data: '2026-12-17', observacao: 'obs', feita: false });
  await repo.criarTarefa({ titulo: 'Sem área', areaId: null, data: '2026-12-31', observacao: '', feita: false });
  await repo.atualizarTarefa(t1.id, { feita: true }); // grava feitaEm

  const copia = await repo.montarCopia();
  const feitaEm = copia.tarefas.find((t) => t.id === t1.id).feitaEm;
  assert.match(feitaEm, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);

  // Passo 1: conferir o texto do arquivo (como se tivesse sido baixado e lido de volta).
  const conferida = await repo.conferirCopia(JSON.stringify(copia, null, 2));
  assert.equal(conferida.ok, true);
  assert.equal(conferida.resumo.tarefas, 2);
  assert.equal(conferida.resumo.areas, 3);
  assert.equal(conferida.resumo.data, copia.exportadoEm.slice(0, 10));

  // Simula "outro aparelho": dados diferentes, com backup e terapia que NÃO podem mudar.
  falso.setItem('minhaRotina:dados', JSON.stringify({ versao: 1, areas: [], tarefas: [], rotinas: [] }));
  falso.setItem('minhaRotina:dados-corrompidos', 'BACKUP FICTICIO');
  falso.setItem('minhaRotina:terapia', 'TERAPIA FICTICIA');

  // Passo 2: restaurar.
  assert.equal((await repo.restaurarCopia(conferida.dados)).ok, true);

  const volta = await repo.montarCopia();
  const ordenar = (lista) => JSON.stringify(lista.map((o) => Object.fromEntries(Object.entries(o).sort())));
  assert.equal(ordenar(volta.tarefas), ordenar(copia.tarefas));
  assert.equal(ordenar(volta.areas), ordenar(copia.areas));
  assert.equal(volta.tarefas.find((t) => t.id === t1.id).feitaEm, feitaEm); // feitaEm mantido
  assert.equal(volta.tarefas.find((t) => t.id === t1.id).titulo, 'Ler <b>x</b>');
  assert.equal(falso.getItem('minhaRotina:dados-corrompidos'), 'BACKUP FICTICIO');
  assert.equal(falso.getItem('minhaRotina:terapia'), 'TERAPIA FICTICIA');
});

test('a cópia exportada não inclui terapia nem o backup de dados corrompidos', async () => {
  falso.setItem('minhaRotina:terapia', 'TERAPIA FICTICIA');
  const copia = await repo.montarCopia();
  assert.deepEqual(Object.keys(copia).sort(), ['areas', 'exportadoEm', 'rotinas', 'tarefas', 'versao']);
  assert.equal(JSON.stringify(copia).includes('FICTICIA'), false);
});

// ---- 7. Só vale o que está DENTRO do item (nunca o que vem "emprestado" do protótipo) ----
test('campo herdado do protótipo não conta (Object.hasOwn)', () => {
  Object.prototype.titulo = 'EMPRESTADO'; // simula um protótipo sujo, só durante este teste
  try {
    const r = conferir(mudar((c) => { delete c.tarefas[0].titulo; }));
    assert.equal(r.ok, false); // sem título próprio, a tarefa é recusada
  } finally {
    delete Object.prototype.titulo; // sempre limpa, mesmo se o teste falhar
  }
});
