// Tela "Nova": formulário para criar uma TAREFA.
// (A opção Rotina entra na história E1-F5-H1; a estrutura já está pronta:
//  é só acrescentar outro formulário e um seletor Tarefa|Rotina no topo.)
//
// Regras de segurança: texto digitado pela usuária só entra na tela com
// textContent/value (nunca innerHTML). innerHTML é usado só para os ícones SVG fixos.
import { listarAreas, criarTarefa } from '../dados/repositorio.js';
import { hoje, amanha, dataDentroDoLimite, dataMaxima, DATA_MINIMA } from '../dados/datas.js';

const MAX_TITULO = 120;
const MAX_OBSERVACAO = 500;

// Ícones fixos (nossos, não vêm do usuário). Áreas novas usam o ícone "etiqueta".
const ICONES_AREA = {
  faculdade: '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 4v16"/>',
  trabalho: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',
  casa: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  padrao: '<path d="M4 4h8l8 8-8 8-8-8z"/>',
};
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

// "avisar" e "irParaDia" vêm do abas.js (ver iniciarAbas).
export function criarTela({ avisar, irParaDia } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-nova';

  const titulo = document.createElement('h1');
  titulo.textContent = 'Nova';

  // Aqui entrará o seletor Tarefa|Rotina (E1-F5-H1), escolhendo qual formulário mostrar.
  secao.append(titulo, criarFormularioTarefa({ avisar, irParaDia }));
  return secao;
}

