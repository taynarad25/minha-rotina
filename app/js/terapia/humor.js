// Humor do dia (E2-F4-H1, D80 e D81): funções PURAS, sem tela e sem cofre.
// Elas só recebem os dados da terapia (o que o cofre devolve em lerDados) e devolvem
// dados NOVOS. Nunca mudam o objeto recebido e nunca guardam nada em lugar nenhum.
//
// Formato dentro do cofre:  { versao: 1, dias: { "2026-12-26": { humor: 4 } } }
//   - cofre novo tem {} (sem chaves): quer dizer "sem registros";
//   - cada dia é um OBJETO, para as próximas histórias (perguntas, texto livre) somarem campos
//     no mesmo dia sem mudar a forma;
//   - ao escrever, tudo que não conhecemos é preservado (campos do dia e do arquivo inteiro).
import { diaValido } from '../dados/datas.js';

// A escala: nota e a palavra que sempre aparece junto da carinha (D80).
export const NOTAS = [
  { nota: 1, palavra: 'Muito mal' },
  { nota: 2, palavra: 'Mal' },
  { nota: 3, palavra: 'Mais ou menos' },
  { nota: 4, palavra: 'Bem' },
  { nota: 5, palavra: 'Muito bem' },
];

export const VERSAO_DADOS = 1;

// Nota válida: número inteiro de 1 a 5 (texto "4" não vale).
export function notaValida(nota) {
  return Number.isInteger(nota) && nota >= 1 && nota <= 5;
}

// A palavra de uma nota ("Bem" para 4) ou null se a nota não existe.
export function palavraDaNota(nota) {
  return notaValida(nota) ? NOTAS[nota - 1].palavra : null;
}

// Objeto "de verdade" ({}), não lista, não null.
function objetoSimples(x) {
  return x !== null && typeof x === 'object' && !Array.isArray(x);
}

// Diz o que são os dados lidos do cofre:
//   'vazio'       objeto sem chaves (cofre novo);
//   'ok'          versao 1 e "dias" é um objeto;
//   'versao-nova' versao inteira maior que 1 (de um app mais novo: NUNCA sobrescrever);
//   'ilegivel'    qualquer outra coisa (NUNCA sobrescrever).
export function classificar(dados) {
  if (!objetoSimples(dados)) return 'ilegivel';
  if (Object.keys(dados).length === 0) return 'vazio';
  const versao = Object.hasOwn(dados, 'versao') ? dados.versao : undefined;
  if (Number.isInteger(versao) && versao > VERSAO_DADOS) return 'versao-nova';
  if (versao === VERSAO_DADOS && Object.hasOwn(dados, 'dias') && objetoSimples(dados.dias)) return 'ok';
  return 'ilegivel';
}

// O dia como está nos dados (objeto) ou null se não existe ou não presta.
// Object.hasOwn + dia validado: nada de "__proto__" ou "constructor" passando por aqui.
function diaNosDados(dados, dia) {
  if (classificar(dados) !== 'ok' || !diaValido(dia)) return null;
  if (!Object.hasOwn(dados.dias, dia)) return null;
  const entrada = dados.dias[dia];
  return objetoSimples(entrada) ? entrada : null;
}

// O humor guardado em "dia" (1 a 5) ou null (sem registro, dia inválido ou humor que não presta).
export function humorDoDia(dados, dia) {
  const entrada = diaNosDados(dados, dia);
  if (entrada === null || !Object.hasOwn(entrada, 'humor')) return null;
  return notaValida(entrada.humor) ? entrada.humor : null;
}

// Dá para escrever neste dado? Só 'vazio' ou 'ok'.
export function podeGravar(dados) {
  const tipo = classificar(dados);
  return tipo === 'vazio' || tipo === 'ok';
}

// Dados novos com o humor "nota" no "dia". Preserva todo o resto. Se o dia no disco estava
// estranho (não era objeto), só ESSE dia é trocado. Devolve null (e não mexe em nada) se o dado
// é de versão nova ou ilegível, se o dia não existe no calendário ou se a nota não vale.
export function comHumor(dados, dia, nota) {
  if (!podeGravar(dados) || !diaValido(dia) || !notaValida(nota)) return null;
  const dias = classificar(dados) === 'ok' ? dados.dias : {};
  const antigo = diaNosDados(dados, dia) ?? {};
  return { ...dados, versao: VERSAO_DADOS, dias: { ...dias, [dia]: { ...antigo, humor: nota } } };
}

// Dados novos SEM o humor do "dia". Se o dia ficar sem nenhum campo, a chave do dia some; se
// sobrar campo de outra história, só o "humor" sai. Mesmas regras de null de comHumor.
export function semHumor(dados, dia) {
  if (!podeGravar(dados) || !diaValido(dia)) return null;
  if (classificar(dados) === 'vazio') return { ...dados };
  const dias = { ...dados.dias };
  const antigo = diaNosDados(dados, dia);
  if (antigo !== null) {
    const { humor: _tirado, ...resto } = antigo;
    if (Object.keys(resto).length === 0) delete dias[dia];
    else dias[dia] = resto;
  }
  return { ...dados, dias };
}
