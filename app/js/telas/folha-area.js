// Folha "Nova área" e "Renomear área" (a mesma folha, com o título e o campo diferentes).
//
// Uso (pela tela gerenciar-areas.js):
//   abrirFolhaArea({ area, areas, focoAoFechar, aoFechar })
// "area" = a área sendo renomeada, ou null para criar uma nova.
// "areas" = lista atual (só para sugerir a cor da área nova).
// aoFechar(resultado) roda UMA vez: { tipo: 'cancelou' } ou { tipo: 'criou' | 'renomeou', area }.
//
// Segurança: o nome digitado entra só por value/textContent. Cor e ícone são CHAVES das listas
// fixas (dados/areas.js); o desenho e a cor vêm das tabelas de areas-visual.js.
import { criarArea, atualizarArea } from '../dados/repositorio.js';
import { CORES, ICONES, NOME_SEM_AREA, normalizarNome, completarVisual, proximaCorLivre } from '../dados/areas.js';
import { MAX_NOME_AREA } from '../dados/limites.js';
import { ICONES_AREA, CORES_AREA, NOMES_CORES, NOMES_ICONES, nomeParaExibir } from './areas-visual.js';
import { criarIcone } from './icone.js';
import { criarFolha, criarBotaoFolha } from './componentes-folha.js';

const MENSAGENS = {
  'nome-vazio': 'Escreva um nome para a área.',
  'nome-repetido': 'Já existe uma área com esse nome.',
  // Só na tela: o repositório devolve 'nome-repetido' também para "Sem área" (nome reservado).
  'nome-reservado': 'O nome "Sem área" é reservado. Escolha outro nome.',
  'nome-grande': `O nome pode ter até ${MAX_NOME_AREA} letras.`,
  'visual-invalido': 'Escolha uma cor e um ícone da lista.',
  'nao-encontrada': 'Esta área não existe mais. Feche e abra Gerenciar áreas de novo.',
};
const ERRO_GUARDAR = 'Não consegui guardar. Seus dados continuam como estavam. Tente de novo.';

// Grupo de botões de escolha única (cor ou ícone). Cada botão tem aria-pressed.
// Devolve { bloco, escolher(chave), valor() }.
function criarEscolha(idRotulo, rotulo, chaves, montarBotao, inicial) {
  const bloco = document.createElement('div');
  bloco.className = 'campo';
  const texto = document.createElement('span');
  texto.id = idRotulo;
  texto.className = 'rotulo';
  texto.textContent = rotulo;
  const grupo = document.createElement('div');
  grupo.className = 'opcoes-area';
  grupo.setAttribute('role', 'group');
  grupo.setAttribute('aria-labelledby', idRotulo);
  bloco.append(texto, grupo);

  let escolhida = inicial;
  const botoes = new Map();
  function escolher(chave) {
    escolhida = chave;
    for (const [c, b] of botoes) b.setAttribute('aria-pressed', String(c === chave));
  }
  for (const chave of chaves) {
    const b = montarBotao(chave);
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => escolher(chave));
    botoes.set(chave, b);
    grupo.append(b);
  }
  escolher(inicial);
  return { bloco, valor: () => escolhida };
}

