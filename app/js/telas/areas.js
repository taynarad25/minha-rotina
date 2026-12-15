// Tela "Áreas": conteúdo provisório. Devolve uma <section> montada com textContent
// (nunca innerHTML), para não ter risco com texto de usuário no futuro.
export function criarTela() {
  const secao = document.createElement('section');

  const titulo = document.createElement('h1');
  titulo.textContent = 'Áreas';

  const frase = document.createElement('p');
  frase.textContent = 'Em construção. Aqui vão aparecer Faculdade, Trabalho, Casa e Rotina.';

  secao.append(titulo, frase);

  return secao;
}
