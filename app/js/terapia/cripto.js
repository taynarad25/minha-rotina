// Peças de criptografia do cofre da terapia. Só WebCrypto (crypto.subtle), que já
// vem no navegador e no Node. Nenhuma biblioteca de fora e nada "feito à mão".
// Este arquivo não conhece localStorage nem tela: só recebe e devolve bytes.
//
// Ideia geral (veja docs/terapia-seguranca.md):
//  - Existe uma CHAVE DOS DADOS (aleatória, 256 bits) que cifra a terapia.
//  - Duas "fechaduras" embrulham essa chave: uma aberta pelo PIN, outra pelo código.
//  - Cada fechadura usa uma chave derivada do segredo (PIN ou código) com PBKDF2.

export const VERSAO = 1;

// Iterações do PBKDF2: quanto mais, mais lento adivinhar o PIN (e mais lento abrir).
// Os valores ficam num objeto para os TESTES poderem baixar o número e rodar rápido.
// No app de verdade, ninguém muda isso.
// Valores REAIS do app: congelados, ninguém consegue alterar.
export const LIMITES_REAIS = Object.freeze({
  // D79: padrão dos cofres NOVOS (e de toda fechadura regravada: trocar PIN, trocar código,
  // restaurar cópia). Para mudar depois, basta mudar este número. Cofres antigos seguem
  // abrindo com o número gravado na própria fechadura (ex.: 600.000).
  padrao: 1200000,
  minimoPin: 300000, // piso da fechadura do PIN: abaixo disso o arquivo é recusado (veto 4)
  minimoCodigo: 300000, // piso da fechadura do código (cada papel tem o seu)
  maximo: 2000000, // acima disso também (evita travar o aparelho de propósito)
});

// Valores ATIVOS: começam iguais aos reais. Só os testes os trocam (via cofre.js).
export const LIMITES = { ...LIMITES_REAIS };

export const TAM_SAL = 16; // bytes
export const TAM_IV = 12; // bytes
export const TAM_CHAVE_EMBRULHADA = 32 + 16; // 32 da chave + 16 da etiqueta do GCM

// ---------- Bytes <-> base64 (o JSON guardado só aceita texto) ----------

export function paraBase64(bytes) {
  let texto = '';
  for (const b of bytes) texto += String.fromCharCode(b);
  return btoa(texto);
}

// Devolve os bytes, ou null se o texto NÃO for base64 válido (estrito).
export function deBase64(texto) {
  if (typeof texto !== 'string') return null;
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(texto) || texto.length % 4 !== 0) return null;
  let bruto;
  try {
    bruto = atob(texto);
  } catch {
    return null;
  }
  const bytes = new Uint8Array(bruto.length);
  for (let i = 0; i < bruto.length; i++) bytes[i] = bruto.charCodeAt(i);
  // Confere a volta: se não der o mesmo texto, havia lixo escondido (ex.: bits extras).
  return paraBase64(bytes) === texto ? bytes : null;
}

export function aleatorio(tamanho) {
  const bytes = new Uint8Array(tamanho);
  globalThis.crypto.getRandomValues(bytes); // sempre um IV/sal NOVO
  return bytes;
}

// ---------- AAD: "dado adicional autenticado" ----------
// É um texto fixo (versão + papel) que entra na conta do AES-GCM. Se alguém trocar
// a fechadura do PIN de lugar com a dos dados, a conferência falha.
// papel: 'dados', 'pin' ou 'recuperacao'.
const PAPEIS = ['dados', 'pin', 'recuperacao'];

export function aad(papel) {
  if (!PAPEIS.includes(papel)) throw new Error('papel invalido');
  return new TextEncoder().encode(`minhaRotina:terapia:v${VERSAO}:${papel}`);
}

// ---------- Chave de uma fechadura (PBKDF2) ----------

// Transforma o segredo (PIN ou código) + sal numa chave AES que só serve para
// embrulhar/desembrulhar a chave dos dados.
export async function derivarChaveFechadura(segredo, sal, iteracoes) {
  const material = await crypto.subtle.importKey(
    'raw',
    // normalize('NFC'): "é" digitado de jeitos diferentes (um caractere ou letra + acento)
    // vira sempre o mesmo texto, para a senha abrir em qualquer teclado.
    new TextEncoder().encode(String(segredo).normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: iteracoes },
    material,
    { name: 'AES-GCM', length: 256 },
    false, // a chave da fechadura nunca precisa sair daqui
    ['wrapKey', 'unwrapKey']
  );
}

// ---------- Chave dos dados ----------

// Cria a chave dos dados. Nasce EXTRAÍVEL só porque precisa ser embrulhada agora;
// quem chama deve jogar esta referência fora e usar a versão não extraível.
export function criarChaveDados() {
  return crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
    'encrypt',
    'decrypt',
  ]);
}

// Embrulha a chave dos dados numa fechadura nova (sal e IV novos, sempre).
// Devolve { iteracoes, sal, iv, chaveEmbrulhada } em base64.
export async function embrulhar(chaveDados, segredo, papel, iteracoes) {
  const sal = aleatorio(TAM_SAL);
  const iv = aleatorio(TAM_IV);
  const kek = await derivarChaveFechadura(segredo, sal, iteracoes);
  const embrulhada = await crypto.subtle.wrapKey('raw', chaveDados, kek, {
    name: 'AES-GCM',
    iv,
    additionalData: aad(papel),
  });
  return {
    iteracoes,
    sal: paraBase64(sal),
    iv: paraBase64(iv),
    chaveEmbrulhada: paraBase64(new Uint8Array(embrulhada)),
  };
}

// Abre uma fechadura e devolve a chave dos dados.
// extraivel=false no dia a dia (a chave não pode ser lida pelo JavaScript);
// extraivel=true só no instante de reembrulhar. Se o segredo estiver errado, dá erro.
export async function desembrulhar(fechadura, segredo, papel, extraivel) {
  const sal = deBase64(fechadura.sal);
  const iv = deBase64(fechadura.iv);
  const embrulhada = deBase64(fechadura.chaveEmbrulhada);
  const kek = await derivarChaveFechadura(segredo, sal, fechadura.iteracoes);
  return crypto.subtle.unwrapKey(
    'raw',
    embrulhada,
    kek,
    { name: 'AES-GCM', iv, additionalData: aad(papel) },
    { name: 'AES-GCM', length: 256 },
    extraivel,
    ['encrypt', 'decrypt']
  );
}

// ---------- Cifrar e decifrar os dados ----------

// Cifra um texto com IV NOVO. Devolve { iv, texto } em base64.
export async function cifrar(chaveDados, textoClaro) {
  const iv = aleatorio(TAM_IV);
  const cifrado = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: aad('dados') },
    chaveDados,
    new TextEncoder().encode(textoClaro)
  );
  return { iv: paraBase64(iv), texto: paraBase64(new Uint8Array(cifrado)) };
}

// Decifra e devolve o texto. Se a chave estiver errada ou o dado alterado, dá erro.
export async function decifrar(chaveDados, dados) {
  const iv = deBase64(dados.iv);
  const cifrado = deBase64(dados.texto);
  const claro = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: aad('dados') },
    chaveDados,
    cifrado
  );
  return new TextDecoder().decode(claro);
}
