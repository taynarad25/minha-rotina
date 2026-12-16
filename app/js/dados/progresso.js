// Progresso do dia (E1-F4-H1, D31). Funções puras: sem DOM e sem localStorage,
// por isso dá para testar no Node. O contador do Dia ("2 de 5 feitas hoje") e a
// mensagem do bloco Hoje usam SEMPRE esta mesma contagem, para nunca se contradizerem.
import { feitaEmValida } from './datas.js';

// Conta o progresso das tarefas DE HOJE.
//   X (feitas) = tarefas com data de hoje, feitas hoje (feitaEm de hoje).
//   Y (total)  = X + tarefas com data de hoje ainda pendentes.
// Ficam de fora: atrasadas, tarefas de amanhã ou de outro dia (mesmo se feitas hoje),
// tarefas antigas sem feitaEm e tarefas de hoje feitas antes de hoje.
export function contarProgressoHoje(tarefas, dataHoje) {
  let feitas = 0;
  let pendentes = 0;
  for (const t of Array.isArray(tarefas) ? tarefas : []) {
    if (!t || t.data !== dataHoje) continue; // só tarefas com data de hoje
    if (t.feita === true) {
      // Feita conta só se foi concluída hoje (os 10 primeiros caracteres de feitaEm são o dia).
      if (feitaEmValida(t.feitaEm) && t.feitaEm.slice(0, 10) === dataHoje) feitas++;
    } else {
      pendentes++;
    }
  }
  return { feitas, total: feitas + pendentes };
}

// Texto do contador, ou null quando não há tarefas de hoje (Y = 0: o contador nem aparece).
// Singular só quando Y = 1: "1 de 1 feita hoje"; senão "2 de 5 feitas hoje".
export function textoContadorHoje({ feitas, total }) {
  if (!(total > 0)) return null;
  return `${feitas} de ${total} ${total === 1 ? 'feita' : 'feitas'} hoje`;
}

// Texto do bloco Hoje quando não há pendentes nele (E1-F1-H9).
// "Tudo feito por hoje." só com Y > 0 e X = Y (o contador mostraria "N de N").
export function mensagemHojeVazio({ feitas, total }) {
  return total > 0 && feitas === total ? 'Tudo feito por hoje.' : 'Nada para hoje.';
}
