// Confere uma cópia de dados (arquivo baixado pela D33) ANTES de ela tocar nos dados do app.
//
// O arquivo é entrada NÃO CONFIÁVEL: pode ter sido editado à mão ou vir de outra pessoa.
// Por isso aqui valem regras estritas:
//   1. Só se copiam, UM A UM, os campos que o app conhece. Campo desconhecido (inclusive
//      "terapia") é jogado fora. Nunca se faz {...item} com dados do arquivo.
//   2. Os campos são lidos com Object.hasOwn, então "__proto__", "constructor" e "prototype"
//      vindos do arquivo nunca são copiados nem mudam nada.
//   3. Tamanhos, tipos e datas são conferidos; texto grande demais é erro (não é cortado).
//   4. Qualquer problema devolve { ok: false } e NADA é gravado (quem grava é outra função).
// Nada aqui lança erro para quem chamou: o resultado é sempre um objeto { ok, ... }.
import { VERSAO } from './armazenamento-local.js';
import { dataDentroDoLimite, feitaEmValida } from './datas.js';
import { completarVisual } from './areas.js';
import { MAX_TITULO, MAX_OBSERVACAO, MAX_NOME_AREA, LIMITE_TAMANHO_ARQUIVO } from './limites.js';

const MAX_ITENS = 5000; // itens por lista
const MAX_ID = 100;     // tamanho do id
const MAX_VISUAL = 30;  // tamanho máximo do texto de cor e de ícone (acima disso vira o visual padrão)

// Cópias que passaram pela conferência. restaurarCopia() só aceita objetos que estão aqui,
// assim ninguém grava dados "no braço" sem ter passado pela validação.
const conferidos = new WeakSet();
export function foiConferido(dados) {
  return typeof dados === 'object' && dados !== null && conferidos.has(dados);
}

// Para parar na primeira falha: lançamos este erro por dentro e o capturamos no fim.
class ErroDeCopia extends Error {
  constructor(motivo, mensagem) {
    super(mensagem);
    this.motivo = motivo; // 'invalido' | 'versao-nova' | 'vazia' | 'grande'
  }
}
function recusar(mensagem, motivo = 'invalido') {
  throw new ErroDeCopia(motivo, mensagem);
}

// true se for um objeto "de verdade" (não null, não lista).
function ehObjeto(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}

// Lê um campo só se ele pertence ao próprio objeto (ignora o que viria do protótipo).
function campo(item, nome) {
  return Object.hasOwn(item, nome) ? item[nome] : undefined;
}

// Texto opcional: ausente/null vira o padrão; se existir precisa ser texto dentro do limite.
function textoOpcional(item, nome, max, rotulo, padrao = '') {
  const v = campo(item, nome);
  if (v === undefined || v === null) return padrao;
  if (typeof v !== 'string') recusar(`${rotulo}: "${nome}" não é texto`);
  if (v.length > max) recusar(`${rotulo}: "${nome}" é grande demais`);
  return v;
}

// Texto obrigatório (não vazio depois de tirar os espaços das pontas).
function textoObrigatorio(item, nome, max, rotulo) {
  const v = textoOpcional(item, nome, max, rotulo, '').trim();
  if (!v) recusar(`${rotulo}: falta "${nome}"`);
  return v;
}

// "atualizadaEm" é uma data ISO. Se faltar ou estiver estranha, usamos agora (não é erro).
function atualizadaEmLimpa(item) {
  const v = campo(item, 'atualizadaEm');
  if (typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v))) return v;
  return new Date().toISOString();
}

// Confere a lista inteira: precisa ser lista, com tamanho limitado, itens que são objetos
// e ids não vazios e sem repetição. "limpar" monta o item novo (só com campos conhecidos).
function conferirLista(bruto, nomeLista, rotuloItem, limpar) {
  if (!Array.isArray(bruto)) recusar(`"${nomeLista}" não é uma lista`);
  if (bruto.length > MAX_ITENS) recusar(`"${nomeLista}" tem itens demais`);
  const ids = new Set();
  return bruto.map((item, i) => {
    const rotulo = `${rotuloItem} ${i + 1}`;
    if (!ehObjeto(item)) recusar(`${rotulo}: item inválido`);
    const id = textoObrigatorio(item, 'id', MAX_ID, rotulo);
    if (ids.has(id)) recusar(`${rotulo}: id repetido`);
    ids.add(id);
    return limpar(item, id, rotulo);
  });
}

// ---- Campos que o app grava hoje em cada coleção (copiados um a um) ----
// Áreas:   id, nome, cor e icone (opcionais), atualizadaEm
// Tarefas: id, titulo, data, areaId, observacao, feita, feitaEm (opcional), atualizadaEm
// Rotinas: ainda não existem telas de rotina (elas chegam na E4). Aceitamos o mínimo seguro
//          (id, titulo, areaId, observacao, atualizadaEm); quando a E4 criar mais campos,
//          eles entram AQUI, e a versão do arquivo sobe se o formato mudar.

function limparArea(item, id, rotulo) {
  const area = {
    id,
    nome: textoObrigatorio(item, 'nome', MAX_NOME_AREA, rotulo),
    atualizadaEm: atualizadaEmLimpa(item),
  };
  // Cor e ícone: copiados um a um, e só chaves das listas fixas (areas.js) valem.
  // Valor DESCONHECIDO não recusa a cópia (seria perder dados por um detalhe visual):
  // vira o visual padrão. Cópia antiga, sem os campos, também sai com os dois preenchidos.
  // Número, objeto ou texto longo demais também NÃO recusam: viram '' e, então, o padrão.
  const visual = (nome) => {
    const v = campo(item, nome);
    return typeof v === 'string' && v.length <= MAX_VISUAL ? v : '';
  };
  Object.assign(area, completarVisual({ nome: area.nome, cor: visual('cor'), icone: visual('icone') }));
  return area;
}

