// Tela "Dia": mostra as tarefas que vencem hoje e amanhã, em dois blocos.
// Cada cartão tem um botão redondo para marcar/desmarcar como feita; tocar no título abre a
// folha de edição (editar.js), onde também dá para apagar.
//
// Segurança: título e nome de área vêm da usuária, então entram na tela só com
// textContent. innerHTML é usado apenas nos desenhos de ícone, que são fixos (nossos).
import { listarTarefas, listarAreas, atualizarTarefa } from '../dados/repositorio.js';
import { visualDaArea } from './areas-visual.js';
import { criarIcone, ICONE_ENGRENAGEM } from './icone.js';
import { abrirFolhaEditar } from './editar.js';
import { criarBlocoDados } from './bloco-dados.js';
import { contarProgressoHoje, textoContadorHoje, mensagemHojeVazio } from '../dados/progresso.js';
import { hoje, amanha, somarDias, formatarParaExibir, dataValida, feitaEmValida } from '../dados/datas.js';

// "Bom dia", "Boa tarde" ou "Boa noite", pela hora local.
function saudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

// Ex.: "Terça-feira, 15 de dezembro" (dia local do aparelho).
function dataPorExtenso() {
  return formatarParaExibir(hoje(), { comDiaDaSemana: true });
}

// "ontem" ou "12 de dezembro" (com o ano se não for o ano atual).
function dataAtrasada(texto) {
  if (texto === somarDias(hoje(), -1)) return 'ontem';
  return formatarParaExibir(texto);
}

// Texto de erro quando o navegador não deixa gravar (mesmo texto da tela Nova).
export const ERRO_SALVAR = 'Não foi possível salvar neste aparelho.';

