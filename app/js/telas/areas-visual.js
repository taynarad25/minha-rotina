// Como uma área aparece na tela: nome, ícone e cor (D41).
// A área guarda só CHAVES (ex.: cor "azul", ícone "livro"). Este arquivo traduz a chave em
// cor e desenho usando tabelas FIXAS nossas. Assim, mesmo um arquivo de cópia editado à mão
// nunca joga texto estranho em estilo ou SVG: chave desconhecida cai no visual padrão.
import { completarVisual } from '../dados/areas.js';

// Desenhos dos ícones (SVG fixo, 24x24). "padrao" (losango) é só do "Sem área".
export const ICONES_AREA = {
  livro: '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 4v16"/>',
  maleta: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',
  casa: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  coracao: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  estrela: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  folha: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15z"/><path d="M5 19l8-8"/>',
  padrao: '<path d="M4 4h8l8 8-8 8-8-8z"/>',
};

// Cor de cada chave (variáveis do base.css).
export const CORES_AREA = {
  'azul': 'var(--area-azul)',
  'verde-azulado': 'var(--area-verde-azulado)',
  'marrom': 'var(--area-marrom)',
  'roxo': 'var(--area-roxo)',
  'vinho': 'var(--area-vinho)',
};

// Nomes em português (rótulo acessível dos botões de escolher cor e ícone).
export const NOMES_CORES = { 'azul': 'Azul', 'verde-azulado': 'Verde-azulado', 'marrom': 'Marrom', 'roxo': 'Roxo', 'vinho': 'Vinho' };
export const NOMES_ICONES = { livro: 'Livro', maleta: 'Maleta', casa: 'Casa', coracao: 'Coração', estrela: 'Estrela', folha: 'Folha' };

// Nomes das áreas iniciais, gravadas em minúsculas (armazenamento-local.js). Só a EXIBIÇÃO muda.
const NOMES_INICIAIS = { faculdade: 'Faculdade', trabalho: 'Trabalho', casa: 'Casa' };

// Função ÚNICA que decide como o nome de uma área aparece na tela (Gerenciar, chips e cartões).
// As três áreas iniciais ganham inicial maiúscula; qualquer outro nome aparece exatamente
// como a usuária escreveu. O dado guardado (e a cópia dos dados) não é alterado.
export function nomeParaExibir(nome) {
  return Object.hasOwn(NOMES_INICIAIS, nome) ? NOMES_INICIAIS[nome] : nome;
}

const SEM_AREA = { nome: 'Sem área', desenho: ICONES_AREA.padrao, cor: 'var(--area-sem)', semArea: true };

// Descreve uma área só (sem precisar montar o objeto { id: área } à mão): D41, visualDaArea(area).
// Aceita null/undefined (vira "Sem área"). Devolve { nome, desenho, cor, semArea }.
export function visualDaAreaUnica(area) {
  const nome = area && typeof area.nome === 'string' ? area.nome.trim() : '';
  if (!nome) return SEM_AREA;
  const { cor, icone } = completarVisual(area); // sempre chaves válidas (listas fixas)
  return { nome: nomeParaExibir(nome), desenho: ICONES_AREA[icone], cor: CORES_AREA[cor], semArea: false };
}

// Descreve a área de um id: { nome, desenho, cor, semArea }.
// "areasPorId" é um objeto { id: área }. Sem área, área que sumiu ou com dados quebrados
// (sem nome) caem em "Sem área" com o losango cinza.
export function visualDaArea(areasPorId, areaId) {
  const area = typeof areaId === 'string' && Object.hasOwn(areasPorId, areaId) ? areasPorId[areaId] : null;
  return visualDaAreaUnica(area);
}
