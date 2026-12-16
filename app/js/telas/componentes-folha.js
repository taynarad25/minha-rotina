// Mecânica comum das folhas das áreas (Nova/Renomear área e Remover área):
// fundo escurecido, telas de trás travadas (inert), Tab preso dentro da folha,
// Esc e toque no fundo = cancelar, e o foco volta a quem abriu.
//
// Uso:
//   const f = criarFolha({ focoAoFechar, aoFechar, estaOcupada });
//   f.folha.append(...);  // monta o conteúdo
//   f.abrir(elementoComFocoInicial);
//   f.fechar('salvou');   // aoFechar('salvou') é chamada depois que a folha some
// "estaOcupada()" devolve true enquanto grava: Esc e toque no fundo são ignorados.
// Opcionais:
//   aoEsc()          = o que o Esc faz (padrão: fechar('cancelou')). Útil quando a folha tem
//                      duas visões e o Esc deve só voltar da segunda para a primeira.
//   fundoFecha       = false para o toque no fundo NÃO cancelar (padrão: true).
export function criarFolha({ focoAoFechar, aoFechar, estaOcupada, aoEsc, fundoFecha = true }) {
  const fundo = document.createElement('div');
  fundo.className = 'fundo-folha';
  const folha = document.createElement('div');
  folha.className = 'folha';
  folha.setAttribute('role', 'dialog');
  folha.setAttribute('aria-modal', 'true');
  fundo.append(folha);

  const telasDeTras = [document.getElementById('telas'), document.getElementById('abas')].filter(Boolean);
  let fechada = false;

  function fechar(resultado) {
    if (fechada) return;
    fechada = true;
    document.removeEventListener('keydown', aoTeclar);
    fundo.remove();
    for (const el of telasDeTras) el.inert = false;
    document.body.classList.remove('folha-aberta');
    // Por padrão o foco volta a quem abriu; a tela pode mandá-lo para outro lugar em aoFechar.
    if (focoAoFechar && focoAoFechar.isConnected) focoAoFechar.focus({ preventScroll: true });
    if (aoFechar) aoFechar(resultado);
  }

  // Esc cancela; Tab dá a volta dentro da folha (só passa por controles ativos e visíveis).
  function aoTeclar(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!estaOcupada()) { if (aoEsc) aoEsc(); else fechar('cancelou'); }
      return;
    }
    if (e.key !== 'Tab') return;
    const itens = [...folha.querySelectorAll('button, input, textarea')].filter((el) => !el.disabled && !el.closest('[hidden]'));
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

  fundo.addEventListener('click', (e) => { if (fundoFecha && e.target === fundo && !estaOcupada()) fechar('cancelou'); });

  function abrir(focoInicial) {
    for (const el of telasDeTras) el.inert = true;
    document.body.classList.add('folha-aberta');
    document.body.append(fundo);
    document.addEventListener('keydown', aoTeclar);
    focoInicial.focus();
  }

  return { folha, abrir, fechar };
}

// Botão simples de texto (usado pelas folhas).
export function criarBotaoFolha(texto, classe) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = classe;
  b.textContent = texto;
  return b;
}