// Monta um cartão (<li>) de tarefa. "acoes" traz o que fazer nos toques:
//   aoMarcar(tarefa, botao)  -> botão redondo
//   aoEditar(tarefa, botao)  -> título (abre a folha de edição)
//   rotuloMarcar(titulo)     -> (opcional) texto do rótulo do botão redondo
//   semData                  -> (opcional) true = não mostra a data (blocos Hoje e Amanhã)
// "acoes" é obrigatório: tanto o Dia quanto as Próximas passam as ações.
export function criarCartao(tarefa, areasPorId, acoes, atrasada = false) {
  const { nome, desenho, cor } = visualDaArea(areasPorId, tarefa.areaId);
  const feita = tarefa.feita === true;

  const li = document.createElement('li');
  li.className = 'cartao-tarefa' + (feita ? ' feita' : '');
  li.style.setProperty('--cor-area', cor); // barra lateral colorida (a cor só reforça)

  // Etiqueta da área: ícone + texto.
  const etiqueta = document.createElement('p');
  etiqueta.className = 'etiqueta-area';
  const textoArea = document.createElement('span');
  textoArea.textContent = nome;
  etiqueta.append(criarIcone(desenho, 'icone-area'), textoArea);

  // Título (sempre textContent). Feita: risco no título (feito pelo CSS).
  const titulo = document.createElement('p');
  titulo.className = 'titulo-tarefa';
  const textoTitulo = document.createElement('span');
  textoTitulo.className = 'texto-titulo';
  textoTitulo.textContent = String(tarefa.titulo || '');
  if (acoes.somenteCaixa || acoes.somenteLeitura) {
    // Cartão "só caixa" (Feitas hoje, D29) ou "só leitura" (tela de uma área): o título é só texto, sem editar nem apagar.
    titulo.append(textoTitulo);
  } else {
    const botaoTitulo = document.createElement('button');
    botaoTitulo.type = 'button';
    botaoTitulo.className = 'titulo-botao';
    botaoTitulo.dataset.id = String(tarefa.id);
    botaoTitulo.setAttribute('aria-label', `Editar: ${String(tarefa.titulo || '')}`);
    // O título é um botão (alvo de 48px): abre a folha "Editar tarefa".
    botaoTitulo.append(textoTitulo);
    botaoTitulo.addEventListener('click', () => acoes.aoEditar(tarefa, botaoTitulo));
    titulo.append(botaoTitulo);
  }

  // Botão de marcar: alvo de 48x48 com a caixa de 32px dentro.
  // Rótulo FIXO "Feita: título" + aria-pressed: o leitor diz "Feita: título, botão alternado,
  // pressionado/não pressionado". O rótulo nunca muda, só o aria-pressed.
  // Cartão "só leitura" (E1-F3-H1): não tem botão. Só as feitas mostram um ✓ desenhado (não tocável).
  if (acoes.somenteLeitura) {
    if (feita) {
      const marca = document.createElement('span');
      marca.className = 'marca-leitura';
      marca.setAttribute('aria-hidden', 'true');
      marca.textContent = '✓';
      li.append(marca);
    }
  } else {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'botao-feita';
    botao.dataset.id = String(tarefa.id);
    // "acoes.rotuloMarcar" troca o rótulo: Próximas usa "Marcar [título] como feita"; Feitas hoje
    // usa "Feita: [título], às HH:MM". Em ambos o rótulo é fixo; só o aria-pressed muda.
    botao.setAttribute('aria-label', acoes.rotuloMarcar
      ? acoes.rotuloMarcar(String(tarefa.titulo || ''), tarefa)
      : `Feita: ${String(tarefa.titulo || '')}`);
    const caixa = document.createElement('span');
    caixa.className = 'caixa-feita';
    caixa.setAttribute('aria-hidden', 'true');
    botao.append(caixa);
    li.append(botao); // o botão entra no cartão antes de mostrarEstadoBotao procurar o <li>
    mostrarEstadoBotao(botao, feita);
    botao.addEventListener('click', () => acoes.aoMarcar(tarefa, botao));
  }

  const linhaData = document.createElement('p');
  linhaData.className = 'data-tarefa';
  // Histórico (H7): mostra a data da tarefa por extenso numa linha própria e a linha extra embaixo.
  let linhaDataTarefa = null;
  if (acoes.mostrarDataTarefa && dataValida(tarefa.data)) {
    linhaDataTarefa = document.createElement('p');
    linhaDataTarefa.className = 'data-tarefa';
    linhaDataTarefa.textContent = formatarParaExibir(tarefa.data);
  }
  if (acoes.linhaExtra) {
    // Feitas hoje: no lugar da data, "Feita às HH:MM".
    linhaData.textContent = acoes.linhaExtra(tarefa) || '';
  } else if (atrasada) {
    // Atrasada: texto "Atrasada" + data (ontem ou dia e mês), em marrom do guia.
    // O texto e o ícone garantem que a cor não é a única pista.
    linhaData.classList.add('data-atrasada');
    linhaData.append(criarIcone('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 'icone-area'));
    const t = document.createElement('span');
    t.textContent = `Atrasada, ${dataAtrasada(tarefa.data)}`;
    linhaData.append(t);
  } else if (!acoes.semData) {
    // Hoje e Amanhã passam semData: o título do bloco já diz o dia (H8, D36), então a data
    // não se repete no cartão. Nos outros lugares (Próximas, histórico) a data continua.
    linhaData.textContent = formatarParaExibir(tarefa.data);
  }

  // Corpo do cartão: o texto fica à direita do botão.
  const corpo = document.createElement('div');
  corpo.className = 'corpo-cartao';
  if (acoes.somenteLeitura) {
    // Sem botão para dizer o estado, o leitor de tela ouve "Pendente: " ou "Feita: " antes do texto.
    const estado = document.createElement('span');
    estado.className = 'so-leitor';
    estado.textContent = feita ? 'Feita: ' : 'Pendente: ';
    corpo.append(estado);
  }
  corpo.append(etiqueta, titulo);
  if (linhaDataTarefa) corpo.append(linhaDataTarefa);
  if (linhaData.textContent) corpo.append(linhaData); // sem texto (grupo sem hora), a linha nem entra

  li.append(corpo);
  return li;
}

// Ajusta o botão (e o cartão) ao estado: aria-pressed e ✓.
function mostrarEstadoBotao(botao, feita) {
  botao.setAttribute('aria-pressed', String(feita));
  botao.firstChild.textContent = feita ? '✓' : '';
  botao.classList.toggle('marcada', feita);
  const cartao = botao.closest('li');
  if (cartao) cartao.classList.toggle('feita', feita);
}

// Bloco "Atrasadas": tarefas NÃO feitas com data antes de hoje, a mais antiga primeiro.
// Sem tarefas o bloco nem aparece (devolve null), e não há mensagem de vazio.
function criarBlocoAtrasadas(tarefas, areasPorId, acoes) {
  if (tarefas.length === 0) return null;
  const bloco = document.createElement('section');
  bloco.className = 'bloco-dia bloco-atrasadas';
  const h2 = document.createElement('h2');
  h2.textContent = 'Atrasadas';
  const lista = document.createElement('ul');
  lista.className = 'lista-cartoes';
  // Datas "AAAA-MM-DD" ordenam certo como texto. sort estável mantém a ordem de criação nos empates.
  for (const t of [...tarefas].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0))) {
    lista.append(criarCartao(t, areasPorId, acoes, true));
  }
  bloco.append(h2, lista);
  return bloco;
}

