// Guarda os dados no localStorage do navegador (etapa 1: tudo só neste aparelho).
// Só o repositorio.js deve usar este arquivo. Na etapa 3 ele será trocado
// por outro que fala com a nuvem, sem mudar as telas.
//
// Tudo fica em UM texto JSON na chave abaixo, com este formato:
// { versao: 1, areas: [...], tarefas: [...], rotinas: [...] }
// (Terapia NÃO entra aqui: no futuro terá chave própria, protegida por PIN.)

import { completarVisual } from './areas.js';

const CHAVE = 'minhaRotina:dados';
const CHAVE_BACKUP = 'minhaRotina:dados-corrompidos'; // cópia do texto quebrado
export const VERSAO = 1; // exportada para a cópia de dados (D33) usar o mesmo número
const COLECOES = ['areas', 'tarefas', 'rotinas'];

// Áreas que existem na primeira execução (D11). Ela pode mudar depois.
function areasIniciais() {
  const agora = new Date().toISOString();
  return ['faculdade', 'trabalho', 'casa'].map((nome) => ({
    id: gerarId(),
    nome,
    ...completarVisual({ nome }), // grava cor e ícone (D41): faculdade = azul + livro, etc.
    atualizadaEm: agora,
  }));
}

// Cria um id único no próprio aparelho (sem servidor).
function gerarId() {
  if (globalThis.crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

// Dados novos, para a primeira execução ou quando o que estava salvo quebrou.
function dadosIniciais() {
  return { versao: VERSAO, areas: areasIniciais(), tarefas: [], rotinas: [] };
}

// Dados que NÃO podem ser gravados (D91): são só "de mentirinha", na memória, para a
// tela não quebrar enquanto o que está guardado no aparelho precisa ser preservado.
const somenteLeitura = new WeakSet();

function dadosSemGravar() {
  const dados = dadosIniciais();
  somenteLeitura.add(dados);
  return dados;
}

// O texto guardado foi escrito por uma versão MAIS NOVA do app? (D91)
// Texto que nem é JSON responde false (aí é corrupção de verdade).
function ehDeVersaoNova(texto) {
  try {
    const versao = JSON.parse(texto)?.versao;
    return typeof versao === 'number' && versao > VERSAO;
  } catch (_) {
    return false;
  }
}

// Confere se o objeto lido tem a forma esperada.
// Obs.: hoje só existe a versao 1. Versao maior NÃO é corrupção (veja ehDeVersaoNova).
// Quando a versao mudar, a migração por versão entra aqui.
function formatoValido(dados) {
  return (
    dados !== null &&
    typeof dados === 'object' &&
    dados.versao === VERSAO &&
    COLECOES.every((nome) => Array.isArray(dados[nome]))
  );
}

// Descarta itens que não sejam objetos (null, números, textos...) dentro das listas.
function limparItens(dados) {
  for (const nome of COLECOES) {
    dados[nome] = dados[nome].filter(
      (item) => item !== null && typeof item === 'object' && !Array.isArray(item)
    );
  }
  return dados;
}

// Tenta gravar sem lançar erro (armazenamento cheio ou bloqueado).
function tentarGravar(dados) {
  try {
    gravarTudo(dados);
  } catch (_) {
    console.error('Não foi possível salvar os dados iniciais.');
  }
}

// Lê tudo e não lança erro: mesmo com armazenamento cheio ou bloqueado devolve
// dados iniciais. Se o JSON estiver corrompido, guarda uma cópia
// do texto quebrado (para não perder de vez) e recomeça com dados iniciais.
// Se a cópia NÃO puder ser guardada, ou se os dados forem de uma versão mais nova do
// app, o que está no aparelho não é tocado: nem agora, nem pelas gravações seguintes (D91).
function lerTudo() {
  let texto;
  try {
    texto = localStorage.getItem(CHAVE);
  } catch (erro) {
    console.error('Não foi possível acessar o armazenamento.');
    // Não sabemos o que está guardado, então não gravamos por cima (D91).
    return dadosSemGravar(); // ex.: navegador bloqueou o localStorage
  }

  if (texto === null) {
    // Primeira execução: cria as áreas iniciais e já salva.
    const novos = dadosIniciais();
    tentarGravar(novos);
    return novos;
  }

  if (ehDeVersaoNova(texto)) {
    console.error('Dados de uma versão mais nova do app; nada será gravado.');
    return dadosSemGravar();
  }

  try {
    const dados = JSON.parse(texto);
    if (!formatoValido(dados)) throw new Error('formato inesperado');
    return limparItens(dados);
  } catch (erro) {
    console.error('Dados salvos estavam corrompidos; recomeçando.');
    // Atenção: este backup é SOBRESCRITO se houver uma segunda corrupção.
    // NÃO reaproveitar este mecanismo para a terapia: lá tudo é cifrado,
    // inclusive qualquer cópia (aqui o texto é guardado sem cifra).
    try {
      localStorage.setItem(CHAVE_BACKUP, texto);
    } catch (_) {
      // Sem espaço para o backup: o texto original é a única cópia, então fica como está.
      // A próxima leitura tenta o backup de novo.
      console.error('Não foi possível guardar a cópia dos dados corrompidos; nada será gravado.');
      return dadosSemGravar();
    }
    const novos = dadosIniciais();
    tentarGravar(novos);
    return novos;
  }
}

// Grava tudo de uma vez.
function gravarTudo(dados) {
  if (somenteLeitura.has(dados)) {
    throw new Error('Não foi possível salvar os dados neste aparelho.');
  }
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
  } catch (erro) {
    // Pode acontecer se o armazenamento estiver cheio ou bloqueado.
    throw new Error('Não foi possível salvar os dados neste aparelho.');
  }
}

// Valida o nome da coleção para evitar erro de digitação.
function conferirColecao(colecao) {
  if (!COLECOES.includes(colecao)) throw new Error(`Coleção desconhecida: ${colecao}`);
}

// ---- Operações genéricas (as mesmas para áreas, tarefas e rotinas) ----

export function listar(colecao) {
  conferirColecao(colecao);
  return lerTudo()[colecao];
}

export function criar(colecao, item) {
  conferirColecao(colecao);
  const dados = lerTudo();
  const novo = { ...item, id: gerarId(), atualizadaEm: new Date().toISOString() };
  dados[colecao].push(novo);
  gravarTudo(dados);
  return novo;
}

// Muda só os campos informados. Devolve o item atualizado (ou null se não existir).
export function atualizar(colecao, id, mudancas) {
  conferirColecao(colecao);
  const dados = lerTudo();
  const posicao = dados[colecao].findIndex((item) => item.id === id);
  if (posicao === -1) return null;
  const atualizado = {
    ...dados[colecao][posicao],
    ...mudancas,
    id, // o id nunca muda
    atualizadaEm: new Date().toISOString(),
  };
  dados[colecao][posicao] = atualizado;
  gravarTudo(dados);
  return atualizado;
}

// Apaga o item. Devolve true se existia.
export function apagar(colecao, id) {
  conferirColecao(colecao);
  const dados = lerTudo();
  const restantes = dados[colecao].filter((item) => item.id !== id);
  if (restantes.length === dados[colecao].length) return false;
  dados[colecao] = restantes;
  gravarTudo(dados);
  return true;
}

// ---- Remover uma área (D24, D41): TUDO OU NADA ----
// Faz as mudanças só na memória e grava com UM único setItem (gravarTudo). Se a gravação
// falhar, gravarTudo lança erro e o que estava guardado continua intacto.
//  - apagarItens = false: as tarefas e rotinas da área ficam, com areaId: null ("Sem área");
//  - apagarItens = true: as tarefas e rotinas da área são apagadas junto.
// Devolve { tarefas, rotinas } (quantas ficaram sem área, ou quantas foram apagadas),
// ou null se a área não existe.
export function removerAreaComItens(id, apagarItens) {
  const dados = lerTudo();
  if (!dados.areas.some((area) => area.id === id)) return null;

  let tarefas = 0;
  let rotinas = 0;
  for (const nome of ['tarefas', 'rotinas']) {
    const daArea = dados[nome].filter((item) => item.areaId === id);
    if (nome === 'tarefas') tarefas = daArea.length; else rotinas = daArea.length;
    if (apagarItens) {
      dados[nome] = dados[nome].filter((item) => item.areaId !== id);
    } else {
      // Cópia nova de cada item (sem mexer no objeto antigo) com a área tirada.
      dados[nome] = dados[nome].map((item) => (item.areaId === id ? { ...item, areaId: null } : item));
    }
  }
  dados.areas = dados.areas.filter((area) => area.id !== id);
  gravarTudo(dados); // um só setItem
  return { tarefas, rotinas };
}

// ---- Restaurar uma cópia (D34): troca TUDO de uma vez, "tudo ou nada" ----
// Recebe dados JÁ conferidos (validar-copia.js). Faz só UM setItem, então não existe
// "metade gravado". Se der erro (ex.: armazenamento cheio), devolve o texto antigo e lança erro:
// quem chamou avisa que nada foi alterado.
// NUNCA mexe na chave do backup de dados corrompidos nem na terapia.
export function substituirTudo(novos) {
  if (!formatoValido(novos)) throw new Error('Dados da cópia em formato inesperado.');

  // (a) guarda o texto atual (null = ainda não havia nada gravado)
  let anterior = null;
  try {
    anterior = localStorage.getItem(CHAVE);
  } catch (_) {
    throw new Error('Não foi possível acessar o armazenamento.');
  }

  // Dados de uma versão mais nova do app: nem a cópia restaurada passa por cima (D91).
  if (anterior !== null && ehDeVersaoNova(anterior)) {
    throw new Error('Não foi possível salvar os dados neste aparelho.');
  }

  // (b) grava tudo de uma vez
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novos));
  } catch (_) {
    // (c) falhou: tenta devolver o que havia antes (o setItem que falha normalmente já não muda nada)
    try {
      if (anterior === null) localStorage.removeItem(CHAVE);
      else localStorage.setItem(CHAVE, anterior);
    } catch (__) {
      // sem o que fazer além disso
    }
    throw new Error('Não foi possível salvar os dados neste aparelho.');
  }
}
