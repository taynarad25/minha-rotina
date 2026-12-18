// Auxiliar dos testes: um "localStorage falso" que vive só na memória.
// O app guarda os dados no localStorage do navegador; o Node não tem isso,
// então criamos um de mentira. Nada é gravado em disco e nenhum dado real é usado.
//
// Como usar, no começo do arquivo de teste (ANTES de importar o código do app):
//   import { instalarLocalStorageFalso } from './auxiliar.js';
//   const falso = instalarLocalStorageFalso();
//   const repo = await import('../app/js/dados/repositorio.js');

// Chaves do localStorage usadas pelo app (uma só definição para todos os testes).
export const CHAVE = 'minhaRotina:dados';
export const BACKUP = 'minhaRotina:dados-corrompidos';
export const TERAPIA = 'minhaRotina:terapia';

export function instalarLocalStorageFalso() {
  const memoria = new Map();
  const falso = {
    // Quando true, gravar dá erro (simula o armazenamento cheio).
    falharAoGravar: false,
    // Acesso direto ao conteúdo, para o teste conferir o que foi guardado.
    memoria,
    // Listar chaves (como o localStorage de verdade): usado para conferir "nada sobrou".
    get length() { return memoria.size; },
    key: (i) => [...memoria.keys()][i] ?? null,
    getItem: (chave) => (memoria.has(chave) ? memoria.get(chave) : null),
    setItem(chave, valor) {
      if (falso.falharAoGravar) throw new Error('armazenamento cheio');
      memoria.set(chave, String(valor));
    },
    removeItem: (chave) => memoria.delete(chave),
    clear: () => memoria.clear(),
  };
  globalThis.localStorage = falso;
  return falso;
}
