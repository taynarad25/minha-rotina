// Ícone SVG decorativo, usado por várias telas.
// "desenho" é sempre um texto FIXO nosso (nunca digitado pela usuária), por isso innerHTML é seguro.
// Cria um <svg> decorativo (o texto ao lado já diz o que é).
// "caixa" é o tamanho da área do desenho (padrão 24 x 24; as carinhas do humor usam 32 x 32).
export function criarIcone(desenho, classe, caixa = '0 0 24 24') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', caixa);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', classe);
  svg.innerHTML = desenho;
  return svg;
}

// Engrenagem (D26): botão "Gerenciar áreas" da tela Dia. Desenho próprio, sem biblioteca.
// Contorno com 8 dentes simétricos (raio 7,5 no vão e 10 na ponta, a cada 45 graus)
// e um círculo no centro. Só traço, sem preenchimento, como os outros ícones.
export const ICONE_ENGRENAGEM =
  '<path d="M10.2 4.7L10.6 2.1H13.4L13.8 4.7L15.9 5.6L18 4L20 6L18.4 8.1L19.3 10.2L21.9 10.6V13.4L19.3 13.8L18.4 15.9L20 18L18 20L15.9 18.4L13.8 19.3L13.4 21.9H10.6L10.2 19.3L8.1 18.4L6 20L4 18L5.6 15.9L4.7 13.8L2.1 13.4V10.6L4.7 10.2L5.6 8.1L4 6L6 4L8.1 5.6Z"/><circle cx="12" cy="12" r="3"/>';
