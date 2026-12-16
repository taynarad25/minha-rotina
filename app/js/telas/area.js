// Tela de UMA área (E1-F3-H1): só leitura. Mostra as tarefas pendentes e depois as últimas feitas.
// É uma subtela da aba Áreas (como Próximas e Gerenciar): o abas.js abre, volta e guarda o histórico.
// Marcar, editar e apagar NÃO existem aqui (primeira versão); para isso, use o Dia ou as Próximas.
// Dados da usuária entram só com textContent (dentro do criarCartao e abaixo).
import { listarTarefas, listarAreas } from '../dados/repositorio.js';
import { tarefasDaArea, ID_SEM_AREA } from '../dados/por-area.js';
import { hoje } from '../dados/datas.js';
import { visualDaAreaUnica } from './areas-visual.js';
import { criarCartao, horaDaConclusao } from './dia.js';
import { criarIcone } from './icone.js';

// voltar(): função do abas.js que volta à aba Áreas.
// abrirFeitas(): abre o histórico geral (tela "Tarefas feitas").
export function criarTela({ voltar, abrirFeitas } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-proximas tela-area'; // reaproveita o visual da tela Próximas

  // Cabeçalho: botão Voltar (48px) e título com o ícone e o nome da área.
  const botaoVoltar = document.createElement('button');
  botaoVoltar.type = 'button';
  botaoVoltar.className = 'botao-voltar';
  botaoVoltar.setAttribute('aria-label', 'Voltar para Áreas');
  const textoVoltar = document.createElement('span');
  textoVoltar.textContent = 'Áreas';
  botaoVoltar.append(criarIcone('<path d="M15 6l-6 6 6 6"/>', 'icone-botao'), textoVoltar);
  botaoVoltar.addEventListener('click', () => { if (voltar) voltar(); });

  const h1 = document.createElement('h1');
  h1.className = 'titulo-area';
  h1.tabIndex = -1; // recebe o foco por código ao abrir a tela
  const conteudo = document.createElement('div');
  secao.append(botaoVoltar, h1, conteudo);
  secao.titulo = h1;

  let idAtual = ID_SEM_AREA; // área que está aberta

  // Título (h2) de um bloco, ligado à lista por aria-labelledby (a lista vira "grupo rotulado").
  function criarBloco(texto, idTitulo, lista) {
    const bloco = document.createElement('section');
    bloco.setAttribute('aria-labelledby', idTitulo);
    const h2 = document.createElement('h2');
    h2.id = idTitulo;
    h2.textContent = texto;
    bloco.append(h2, lista);
    return bloco;
  }

  function criarMensagem(frase, dica) {
    const vazio = document.createElement('div');
    vazio.className = 'area-vazia';
    const p = document.createElement('p');
    p.className = 'frase';
    p.textContent = frase;
    vazio.append(p);
    if (dica) {
      const apoio = document.createElement('p');
      apoio.className = 'apoio';
      apoio.textContent = dica;
      vazio.append(apoio);
    }
    return vazio;
  }

  let contador = 0; // evita que uma leitura antiga sobrescreva a nova
  async function atualizar() {
    const minha = ++contador;
    try {
      const [tarefas, areas] = await Promise.all([listarTarefas(), listarAreas()]);
      if (minha !== contador) return;
      const dados = tarefasDaArea(tarefas, areas, idAtual);

      // Título: ícone na cor da área + nome (textContent). Área que sumiu vira "Sem área".
      const visual = visualDaAreaUnica(dados.area);
      h1.style.setProperty('--cor-area', visual.cor);
      const nome = document.createElement('span');
      nome.textContent = visual.nome;
      h1.replaceChildren(criarIcone(visual.desenho, 'icone-linha-area'), nome);

      // Mapa { id: área } para o cartão achar a etiqueta (sem nomes como "__proto__").
      const areasPorId = Object.create(null);
      for (const a of areas) if (a && typeof a.id === 'string') areasPorId[a.id] = a;

      const blocos = [];
      if (dados.vazio === 'nenhuma') {
        blocos.push(criarMensagem('Nenhuma tarefa nesta área ainda.', 'Crie uma na aba Nova.'));
      } else if (dados.vazio === 'nada-pendente') {
        blocos.push(criarMensagem('Nada pendente nesta área.'));
      }

      // Pendentes: as com data antes de hoje levam o aviso "Atrasada" (texto e ícone).
      if (dados.pendentes.length > 0) {
        const lista = document.createElement('ul');
        lista.className = 'lista-cartoes';
        const acoes = { somenteLeitura: true };
        for (const t of dados.pendentes) lista.append(criarCartao(t, areasPorId, acoes, typeof t.data === 'string' && t.data < hoje()));
        blocos.push(criarBloco('Pendentes', 'titulo-pendentes', lista));
      }

      // Feitas: no máximo 10; se houver mais, o botão leva ao histórico geral.
      if (dados.feitas.length > 0) {
        const lista = document.createElement('ul');
        lista.className = 'lista-cartoes';
        const acoes = {
          somenteLeitura: true,
          mostrarDataTarefa: true,
          linhaExtra: (t) => { const h = horaDaConclusao(t.feitaEm); return h ? `Feita às ${h}` : ''; },
        };
        for (const t of dados.feitas) lista.append(criarCartao(t, areasPorId, acoes));
        blocos.push(criarBloco('Feitas', 'titulo-feitas', lista));
      }
      if (dados.haMaisFeitas) {
        const mais = document.createElement('button');
        mais.type = 'button';
        mais.className = 'botao-proximas botao-ver-feitas';
        const texto = document.createElement('span');
        texto.textContent = 'Ver todas as tarefas feitas';
        mais.append(texto, criarIcone('<path d="M9 6l6 6-6 6"/>', 'icone-botao'));
        mais.addEventListener('click', () => { if (abrirFeitas) abrirFeitas(); });
        blocos.push(mais);
      }
      conteudo.replaceChildren(...blocos);
    } catch (erro) {
      if (minha !== contador) return;
      console.error('Falha ao carregar as tarefas da área.');
      const msg = document.createElement('p');
      msg.setAttribute('role', 'alert');
      msg.textContent = 'Não foi possível ler as tarefas neste aparelho.';
      conteudo.replaceChildren(msg);
    }
  }

  // O abas.js diz qual área abrir (id) antes de chamar atualizar().
  secao.definirArea = (id) => { idAtual = typeof id === 'string' ? id : ID_SEM_AREA; };
  secao.atualizar = atualizar;
  // Se o app voltou do segundo plano (talvez em outro dia), recarrega.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !secao.hidden) atualizar();
  });
  return secao;
}