// areaId que não existe nas áreas da cópia vira "sem área" (null); isso não é erro.
// O id da área é gravado SEM espaços nas pontas (trim), então o areaId recebe o mesmo
// tratamento antes de comparar; assim " a1 " continua ligado à área "a1".
function areaIdLimpo(item, idsDeAreas, rotulo) {
  const v = campo(item, 'areaId');
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string') recusar(`${rotulo}: "areaId" não é texto`);
  const limpo = v.trim();
  return idsDeAreas.has(limpo) ? limpo : null;
}

function limparTarefa(item, id, rotulo, idsDeAreas) {
  const data = campo(item, 'data');
  if (!dataDentroDoLimite(data)) recusar(`${rotulo}: data inválida`);
  const feita = campo(item, 'feita');
  if (feita !== undefined && typeof feita !== 'boolean') recusar(`${rotulo}: "feita" inválido`);

  const tarefa = {
    id,
    titulo: textoObrigatorio(item, 'titulo', MAX_TITULO, rotulo),
    data,
    areaId: areaIdLimpo(item, idsDeAreas, rotulo),
    observacao: textoOpcional(item, 'observacao', MAX_OBSERVACAO, rotulo),
    feita: feita === true,
    atualizadaEm: atualizadaEmLimpa(item),
  };
  // feitaEm: só vale em tarefa feita e se for um texto de data/hora válido (null/ausente = sem).
  const feitaEm = campo(item, 'feitaEm');
  if (feitaEm !== undefined && feitaEm !== null) {
    if (!feitaEmValida(feitaEm)) recusar(`${rotulo}: "feitaEm" inválido`);
    if (tarefa.feita) tarefa.feitaEm = feitaEm;
  }
  return tarefa;
}

function limparRotina(item, id, rotulo, idsDeAreas) {
  return {
    id,
    titulo: textoObrigatorio(item, 'titulo', MAX_TITULO, rotulo),
    areaId: areaIdLimpo(item, idsDeAreas, rotulo),
    observacao: textoOpcional(item, 'observacao', MAX_OBSERVACAO, rotulo),
    atualizadaEm: atualizadaEmLimpa(item),
  };
}

// Função principal. Recebe o TEXTO do arquivo e devolve:
//   { ok: true, dados, resumo: { areas, tarefas, rotinas, data } }  (dados = objeto novo e limpo)
//   { ok: false, motivo, erro }   motivo: 'invalido' | 'versao-nova' | 'vazia' | 'grande'
// "data" do resumo é o dia (AAAA-MM-DD) em que a cópia foi feita, ou null se não tiver.
export function conferirTexto(texto) {
  try {
    if (typeof texto !== 'string') recusar('o arquivo não é texto');
    // O limite vale aqui também: não confiamos que a tela já olhou o tamanho.
    if (texto.length > LIMITE_TAMANHO_ARQUIVO) recusar('arquivo grande demais', 'grande');

    let bruto;
    try {
      bruto = JSON.parse(texto);
    } catch (_) {
      recusar('não é um JSON válido');
    }
    if (!ehObjeto(bruto)) recusar('o arquivo não tem o formato de uma cópia');

    // Versão: número inteiro, e não mais nova que a do app. Hoje só existe a 1.
    const versao = campo(bruto, 'versao');
    if (!Number.isInteger(versao) || versao < 1) recusar('sem versão válida');
    if (versao > VERSAO) recusar('cópia de uma versão mais nova do app', 'versao-nova');
    // (Quando existir a versão 2, as funções "migrarDe1para2" entram aqui, antes da conferência.)

    // Áreas primeiro: as tarefas e rotinas precisam saber quais áreas existem.
    const areas = conferirLista(campo(bruto, 'areas'), 'areas', 'área', limparArea);
    const idsDeAreas = new Set(areas.map((a) => a.id));
    const tarefas = conferirLista(campo(bruto, 'tarefas'), 'tarefas', 'tarefa',
      (item, id, rotulo) => limparTarefa(item, id, rotulo, idsDeAreas));
    const rotinas = conferirLista(campo(bruto, 'rotinas'), 'rotinas', 'rotina',
      (item, id, rotulo) => limparRotina(item, id, rotulo, idsDeAreas));

    if (areas.length === 0 && tarefas.length === 0 && rotinas.length === 0) {
      recusar('a cópia está vazia', 'vazia');
    }

    // "exportadoEm" só serve para o resumo (não é gravado): dia em que a cópia foi feita.
    const exportadoEm = campo(bruto, 'exportadoEm');
    const data = feitaEmValida(exportadoEm) ? exportadoEm.slice(0, 10) : null;

    // Objeto NOVO, só com o que o app guarda. "terapia" e qualquer outra coisa ficam de fora.
    const dados = { versao: VERSAO, areas, tarefas, rotinas };
    conferidos.add(dados);
    return { ok: true, dados, resumo: { areas: areas.length, tarefas: tarefas.length, rotinas: rotinas.length, data } };
  } catch (erro) {
    if (erro instanceof ErroDeCopia) return { ok: false, motivo: erro.motivo, erro: erro.message };
    // Qualquer outra falha inesperada também vira resultado (nunca lança para a tela).
    return { ok: false, motivo: 'invalido', erro: 'arquivo não pôde ser lido' };
  }
}
