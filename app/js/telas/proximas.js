// Tela "Próximas": tarefas NÃO feitas com data a partir de depois de amanhã.
// É uma subtela do Dia (não é uma aba) e é SOMENTE LEITURA: só mostra.
// Dados da usuária entram só com textContent (dentro do criarCartao).
import { listarTarefas, listarAreas } from '../dados/repositorio.js';
import { hoje, amanha, lerData } from '../dados/datas.js';
import { criarCartao, criarIcone } from './dia.js';

// "Sexta-feira, 18 de dezembro" (com " de AAAA" se o ano não for o atual).
function rotuloData(texto) {
  const mesmoAno = texto.slice(0, 4) === hoje().slice(0, 4);
  const opcoes = { weekday: 'long', day: 'numeric', month: 'long' };
  if (!mesmoAno) opcoes.year = 'numeric';
  const extenso = lerData(texto).toLocaleDateString('pt-BR', opcoes);
  return extenso.charAt(0).toUpperCase() + extenso.slice(1);
}

// voltar(): função do abas.js que leva de volta ao Dia.
export function criarTela({ voltar } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-proximas';

  // Cabeçalho: botão Voltar, título e linha de apoio.
  const botaoVoltar = document.createElement('button');
  botaoVoltar.type = 'button';
  botaoVoltar.className = 'botao-voltar';
  botaoVoltar.setAttribute('aria-label', 'Voltar para o Dia');
  const textoVoltar = document.createElement('span');
  textoVoltar.textContent = 'Dia';
  botaoVoltar.append(criarIcone('<path d="M15 6l-6 6 6 6"/>', 'icone-botao'), textoVoltar);
  botaoVoltar.addEventListener('click', () => { if (voltar) voltar(); });

  const h1 = document.createElement('h1');
  h1.textContent = 'Próximas';
  h1.tabIndex = -1; // recebe o foco por código ao abrir a tela
  const apoio = document.createElement('p');
  apoio.className = 'apoio';
  apoio.textContent = 'Tarefas a partir de depois de amanhã.';

  const conteudo = document.createElement('div');
  secao.append(botaoVoltar, h1, apoio, conteudo);
  secao.titulo = h1;

  let contador = 0; // evita que uma leitura antiga sobrescreva a nova
  async function atualizar() {
    const minha = ++contador;
    try {
      const [tarefas, areas] = await Promise.all([listarTarefas(), listarAreas()]);
      if (minha !== contador) return;
      const areasPorId = Object.create(null);
      for (const a of areas) if (typeof a.id === 'string') areasPorId[a.id] = a;

      // Filtro: não feita e data depois de amanhã (texto AAAA-MM-DD compara certo).
      const limite = amanha();
      const futuras = tarefas.filter((t) => typeof t.data === 'string' && t.feita !== true && t.data > limite);

      if (futuras.length === 0) {
        const vazio = document.createElement('div');
        vazio.className = 'proximas-vazio';
        const frase = document.createElement('p');
        frase.className = 'frase';
        frase.textContent = 'Nenhuma tarefa futura.';
        const dica = document.createElement('p');
        dica.className = 'apoio';
        dica.textContent = 'Quando você criar tarefas para depois, elas aparecem aqui.';
        vazio.append(
          criarIcone('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', ''),
          frase, dica,
        );
        conteudo.replaceChildren(vazio);
        return;
      }

      // Agrupa por data. Map guarda a ordem de inserção; ordenamos as datas depois.
      // sort estável: dentro do dia fica a ordem de criação.
      const grupos = new Map();
      for (const t of futuras) {
        if (!grupos.has(t.data)) grupos.set(t.data, []);
        grupos.get(t.data).push(t);
      }
      const blocos = [];
      for (const data of [...grupos.keys()].sort()) {
        const h2 = document.createElement('h2');
        h2.textContent = rotuloData(data);
        const lista = document.createElement('ul');
        lista.className = 'lista-cartoes';
        for (const t of grupos.get(data)) lista.append(criarCartao(t, areasPorId, null));
        blocos.push(h2, lista);
      }
      conteudo.replaceChildren(...blocos);
    } catch (erro) {
      if (minha !== contador) return;
      console.error('Falha ao carregar as próximas tarefas.');
      const msg = document.createElement('p');
      msg.setAttribute('role', 'alert');
      msg.textContent = 'Não foi possível ler as tarefas neste aparelho.';
      conteudo.replaceChildren(msg);
    }
  }

  secao.atualizar = atualizar;
  // Se o app voltou do segundo plano (talvez em outro dia), recarrega.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !secao.hidden) atualizar();
  });
  return secao;
}
