// Tela "Tarefas feitas" (histórico, E1-F1-H7): todas as tarefas já concluídas, agrupadas pelo
// dia em que foram feitas (campo feitaEm, D30), do dia mais recente para o mais antigo.
// É uma subtela do Dia (não é uma aba), como a tela Próximas.
// Cada cartão só tem a caixa tocável (D29): tocar desmarca (com Desfazer) e a tarefa volta às listas.
// Dados da usuária entram só com textContent (dentro do criarCartao).
import { listarTarefas, listarAreas, atualizarTarefa } from '../dados/repositorio.js';
import { hoje, somarDias, dataValida, formatarParaExibir } from '../dados/datas.js';
import { criarCartao, horaDaConclusao, ERRO_SALVAR } from './dia.js';
import { criarIcone } from './icone.js';

// Quantos grupos de dia aparecem por vez (D30). O botão "Mostrar mais" soma mais 30.
const GRUPOS_POR_VEZ = 30;

// Dia ("AAAA-MM-DD") em que a tarefa foi feita, ou null se não houver um feitaEm válido.
function diaDaConclusao(tarefa) {
  if (!horaDaConclusao(tarefa.feitaEm)) return null;
  const dia = tarefa.feitaEm.slice(0, 10);
  return dataValida(dia) ? dia : null;
}

// Título do grupo: "Hoje", "Ontem" ou "Segunda-feira, 14 de dezembro" (com ano se não for o atual).
function tituloDoDia(dia) {
  if (dia === hoje()) return 'Hoje';
  if (dia === somarDias(hoje(), -1)) return 'Ontem';
  return formatarParaExibir(dia, { comDiaDaSemana: true });
}

// Monta a lista de grupos: [{ dia, titulo, tarefas }], do mais recente ao mais antigo.
// O grupo "Sem data de conclusão" (dia = null) vem sempre por último.
function montarGrupos(tarefas) {
  const feitas = tarefas.filter((t) => t.feita === true);
  const porDia = new Map();
  const semData = [];
  for (const t of feitas) {
    const dia = diaDaConclusao(t);
    if (!dia) { semData.push(t); continue; }
    if (!porDia.has(dia)) porDia.set(dia, []);
    porDia.get(dia).push(t);
  }
  const grupos = [];
  // Datas "AAAA-MM-DD" ordenam como texto; decrescente = mais recente primeiro.
  for (const dia of [...porDia.keys()].sort().reverse()) {
    // Dentro do dia: a hora mais recente primeiro (feitaEm ordena como texto).
    const doDia = porDia.get(dia).sort((a, b) => (a.feitaEm < b.feitaEm ? 1 : a.feitaEm > b.feitaEm ? -1 : 0));
    grupos.push({ dia, titulo: tituloDoDia(dia), tarefas: doDia });
  }
  if (semData.length > 0) {
    // Ordenadas pela data da tarefa, a mais recente primeiro (data inválida vai para o fim).
    const dataDe = (t) => (dataValida(t.data) ? t.data : '');
    semData.sort((a, b) => (dataDe(a) < dataDe(b) ? 1 : dataDe(a) > dataDe(b) ? -1 : 0));
    grupos.push({ dia: null, titulo: 'Sem data de conclusão', tarefas: semData });
  }
  return grupos;
}

