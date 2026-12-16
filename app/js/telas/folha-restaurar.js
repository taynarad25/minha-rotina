// Folha "Restaurar esta cópia?": mostra o resumo da cópia, avisa que ela SUBSTITUI os dados
// do aparelho e pede a confirmação. O foco começa em "Cancelar" (o botão seguro).
//
// Uso (pelo bloco-dados.js):
//   abrirFolhaRestaurar({ resumo, aoSubstituir, focoAoFechar, aoFechar })
// "aoSubstituir()" grava de verdade e devolve { ok: true } ou { ok: false, mensagem }.
// Se der certo, a folha fecha e chama aoFechar('restaurou'). Se cancelar, aoFechar('cancelou').
//
// Segurança: todo texto entra com textContent (a data vem do arquivo, mas já foi conferida).
import { formatarParaExibir } from '../dados/datas.js';

// Mensagem única para falha ao gravar (usada aqui e no bloco-dados.js).
export const ERRO_GRAVAR = 'Não consegui guardar a cópia. Seus dados continuam como estavam. Libere espaço no aparelho e tente de novo.';

// "1 tarefa" / "2 tarefas" (zero aparece como "0 tarefas").
function contar(n, singular, plural) {
  return `${n} ${n === 1 ? singular : plural}`;
}

// "Cópia de 16 de dezembro: 42 tarefas, 3 rotinas e 3 áreas." (ou "Cópia sem data: ...").
export function textoResumo(resumo) {
  const quando = resumo.data ? `Cópia de ${formatarParaExibir(resumo.data)}` : 'Cópia sem data';
  return `${quando}: ${contar(resumo.tarefas, 'tarefa', 'tarefas')}, `
    + `${contar(resumo.rotinas, 'rotina', 'rotinas')} e ${contar(resumo.areas, 'área', 'áreas')}.`;
}

function criarBotao(texto, classe) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = classe;
  b.textContent = texto;
  return b;
}

export function abrirFolhaRestaurar({ resumo, aoSubstituir, focoAoFechar, aoFechar }) {
  let ocupado = false; // true enquanto grava (trava contra duplo toque)

  // ---- Estrutura: fundo escurecido + folha (role=dialog) ----
  const fundo = document.createElement('div');
  fundo.className = 'fundo-folha';
  const folha = document.createElement('div');
  folha.className = 'folha';
  folha.setAttribute('role', 'dialog');
  folha.setAttribute('aria-modal', 'true');

  const titulo = document.createElement('h2');
  titulo.id = 'folha-restaurar-titulo';
  titulo.textContent = 'Restaurar esta cópia?';

  // Resumo em destaque e aviso. O aviso fica na descrição da folha (o leitor de tela lê junto).
  const textoDoResumo = document.createElement('p');
  textoDoResumo.className = 'resumo-copia';
  textoDoResumo.id = 'folha-restaurar-resumo';
  textoDoResumo.textContent = textoResumo(resumo);

  const aviso = document.createElement('p');
  aviso.className = 'aviso-restaurar';
  aviso.id = 'folha-restaurar-aviso';
  aviso.textContent = '⚠ Isso substitui o que está neste aparelho agora. O que você tem aqui e não está nesta cópia será perdido. Se tiver dúvida, baixe uma cópia atual antes.';

  folha.setAttribute('aria-labelledby', titulo.id);
  folha.setAttribute('aria-describedby', `${textoDoResumo.id} ${aviso.id}`);

  const cancelar = criarBotao('Cancelar', 'botao-secundario');
  const substituir = criarBotao('Substituir meus dados', 'botao-salvar');
  const linhaBotoes = document.createElement('div');
  linhaBotoes.className = 'botoes-folha botoes-restaurar'; // no celular estreito ficam empilhados
  linhaBotoes.append(cancelar, substituir);

  // Mensagem de erro de gravação (abaixo dos botões). role=status = lida sem tirar o foco.
  const erro = document.createElement('p');
  erro.className = 'mensagem-copia erro-copia';
  erro.setAttribute('role', 'status');
  erro.setAttribute('aria-live', 'polite');

  folha.append(titulo, textoDoResumo, aviso, linhaBotoes, erro);
  fundo.append(folha);

  // ---- Abrir: trava as telas de trás e põe o foco em Cancelar ----
  const telasDeTras = [document.getElementById('telas'), document.getElementById('abas')].filter(Boolean);
  for (const el of telasDeTras) el.inert = true;
  document.body.classList.add('folha-aberta');
  document.body.append(fundo);
  cancelar.focus();

  // ---- Fechar ----
  let fechada = false;
  function fechar(resultado) {
    if (fechada) return;
    fechada = true;
    document.removeEventListener('keydown', aoTeclar);
    fundo.remove();
    for (const el of telasDeTras) el.inert = false;
    document.body.classList.remove('folha-aberta');
    if (focoAoFechar && focoAoFechar.isConnected) focoAoFechar.focus({ preventScroll: true });
    if (aoFechar) aoFechar(resultado);
  }

  // Esc cancela; Tab fica preso dentro da folha.
  function aoTeclar(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!ocupado) fechar('cancelou');
      return;
    }
    if (e.key !== 'Tab') return;
    const itens = [cancelar, substituir].filter((b) => !b.disabled);
    if (itens.length === 0) { e.preventDefault(); return; }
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

  // Toque no fundo escurecido (fora da folha) = Cancelar.
  fundo.addEventListener('click', (e) => { if (e.target === fundo && !ocupado) fechar('cancelou'); });
  cancelar.addEventListener('click', () => { if (!ocupado) fechar('cancelou'); });

  // ---- Substituir: grava de verdade ----
  substituir.addEventListener('click', async () => {
    if (ocupado) return;
    ocupado = true;
    erro.textContent = '';
    substituir.disabled = true;
    cancelar.disabled = true;
    substituir.textContent = 'Restaurando...';
    let resultado;
    try {
      resultado = await aoSubstituir();
    } catch (_) {
      resultado = { ok: false, mensagem: ERRO_GRAVAR };
    }
    ocupado = false;
    if (resultado.ok) {
      fechar('restaurou');
      return;
    }
    // Falhou: a folha continua aberta, os botões voltam e o foco vai ao Cancelar.
    erro.textContent = `⚠ ${resultado.mensagem}`;
    substituir.disabled = false;
    cancelar.disabled = false;
    substituir.textContent = 'Substituir meus dados';
    cancelar.focus();
  });
}
