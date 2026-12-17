// Guarda do botão Voltar do Android (e do gesto de voltar) nos passos do código e da conferência
// da criação do PIN (E2-F2-H2, dívida da E2-F2-H1).
//
// Como funciona: enquanto o código está na tela, colocamos UMA entrada extra no histórico do
// navegador. Quando ela aperta Voltar, o navegador "gasta" essa entrada em vez de sair da aba;
// nós recolocamos outra na hora e avisamos a tela, que abre a pergunta ("Sair sem proteger?").
// Assim o gesto nunca sai da aba nem do app sem ela responder.
//
// Combina com abas.js: a nossa entrada tem um estado só nosso ({ terapiaGuarda: true }), sem a
// chave "subtela", então o popstate do abas.js não faz nada com ela.
//
// Funciona com um "historico" injetado (window.history na tela, um falso no teste).
// Só este arquivo da Terapia mexe no histórico.
export function criarGuardaVoltar({ historico, aoVoltar }) {
  let ativa = false;   // nossa entrada está no histórico
  let ignorar = 0;     // popstates que NÓS causamos (ao remover a entrada) e que não são "Voltar"

  function colocar() {
    historico.pushState({ terapiaGuarda: true }, '');
    ativa = true;
  }

  return {
    estaAtiva: () => ativa,
    // Liga a guarda (se já está ligada, não faz nada).
    ligar() {
      if (!ativa) colocar();
    },
    // AVISO: desligar() usa history.back(), que é ASSÍNCRONO. Se chamar ligar() logo em seguida,
    // o back atrasado pode remover a entrada NOVA. Evite desligar() + ligar() imediatos.
    // Desliga: tira a nossa entrada do histórico sem avisar a tela.
    desligar() {
      if (!ativa) return;
      ativa = false;
      ignorar += 1;
      historico.back();
    },
    // A tela chama isto no evento "popstate" da janela.
    aoPopstate() {
      if (ignorar > 0) { ignorar -= 1; return; }
      if (!ativa) return;
      // O Voltar gastou a nossa entrada: recoloca e avisa a tela.
      colocar();
      aoVoltar();
    },
  };
}
