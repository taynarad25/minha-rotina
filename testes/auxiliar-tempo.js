// Relógio e cronômetro falsos para os testes de tempo (E2-F2-H2, parte 2).
// "passar(ms)" faz o tempo andar e dispara, na ordem, os cronômetros que venceram.
// "pular(ms)" muda só a HORA (como se o Android tivesse congelado o app ou o relógio fosse mexido),
// sem disparar cronômetro nenhum.
// Os cronômetros andam num tempo "de relógio de pulso" (mono) que NÃO é afetado por pular():
// assim imitamos o aparelho de verdade, em que mudar a hora não muda a duração de um setTimeout.
export function criarRelogioFalso(inicio = 1_700_000_000_000) {
  let t = inicio;
  let mono = 0;
  let proximoId = 1;
  const cronometros = new Map();
  const r = {
    agora: () => t,
    agendar(f, ms) { const id = proximoId++; cronometros.set(id, { f, em: mono + ms }); return id; },
    cancelar(id) { cronometros.delete(id); },
    pular(ms) { t += ms; },
    passar(ms) {
      const fim = mono + ms;
      for (;;) {
        const vencidos = [...cronometros.entries()].filter(([, c]) => c.em <= fim).sort((a, b) => a[1].em - b[1].em);
        if (vencidos.length === 0) break;
        const [id, c] = vencidos[0];
        cronometros.delete(id);
        t += c.em - mono; // a hora anda junto com o cronômetro
        mono = c.em;
        c.f();
      }
      t += fim - mono;
      mono = fim;
    },
    pendentes: () => cronometros.size,
  };
  return r;
}
