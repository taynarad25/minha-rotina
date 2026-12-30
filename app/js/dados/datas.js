// Funções de data. Regra do app: datas são TEXTO "AAAA-MM-DD" no dia LOCAL
// (o dia do relógio do aparelho), nunca em UTC. Assim, às 23h30 ainda é "hoje",
// mesmo que em UTC já seja amanhã.

// Coloca zero à esquerda: 5 vira "05".
function doisDigitos(n) {
  return String(n).padStart(2, '0');
}

// Converte um objeto Date em "AAAA-MM-DD" usando o dia local.
// (Não usamos toISOString() porque ele converte para UTC e pode errar o dia.)
export function formatarData(data) {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

// Converte "AAAA-MM-DD" em Date ao meio-dia local. Meio-dia evita problemas
// de horário de verão na hora de somar dias.
export function lerData(texto) {
  const [ano, mes, dia] = texto.split('-').map(Number);
  return new Date(ano, mes - 1, dia, 12, 0, 0);
}

// Soma (ou subtrai) dias a uma data em texto e devolve outro texto.
export function somarDias(texto, dias) {
  const data = lerData(texto);
  data.setDate(data.getDate() + dias);
  return formatarData(data);
}

// Hoje, no dia local. Lê o relógio a cada chamada, então vira o dia sozinho.
export function hoje() {
  return formatarData(new Date());
}

// Agora, no relógio local, como "AAAA-MM-DDTHH:MM:SS" (ex.: "2026-12-16T14:30:05").
// Sem fuso de propósito (D30): o dia é os 10 primeiros caracteres; a hora ordena como texto.
export function agoraLocal() {
  const d = new Date();
  const hora = `${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}:${doisDigitos(d.getSeconds())}`;
  return `${formatarData(d)}T${hora}`;
}

// Amanhã, no dia local.
export function amanha() {
  return somarDias(hoje(), 1);
}

// Confere se o texto é uma data válida no formato AAAA-MM-DD (ex.: rejeita 2026-02-31).
export function dataValida(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  return formatarData(lerData(texto)) === texto;
}

// "AAAA-MM-DD" de um dia que existe no calendário (2026-02-31 não vale).
export function diaValido(dia) {
  if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return false;
  const d = new Date(dia + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dia;
}

// Única forma de mostrar uma data na tela (D32). Recebe "AAAA-MM-DD" e devolve por extenso:
// "17 de dezembro" (com " de 2027" só se o ano não for o de hoje).
// Com { comDiaDaSemana: true }: "Quinta-feira, 17 de dezembro" (primeira letra maiúscula).
// O idioma é fixo em pt-BR de propósito: o texto não muda com a língua do navegador.
export function formatarParaExibir(texto, { comDiaDaSemana = false } = {}) {
  const opcoes = { day: 'numeric', month: 'long' };
  if (comDiaDaSemana) opcoes.weekday = 'long';
  // Só mostra o ano quando é diferente do ano de hoje.
  if (texto.slice(0, 4) !== hoje().slice(0, 4)) opcoes.year = 'numeric';
  const extenso = lerData(texto).toLocaleDateString('pt-BR', opcoes);
  return comDiaDaSemana ? extenso.charAt(0).toUpperCase() + extenso.slice(1) : extenso;
}

// Limites de data da tarefa (decisão D25): de 01/01/2020 até hoje + 10 anos.
export const DATA_MINIMA = '2020-01-01';

// Último dia aceito: o mesmo dia e mês de hoje, 10 anos à frente (calculado a cada chamada).
// Caso especial: 29/02 vira 28/02 se o ano limite não for bissexto.
export function dataMaxima(base = hoje()) {
  const [ano, mes, dia] = base.split('-').map(Number);
  const limite = formatarData(new Date(ano + 10, mes - 1, dia, 12, 0, 0));
  // Se o dia "transbordou" para março (29/02), volta para 28/02.
  return limite.slice(5, 7) === String(mes).padStart(2, '0') ? limite : `${ano + 10}-02-28`;
}

// true se o texto é uma data válida entre DATA_MINIMA e dataMaxima().
export function dataDentroDoLimite(texto) {
  return dataValida(texto) && texto >= DATA_MINIMA && texto <= dataMaxima();
}

// Confere se um texto é um feitaEm válido: "AAAA-MM-DDTHH:MM:SS" com data real,
// hora 00-23, minuto 00-59 e segundo 00-59. Qualquer outra coisa é inválida.
export function feitaEmValida(texto) {
  const m = typeof texto === 'string' && /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(texto);
  return Boolean(m) && dataValida(m[1]) && +m[2] <= 23 && +m[3] <= 59 && +m[4] <= 59;
}
