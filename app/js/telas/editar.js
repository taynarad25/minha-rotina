// Folha "Editar tarefa": sobe sobre a tela do Dia, com os mesmos campos da tela Nova,
// e tem o botão "Apagar tarefa" (que pede confirmação antes).
//
// Uso (pelo dia.js):
//   abrirFolhaEditar({ tarefa, avisar, aoFechar, focoAoFechar })
// "aoFechar(resultado)" é chamada UMA vez, depois que a folha some. O resultado é:
//   'cancelou' | 'salvou' | 'apagou' | 'sumiu' (a tarefa já não existia: apagada em outra aba)
//
// Segurança: o título da usuária entra na tela só com textContent/value.
import { atualizarTarefa, apagarTarefa } from '../dados/repositorio.js';
import { criarCamposTarefa } from './componentes-form.js';

const ERRO_SALVAR = 'Não foi possível salvar neste aparelho.';

// Cria um botão simples de texto.
function criarBotao(texto, classe) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = classe;
  b.textContent = texto;
  return b;
}

// Cria um parágrafo de erro geral (anunciado por leitor de tela).
function criarErroGeral() {
  const p = document.createElement('p');
  p.className = 'erro-geral';
  p.setAttribute('role', 'alert');
  p.hidden = true;
  return p;
}