// Monta um bloco ("Hoje" ou "Amanhã") com seus cartões ou a mensagem de vazio.
function criarBloco(nomeBloco, tarefas, areasPorId, mensagemVazia, acoes) {
  const bloco = document.createElement('section');
  bloco.className = 'bloco-dia';
  const h2 = document.createElement('h2');
  h2.textContent = nomeBloco;
  bloco.append(h2);

  if (tarefas.length === 0) {
    const vazio = document.createElement('p');
    vazio.className = 'dia-vazio';
    vazio.textContent = mensagemVazia;
    bloco.append(vazio);
    return bloco;
  }

  // Não feitas primeiro, depois feitas. O sort do JS é estável: mantém a ordem de criação.
  const ordenadas = [...tarefas].sort((a, b) => Number(a.feita === true) - Number(b.feita === true));
  const lista = document.createElement('ul');
  lista.className = 'lista-cartoes';
  // semData: true -> o cartão não repete a data, pois o título do bloco ("Hoje"/"Amanhã") já a diz.
  const acoesSemData = { ...acoes, semData: true };
  for (const t of ordenadas) lista.append(criarCartao(t, areasPorId, acoesSemData));
  bloco.append(lista);
  return bloco;
}

// ---- Feitas hoje (E1-F1-H6) ----
// "HH:MM" de uma feitaEm ("AAAA-MM-DDTHH:MM:SS"); devolve null se o texto não tiver esse formato.
export function horaDaConclusao(feitaEm) {
  // Data real, hora 00-23 e minuto 00-59; inválido = sem data de conclusão.
  return feitaEmValida(feitaEm) ? feitaEm.slice(11, 16) : null;
}

// Tarefas feitas HOJE: feita, com feitaEm cujo dia (10 primeiros caracteres) é hoje.
// Tarefas antigas, sem feitaEm, não entram (D30). A mais recente vem primeiro.
function feitasHoje(tarefas, dataHoje) {
  return tarefas
    .filter((t) => t.feita === true && horaDaConclusao(t.feitaEm) && t.feitaEm.slice(0, 10) === dataHoje)
    .sort((a, b) => (a.feitaEm < b.feitaEm ? 1 : a.feitaEm > b.feitaEm ? -1 : 0));
}

// Bloco "Feitas hoje": só existe se houver alguma (devolve null; sem mensagem de vazio).
// Os cartões só têm a caixa tocável: não editam nem apagam (D29).
function criarBlocoFeitasHoje(tarefas, areasPorId, acoes) {
  if (tarefas.length === 0) return null;
  const bloco = document.createElement('section');
  bloco.className = 'bloco-dia bloco-feitas';
  bloco.setAttribute('role', 'group'); // leitor de tela: grupo com o título do bloco
  bloco.setAttribute('aria-labelledby', 'titulo-feitas-hoje');
  const h2 = document.createElement('h2');
  h2.id = 'titulo-feitas-hoje';
  h2.textContent = 'Feitas hoje';
  const lista = document.createElement('ul');
  lista.className = 'lista-cartoes';
  const acoesFeitas = {
    aoMarcar: acoes.aoMarcar,
    somenteCaixa: true,
    linhaExtra: (t) => `Feita às ${horaDaConclusao(t.feitaEm)}`,
    rotuloMarcar: (titulo, t) => `Feita: ${titulo}, às ${horaDaConclusao(t.feitaEm)}`,
  };
  for (const t of tarefas) lista.append(criarCartao(t, areasPorId, acoesFeitas));
  bloco.append(h2, lista);
  return bloco;
}

