// Peças COMUNS dos formulários de tarefa: usadas pela tela "Nova" (criar)
// e pela folha "Editar tarefa". Assim as duas têm as mesmas regras e o mesmo visual.
//
// Regras de segurança: texto digitado pela usuária só entra na tela com
// textContent/value (nunca innerHTML). innerHTML é usado só para os ícones SVG fixos.
import { listarAreas } from '../dados/repositorio.js';
import { visualDaAreaUnica } from './areas-visual.js';
import { hoje, amanha, dataDentroDoLimite, dataMaxima, DATA_MINIMA } from '../dados/datas.js';

// Os limites de texto moram em dados/limites.js (a conferência da cópia usa os mesmos).
import { MAX_TITULO, MAX_OBSERVACAO } from '../dados/limites.js';
export { MAX_TITULO, MAX_OBSERVACAO };

const ICONE_ERRO = '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>';

// Cria um <svg> decorativo a partir de um desenho fixo.
function criarIcone(desenho) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icone');
  svg.innerHTML = desenho;
  return svg;
}

// Cria um <div> com rótulo + controle. Devolve o bloco.
function criarCampo(rotulo, controle, idControle) {
  const bloco = document.createElement('div');
  bloco.className = 'campo';
  const label = document.createElement('label');
  label.htmlFor = idControle;
  label.textContent = rotulo;
  bloco.append(label, controle);
  return bloco;
}

// Bloco com rótulo + grupo de botões (chips). Usado em Área e Data.
function criarGrupoChips(idRotulo, texto) {
  const campo = document.createElement('div');
  campo.className = 'campo';
  const rotulo = document.createElement('span');
  rotulo.id = idRotulo;
  rotulo.className = 'rotulo';
  rotulo.textContent = texto;
  const grupo = document.createElement('div');
  grupo.className = 'chips';
  grupo.setAttribute('role', 'group');
  grupo.setAttribute('aria-labelledby', idRotulo);
  campo.append(rotulo, grupo);
  return { campo, grupo };
}

// Botão em formato de chip (aria-pressed marca o selecionado; não depende só de cor).
function criarChip(texto, icone) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.setAttribute('aria-pressed', 'false');
  if (icone) b.append(criarIcone(icone));
  const t = document.createElement('span');
  t.textContent = texto;
  b.append(t);
  return b;
}

// Mensagem de erro: ícone + texto, anunciada por leitor de tela (aria-live).
function criarMensagemErro(id) { // a cor marrom vem da classe .erro (CSS)
  const p = document.createElement('p');
  p.className = 'erro';
  p.id = id;
  p.hidden = true;
  p.setAttribute('aria-live', 'polite');
  p.append(criarIcone(ICONE_ERRO));
  p.append(document.createElement('span'));
  return p;
}

function mostrarErro(msg, texto, campo) {
  msg.querySelector('span').textContent = texto;
  msg.hidden = false;
  campo.setAttribute('aria-invalid', 'true');
  campo.setAttribute('aria-describedby', msg.id);
}

function limparErro(msg, campo) {
  msg.hidden = true;
  msg.querySelector('span').textContent = '';
  campo.removeAttribute('aria-invalid');
  campo.removeAttribute('aria-describedby');
}

// Mensagem do campo de data: vazia, ou fora do limite (2020 até hoje + 10 anos).
function mensagemData(data) {
  if (!data) return 'Escolha uma data.';
  if (!dataDentroDoLimite(data)) return `Escolha uma data entre 2020 e ${dataMaxima().slice(0, 4)}.`;
  return '';
}

