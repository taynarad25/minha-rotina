// Ler o arquivo de cópia da terapia escolhido pela usuária (E2-F3-H2, parte 2). Sem tela.
//
// Regras (exigências do `seguranca`):
//  - o tamanho do arquivo é conferido ANTES de ler e de qualquer JSON.parse (file.size);
//  - o arquivo é lido só no aparelho (nada vai à internet) e NADA dele é guardado: nem o nome, nem
//    o texto, nem o endereço. Esta função só devolve o objeto, que a memória do fluxo segura;
//  - os motivos de recusa são FIXOS: nunca devolvemos o nome do arquivo, o texto, nem o erro de
//    leitura ou do JSON.parse (poderiam carregar trechos do arquivo);
//  - o formato é conferido de forma RÍGIDA por copiaValida (campos exatos, sem `pin`).
import { copiaValida, LIMITE_BYTES_COPIA, TIPO_COPIA } from './copia.js';

// Devolve { ok: true, copia } ou { ok: false, motivo } com motivo:
//   'nao-copia' = não é cópia da terapia (cópia comum dos dados, vazio, não é JSON);
//   'ilegivel'  = parece cópia da terapia, mas está corrompida, mexida ou de outra versão;
//   'grande'    = passa de 2 MB.
export async function lerArquivoDaCopia(arquivo) {
  try {
    if (!arquivo || typeof arquivo.size !== 'number') return { ok: false, motivo: 'ilegivel' };
    if (arquivo.size > LIMITE_BYTES_COPIA) return { ok: false, motivo: 'grande' };
    const texto = await arquivo.text();
    // Defesa dupla: o tamanho declarado pode não bater com o texto lido.
    if (typeof texto !== 'string' || texto.length > LIMITE_BYTES_COPIA) return { ok: false, motivo: 'grande' };
    let objeto;
    try {
      objeto = JSON.parse(texto);
    } catch {
      return { ok: false, motivo: 'nao-copia' }; // vazio ou não JSON
    }
    // Sem o tipo de cópia da terapia, não é um arquivo nosso desta cópia (ex.: a cópia dos dados).
    const ehDaTerapia = objeto !== null && typeof objeto === 'object' && !Array.isArray(objeto) && objeto.tipo === TIPO_COPIA;
    if (!ehDaTerapia) return { ok: false, motivo: 'nao-copia' };
    if (!copiaValida(objeto)) return { ok: false, motivo: 'ilegivel' };
    return { ok: true, copia: objeto };
  } catch {
    return { ok: false, motivo: 'ilegivel' }; // erro de leitura: sem detalhe
  }
}
