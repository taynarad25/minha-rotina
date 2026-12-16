// Regras das ÁREAS que não dependem de tela (D41): as listas fixas de cor e ícone,
// o nome "normalizado" (para achar nomes repetidos) e o visual padrão de áreas antigas.
//
// Por que "chaves" e não a cor em si? A área guarda só uma palavra de uma lista fixa
// (ex.: "azul", "livro"). Quem desenha (telas/areas-visual.js) traduz a palavra em cor e
// desenho. Assim, mesmo um arquivo de cópia editado à mão nunca põe texto estranho na tela.

// Cores que a usuária pode escolher (paleta do docs/design.md).
export const CORES = ['azul', 'verde-azulado', 'marrom', 'roxo', 'vinho'];

// Ícones que a usuária pode escolher. O ícone "padrao" (losango) existe só para "Sem área".
export const ICONES = ['livro', 'maleta', 'casa', 'coracao', 'estrela', 'folha'];

// Nome reservado: nenhuma área pode se chamar assim (já normalizado).
export const NOME_SEM_AREA = 'sem area';

// Versões antigas do app guardavam o ícone com o nome da área. Lemos como o novo nome.
const APELIDOS_DE_ICONE = { faculdade: 'livro', trabalho: 'maleta' };

// Deixa o nome "comparável": minúsculas, sem acento e com espaços repetidos viram um só.
// Ex.: "  Saúde  Mental " e "saude mental" ficam iguais.
export function normalizarNome(nome) {
  return String(nome ?? '')
    .normalize('NFD')                 // separa a letra do acento ("é" vira "e" + acento)
    .replace(/[\u0300-\u036f]/g, '')  // joga fora os acentos
    .toLowerCase()
    .replace(/\s+/g, ' ')             // vários espaços viram um
    .trim();
}

// Visual das áreas que já existiam antes de cor e ícone serem gravados.
// Casa, Trabalho e Faculdade mantêm exatamente o visual de antes; as outras viram azul + livro.
const VISUAL_DAS_ANTIGAS = {
  faculdade: { cor: 'azul', icone: 'livro' },
  trabalho: { cor: 'verde-azulado', icone: 'maleta' },
  casa: { cor: 'marrom', icone: 'casa' },
};
const VISUAL_PADRAO = { cor: 'azul', icone: 'livro' };

// Visual padrão de um nome (usado quando a área não tem cor ou ícone válidos).
function visualPadraoDoNome(nome) {
  const chave = normalizarNome(nome);
  return Object.hasOwn(VISUAL_DAS_ANTIGAS, chave) ? VISUAL_DAS_ANTIGAS[chave] : VISUAL_PADRAO;
}

export function corPadraoDaArea(nome) {
  return visualPadraoDoNome(nome).cor;
}

// true se o valor é uma cor / um ícone ESCOLHÍVEL. includes numa lista de textos não cai
// na armadilha de "__proto__" ou "constructor" (só vale texto igual a um da lista).
export function corValida(cor) { return typeof cor === 'string' && CORES.includes(cor); }
export function iconeValido(icone) { return typeof icone === 'string' && ICONES.includes(icone); }

// Devolve { cor, icone } SEMPRE válidos para uma área, mesmo antiga ou com dados estranhos.
// Não grava nada: é só leitura (a área só passa a ter os campos gravados quando for editada).
export function completarVisual(area) {
  const dado = area !== null && typeof area === 'object' ? area : {};
  const padrao = visualPadraoDoNome(dado.nome);
  let icone = dado.icone;
  if (typeof icone === 'string' && Object.hasOwn(APELIDOS_DE_ICONE, icone)) {
    icone = APELIDOS_DE_ICONE[icone];
  }
  return {
    cor: corValida(dado.cor) ? dado.cor : padrao.cor,
    icone: iconeValido(icone) ? icone : padrao.icone,
  };
}

// Cor sugerida para uma área NOVA: a primeira ainda não usada; se todas já foram usadas,
// a menos usada (a primeira da lista em caso de empate). Assim, com 6 ou mais áreas,
// as cores voltam ao começo da lista. Recebe a lista de áreas atual.
export function proximaCorLivre(areas) {
  const usos = Object.fromEntries(CORES.map((cor) => [cor, 0]));
  for (const area of areas) usos[completarVisual(area).cor] += 1;
  return CORES.reduce((melhor, cor) => (usos[cor] < usos[melhor] ? cor : melhor), CORES[0]);
}