// Monta os 4 campos da tarefa (título, área, data, observação).
// "prefixo" deixa os ids únicos (ex.: 'nova' ou 'editar'), pois as duas telas
// podem existir na página ao mesmo tempo.
//
// Devolve: { blocos, inTitulo, pronto, definir, ler, validar, incompleto, reiniciar }
export function criarCamposTarefa(prefixo) {
  // ---- Título ----
  const inTitulo = document.createElement('input');
  inTitulo.type = 'text';
  inTitulo.id = `${prefixo}-titulo`;
  inTitulo.maxLength = MAX_TITULO;
  inTitulo.placeholder = 'Ex.: Ler capítulo 4';
  inTitulo.autocomplete = 'off';
  inTitulo.setAttribute('aria-required', 'true');
  const campoTitulo = criarCampo('Título', inTitulo, inTitulo.id);
  const erroTitulo = criarMensagemErro(`${prefixo}-erro-titulo`);
  campoTitulo.append(erroTitulo);

  // ---- Área (chips) ----
  const { campo: campoArea, grupo: grupoArea } = criarGrupoChips(`${prefixo}-area-rotulo`, 'Área');
  const erroAreas = criarMensagemErro(`${prefixo}-erro-areas`);
  campoArea.append(erroAreas);
  let areaId = null; // id da área selecionada
  let areaDefinida = false; // true quando "definir" já escolheu a área (edição): não pré-seleciona a primeira

  // ---- Data (atalhos + outra data) ----
  const { campo: campoData, grupo: grupoData } = criarGrupoChips(`${prefixo}-data-rotulo`, 'Data');
  const inData = document.createElement('input');
  inData.type = 'date';
  inData.id = `${prefixo}-data`;
  inData.setAttribute('aria-label', 'Escolher outra data');
  inData.min = DATA_MINIMA; // limites também no seletor (a validação real é ao salvar)
  inData.max = dataMaxima();
  inData.hidden = true;
  const erroData = criarMensagemErro(`${prefixo}-erro-data`);
  let modoData = 'hoje'; // 'hoje' | 'amanha' | 'outra'
  // Edição: data que a tarefa já tinha. Vale até a usuária tocar num chip de data; assim, se o dia
  // virar com a folha aberta, salvar só o título não muda a data.
  let dataOriginal = null;

  const botoesData = {};
  for (const [modo, texto] of [['hoje', 'Hoje'], ['amanha', 'Amanhã'], ['outra', 'Escolher outra data']]) {
    const b = criarChip(texto);
    b.addEventListener('click', () => escolherModoData(modo, true));
    botoesData[modo] = b;
    grupoData.append(b);
  }
  campoData.append(inData, erroData);

  function escolherModoData(modo, focar) {
    modoData = modo;
    dataOriginal = null; // a usuária escolheu: vale o que ela escolheu
    for (const [m, b] of Object.entries(botoesData)) b.setAttribute('aria-pressed', String(m === modo));
    inData.hidden = modo !== 'outra';
    inData.max = dataMaxima(); // atualiza se o app ficou aberto na virada do ano
    if (modo === 'outra' && focar) inData.focus();
    limparErro(erroData, inData);
  }
  inData.addEventListener('input', () => limparErro(erroData, inData));
  inTitulo.addEventListener('input', () => limparErro(erroTitulo, inTitulo));

  // ---- Observação (opcional) ----
  const inObs = document.createElement('textarea');
  inObs.id = `${prefixo}-obs`;
  inObs.rows = 3;
  inObs.maxLength = MAX_OBSERVACAO;
  const campoObs = criarCampo('Observação (opcional)', inObs, inObs.id);

  // ---- Áreas vindas do repositório ----
  function escolherArea(id) {
    areaId = id;
    for (const chip of grupoArea.children) chip.setAttribute('aria-pressed', String(chip.dataset.id === id));
  }
  // Pode ser chamada de novo (recarregarAreas) para refletir áreas criadas, renomeadas ou
  // removidas em "Gerenciar áreas". "versao" evita que uma resposta antiga, que chegou
  // atrasada, sobrescreva uma mais nova.
  let versaoAreas = 0;
  async function carregarAreas() {
    const minhaVersao = ++versaoAreas;
    const areas = await listarAreas();
    if (minhaVersao !== versaoAreas) return;
    grupoArea.replaceChildren();
    for (const area of areas) {
      // Área sem nome (dado quebrado) é ignorada: não vira um chip "Sem área" com o id dela.
      if (!area || typeof area.nome !== 'string' || !area.nome.trim()) continue;
      // Nome e ícone vêm da tabela fixa (areas-visual.js), nunca direto do dado guardado.
      const { nome, desenho } = visualDaAreaUnica(area);
      const chip = criarChip(nome, desenho);
      chip.dataset.id = area.id;
      chip.classList.add('chip-area');
      chip.addEventListener('click', () => escolherArea(area.id));
      grupoArea.append(chip);
    }
    // Na criação, a primeira área já vem selecionada (lista vazia: salva com areaId null).
    // Ao recarregar, a área já escolhida continua marcada; se ela foi removida, volta à primeira.
    // Na edição, vale a área que a tarefa já tem.
    if (!areaDefinida) {
      const aindaExiste = [...grupoArea.children].some((chip) => chip.dataset.id === areaId);
      if (!aindaExiste) areaId = grupoArea.children.length > 0 ? grupoArea.children[0].dataset.id : null;
    }
    escolherArea(areaId);
    limparErro(erroAreas, grupoArea); // se um carregamento anterior falhou, o aviso some
  }
  // "pronto" resolve quando as áreas foram desenhadas (nunca rejeita).
  const pronto = carregarAreas().catch(() => {
    console.error('Falha ao carregar as áreas.');
    mostrarErro(erroAreas, 'Não foi possível carregar as áreas. Você ainda pode salvar sem área.', grupoArea);
  });

  // Data escolhida em texto AAAA-MM-DD (ou '' se faltar/for inválida).
  function dataEscolhida() {
    if (dataOriginal) return dataOriginal;
    if (modoData === 'hoje') return hoje();
    if (modoData === 'amanha') return amanha();
    // Devolve o texto como está (ex.: "0021-05-01"); mensagemData diz se está fora do limite.
    return inData.value;
  }

  escolherModoData('hoje', false); // começa em "Hoje"

  return {
    blocos: [campoTitulo, campoArea, campoData, campoObs],
    inTitulo,

    pronto,

    // Relê as áreas e redesenha os chips, sem mexer em título, data nem observação.
    // Nunca rejeita: se falhar, mostra o mesmo aviso do primeiro carregamento.
    recarregarAreas() {
      return carregarAreas().catch(() => {
        console.error('Falha ao carregar as áreas.');
        mostrarErro(erroAreas, 'Não foi possível carregar as áreas. Você ainda pode salvar sem área.', grupoArea);
      });
    },

    // Preenche os campos com uma tarefa existente (edição).
    definir({ titulo, areaId: area, data, observacao }) {
      inTitulo.value = String(titulo || '');
      inObs.value = String(observacao || '');
      areaDefinida = true;
      escolherArea(typeof area === 'string' ? area : null);
      if (data === hoje() || data === amanha()) {
        escolherModoData(data === hoje() ? 'hoje' : 'amanha', false);
        dataOriginal = data; // só o chip fica marcado; a data guardada não muda sozinha
      } else {
        escolherModoData('outra', false);
        inData.value = typeof data === 'string' ? data : '';
      }
    },

    // Lê o que está na tela, já limpo (sem espaços nas pontas e dentro dos limites).
    ler() {
      return {
        titulo: inTitulo.value.trim().slice(0, MAX_TITULO),
        areaId,
        data: dataEscolhida(),
        observacao: inObs.value.trim().slice(0, MAX_OBSERVACAO),
      };
    },

    // Confere título e data. Se houver problema, mostra a mensagem, leva o foco ao
    // PRIMEIRO campo com problema e devolve false.
    validar() {
      let primeiro = null;
      if (!inTitulo.value.trim()) {
        mostrarErro(erroTitulo, 'Escreva um título.', inTitulo);
        primeiro = inTitulo;
      }
      const msgData = mensagemData(dataEscolhida());
      if (msgData) {
        // Com "Escolher outra data" sem valor o foco vai ao input de data.
        const campoErro = inData.hidden ? botoesData[modoData] : inData;
        mostrarErro(erroData, msgData, campoErro);
        if (!primeiro) primeiro = campoErro;
      }
      if (!primeiro) return true;
      primeiro.focus();
      primeiro.scrollIntoView({ block: 'center' }); // não deixa o erro atrás de um botão fixo
      return false;
    },

    // true enquanto falta título ou data (usado para o botão Salvar "parecer desativado").
    incompleto() {
      return !inTitulo.value.trim() || mensagemData(dataEscolhida()) !== '';
    },

    // Volta ao estado de um formulário novo (depois de salvar uma tarefa).
    reiniciar() {
      inTitulo.value = '';
      inObs.value = '';
      inData.value = '';
      escolherModoData('hoje', false);
      if (grupoArea.firstChild) escolherArea(grupoArea.firstChild.dataset.id);
    },
  };
}
