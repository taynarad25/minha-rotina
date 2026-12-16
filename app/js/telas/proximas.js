// Tela "Próximas": tarefas NÃO feitas com data a partir de depois de amanhã.
// É uma subtela do Dia (não é uma aba). Cada cartão tem caixa de marcar e título tocável
// (abre a mesma folha de edição da tela Dia). Marcar faz a tarefa sumir desta lista, com Desfazer.
// Dados da usuária entram só com textContent (dentro do criarCartao).
import { listarTarefas, listarAreas, atualizarTarefa } from '../dados/repositorio.js';
import { abrirFolhaEditar } from './editar.js';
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
// avisar(texto, opções): aviso curto do abas.js (devolve o botão Desfazer, se houver).
export function criarTela({ voltar, avisar } = {}) {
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
  conteudo.tabIndex = -1; // pode receber o foco por código quando não sobra nenhum cartão
  secao.append(botaoVoltar, h1, apoio, conteudo);
  secao.titulo = h1;

  // ---- Marcar / editar ----
  const gravando = new Set(); // ids sendo gravados: um segundo toque é ignorado

  // Ids dos cartões na ordem em que aparecem na tela (para decidir onde pôr o foco).
  function idsNaTela() {
    return [...conteudo.querySelectorAll('.botao-feita')].map((b) => b.dataset.id);
  }
  // Foca o botão (da classe dada) da tarefa com esse id; devolve true se achou.
  function focarCartao(id, classe) {
    const alvo = [...conteudo.querySelectorAll(classe)].find((b) => b.dataset.id === id);
    if (alvo) alvo.focus({ preventScroll: true });
    return Boolean(alvo);
  }
  // Depois que um cartão sai: foco no próximo, senão no anterior; devolve false se não sobrou nenhum.
  function focarVizinho(ordem, posicao, classe) {
    const candidatos = [...ordem.slice(posicao + 1), ...ordem.slice(0, posicao).reverse()];
    return candidatos.some((id) => focarCartao(id, classe));
  }

  async function aoMarcar(tarefa) {
    const id = tarefa.id;
    if (gravando.has(id)) return;
    gravando.add(id);
    const ordem = idsNaTela();
    const posicao = ordem.indexOf(String(id));
    let resultado;
    try {
      resultado = (await atualizarTarefa(id, { feita: true })) ? 'ok' : 'sumiu';
    } catch (erro) {
      console.error('Falha ao gravar a tarefa.');
      resultado = 'erro';
    }
    gravando.delete(id);
    if (resultado === 'erro') { if (avisar) avisar('Não foi possível salvar neste aparelho.'); return; }
    if (resultado === 'sumiu' && avisar) avisar('Esta tarefa não existe mais.');
    await atualizar(); // a tarefa marcada já não passa no filtro e some da lista
    if (resultado === 'sumiu') return;
    // O Desfazer só vale para a ÚLTIMA ação (um aviso novo troca este) e dura ~6 s.
    const botaoDesfazer = avisar && avisar('Marcada como feita.', {
      acao: 'Desfazer',
      duracao: 6000,
      aoAcionar: async () => {
        try {
          if (!(await atualizarTarefa(id, { feita: false })) && avisar) avisar('Esta tarefa não existe mais.');
        } catch (erro) {
          console.error('Falha ao gravar a tarefa.');
          if (avisar) avisar('Não foi possível salvar neste aparelho.');
        }
        await atualizar();
        // Se a tarefa voltou à lista, o foco vai para a caixa dela.
        if (!focarCartao(String(id), '.botao-feita')) conteudo.focus({ preventScroll: true });
      },
    });
    // Foco: próximo cartão; se não sobrou nenhum, o botão Desfazer.
    if (!focarVizinho(ordem, posicao, '.botao-feita') && botaoDesfazer) botaoDesfazer.focus({ preventScroll: true });
  }

  function aoEditar(tarefa, botaoTitulo) {
    const ordem = idsNaTela();
    const posicao = ordem.indexOf(String(tarefa.id));
    abrirFolhaEditar({
      tarefa,
      avisar,
      focoAoFechar: botaoTitulo,
      aoFechar: async (resultado) => {
        if (resultado === 'cancelou') return; // o editar.js já devolveu o foco ao título
        await atualizar();
        if (resultado === 'apagou' && avisar) avisar('Tarefa apagada.');
        // Se a tarefa continua aqui, o foco volta ao título dela.
        if (focarCartao(String(tarefa.id), '.titulo-botao')) return;
        // Saiu da lista (apagada ou data mudada para hoje/amanhã/atrasada): vai ao vizinho.
        if (!focarVizinho(ordem, posicao, '.titulo-botao')) conteudo.focus({ preventScroll: true });
      },
    });
  }

  const acoes = { aoMarcar, aoEditar, rotuloMarcar: (titulo) => `Marcar ${titulo} como feita` };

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
        for (const t of grupos.get(data)) lista.append(criarCartao(t, areasPorId, acoes));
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