// Nota: a mecânica da folha (fundo escurecido, inert, Tab preso, Esc, foco de volta) será extraída
// para componentes-folha.js quando as rotinas (E1-F5) precisarem dela. Ainda não: só há uma folha.
export function abrirFolhaEditar({ tarefa, avisar, aoFechar, focoAoFechar }) {
  const campos = criarCamposTarefa('editar');
  let ocupado = false; // true enquanto grava ou apaga (trava contra duplo toque)
  // Quem recebe o foco ao fechar (no Safari tocar num botão não o foca, então o dia.js informa qual é).
  const focoAnterior = focoAoFechar || document.activeElement;

  // ---- Estrutura: fundo escurecido + folha (role=dialog) ----
  const fundo = document.createElement('div');
  fundo.className = 'fundo-folha';

  const folha = document.createElement('div');
  folha.className = 'folha';
  folha.setAttribute('role', 'dialog');
  folha.setAttribute('aria-modal', 'true');

  // ---- Visão 1: formulário de edição ----
  const form = document.createElement('form');
  form.noValidate = true;
  const tituloFolha = document.createElement('h2');
  tituloFolha.id = 'folha-titulo';
  tituloFolha.textContent = 'Editar tarefa';

  const erroSalvar = criarErroGeral();
  const cancelar = criarBotao('Cancelar', 'botao-secundario');
  const salvar = criarBotao('Salvar', 'botao-salvar');
  salvar.type = 'submit';
  const linhaBotoes = document.createElement('div');
  linhaBotoes.className = 'botoes-folha';
  linhaBotoes.append(cancelar, salvar);
  const apagar = criarBotao('Apagar tarefa', 'botao-apagar-tarefa');

  form.append(tituloFolha, ...campos.blocos, erroSalvar, linhaBotoes, apagar);

  // ---- Visão 2: confirmação de apagar ----
  const confirmacao = document.createElement('div');
  confirmacao.hidden = true;
  const tituloConfirma = document.createElement('h2');
  tituloConfirma.id = 'folha-confirma-titulo';
  tituloConfirma.textContent = `Apagar “${String(tarefa.titulo || '')}”?`; // texto da usuária: só textContent
  tituloConfirma.className = 'titulo-confirma';
  const aviso = document.createElement('p');
  aviso.textContent = 'Não dá para desfazer.';
  const erroApagar = criarErroGeral();
  const manter = criarBotao('Manter', 'botao-salvar'); // o principal é o seguro
  const confirmarApagar = criarBotao('Apagar', 'botao-perigo');
  const linhaConfirma = document.createElement('div');
  linhaConfirma.className = 'botoes-folha';
  linhaConfirma.append(manter, confirmarApagar);
  confirmacao.append(tituloConfirma, aviso, erroApagar, linhaConfirma);

  folha.setAttribute('aria-labelledby', tituloFolha.id);
  folha.append(form, confirmacao);
  fundo.append(folha);

  // Preenche com os dados atuais. As áreas chegam de forma assíncrona; "definir" vale
  // mesmo antes disso (a área da tarefa fica marcada quando os chips aparecerem).
  campos.definir(tarefa);

  // ---- Abrir: trava a tela de trás ----
  const telasDeTras = [document.getElementById('telas'), document.getElementById('abas')].filter(Boolean);
  for (const el of telasDeTras) el.inert = true; // as telas de trás (conteúdo e abas) não recebem foco nem toque
  document.body.classList.add('folha-aberta'); // fundo não rola
  document.body.append(fundo);
  campos.inTitulo.focus();

  // ---- Fechar ----
  let fechada = false;
  function fechar(resultado) {
    if (fechada) return;
    fechada = true;
    document.removeEventListener('keydown', aoTeclar);
    fundo.remove();
    for (const el of telasDeTras) el.inert = false;
    document.body.classList.remove('folha-aberta');
    // Por padrão o foco volta a quem abriu; o dia.js pode mandar para outro lugar em aoFechar.
    if (focoAnterior && focoAnterior.isConnected) focoAnterior.focus({ preventScroll: true });
    if (aoFechar) aoFechar(resultado);
  }

  // ---- Teclado: Esc fecha (ou volta, na confirmação) e Tab fica preso na folha ----
  function aoTeclar(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (ocupado) return; // gravando ou apagando: espera terminar
      if (!confirmacao.hidden) voltarParaEdicao();
      else if (!ocupado) fechar('cancelou');
      return;
    }
    if (e.key !== 'Tab') return;
    const visao = confirmacao.hidden ? form : confirmacao;
    const itens = [...visao.querySelectorAll('button, input, textarea')]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (itens.length === 0) return;
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    if (!folha.contains(document.activeElement)) {
      e.preventDefault();
      primeiro.focus();
    } else if (e.shiftKey && document.activeElement === primeiro) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  }
  document.addEventListener('keydown', aoTeclar);

  // ---- Aparência do Salvar ----
  function atualizarAparenciaSalvar() {
    salvar.classList.toggle('incompleto', campos.incompleto());
  }
  form.addEventListener('input', atualizarAparenciaSalvar);
  form.addEventListener('click', atualizarAparenciaSalvar);
  campos.pronto.then(atualizarAparenciaSalvar);
  atualizarAparenciaSalvar();

  // ---- Cancelar: descarta sem perguntar ----
  cancelar.addEventListener('click', () => { if (!ocupado) fechar('cancelou'); });

  // ---- Salvar: grava só o que mudou ----
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (ocupado) return;
    erroSalvar.hidden = true;
    if (!campos.validar()) { atualizarAparenciaSalvar(); return; }

    const novo = campos.ler();
    const mudancas = {};
    if (novo.titulo !== String(tarefa.titulo || '')) mudancas.titulo = novo.titulo;
    if (novo.areaId !== (tarefa.areaId ?? null)) mudancas.areaId = novo.areaId;
    if (novo.data !== tarefa.data) mudancas.data = novo.data;
    if (novo.observacao !== String(tarefa.observacao || '')) mudancas.observacao = novo.observacao;
    if (Object.keys(mudancas).length === 0) { fechar('cancelou'); return; } // nada mudou: não grava

    ocupado = true;
    salvar.disabled = true;
    try {
      const resultado = await atualizarTarefa(tarefa.id, mudancas);
      if (resultado) {
        fechar('salvou');
      } else {
        if (avisar) avisar('Esta tarefa não existe mais.');
        fechar('sumiu');
      }
    } catch (erro) {
      console.error('Falha ao gravar a tarefa.');
      // Mantém a folha e o texto para ela tentar de novo.
      erroSalvar.textContent = ERRO_SALVAR;
      erroSalvar.hidden = false;
    } finally {
      ocupado = false;
      salvar.disabled = false;
      if (!fechada) salvar.focus(); // um botão desabilitado perde o foco: devolve
    }
  });

  // ---- Apagar: abre a confirmação ----
  apagar.addEventListener('click', () => {
    if (ocupado) return;
    erroApagar.hidden = true;
    form.hidden = true;
    confirmacao.hidden = false;
    folha.setAttribute('aria-labelledby', tituloConfirma.id);
    manter.focus(); // o foco vai ao botão seguro
  });

  function voltarParaEdicao() {
    confirmacao.hidden = true;
    form.hidden = false;
    folha.setAttribute('aria-labelledby', tituloFolha.id);
    apagar.focus();
  }
  manter.addEventListener('click', () => { if (!ocupado) voltarParaEdicao(); });

  confirmarApagar.addEventListener('click', async () => {
    if (ocupado) return;
    ocupado = true;
    confirmarApagar.disabled = true;
    erroApagar.hidden = true;
    try {
      const existia = await apagarTarefa(tarefa.id);
      if (existia) {
        fechar('apagou');
      } else {
        if (avisar) avisar('Esta tarefa não existe mais.');
        fechar('sumiu');
      }
    } catch (erro) {
      console.error('Falha ao apagar a tarefa.');
      erroApagar.textContent = ERRO_SALVAR;
      erroApagar.hidden = false;
    } finally {
      ocupado = false;
      confirmarApagar.disabled = false;
      if (!fechada) confirmarApagar.focus();
    }
  });
}
