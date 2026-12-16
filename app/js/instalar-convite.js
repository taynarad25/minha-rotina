// Lógica PURA do convite para instalar o app (E1-F4-H2): sem DOM, para dar para testar no Node.
// A parte que mexe na tela fica em telas/convite-instalar.js.

// Chave própria no aparelho. Fica FORA de 'minhaRotina:dados', então não entra na cópia dos dados.
// Para mostrar o convite de novo, basta apagar esta chave.
export const CHAVE_DISPENSADO = 'minhaRotina:convite-instalar-dispensado';

// Decide qual convite mostrar: 'instalar' (Android/Chrome), 'dica-iphone' ou 'nenhum'.
export function decidirConvite({ jaInstalado, ehIphone, temEventoDeInstalar, dispensado }) {
  if (jaInstalado || dispensado) return 'nenhum';   // já é app instalado, ou ela disse "Agora não"
  if (temEventoDeInstalar) return 'instalar';       // o navegador ofereceu a instalação
  if (ehIphone) return 'dica-iphone';               // Safari não oferece: mostramos a dica em texto
  return 'nenhum';                                  // sem como instalar: não mostra convite que não funciona
}

// iPhone, iPad e iPod; o iPad novo se apresenta como "Macintosh" mas tem tela de toque.
export function ehIphoneSafari(userAgent, maxTouchPoints = 0) {
  const ua = String(userAgent || '');
  if (/iphone|ipad|ipod/i.test(ua)) return true;
  return /macintosh/i.test(ua) && maxTouchPoints > 1;
}

// Lê se ela já disse "Agora não". Se o armazenamento falhar, considera que não (não quebra).
export function lerDispensado(armazenamento) {
  try {
    return armazenamento.getItem(CHAVE_DISPENSADO) === '1';
  } catch {
    return false;
  }
}

// Guarda o "Agora não" (só um sim/não, nenhum dado sensível). Devolve true se gravou.
export function gravarDispensado(armazenamento) {
  try {
    armazenamento.setItem(CHAVE_DISPENSADO, '1');
    return true;
  } catch {
    return false; // sem armazenamento: o convite só não será lembrado
  }
}