// voltar(): função do abas.js que leva de volta ao Dia.
// avisar(texto, opções): aviso curto do abas.js (devolve o botão Desfazer, se houver).
export function criarTela({ voltar, avisar } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-proximas tela-feitas'; // reaproveita o visual da tela Próximas

  // Cabeçalho: botão Voltar e título.
  const botaoVoltar = document.createElement('button');
  botaoVoltar.type = 'button';
  botaoVoltar.className = 'botao-voltar';
  botaoVoltar.setAttribute('aria-label', 'Voltar para o Dia');
  const textoVoltar = document.createElement('span');
  textoVoltar.textContent = 'Dia';
  botaoVoltar.append(criarIcone('<path d="M15 6l-6 6 6 6"/>', 'icone-botao'), textoVoltar);
  botaoVoltar.addEventListener('click', () => { if (voltar) voltar(); });

  const h1 = document.createElement('h1');
  h1.textContent = 'Tarefas feitas';
  h1.tabIndex = -1; // recebe o foco por código ao abrir a tela

  const conteudo = document.createElement('div');
  conteudo.tabIndex = -1; // pode receber o foco por código quando não sobra nenhum cartão
  secao.append(botaoVoltar, h1, conteudo);
  secao.titulo = h1;
  // Quem abre esta tela diz de onde veio ('Dia' ou 'Áreas'): o Voltar mostra o destino certo.
  secao.definirOrigem = (nome) => {
    textoVoltar.textContent = nome;
    // 'Área' = veio da tela de uma área: o Voltar leva de volta a ela (não à lista de Áreas).
    botaoVoltar.setAttribute('aria-label', nome === 'Dia' ? 'Voltar para o Dia' : nome === 'Área' ? 'Voltar para a área' : `Voltar para ${nome}`);
  };

  let visiveis = GRUPOS_POR_VEZ; // quantos grupos estão na tela agora
  const gravando = new Set();    // ids sendo gravados: um segundo toque é ignorado

  // ---- Foco (mesmo padrão da tela Próximas) ----
  function idsNaTela() {
    return [...conteudo.querySelectorAll('.botao-feita')].map((b) => b.dataset.id);
  }
  function focarCartao(id) {
    const alvo = [...conteudo.querySelectorAll('.botao-feita')].find((b) => b.dataset.id === id);
    if (alvo) alvo.focus({ preventScroll: true });
    return Boolean(alvo);
  }
  function focarVizinho(ordem, posicao) {
    const candidatos = [...ordem.slice(posicao + 1), ...ordem.slice(0, posicao).reverse()];
    return candidatos.some((id) => focarCartao(id));
  }

  // Desmarcar: grava, redesenha (o cartão some) e oferece Desfazer.
  async function aoMarcar(tarefa) {
    const id = tarefa.id;
    if (gravando.has(id)) return;
    gravando.add(id);
    const feitaEmOriginal = tarefa.feitaEm; // guardado antes de desmarcar, para o Desfazer restaurar
    const ordem = idsNaTela();
    const posicao = ordem.indexOf(String(id));
    let resultado;
    try {
      resultado = (await atualizarTarefa(id, { feita: false })) ? 'ok' : 'sumiu';
    } catch (erro) {
      console.error('Falha ao gravar a tarefa.');
      resultado = 'erro';
    }
    gravando.delete(id);
    if (resultado === 'erro') { if (avisar) avisar(ERRO_SALVAR); return; }
    if (resultado === 'sumiu' && avisar) avisar('Esta tarefa não existe mais.');
    await atualizar();
    if (resultado === 'sumiu') return;
    const botaoDesfazer = avisar && avisar('Desmarcada.', {
      acao: 'Desfazer',
      duracao: 6000,
      aoAcionar: async () => {
        try {
          if (!(await atualizarTarefa(id, { feita: true, feitaEm: feitaEmOriginal })) && avisar) avisar('Esta tarefa não existe mais.');
        } catch (erro) {
          console.error('Falha ao gravar a tarefa.');
          if (avisar) avisar(ERRO_SALVAR);
        }
        await atualizar();
        if (!focarCartao(String(id))) conteudo.focus({ preventScroll: true });
      },
    });
    // Foco: próximo cartão; se não sobrou nenhum, o botão Desfazer.
    if (!focarVizinho(ordem, posicao) && botaoDesfazer) botaoDesfazer.focus({ preventScroll: true });
    else if (!botaoDesfazer) conteudo.focus({ preventScroll: true });
  }

  // "Mostrar mais": soma mais 30 grupos e leva o foco ao primeiro cartão novo.
  async function mostrarMais() {
    const idsAntes = new Set(idsNaTela());
    visiveis += GRUPOS_POR_VEZ;
    await atualizar();
    const primeiroNovo = [...conteudo.querySelectorAll('.botao-feita')].find((b) => !idsAntes.has(b.dataset.id));
    if (primeiroNovo) primeiroNovo.focus();
    if (avisar) avisar('Mais tarefas mostradas');
  }

  let contador = 0; // evita que uma leitura antiga sobrescreva a nova
  async function atualizar() {
    const minha = ++contador;
    try {
      const [tarefas, areas] = await Promise.all([listarTarefas(), listarAreas()]);
      if (minha !== contador) return;
      const areasPorId = Object.create(null);
      for (const a of areas) if (typeof a.id === 'string') areasPorId[a.id] = a;

      const grupos = montarGrupos(tarefas);
      if (grupos.length === 0) {
        visiveis = GRUPOS_POR_VEZ;
        const vazio = document.createElement('div');
        vazio.className = 'proximas-vazio';
        const frase = document.createElement('p');
        frase.className = 'frase';
        frase.textContent = 'Nenhuma tarefa feita ainda.';
        const dica = document.createElement('p');
        dica.className = 'apoio';
        dica.textContent = 'Quando você marcar uma tarefa, ela aparece aqui.';
        vazio.append(criarIcone('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>', ''), frase, dica);
        conteudo.replaceChildren(vazio);
        return;
      }

      const blocos = [];
      for (const grupo of grupos.slice(0, visiveis)) {
        const h2 = document.createElement('h2');
        h2.textContent = grupo.titulo;
        blocos.push(h2);
        if (grupo.dia === null) {
          const apoio = document.createElement('p');
          apoio.className = 'apoio';
          apoio.textContent = 'Feitas antes de o app guardar o dia.';
          blocos.push(apoio);
        }
        // Ações do cartão: só a caixa (D29). O rótulo é fixo; só o aria-pressed muda.
        const acoes = {
          aoMarcar,
          somenteCaixa: true,
          mostrarDataTarefa: true,
          linhaExtra: (t) => (grupo.dia === null ? '' : `Feita às ${horaDaConclusao(t.feitaEm)}`),
          rotuloMarcar: (titulo, t) => (grupo.dia === null
            ? `Feita: ${titulo}, sem data de conclusão`
            : `Feita: ${titulo}, em ${grupo.titulo}, às ${horaDaConclusao(t.feitaEm)}`),
        };
        const lista = document.createElement('ul');
        lista.className = 'lista-cartoes';
        for (const t of grupo.tarefas) lista.append(criarCartao(t, areasPorId, acoes));
        blocos.push(lista);
      }
      if (grupos.length > visiveis) {
        const mais = document.createElement('button');
        mais.type = 'button';
        mais.className = 'botao-proximas botao-mostrar-mais';
        mais.textContent = 'Mostrar mais';
        mais.addEventListener('click', mostrarMais);
        blocos.push(mais);
      }
      conteudo.replaceChildren(...blocos);
    } catch (erro) {
      if (minha !== contador) return;
      console.error('Falha ao carregar as tarefas feitas.');
      const msg = document.createElement('p');
      msg.setAttribute('role', 'alert');
      msg.textContent = 'Não foi possível ler as tarefas neste aparelho.';
      conteudo.replaceChildren(msg);
    }
  }

  // O abas.js chama atualizar() ao abrir a tela: aí volta a mostrar só os 30 primeiros grupos.
  secao.atualizar = () => { visiveis = GRUPOS_POR_VEZ; return atualizar(); };
  // Se o app voltou do segundo plano (talvez em outro dia), recarrega.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !secao.hidden) atualizar();
  });
  return secao;
}
