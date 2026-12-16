// Testes dos NOMES das áreas na tela (E1-F3-H3): nomeParaExibir e o aviso do nome reservado "Sem área".
// Só dados inventados; localStorage falso (memória).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarLocalStorageFalso, CHAVE } from './auxiliar.js';

const falso = instalarLocalStorageFalso(); // antes de importar o app
const repo = await import('../app/js/dados/repositorio.js');
const { NOME_SEM_AREA, normalizarNome } = await import('../app/js/dados/areas.js');
const { nomeParaExibir, visualDaAreaUnica, visualDaArea } = await import('../app/js/telas/areas-visual.js');

beforeEach(() => { falso.clear(); falso.falharAoGravar = false; });

// ---------- nomeParaExibir ----------
test('as 3 áreas iniciais aparecem com inicial maiúscula', () => {
  assert.equal(nomeParaExibir('faculdade'), 'Faculdade');
  assert.equal(nomeParaExibir('trabalho'), 'Trabalho');
  assert.equal(nomeParaExibir('casa'), 'Casa');
});

test('nome que a usuária escreveu aparece exatamente como ela escreveu', () => {
  for (const nome of ['Academia', 'saúde mental', 'FAMÍLIA', 'Faculdade', 'casa de praia', ' casa']) {
    assert.equal(nomeParaExibir(nome), nome);
  }
});

test('nomeParaExibir não quebra com valores estranhos e ignora nomes de objeto', () => {
  for (const estranho of ['', undefined, null, 42, 'constructor', 'toString', '__proto__', 'hasOwnProperty']) {
    assert.equal(nomeParaExibir(estranho), estranho);
  }
});

test('visualDaAreaUnica e visualDaArea mostram o nome já formatado', () => {
  assert.equal(visualDaAreaUnica({ id: 'a', nome: 'casa' }).nome, 'Casa');
  assert.equal(visualDaAreaUnica({ id: 'b', nome: 'Yoga' }).nome, 'Yoga');
  assert.equal(visualDaArea({ a: { id: 'a', nome: 'trabalho' } }, 'a').nome, 'Trabalho');
  assert.equal(visualDaAreaUnica(null).nome, 'Sem área');
});

test('só a exibição muda: o nome guardado e a cópia dos dados continuam em minúsculas', async () => {
  const areas = await repo.listarAreas();
  const nomes = areas.map((a) => a.nome);
  assert.deepEqual(nomes, ['faculdade', 'trabalho', 'casa']);
  assert.deepEqual(areas.map((a) => visualDaAreaUnica(a).nome), ['Faculdade', 'Trabalho', 'Casa']);
  const gravado = JSON.parse(falso.memoria.get(CHAVE));
  assert.deepEqual(gravado.areas.map((a) => a.nome), ['faculdade', 'trabalho', 'casa']);
});

test('área nova com nome igual a uma inicial (outra forma) continua recusada como repetida', async () => {
  const r = await repo.criarArea({ nome: 'CASA' });
  assert.deepEqual([r.ok, r.motivo], [false, 'nome-repetido']);
});

// ---------- Nome reservado "Sem área" ----------
test('"Sem área" (e variações) é recusado pelo repositório com o motivo nome-repetido', async () => {
  for (const nome of ['Sem área', 'sem area', '  SEM   ÁREA ', 'Sem Área']) {
    const r = await repo.criarArea({ nome });
    assert.deepEqual([r.ok, r.motivo], [false, 'nome-repetido'], nome);
    assert.equal(normalizarNome(nome), NOME_SEM_AREA);
  }
});

test('renomear uma área para "Sem área" também é recusado', async () => {
  const [primeira] = await repo.listarAreas();
  const r = await repo.atualizarArea(primeira.id, { nome: 'Sem área' });
  assert.deepEqual([r.ok, r.motivo], [false, 'nome-repetido']);
  assert.equal((await repo.listarAreas())[0].nome, 'faculdade');
});

test('um nome parecido com "Sem área" mas diferente é aceito', async () => {
  const r = await repo.criarArea({ nome: 'Sem áreas' });
  assert.equal(r.ok, true);
});

test('a folha troca "já existe" pelo aviso de nome reservado só quando o nome é "Sem área"', () => {
  // A folha usa DOM (não roda no Node), então conferimos o texto do código dela.
  const fonte = readFileSync(new URL('../app/js/telas/folha-area.js', import.meta.url), 'utf8');
  assert.match(fonte, /'nome-reservado': 'O nome "Sem área" é reservado\. Escolha outro nome\.'/);
  assert.match(fonte, /resultado\.motivo === 'nome-repetido' && normalizarNome\(inNome\.value\) === NOME_SEM_AREA/);
  // E a mensagem aparece junto do campo (lista de problemas de nome), com o foco de volta nele.
  assert.match(fonte, /\['nome-vazio', 'nome-repetido', 'nome-reservado', 'nome-grande'\]\.includes/);
});

test('os avisos de "criada" e "renomeada" usam o mesmo nome da lista (nomeParaExibir)', () => {
  const fonte = readFileSync(new URL('../app/js/telas/gerenciar-areas.js', import.meta.url), 'utf8');
  assert.match(fonte, /Área renomeada para \$\{nomeParaExibir\(r\.area\.nome\)\}/);
  assert.match(fonte, /Área \$\{nomeParaExibir\(r\.area\.nome\)\} criada/);
});
