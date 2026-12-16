// Tela "Áreas" (aba). A lista de tarefas por área vem na história E1-F3-H1; por enquanto
// ela tem o botão "Gerenciar" (criar, renomear e remover áreas) e um texto provisório.
// Tudo montado com textContent (nunca innerHTML).
import { listarAreas } from '../dados/repositorio.js';

export function criarTela({ abrirGerenciar } = {}) {
  const secao = document.createElement('section');

  // Cabeçalho: título e botão "Gerenciar" (secundário, 48px).
  const cabecalho = document.createElement('header');
  cabecalho.className = 'cabecalho-areas';
  const titulo = document.createElement('h1');
  titulo.textContent = 'Áreas';
  const botaoGerenciar = document.createElement('button');
  botaoGerenciar.type = 'button';
  botaoGerenciar.className = 'botao-secundario botao-gerenciar';
  botaoGerenciar.textContent = 'Gerenciar';
  botaoGerenciar.addEventListener('click', () => { if (abrirGerenciar) abrirGerenciar(); });
  cabecalho.append(titulo, botaoGerenciar);

  const frase = document.createElement('p');
  frase.className = 'apoio';
  secao.append(cabecalho, frase);
  secao.botaoGerenciar = botaoGerenciar; // o abas.js devolve o foco aqui ao voltar

  // Chamada pelo abas.js toda vez que a aba abre (ou volta de "Gerenciar áreas").
  secao.atualizar = async () => {
    try {
      const areas = await listarAreas();
      frase.textContent = areas.length === 0
        ? 'Nenhuma área ainda. Toque em Gerenciar para criar uma.'
        : 'Em construção. Aqui vão aparecer as tarefas de cada área.';
    } catch (erro) {
      console.error('Falha ao carregar as áreas.');
    }
  };
  return secao;
}
