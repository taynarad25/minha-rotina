// Tela "Áreas" (aba): uma linha por área, com a quantidade de tarefas pendentes (E1-F3-H1).
// Tocar numa linha abre a tela daquela área (subtela, cuidada pelo abas.js).
// Só LÊ os dados. Nomes entram na tela só com textContent (nunca innerHTML).
import { listarAreas, listarTarefas } from '../dados/repositorio.js';
import { resumoPorArea, textoPendentes } from '../dados/por-area.js';
import { visualDaAreaUnica } from './areas-visual.js';
import { criarIcone } from './icone.js';

export function criarTela({ abrirGerenciar, abrirArea } = {}) {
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

  // Tudo o que muda (lista, textos de vazio ou erro) fica dentro deste bloco.
  const conteudo = document.createElement('div');
  secao.append(cabecalho, conteudo);
  secao.botaoGerenciar = botaoGerenciar; // o abas.js devolve o foco aqui ao voltar do Gerenciar

  // Foco na linha de uma área (o abas.js chama ao voltar da tela da área).
  // Se a linha não existe mais, cai no botão Gerenciar.
  secao.focarLinha = (id) => {
    const linha = [...conteudo.querySelectorAll('.linha-area-botao')].find((b) => b.dataset.areaId === id);
    (linha || botaoGerenciar).focus({ preventScroll: true });
  };

  // Uma linha da lista: o cartão inteiro é um botão (alvo grande).
  function criarLinha(item) {
    const visual = visualDaAreaUnica(item.area);
    const contagem = textoPendentes(item.pendentes);

    const li = document.createElement('li');
    li.className = 'cartao-tarefa linha-area linha-area-toque';
    li.style.setProperty('--cor-area', visual.cor);

    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'linha-area-botao';
    botao.dataset.areaId = item.id;
    // Rótulo fixo para o leitor de tela: "Casa, 3 pendentes".
    botao.setAttribute('aria-label', `${visual.nome}, ${contagem}`);

    const textos = document.createElement('span');
    textos.className = 'textos-linha-area';
    const nome = document.createElement('span');
    nome.className = 'nome-area';
    nome.textContent = visual.nome;
    const quantas = document.createElement('span');
    quantas.className = 'contagem-area';
    quantas.textContent = contagem;
    textos.append(nome, quantas);

    // Ícone da área, textos e a seta "›" (desenhos fixos nossos).
    botao.append(
      criarIcone(visual.desenho, 'icone-linha-area'),
      textos,
      criarIcone('<path d="M9 6l6 6-6 6"/>', 'seta-linha-area'),
    );
    botao.addEventListener('click', () => { if (abrirArea) abrirArea(item.id); });
    li.append(botao);
    return li;
  }

  // Chamada pelo abas.js toda vez que a aba abre (ou volta de uma subtela).
  let contador = 0; // evita que uma leitura antiga sobrescreva a nova
  secao.atualizar = async () => {
    const minha = ++contador;
    try {
      const [areas, tarefas] = await Promise.all([listarAreas(), listarTarefas()]);
      if (minha !== contador) return;
      const linhas = resumoPorArea(tarefas, areas);
      const blocos = [];
      // Nenhuma área criada (pode haver só o cartão "Sem área" abaixo do texto).
      if (!linhas.some((l) => l.area)) {
        const frase = document.createElement('p');
        frase.className = 'areas-vazio';
        frase.textContent = 'Nenhuma área ainda.';
        const dica = document.createElement('p');
        dica.className = 'apoio-areas';
        dica.textContent = 'Crie uma para organizar suas tarefas.';
        blocos.push(frase, dica);
      }
      if (linhas.length > 0) {
        const lista = document.createElement('ul');
        lista.className = 'lista-cartoes lista-areas';
        for (const l of linhas) lista.append(criarLinha(l));
        blocos.push(lista);
      }
      conteudo.replaceChildren(...blocos);
    } catch (erro) {
      if (minha !== contador) return;
      console.error('Falha ao carregar as áreas.');
      const msg = document.createElement('p');
      msg.setAttribute('role', 'alert');
      msg.textContent = 'Não foi possível ler as tarefas neste aparelho.';
      conteudo.replaceChildren(msg);
    }
  };
  return secao;
}
