// Tela "Gerenciar áreas" (E1-F3-H2): lista as áreas e deixa criar, renomear e remover.
// É uma subtela (como a das Próximas): abre pela engrenagem do Dia ou pelo botão "Gerenciar"
// da aba Áreas, e o abas.js cuida de abrir, voltar e atualizar.
//
// Segurança: nomes de área vêm da usuária, então entram na tela só com textContent.
// Cor e ícone passam por visualDaArea (tabelas fixas).
import { listarAreas, listarTarefas, contarUsoDaArea, removerArea } from '../dados/repositorio.js';
import { visualDaArea } from './areas-visual.js';
import { criarIcone } from './icone.js';
import { abrirFolhaArea } from './folha-area.js';
import { abrirFolhaRemoverArea } from './folha-remover-area.js';

const DURACAO_AVISO = 6000; // os avisos desta tela ficam ~6 s
const ERRO_REMOVER = 'Não consegui remover. Seus dados continuam como estavam. Tente de novo.';

function contar(n, singular, plural) { return `${n} ${n === 1 ? singular : plural}`; }

export function criarTela({ voltar, avisar } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-gerenciar';

  // Cabeçalho: Voltar (48px) e título.
  const botaoVoltar = document.createElement('button');
  botaoVoltar.type = 'button';
  botaoVoltar.className = 'botao-voltar';
  botaoVoltar.setAttribute('aria-label', 'Voltar');
  const textoVoltar = document.createElement('span');
  textoVoltar.textContent = 'Voltar';
  botaoVoltar.append(criarIcone('<path d="M15 6l-6 6 6 6"/>', 'icone-botao'), textoVoltar);
  botaoVoltar.addEventListener('click', () => { if (voltar) voltar(); });

  const h1 = document.createElement('h1');
  h1.textContent = 'Gerenciar áreas';
  h1.tabIndex = -1; // recebe o foco por código ao abrir a tela

  const conteudo = document.createElement('div'); // refeito a cada atualização
  const botaoNova = document.createElement('button');
  botaoNova.type = 'button';
  botaoNova.className = 'botao-salvar botao-nova-area';
  botaoNova.textContent = 'Nova área';

  secao.append(botaoVoltar, h1, conteudo, botaoNova);
  secao.titulo = h1;

  let areasAtuais = []; // última lista lida (a folha usa para sugerir a cor)
  let contador = 0;     // descarta leituras antigas se duas atualizações se cruzarem

  // Foca o botão "Renomear" da área com esse id, se existir (senão o "Nova área").
  function focarRenomear(id) {
    const alvo = [...conteudo.querySelectorAll('[data-renomear]')].find((b) => b.dataset.renomear === id);
    (alvo || botaoNova).focus({ preventScroll: true });
  }

  function criarBotaoLinha(texto, rotulo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'botao-secundario botao-linha-area';
    b.textContent = texto;
    b.setAttribute('aria-label', rotulo);
    return b;
  }

  // Linha de uma área (cartão com barra lateral na cor da área).
  function criarLinha(area) {
    const { nome, desenho, cor } = visualDaArea({ [area.id]: area }, area.id);
    const li = document.createElement('li');
    li.className = 'cartao-tarefa linha-area';
    li.style.setProperty('--cor-area', cor);
    const identidade = document.createElement('div');
    identidade.className = 'identidade-area';
    const textoNome = document.createElement('span');
    textoNome.className = 'nome-area';
    textoNome.textContent = nome;
    identidade.append(criarIcone(desenho, 'icone-linha-area'), textoNome);

    const renomear = criarBotaoLinha('Renomear', `Renomear ${nome}`);
    renomear.dataset.renomear = area.id;
    const remover = criarBotaoLinha('Remover', `Remover ${nome}`);
    const botoes = document.createElement('div');
    botoes.className = 'botoes-linha-area';
    botoes.append(renomear, remover);

    renomear.addEventListener('click', () => abrirFolhaArea({
      area, areas: areasAtuais, focoAoFechar: renomear,
      aoFechar: async (r) => {
        if (r.tipo !== 'renomeou') return;
        await atualizar();
        focarRenomear(area.id);
        avisar?.(`Área renomeada para ${r.area.nome}.`, { duracao: DURACAO_AVISO });
      },
    }));
    remover.addEventListener('click', () => aoRemover(area, nome, remover));
    li.append(identidade, botoes);
    return li;
  }

  // Linha fixa "Sem área": sem botões (não renomeia nem remove).
  function criarLinhaSemArea() {
    const { nome, desenho, cor } = visualDaArea({}, null);
    const li = document.createElement('li');
    li.className = 'cartao-tarefa linha-area linha-sem-area';
    li.style.setProperty('--cor-area', cor);
    const identidade = document.createElement('div');
    identidade.className = 'identidade-area';
    const textoNome = document.createElement('span');
    textoNome.className = 'nome-area';
    textoNome.textContent = nome;
    identidade.append(criarIcone(desenho, 'icone-linha-area'), textoNome);
    const apoio = document.createElement('p');
    apoio.className = 'apoio-sem-area';
    apoio.textContent = 'Guarda as tarefas sem área. Não pode ser renomeada nem removida.';
    li.append(identidade, apoio);
    return li;
  }

  // Remover: sem tarefas remove direto; com tarefas pergunta (folha da D24).
  async function aoRemover(area, nome, botao) {
    // A "próxima linha" é a que ocupa o lugar desta depois de remover.
    const posicao = areasAtuais.findIndex((a) => a.id === area.id);
    const proxima = areasAtuais[posicao + 1] || null;
    const depois = async () => { await atualizar(); focarRenomear(proxima ? proxima.id : null); };
    try {
      const uso = await contarUsoDaArea(area.id);
      if (uso.tarefas + uso.rotinas === 0) {
        const r = await removerArea(area.id, {});
        if (!r.ok) { avisar?.(ERRO_REMOVER, { duracao: DURACAO_AVISO }); return; }
        await depois();
        avisar?.(`Área ${nome} removida.`, { duracao: DURACAO_AVISO });
        return;
      }
      const feitas = (await listarTarefas()).filter((t) => t.areaId === area.id && t.feita === true).length;
      abrirFolhaRemoverArea({
        id: area.id, nome, tarefas: uso.tarefas, feitas, rotinas: uso.rotinas, focoAoFechar: botao,
        aoFechar: async (r) => {
          if (r.tipo !== 'removeu') return;
          await depois();
          const n = r.tarefas;
          const texto = r.itens === 'apagar'
            ? `Área ${nome} removida e ${contar(n, 'tarefa apagada', 'tarefas apagadas')}.`
            : `Área ${nome} removida. ${n === 1 ? '1 tarefa ficou' : `${n} tarefas ficaram`} em Sem área.`;
          avisar?.(texto, { duracao: DURACAO_AVISO });
        },
      });
    } catch (erro) {
      console.error('Falha ao remover a área.');
      avisar?.(ERRO_REMOVER, { duracao: DURACAO_AVISO });
    }
  }

  botaoNova.addEventListener('click', () => abrirFolhaArea({
    area: null, areas: areasAtuais, focoAoFechar: botaoNova,
    aoFechar: async (r) => {
      if (r.tipo !== 'criou') return;
      await atualizar();
      focarRenomear(r.area.id);
      avisar?.(`Área ${r.area.nome} criada.`, { duracao: DURACAO_AVISO });
    },
  }));

  // Relê áreas e tarefas e refaz a lista.
  async function atualizar() {
    const minha = ++contador;
    try {
      const [areas, tarefas] = await Promise.all([listarAreas(), listarTarefas()]);
      if (minha !== contador) return;
      areasAtuais = areas.filter((a) => a && typeof a.id === 'string');
      const ids = new Set(areasAtuais.map((a) => a.id));
      // "Sem área" só aparece se houver tarefa sem área (ou de uma área que já não existe).
      const haSemArea = tarefas.some((t) => !ids.has(t.areaId));
      const itens = [];
      if (areasAtuais.length > 0) {
        const lista = document.createElement('ul');
        lista.className = 'lista-cartoes';
        for (const area of areasAtuais) lista.append(criarLinha(area));
        if (haSemArea) lista.append(criarLinhaSemArea());
        itens.push(lista);
      } else {
        const vazio = document.createElement('p');
        vazio.className = 'areas-vazio';
        vazio.textContent = 'Nenhuma área ainda.';
        const apoio = document.createElement('p');
        apoio.className = 'apoio';
        apoio.textContent = 'Crie uma para organizar suas tarefas.';
        itens.push(vazio, apoio);
        if (haSemArea) {
          const lista = document.createElement('ul');
          lista.className = 'lista-cartoes';
          lista.append(criarLinhaSemArea());
          itens.push(lista);
        }
      }
      conteudo.replaceChildren(...itens);
    } catch (erro) {
      console.error('Falha ao carregar as áreas.');
      const p = document.createElement('p');
      p.className = 'erro-geral';
      p.textContent = 'Não consegui carregar as áreas. Seus dados continuam como estavam.';
      conteudo.replaceChildren(p);
    }
  }
  secao.atualizar = atualizar;
  secao.botaoNova = botaoNova;
  return secao;
}
