// Tela "Dia": mostra as tarefas que vencem hoje e amanhã, em dois blocos.
// Nesta história o cartão é SÓ LEITURA (marcar como feita e editar vêm depois).
//
// Segurança: título e nome de área vêm da usuária, então entram na tela só com
// textContent. innerHTML é usado apenas nos desenhos de ícone, que são fixos (nossos).
import { listarTarefas, listarAreas } from '../dados/repositorio.js';
import { hoje, amanha, somarDias, lerData, formatarParaExibir } from '../dados/datas.js';

// Ícones fixos das áreas (mesmos da tela Nova). "padrao" serve para áreas novas ou sem área.
const ICONES_AREA = {
  faculdade: '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 4v16"/>',
  trabalho: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',
  casa: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  padrao: '<path d="M4 4h8l8 8-8 8-8-8z"/>',
};
// Cores por área (variáveis do base.css). Área desconhecida usa o texto secundário.
const CORES_AREA = {
  faculdade: 'var(--faculdade)',
  trabalho: 'var(--trabalho)',
  casa: 'var(--casa)',
};
const COR_PADRAO = 'var(--texto-secundario)';

// Cria um <svg> decorativo (o texto ao lado já diz o que é).
function criarIcone(desenho, classe) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', classe);
  svg.innerHTML = desenho;
  return svg;
}

// "Bom dia", "Boa tarde" ou "Boa noite", pela hora local.
function saudacao() {
  const hora = new Date().getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

// Ex.: "terça-feira, 15 de dezembro" (dia local do aparelho).
function dataPorExtenso() {
  return lerData(hoje()).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
}

// Descobre nome, ícone e cor da área de uma tarefa.
// Se a área não existe mais (ou a tarefa não tem área), cai em "Sem área".
function descreverArea(areaId, areasPorId) {
  const area = typeof areaId === 'string' && Object.hasOwn(areasPorId, areaId) ? areasPorId[areaId] : null;
  if (!area) return { nome: 'Sem área', desenho: ICONES_AREA.padrao, cor: COR_PADRAO };
  const nome = String(area.nome || '').trim() || 'Sem área';
  // Prefere area.icone; o nome é o plano B. Object.hasOwn evita chaves como "constructor".
  const chave = typeof area.icone === 'string' ? area.icone : nome.toLowerCase();
  return {
    nome,
    desenho: Object.hasOwn(ICONES_AREA, chave) ? ICONES_AREA[chave] : ICONES_AREA.padrao,
    cor: Object.hasOwn(CORES_AREA, nome.toLowerCase()) ? CORES_AREA[nome.toLowerCase()] : COR_PADRAO,
  };
}

// "ontem" ou "12 de dezembro" (com o ano se não for o ano atual).
function dataAtrasada(texto) {
  if (texto === somarDias(hoje(), -1)) return 'ontem';
  const mesmoAno = texto.slice(0, 4) === hoje().slice(0, 4);
  const opcoes = mesmoAno ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' };
  return lerData(texto).toLocaleDateString('pt-BR', opcoes);
}

// Monta um cartão (<li>) de tarefa.
function criarCartao(tarefa, areasPorId, atrasada = false) {
  const { nome, desenho, cor } = descreverArea(tarefa.areaId, areasPorId);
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

  // Título (sempre textContent). Feita: risco no título + marca verde com ✓.
  const titulo = document.createElement('p');
  titulo.className = 'titulo-tarefa';
  if (feita) {
    const marca = document.createElement('span');
    marca.className = 'marca-feita';
    marca.setAttribute('aria-hidden', 'true');
    marca.textContent = '✓';
    const aviso = document.createElement('span');
    aviso.className = 'so-leitor'; // texto só para leitor de tela (não depende de cor)
    aviso.textContent = 'Feita: ';
    titulo.append(marca, aviso);
  }
  const textoTitulo = document.createElement('span');
  textoTitulo.className = 'texto-titulo';
  textoTitulo.textContent = String(tarefa.titulo || '');
  titulo.append(textoTitulo);

  const data = document.createElement('p');
  data.className = 'data-tarefa';
  if (atrasada) {
    // Atrasada: texto "Atrasada" + data (ontem ou dia e mês), em marrom do guia.
    // O texto e o ícone garantem que a cor não é a única pista.
    data.classList.add('data-atrasada');
    data.append(criarIcone('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 'icone-area'));
    const t = document.createElement('span');
    t.textContent = `Atrasada, ${dataAtrasada(tarefa.data)}`;
    data.append(t);
  } else {
    data.textContent = formatarParaExibir(tarefa.data);
  }

  li.append(etiqueta, titulo, data);
  return li;
}

// Bloco "Atrasadas": tarefas NÃO feitas com data antes de hoje, a mais antiga primeiro.
// Sem tarefas o bloco nem aparece (devolve null), e não há mensagem de vazio.
function criarBlocoAtrasadas(tarefas, areasPorId) {
  if (tarefas.length === 0) return null;
  const bloco = document.createElement('section');
  bloco.className = 'bloco-dia bloco-atrasadas';
  const h2 = document.createElement('h2');
  h2.textContent = 'Atrasadas';
  const lista = document.createElement('ul');
  lista.className = 'lista-cartoes';
  // Datas "AAAA-MM-DD" ordenam certo como texto. sort estável mantém a ordem de criação nos empates.
  for (const t of [...tarefas].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0))) {
    lista.append(criarCartao(t, areasPorId, true));
  }
  bloco.append(h2, lista);
  return bloco;
}

// Monta um bloco ("Hoje" ou "Amanhã") com seus cartões ou a mensagem de vazio.
function criarBloco(nomeBloco, tarefas, areasPorId, mensagemVazia) {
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
  for (const t of ordenadas) lista.append(criarCartao(t, areasPorId));
  bloco.append(lista);
  return bloco;
}

// Devolve a <section> da tela. Ela tem o método "atualizar()", chamado pelo abas.js
// sempre que a aba Dia é aberta (inclusive depois de salvar uma tarefa na aba Nova).
export function criarTela() {
  const secao = document.createElement('section');
  secao.className = 'tela-dia';

  // Cabeçalho: saudação e data.
  const cabecalho = document.createElement('header');
  const titulo = document.createElement('h1');
  const dataTopo = document.createElement('p');
  dataTopo.className = 'data-topo';
  cabecalho.append(titulo, dataTopo);

  // Área onde ficam os blocos (é esvaziada e refeita a cada atualização).
  const conteudo = document.createElement('div');

  // Aviso discreto: nesta etapa nada vai para a nuvem (continua visível na tela do Dia).
  const aviso = document.createElement('p');
  aviso.className = 'aviso-dados';
  aviso.textContent = 'Seus dados ficam só neste aparelho. Se você limpar os dados do navegador, trocar de celular ou desinstalar o app, perde tudo.';

  secao.append(cabecalho, conteudo, aviso);

  // Evita que uma leitura antiga (mais lenta) sobrescreva a mais nova.
  let contador = 0;
  async function atualizar() {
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

      const atrasadas = validas.filter((t) => t.data < dataHoje && t.feita !== true);

      conteudo.replaceChildren(
        ...[criarBlocoAtrasadas(atrasadas, areasPorId)].filter(Boolean),
        criarBloco('Hoje', validas.filter((t) => t.data === dataHoje), areasPorId, 'Nada para hoje.'),
        criarBloco('Amanhã', validas.filter((t) => t.data === dataAmanha), areasPorId, 'Nada para amanhã.'),
      );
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
