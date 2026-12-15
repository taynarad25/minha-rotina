// Tela "Terapia": conteúdo provisório. Devolve uma <section> montada com textContent
// (nunca innerHTML), para não ter risco com texto de usuário no futuro.
export function criarTela() {
  const secao = document.createElement('section');

  const titulo = document.createElement('h1');
  titulo.textContent = 'Terapia';

  const frase = document.createElement('p');
  frase.textContent = 'Em breve.';

  secao.append(titulo, frase);

  return secao;
}
