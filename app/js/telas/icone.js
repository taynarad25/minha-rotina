// Ícone SVG decorativo, usado por várias telas.
// "desenho" é sempre um texto FIXO nosso (nunca digitado pela usuária), por isso innerHTML é seguro.
// Cria um <svg> decorativo (o texto ao lado já diz o que é).
export function criarIcone(desenho, classe) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', classe);
  svg.innerHTML = desenho;
  return svg;
}
