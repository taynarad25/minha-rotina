// Trancar a terapia por tempo (E2-F2-H2, parte 2, decisão D43). Sem tela e sem dados da terapia:
// aqui só existem horas (números). Quem tranca de verdade é o fluxo-entrar.js (quando "aoVencer" roda).
//
// Duas regras:
//  - 1 minuto FORA (app escondido, tela apagada, outra aba do app) -> tranca;
//  - 10 minutos PARADA (nenhum toque nem tecla com a terapia aberta) -> tranca.
// Os dois tempos ficam só aqui, fáceis de mudar. Os testes leem estes mesmos valores.
export const TEMPO_FORA_MS = 60 * 1000;
export const TEMPO_PARADA_MS = 10 * 60 * 1000;

// Relógio e cronômetro vêm de fora (injetados) para o teste controlar o tempo.
//  - agora():      a hora atual em ms (Date.now). O cronômetro de fundo pode atrasar ou parar
//                  quando o Android congela o app; por isso a hora é SEMPRE conferida de novo
//                  ao voltar e a cada toque, e nunca só pelo cronômetro.
//  - agendar(f, ms) / cancelar(id): como setTimeout / clearTimeout.
//  - aoVencer():   chamado uma vez quando é hora de trancar.
export function criarBloqueioTempo({
  agora = () => Date.now(),
  agendar = (f, ms) => setTimeout(f, ms),
  cancelar = (id) => clearTimeout(id),
  aoVencer,
}) {
  let ligado = false;   // a terapia está aberta e contando
  let ultimoToque = 0;  // hora do último toque ou tecla
  let saiuEm = null;    // hora em que saiu (null = está no app)
  let cronometro = null;

  function pararCronometro() {
    if (cronometro !== null) { cancelar(cronometro); cronometro = null; }
  }
  function armar(ms) {
    pararCronometro();
    cronometro = agendar(disparar, Math.max(1, ms));
    // No Node (testes) o cronômetro não pode segurar o programa aberto. No navegador isto não existe.
    if (cronometro && typeof cronometro.unref === 'function') cronometro.unref();
  }

  // Já passou da hora de trancar? Também tranca se o relógio do aparelho "voltou": hora menor
  // que a última registrada (por segurança, a hora mudada nunca prolonga o tempo aberto).
  function passouDoLimite() {
    const t = agora();
    if (t < ultimoToque) return true;
    if (saiuEm !== null) return t < saiuEm || t - saiuEm >= TEMPO_FORA_MS;
    return t - ultimoToque >= TEMPO_PARADA_MS;
  }

  // Hora de trancar: para tudo e avisa uma vez.
  function vencer() {
    ligado = false;
    saiuEm = null;
    pararCronometro();
    aoVencer();
  }

  // O cronômetro tocou. Se ainda não deu o tempo (ele pode tocar cedo), arma de novo pelo que falta.
  function disparar() {
    cronometro = null;
    if (!ligado) return;
    if (passouDoLimite()) { vencer(); return; }
    const limite = saiuEm !== null ? saiuEm + TEMPO_FORA_MS : ultimoToque + TEMPO_PARADA_MS;
    armar(limite - agora());
  }

  return {
    estaAtivo: () => ligado,
    // A terapia acabou de abrir: começa a contar a parada.
    iniciar() {
      ligado = true;
      saiuEm = null;
      ultimoToque = agora();
      armar(TEMPO_PARADA_MS);
    },
    // A terapia foi trancada por outro motivo: limpa tudo (o cronômetro não fica vivo).
    parar() {
      ligado = false;
      saiuEm = null;
      pararCronometro();
    },
    // Toque ou tecla no app. Fora do app não conta (nenhum toque tira do estado "fora").
    // Se o relógio andou para trás ou o app ficou congelado além do limite, tranca em vez de contar.
    tocou() {
      if (!ligado || saiuEm !== null) return;
      if (passouDoLimite()) { vencer(); return; }
      ultimoToque = agora();
      // O cronômetro continua armado; ele confere o "ultimoToque" novo quando tocar.
    },
    // Saiu do app (escondeu, trocou de app, trocou de aba do app).
    saiu() {
      if (!ligado || saiuEm !== null) return;
      saiuEm = agora();
      armar(TEMPO_FORA_MS);
    },
    // Voltou. Devolve true se TEM de trancar (e já parou tudo); false se pode continuar aberta
    // (aí a contagem de parada recomeça do zero).
    voltou() {
      if (!ligado || saiuEm === null) return false;
      if (passouDoLimite()) { ligado = false; saiuEm = null; pararCronometro(); return true; }
      saiuEm = null;
      ultimoToque = agora();
      armar(TEMPO_PARADA_MS);
      return false;
    },
  };
}
