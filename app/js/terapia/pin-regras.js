// Regras do PIN da terapia (E2-F2-H1). Funções PURAS: não mexem na tela, no
// localStorage nem em nada do navegador. Por isso dá para testar no Node.
//
// O PIN tem 6 números (D45). Aqui só se decide se um PIN é aceitável; guardar
// o PIN é trabalho do cofre.

export const TAMANHO_PIN = 6;

// Mensagens fixas da tela (textos exatos do design). Sem culpa e sem susto.
export const MENSAGENS_PIN = {
  tamanho: 'O PIN precisa ter 6 números.',
  'nao-numerico': 'Use só números, sem letras nem espaços.',
  obvio:
    'Esse PIN é fácil de adivinhar (como 123456 ou 000000). Escolha outro, com números menos em sequência ou repetidos.',
  diferentes: 'Os dois PINs são diferentes. Tente de novo.',
};

// PINs muito comuns que não seguem uma regra simples. Fácil de ampliar:
// é só acrescentar mais uma linha aqui.
export const PINS_COMUNS = [
  '112233', '123321', '696969', '159753', '147258', '258369',
  '789456', '456789', '101010', '202020', '111222', '121314',
  '000111', '010203', '123654', '654123', '159357', '246810',
];

// Deixa só os dígitos (0 a 9) de um texto.
export function somenteDigitos(texto) {
  return String(texto).replace(/\D/g, '');
}

// Todos os dígitos iguais (000000, 111111...)?
function todosIguais(pin) {
  return pin.split('').every((d) => d === pin[0]);
}

// Um pedaço de 1, 2 ou 3 dígitos que se repete (121212, 123123...)?
function repeticao(pin) {
  return [1, 2, 3].some((tam) => pin === pin.slice(0, tam).repeat(TAMANHO_PIN / tam));
}

// Sequência crescente ou decrescente (123456, 234567, 654321, 012345, 890123...).
// Cada dígito é o anterior +1 (ou -1); o 9 vira 0 e o 0 vira 9.
function sequencia(pin) {
  const passos = [];
  for (let i = 1; i < pin.length; i++) {
    passos.push((Number(pin[i]) - Number(pin[i - 1]) + 10) % 10);
  }
  return passos.every((p) => p === 1) || passos.every((p) => p === 9);
}

// Pares em sequência (112233, 445566, 332211): cada dígito repetido duas vezes.
function paresEmSequencia(pin) {
  const [a, b, c] = [0, 2, 4].map((i) => (pin[i] === pin[i + 1] ? Number(pin[i]) : null));
  if (a === null || b === null || c === null) return false;
  const d1 = (b - a + 10) % 10;
  const d2 = (c - b + 10) % 10;
  return (d1 === 1 && d2 === 1) || (d1 === 9 && d2 === 9);
}

// true se o PIN (6 dígitos) é fácil de adivinhar.
export function pinEhObvio(pin) {
  if (!/^[0-9]{6}$/.test(pin)) return false;
  return todosIguais(pin) || repeticao(pin) || sequencia(pin) || paresEmSequencia(pin) || PINS_COMUNS.includes(pin);
}

// Confere o que ela digitou. Devolve { ok: true } ou { ok: false, motivo }.
// motivo: 'nao-numerico' | 'tamanho' | 'obvio' (a mensagem fica em MENSAGENS_PIN).
export function validarPin(texto) {
  const t = typeof texto === 'string' ? texto : '';
  if (/[^0-9]/.test(t)) return { ok: false, motivo: 'nao-numerico' };
  if (t.length !== TAMANHO_PIN) return { ok: false, motivo: 'tamanho' };
  if (pinEhObvio(t)) return { ok: false, motivo: 'obvio' };
  return { ok: true };
}
