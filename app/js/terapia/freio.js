// Freio de tentativas do PIN da terapia (E2-F2-H2, parte 2). Sem tela.
//
// Para que serve: quem pega o celular não pode ficar chutando PIN sem parar. A cada 5 erros
// SEGUIDOS o app obriga a esperar: 30 s, 1 min, 5 min, 15 min (e fica em 15 min).
// Acertar o PIN zera tudo. A terapia NUNCA é apagada por causa de erros.
//
// O que fica guardado no aparelho (chave 'minhaRotina:terapia-freio', texto aberto, SEM segredo):
//   { "erros": 3, "libera": 1765000000000 }
//   erros  = quantos PINs errados seguidos
//   libera = o instante (Date.now) em que a espera termina (0 = sem espera)
// Nunca guardamos PIN, tentativa digitada nem dado da terapia aqui. Recarregar a página
// NÃO zera a espera. O freio é só da tela: não protege contra quem copia os arquivos
// do navegador (docs/terapia-seguranca.md, parecer do seguranca).
//
// O armazenamento e o relógio vêm de fora (injetados) para o teste usar um falso.

export const CHAVE_FREIO = 'minhaRotina:terapia-freio';

// Os números da espera ficam aqui, num lugar só (fáceis de mudar).
export const ERROS_ATE_ESPERAR = 5;
export const ESPERAS_SEGUNDOS = [30, 60, 300, 900]; // a última vale para as seguintes (teto)

// Acima disto o número é absurdo (dado mexido ou quebrado): vira "sem erros".
const MAXIMO_ERROS = 100000;

// Quantos segundos esperar quando 'erros' chega a um múltiplo de 5 (0 se ainda não é a hora).
export function esperaParaErros(erros) {
  if (erros < ERROS_ATE_ESPERAR || erros % ERROS_ATE_ESPERAR !== 0) return 0;
  const grau = erros / ERROS_ATE_ESPERAR - 1; // 5 erros = grau 0, 10 = grau 1...
  return ESPERAS_SEGUNDOS[Math.min(grau, ESPERAS_SEGUNDOS.length - 1)];
}

// Quantas tentativas faltam antes da próxima espera, só quando é hora de avisar
// (do 3º ao 4º erro de cada rodada de 5). Devolve 2, 1 ou null.
export function tentativasAntesDaEspera(erros) {
  const naRodada = erros % ERROS_ATE_ESPERAR;
  if (naRodada < 3) return null;
  return ERROS_ATE_ESPERAR - naRodada;
}

// "m:ss" para a contagem na tela (0:30, 1:00, 14:59). Nunca negativo.
export function formatarEspera(segundos) {
  const s = Math.max(0, Math.ceil(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Frase falada para leitor de tela, sem contar segundo a segundo.
export function falarEspera(segundos) {
  const s = Math.max(1, Math.ceil(segundos));
  if (s < 60) return s === 1 ? '1 segundo' : `${s} segundos`;
  const min = Math.ceil(s / 60);
  return min === 1 ? '1 minuto' : `${min} minutos`;
}

// Lê o que está guardado. Qualquer coisa estranha vira "sem erros".
function lerGuardado(armazenamento) {
  let texto = null;
  try { texto = armazenamento.getItem(CHAVE_FREIO); } catch { return { erros: 0, libera: 0 }; }
  if (texto === null) return { erros: 0, libera: 0 };
  try {
    const x = JSON.parse(texto);
    const ok = x !== null && typeof x === 'object' && !Array.isArray(x)
      && Number.isInteger(x.erros) && x.erros >= 0 && x.erros <= MAXIMO_ERROS
      && Number.isFinite(x.libera) && x.libera >= 0;
    return ok ? { erros: x.erros, libera: x.libera } : { erros: 0, libera: 0 };
  } catch {
    return { erros: 0, libera: 0 };
  }
}

// "armazenamento" precisa ter getItem, setItem e removeItem (como o localStorage).
// "agora" devolve o instante atual em milissegundos (Date.now).
export function criarFreio({ armazenamento, agora = () => Date.now() }) {
  // Se não for possível gravar (armazenamento cheio ou bloqueado), o freio ainda vale
  // enquanto a página estiver aberta: guardamos também aqui na memória.
  let memoria = null;

  function ler() {
    const guardado = lerGuardado(armazenamento);
    // 'memoria' só existe se a última gravação FALHOU; aí vale o mais "freado" dos dois.
    // Com a gravação funcionando, o disco manda (assim "outra aba acertou" volta a valer).
    if (memoria && memoria.erros > guardado.erros) return { ...memoria };
    return guardado;
  }

  function gravar(estado) {
    try {
      armazenamento.setItem(CHAVE_FREIO, JSON.stringify(estado));
      memoria = null; // gravou: o disco é a verdade
    } catch {
      memoria = { ...estado }; // sem espaço: fica só na memória desta página
    }
  }

  // Relógio voltou para trás (ou número absurdo): a espera vale inteira a partir de agora.
  function corrigir(estado) {
    const espera = esperaParaErros(estado.erros);
    if (espera === 0) return { erros: estado.erros, libera: 0 };
    const limite = agora() + espera * 1000;
    if (estado.libera > limite) {
      const novo = { erros: estado.erros, libera: limite };
      gravar(novo);
      return novo;
    }
    return estado;
  }

  return {
    // { ok: true } ou { ok: false, segundos } (segundos que faltam, sempre inteiro >= 1).
    podeTentar() {
      const estado = corrigir(ler());
      const falta = estado.libera - agora();
      if (falta > 0) return { ok: false, segundos: Math.ceil(falta / 1000) };
      return { ok: true };
    },
    // PIN errado de verdade (só 'segredo-errado'; ver fluxo-entrar.js).
    aoErrar() {
      const estado = ler();
      const erros = estado.erros + 1;
      const espera = esperaParaErros(erros);
      gravar({ erros, libera: espera > 0 ? agora() + espera * 1000 : 0 });
    },
    // PIN certo: zera tudo.
    aoAcertar() {
      memoria = null;
      try { armazenamento.removeItem(CHAVE_FREIO); } catch { /* nada a fazer */ }
    },
    // Depois de apagar a terapia: esquece também o que ficou só na memória desta página.
    zerar() {
      memoria = null;
      try { armazenamento.removeItem(CHAVE_FREIO); } catch { /* nada a fazer */ }
    },
    // 2, 1 ou null: quantas tentativas faltam antes de esperar (para a frase da tela).
    tentativasRestantes() {
      return tentativasAntesDaEspera(corrigir(ler()).erros);
    },
  };
}

// O freio de verdade da tela: usa o localStorage do navegador e o relógio real.
// Em navegador com armazenamento bloqueado, ATÉ ler "localStorage" pode lançar erro: por isso o
// acesso é feito com try. Sem armazenamento, o freio continua valendo só na memória desta página
// (criarFreio já trata armazenamento ausente: ler vira "sem erros" e gravar cai na memória).
export function criarFreioDoAparelho() {
  let armazenamento = null;
  try {
    armazenamento = globalThis.localStorage ?? null;
  } catch {
    armazenamento = null;
  }
  return criarFreio({ armazenamento });
}
