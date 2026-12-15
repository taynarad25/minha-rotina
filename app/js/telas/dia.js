// Tela "Dia": conteúdo provisório. Devolve uma <section> montada com textContent
// (nunca innerHTML), para não ter risco com texto de usuário no futuro.
export function criarTela() {
  const secao = document.createElement('section');

  const titulo = document.createElement('h1');
  titulo.textContent = 'Dia';

  const frase = document.createElement('p');
  frase.textContent = 'Em construção. Aqui vão aparecer as tarefas e rotinas de hoje.';

  secao.append(titulo, frase);

  // Aviso discreto: nesta etapa nada vai para a nuvem (continua visível na tela do Dia).
  const aviso = document.createElement('p');
  aviso.className = 'aviso-dados';
  aviso.textContent = 'Seus dados ficam só neste aparelho. Se você limpar os dados do navegador, trocar de celular ou desinstalar o app, perde tudo.';
  secao.append(aviso);

  return secao;
}