// Devolve a <section> da tela. Ela tem o método "atualizar()", chamado pelo abas.js
// sempre que a aba Dia é aberta (inclusive depois de salvar uma tarefa na aba Nova).
// avisar vem do abas.js (aviso curto na parte de baixo da tela).
export function criarTela({ avisar, abrirProximas, abrirFeitas, abrirGerenciar } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-dia';

  // Cabeçalho: saudação e data.
  const cabecalho = document.createElement('header');
  const titulo = document.createElement('h1');
  const dataTopo = document.createElement('p');
  dataTopo.className = 'data-topo';
  cabecalho.className = 'cabecalho-dia';
  // Engrenagem (canto do cabeçalho): abre "Gerenciar áreas". O texto fica no aria-label.
  const botaoGerenciar = document.createElement('button');
  botaoGerenciar.type = 'button';
  botaoGerenciar.className = 'botao-engrenagem';
  botaoGerenciar.setAttribute('aria-label', 'Gerenciar áreas');
  botaoGerenciar.append(criarIcone(ICONE_ENGRENAGEM, 'icone-botao'));
  botaoGerenciar.addEventListener('click', () => { if (abrirGerenciar) abrirGerenciar(); });
  // Contador "X de Y feitas hoje": texto simples, sem região ao vivo (o aviso "Feita." já é anunciado).
  const contadorHoje = document.createElement('p');
  contadorHoje.className = 'contador-dia';
  contadorHoje.hidden = true; // só aparece quando há tarefas de hoje
  cabecalho.append(titulo, dataTopo, contadorHoje, botaoGerenciar);

  // Área onde ficam os blocos (é esvaziada e refeita a cada atualização).
  const conteudo = document.createElement('div');
  conteudo.tabIndex = -1; // permite receber o foco por código quando um cartão some
  conteudo.className = 'conteudo-dia';

  // Bloco "Meus dados" (fim da tela): baixar e restaurar cópia. Mora em bloco-dados.js.
  // Depois de restaurar, o Dia relê os dados (atualizar é definida mais abaixo).
  const blocoDados = criarBlocoDados({ avisar, aoRestaurar: () => atualizar() });

  // Botão-linha "Ver próximas tarefas": fica fora de "conteudo" (que é refeito a cada
  // atualização), assim o foco dele não se perde. Visualmente vem depois do bloco Amanhã.
  const botaoProximas = document.createElement('button');
  botaoProximas.type = 'button';
  botaoProximas.className = 'botao-proximas';
  const textoProximas = document.createElement('span');
  textoProximas.textContent = 'Ver próximas tarefas';
  botaoProximas.append(
    criarIcone('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', 'icone-botao'),
    textoProximas,
    criarIcone('<path d="M9 6l6 6-6 6"/>', 'icone-botao'),
  );
  botaoProximas.addEventListener('click', () => { if (abrirProximas) abrirProximas(); });

  // Botão-linha "Ver tarefas feitas" (histórico), logo abaixo do de Próximas, no mesmo estilo.
  const botaoFeitas = document.createElement('button');
  botaoFeitas.type = 'button';
  botaoFeitas.className = 'botao-proximas';
  const textoFeitas = document.createElement('span');
  textoFeitas.textContent = 'Ver tarefas feitas';
  botaoFeitas.append(
    criarIcone('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>', 'icone-botao'),
    textoFeitas,
    criarIcone('<path d="M9 6l6 6-6 6"/>', 'icone-botao'),
  );
  botaoFeitas.addEventListener('click', () => { if (abrirFeitas) abrirFeitas(); });

  secao.append(cabecalho, conteudo, botaoProximas, botaoFeitas, blocoDados);
  // O abas.js devolve o foco ao botão certo ao voltar de cada subtela.
  secao.botaoProximas = botaoProximas;
  secao.botaoFeitas = botaoFeitas;
  secao.botaoGerenciar = botaoGerenciar;

  // ---- Marcar / desmarcar ----
  // Ids que estão sendo gravados agora: um segundo toque nesse meio-tempo é ignorado.
  const gravando = new Set();

  // Grava "feita" no repositório. Devolve 'ok', 'sumiu' (tarefa apagada em outra aba) ou 'erro'.
  async function gravarFeita(id, feita, feitaEm) {
    try {
      // feitaEm (opcional): só o Desfazer de "Desmarcada" usa, para devolver a hora original.
      const resultado = await atualizarTarefa(id, feitaEm ? { feita, feitaEm } : { feita });
      return resultado ? 'ok' : 'sumiu';
    } catch (erro) {
      console.error('Falha ao gravar a tarefa.');
      return 'erro';
    }
  }

  // Chamada a cada toque no botão redondo do cartão.
  async function aoMarcar(tarefa, botao) {
    const id = tarefa.id;
    if (gravando.has(id)) return; // trava contra duplo toque
    gravando.add(id);
    // O estado "de antes" vem do botão (é a verdade da tela naquele instante).
    const antes = botao.getAttribute('aria-pressed') === 'true';
    const feitaEmOriginal = tarefa.feitaEm; // guardado antes de desmarcar, para o Desfazer restaurar
    // Ids dos cartões do bloco de origem, na ordem da tela (para decidir onde pôr o foco depois).
    const blocoOrigem = botao.closest('section');
    const ordemBloco = [...blocoOrigem.querySelectorAll('.botao-feita')].map((b) => b.dataset.id);
    const posicao = ordemBloco.indexOf(String(id));
    const depois = !antes;
    mostrarEstadoBotao(botao, depois); // resposta imediata, antes de gravar
    const resultado = await gravarFeita(id, depois);
    gravando.delete(id);

    if (resultado === 'erro') {
      mostrarEstadoBotao(botao, antes); // volta ao que era
      if (avisar) avisar(ERRO_SALVAR);
      return;
    }
    if (resultado === 'sumiu') {
      // A tarefa foi apagada em outra aba: só recarrega a lista.
      if (avisar) avisar('Esta tarefa não existe mais.');
      atualizar({ manterRolagem: true });
      return;
    }
    // Deu certo: redesenha. A tarefa muda de bloco (vai para "Feitas hoje" ou volta ao de origem).
    await atualizar({ manterRolagem: true });
    // Aviso com Desfazer (vale só para a ÚLTIMA ação; um aviso novo troca este).
    const botaoDesfazer = avisar && avisar(depois ? 'Feita.' : 'Desmarcada.', {
      acao: 'Desfazer',
      duracao: 5000,
      aoAcionar: async () => {
        if (gravando.has(id)) return; // trava contra duplo toque no Desfazer
        gravando.add(id);
        const r = await gravarFeita(id, antes, feitaEmOriginal);
        gravando.delete(id);
        if (r === 'erro') avisar(ERRO_SALVAR);
        if (r === 'sumiu') avisar('Esta tarefa não existe mais.');
        await atualizar({ manterRolagem: true, idFoco: String(id) });
      },
    });
    // Foco: próximo cartão do mesmo bloco de onde a tarefa saiu; se não sobrou, o botão Desfazer.
    const candidatos = [...ordemBloco.slice(posicao + 1), ...ordemBloco.slice(0, posicao).reverse()];
    const botoes = [...conteudo.querySelectorAll('.botao-feita')];
    const vizinho = candidatos.map((i) => botoes.find((b) => b.dataset.id === i)).find(Boolean);
    if (vizinho) vizinho.focus({ preventScroll: true });
    else if (botaoDesfazer) botaoDesfazer.focus({ preventScroll: true });
    else conteudo.focus({ preventScroll: true });
  }

  // ---- Editar / apagar (folha do editar.js) ----
  // Abre a folha sobre a tela. Quando ela fecha, a lista é relida e o foco volta ao cartão.
  function aoEditar(tarefa, botaoTitulo) {
    // Guarda a ordem dos cartões: se a tarefa for apagada, o foco vai ao próximo (ou ao anterior).
    const ordem = [...conteudo.querySelectorAll('.titulo-botao')].map((b) => b.dataset.id);
    const posicao = ordem.indexOf(String(tarefa.id));
    abrirFolhaEditar({
      tarefa,
      avisar,
      focoAoFechar: botaoTitulo,
      aoFechar: async (resultado) => {
        if (resultado === 'cancelou') return; // o editar.js já devolveu o foco ao título
        const sumiu = resultado === 'apagou' || resultado === 'sumiu';
        await atualizar({ manterRolagem: true, idFoco: sumiu ? null : String(tarefa.id), alvoFoco: 'titulo' });
        if (resultado === 'apagou' && avisar) avisar('Tarefa apagada.');
        if (sumiu) {
          // Próximo cartão que ainda existe; senão o anterior; senão a área dos blocos.
          const candidatos = [...ordem.slice(posicao + 1), ...ordem.slice(0, posicao).reverse()];
          const titulos = [...conteudo.querySelectorAll('.titulo-botao')];
          const alvo = candidatos.map((id) => titulos.find((b) => b.dataset.id === id)).find(Boolean);
          (alvo || conteudo).focus({ preventScroll: true });
        }
      },
    });
  }

  // As ações que cada cartão pode chamar.
  const acoes = { aoMarcar, aoEditar };

  // Evita que uma leitura antiga (mais lenta) sobrescreva a mais nova.
  let contador = 0;
  // opcoes.idFoco: depois de desenhar, devolve o foco ao botão dessa tarefa
  //   (opcoes.alvoFoco: 'titulo' foca o título; o padrão é o botão redondo).
  // opcoes.manterRolagem: volta à posição de rolagem que a tela tinha antes.
  async function atualizar(opcoes = {}) {
    const rolagem = window.scrollY;
    const minha = ++contador;
    titulo.textContent = saudacao();
    dataTopo.textContent = dataPorExtenso();
    try {
      const [tarefas, areas] = await Promise.all([listarTarefas(), listarAreas()]);
      if (minha !== contador) return;

      // Mapa id -> área, sem protótipo (seguro contra ids estranhos).
      const areasPorId = Object.create(null);
      for (const a of areas) if (typeof a.id === 'string') areasPorId[a.id] = a;

      // Só tarefas com data válida em texto; filtra por hoje e amanhã (dia local).
      const dataHoje = hoje();
      const dataAmanha = amanha();
      const validas = tarefas.filter((t) => typeof t.data === 'string');

      // Hoje, Amanhã e Atrasadas mostram só o que FALTA; o que foi feito vai para "Feitas hoje" (D31).
      const pendentes = validas.filter((t) => t.feita !== true);
      const atrasadas = pendentes.filter((t) => t.data < dataHoje);

      // Feitas hoje: usadas no bloco "Feitas hoje".
      const feitas = feitasHoje(tarefas, dataHoje);

      // Contador e mensagem do bloco Hoje vêm da mesma contagem (progresso.js).
      const progresso = contarProgressoHoje(tarefas, dataHoje);
      const textoContador = textoContadorHoje(progresso);
      contadorHoje.textContent = textoContador || '';
      contadorHoje.hidden = textoContador === null;

      conteudo.replaceChildren(
        ...[criarBlocoAtrasadas(atrasadas, areasPorId, acoes)].filter(Boolean),
        criarBloco('Hoje', pendentes.filter((t) => t.data === dataHoje), areasPorId, mensagemHojeVazio(progresso), acoes),
        criarBloco('Amanhã', pendentes.filter((t) => t.data === dataAmanha), areasPorId, 'Nada para amanhã.', acoes),
        ...[criarBlocoFeitasHoje(feitas, areasPorId, acoes)].filter(Boolean),
      );

      // Sem piscar: a rolagem e o foco voltam ao que eram.
      if (opcoes.manterRolagem) window.scrollTo(0, rolagem);
      if (opcoes.idFoco) {
        const classe = opcoes.alvoFoco === 'titulo' ? '.titulo-botao' : '.botao-feita';
        const botoes = [...conteudo.querySelectorAll(classe)];
        // Compara pelo dataset (sem montar seletor com o id).
        const alvo = botoes.find((b) => b.dataset.id === opcoes.idFoco);
        // Se o cartão saiu da tela (ex.: atrasada marcada), o foco vai para a área dos blocos.
        (alvo || conteudo).focus({ preventScroll: true });
      }
    } catch (erro) {
      if (minha !== contador) return;
      console.error('Falha ao carregar a tela do dia.');
      const msg = document.createElement('p');
      msg.setAttribute('role', 'alert');
      msg.textContent = 'Não foi possível ler as tarefas neste aparelho.';
      conteudo.replaceChildren(msg);
    }
  }

  secao.atualizar = atualizar;
  // Se o app ficou em segundo plano e voltou (talvez em outro dia), recarrega.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && !secao.hidden) atualizar();
  });
  atualizar();
  return secao;
}
