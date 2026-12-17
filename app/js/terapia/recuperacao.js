// Código de recuperação da terapia (D16, D46).
// É um texto de 24 caracteres que ela anota no papel. Serve como a "segunda
// fechadura" do cofre: se ela esquecer o PIN, o código abre a terapia.
// Este arquivo só GERA e NORMALIZA o código. Não guarda nada em lugar nenhum
// e não mostra nada na tela (a tela é de outra história).

// Alfabeto de EXATAMENTE 32 caracteres. Ficaram de fora 0, O, 1 e I,
// porque se confundem quando escritos à mão.
export const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// 24 caracteres x 5 bits cada (32 opções = 5 bits) = 120 bits de sorte.
export const TAMANHO_CODIGO = 24;

// Gera um código novo, sem hífens (ex.: "K7QM2XTA..."), com 24 caracteres.
export function gerarCodigo() {
  // Pedimos 24 bytes aleatórios ao navegador (getRandomValues é feito para segurança;
  // Math.random NUNCA deve ser usado aqui).
  const bytes = new Uint8Array(TAMANHO_CODIGO);
  globalThis.crypto.getRandomValues(bytes);
  let codigo = '';
  for (const byte of bytes) {
    // "byte & 31" fica só com os 5 últimos bits (valor de 0 a 31).
    // Como 256 é múltiplo de 32, todas as letras têm a mesma chance (sem viés).
    codigo += ALFABETO[byte & 31];
  }
  return codigo;
}

// Só para mostrar na tela depois: separa em grupos de 4 ("K7QM-2XTA-...").
export function formatarCodigo(codigo) {
  return codigo.match(/.{1,4}/g).join('-');
}

// Deixa o que ela digitou no formato do código: maiúsculas, sem hífens nem espaços.
export function normalizarCodigo(texto) {
  return String(texto).toUpperCase().replace(/[\s-]/g, '');
}

// Confere se (já normalizado) tem 24 caracteres e só letras do alfabeto.
export function codigoValido(codigoNormalizado) {
  if (typeof codigoNormalizado !== 'string') return false;
  if (codigoNormalizado.length !== TAMANHO_CODIGO) return false;
  for (const letra of codigoNormalizado) {
    if (!ALFABETO.includes(letra)) return false;
  }
  return true;
}