export function abrirFolhaArea({ area, areas, focoAoFechar, aoFechar }) {
  const renomeando = area !== null;
  const visualAtual = renomeando ? completarVisual(area) : null;
  let ocupado = false;

  const f = criarFolha({ focoAoFechar, aoFechar, estaOcupada: () => ocupado });
  const form = document.createElement('form');
  form.noValidate = true;

  const titulo = document.createElement('h2');
  titulo.id = 'folha-area-titulo';
  titulo.textContent = renomeando ? 'Renomear área' : 'Nova área';
  f.folha.setAttribute('aria-labelledby', titulo.id);

  // ---- Nome ----
  const campoNome = document.createElement('div');
  campoNome.className = 'campo';
  const rotuloNome = document.createElement('label');
  rotuloNome.htmlFor = 'folha-area-nome';
  rotuloNome.textContent = 'Nome';
  const inNome = document.createElement('input');
  inNome.type = 'text';
  inNome.id = 'folha-area-nome';
  inNome.maxLength = MAX_NOME_AREA;
  inNome.placeholder = 'Ex.: Academia';
  inNome.autocomplete = 'off';
  inNome.value = renomeando ? nomeParaExibir(String(area.nome || '')) : '';
  const erroNome = document.createElement('p');
  erroNome.className = 'erro';
  erroNome.id = 'folha-area-erro';
  erroNome.setAttribute('role', 'status');
  erroNome.hidden = true;
  campoNome.append(rotuloNome, inNome, erroNome);
  inNome.addEventListener('input', () => limparErroNome());

  function mostrarErroNome(texto) {
    erroNome.textContent = `⚠ ${texto}`;
    erroNome.hidden = false;
    inNome.setAttribute('aria-invalid', 'true');
    inNome.setAttribute('aria-describedby', erroNome.id);
  }
  function limparErroNome() {
    erroNome.hidden = true;
    erroNome.textContent = '';
    inNome.removeAttribute('aria-invalid');
    inNome.removeAttribute('aria-describedby');
  }

  // ---- Cor e ícone (na criação: cor sugerida e primeiro ícone) ----
  const escolhaCor = criarEscolha('folha-area-cor', 'Cor', CORES, (chave) => {
    const b = document.createElement('button');
    b.className = 'opcao-cor';
    b.setAttribute('aria-label', NOMES_CORES[chave]);
    b.style.setProperty('--cor-opcao', CORES_AREA[chave]);
    b.append(criarIcone('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'marca-cor')); // ✓ só aparece na escolhida
    return b;
  }, renomeando ? visualAtual.cor : proximaCorLivre(areas));
  const escolhaIcone = criarEscolha('folha-area-icone', 'Ícone', ICONES, (chave) => {
    const b = document.createElement('button');
    b.className = 'opcao-icone';
    b.setAttribute('aria-label', NOMES_ICONES[chave]);
    b.append(criarIcone(ICONES_AREA[chave], 'icone-opcao'));
    return b;
  }, renomeando ? visualAtual.icone : ICONES[0]);

  // ---- Botões e erro geral ----
  const cancelar = criarBotaoFolha('Cancelar', 'botao-secundario');
  const salvar = criarBotaoFolha('Salvar', 'botao-salvar');
  salvar.type = 'submit'; // Enter no campo também salva
  const linhaBotoes = document.createElement('div');
  linhaBotoes.className = 'botoes-folha botoes-empilham';
  linhaBotoes.append(cancelar, salvar);
  const erroGeral = document.createElement('p');
  erroGeral.className = 'mensagem-copia erro-copia';
  erroGeral.setAttribute('role', 'status');

  form.append(titulo, campoNome, escolhaCor.bloco, escolhaIcone.bloco, linhaBotoes, erroGeral);
  f.folha.append(form);
  cancelar.addEventListener('click', () => { if (!ocupado) f.fechar({ tipo: 'cancelou' }); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (ocupado) return; // toque duplo: só uma gravação
    ocupado = true;
    erroGeral.textContent = '';
    salvar.disabled = true;
    cancelar.disabled = true;
    let resultado;
    try {
      const dados = { nome: inNome.value, cor: escolhaCor.valor(), icone: escolhaIcone.valor() };
      resultado = renomeando ? await atualizarArea(area.id, dados) : await criarArea(dados);
    } catch (erro) {
      console.error('Falha ao gravar a área.');
      resultado = { ok: false, motivo: 'erro-ao-guardar' };
    }
    ocupado = false;
    salvar.disabled = false;
    cancelar.disabled = false;
    if (resultado.ok) {
      f.fechar({ tipo: renomeando ? 'renomeou' : 'criou', area: resultado.area });
      return;
    }
    // "Sem área" é nome reservado: troca a mensagem de "repetido" por uma mais clara.
    if (resultado.motivo === 'nome-repetido' && normalizarNome(inNome.value) === NOME_SEM_AREA) {
      resultado = { ok: false, motivo: 'nome-reservado' };
    }
    // Problema de nome: mensagem junto do campo e foco de volta nele.
    if (['nome-vazio', 'nome-repetido', 'nome-reservado', 'nome-grande'].includes(resultado.motivo)) {
      mostrarErroNome(MENSAGENS[resultado.motivo]);
      inNome.focus();
    } else {
      erroGeral.textContent = `⚠ ${Object.hasOwn(MENSAGENS, resultado.motivo) ? MENSAGENS[resultado.motivo] : ERRO_GUARDAR}`;
    }
  });

  f.abrir(inNome);
  if (renomeando) inNome.select(); // texto atual já selecionado
}