// Formulário de TAREFA (devolve o <form> pronto).
function criarFormularioTarefa({ avisar, irParaDia }) {
  const form = document.createElement('form');
  form.noValidate = true; // as mensagens são nossas (mais claras e acessíveis)
  form.setAttribute('aria-label', 'Nova tarefa');

  // ---- Título ----
  const inTitulo = document.createElement('input');
  inTitulo.type = 'text';
  inTitulo.id = 'nova-titulo';
  inTitulo.maxLength = MAX_TITULO;
  inTitulo.placeholder = 'Ex.: Ler capítulo 4';
  inTitulo.autocomplete = 'off';
  inTitulo.setAttribute('aria-required', 'true');
  const campoTitulo = criarCampo('Título', inTitulo, 'nova-titulo');
  const erroTitulo = criarMensagemErro('erro-titulo');
  campoTitulo.append(erroTitulo);

  // ---- Área (chips) ----
  const { campo: campoArea, grupo: grupoArea } = criarGrupoChips('nova-area-rotulo', 'Área');
  const erroAreas = criarMensagemErro('erro-areas');
  campoArea.append(erroAreas);
  let areaId = null; // id da área selecionada

  // ---- Data (atalhos + outra data) ----
  const { campo: campoData, grupo: grupoData } = criarGrupoChips('nova-data-rotulo', 'Data');

  const inData = document.createElement('input');
  inData.type = 'date';
  inData.id = 'nova-data';
  inData.setAttribute('aria-label', 'Escolher outra data');
  inData.min = DATA_MINIMA; // limites também no seletor (a validação real é ao salvar)
  inData.max = dataMaxima();
  inData.hidden = true;
  const erroData = criarMensagemErro('erro-data');
  let modoData = 'hoje'; // 'hoje' | 'amanha' | 'outra'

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
  inObs.id = 'nova-obs';
  inObs.rows = 3;
  inObs.maxLength = MAX_OBSERVACAO;
  const campoObs = criarCampo('Observação (opcional)', inObs, 'nova-obs');

  // ---- Botão Salvar (fixo acima das abas) ----
  const barra = document.createElement('div');
  barra.className = 'barra-salvar';
  const salvar = document.createElement('button');
  salvar.type = 'submit';
  salvar.className = 'botao-salvar';
  salvar.textContent = 'Salvar';
  // Erro geral (falha do repositório)
  const erroGeral = document.createElement('p');
  erroGeral.className = 'erro-geral';
  erroGeral.setAttribute('role', 'alert');
  erroGeral.hidden = true;
  barra.append(erroGeral, salvar);

  form.append(campoTitulo, campoArea, campoData, campoObs, barra);

  // ---- Áreas vindas do repositório ----
  async function carregarAreas() {
    const areas = await listarAreas();
    grupoArea.replaceChildren();
    areas.forEach((area, i) => {
      const nome = String(area.nome || '');
      // Prefere area.icone; o nome é só plano B. Object.hasOwn evita chaves como "constructor".
      const chave = typeof area.icone === 'string' ? area.icone : nome.toLowerCase();
      const desenho = Object.hasOwn(ICONES_AREA, chave) ? ICONES_AREA[chave] : ICONES_AREA.padrao;
      const chip = criarChip(nome, desenho);
      chip.dataset.id = area.id;
      chip.classList.add('chip-area');
      chip.addEventListener('click', () => escolherArea(area.id));
      grupoArea.append(chip);
      if (i === 0) areaId = area.id; // a primeira já vem selecionada
    });
    if (areas.length > 0) escolherArea(areaId); // lista vazia: salva com areaId null
  }
  function escolherArea(id) {
    areaId = id;
    for (const chip of grupoArea.children) chip.setAttribute('aria-pressed', String(chip.dataset.id === id));
  }
  carregarAreas().catch(() => {
    console.error('Falha ao carregar as áreas.');
    mostrarErro(erroAreas, 'Não foi possível carregar as áreas. Você ainda pode salvar sem área.', grupoArea);
  });

  // ---- Erros ----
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

  // Data escolhida em texto AAAA-MM-DD (ou '' se faltar/for inválida).
  function dataEscolhida() {
    if (modoData === 'hoje') return hoje();
    if (modoData === 'amanha') return amanha();
    // Devolve o texto como está (ex.: "0021-05-01"); mensagemData diz se está fora do limite.
    return inData.value;
  }

  // Mensagem do campo de data: vazia, ou fora do limite (2020 até hoje + 10 anos).
  function mensagemData(data) {
    if (!data) return 'Escolha uma data.';
    if (!dataDentroDoLimite(data)) return `Escolha uma data entre 2020 e ${dataMaxima().slice(0, 4)}.`;
    return '';
  }

  // Aparência de "desativado" enquanto falta título ou data (mas o botão continua tocável).
  function atualizarAparenciaSalvar() {
    const incompleto = !inTitulo.value.trim() || mensagemData(dataEscolhida()) !== '';
    salvar.classList.toggle('incompleto', incompleto);
  }
  form.addEventListener('input', atualizarAparenciaSalvar);
  form.addEventListener('click', atualizarAparenciaSalvar);

  // ---- Salvar ----
  let salvando = false; // trava contra toque duplo
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (salvando) return;
    erroGeral.hidden = true;

    const tituloLimpo = inTitulo.value.trim().slice(0, MAX_TITULO);
    const data = dataEscolhida();

    // Valida; leva o foco ao PRIMEIRO campo com problema.
    let primeiro = null;
    if (!tituloLimpo) {
      mostrarErro(erroTitulo, 'Escreva um título.', inTitulo);
      primeiro = inTitulo;
    }
    const msgData = mensagemData(data);
    if (msgData) {
      // Dica: com "Escolher outra data" sem valor o foco vai ao input de data.
      mostrarErro(erroData, msgData, inData.hidden ? botoesData[modoData] : inData);
      if (!primeiro) primeiro = inData.hidden ? botoesData[modoData] : inData;
    }
    if (primeiro) {
      primeiro.focus();
      primeiro.scrollIntoView({ block: 'center' }); // não deixa o erro atrás do botão Salvar
      atualizarAparenciaSalvar();
      return;
    }

    salvando = true;
    salvar.disabled = true;
    try {
      await criarTarefa({
        titulo: tituloLimpo,
        areaId,
        data,
        feita: false,
        observacao: inObs.value.trim().slice(0, MAX_OBSERVACAO),
      });
      // Sucesso: limpa, vai para o Dia e avisa.
      inTitulo.value = '';
      inObs.value = '';
      inData.value = '';
      escolherModoData('hoje', false);
      if (grupoArea.firstChild) escolherArea(grupoArea.firstChild.dataset.id);
      atualizarAparenciaSalvar();
      if (irParaDia) irParaDia();
      if (avisar) avisar('Tarefa salva.');
    } catch (erro) {
      // Mantém o que foi digitado para ela tentar de novo.
      erroGeral.textContent = 'Não foi possível salvar neste aparelho.';
      erroGeral.hidden = false;
    } finally {
      // Único ponto que reabilita o botão.
      salvando = false;
      salvar.disabled = false;
    }
  });

  atualizarAparenciaSalvar();
  escolherModoData('hoje', false);
  return form;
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
