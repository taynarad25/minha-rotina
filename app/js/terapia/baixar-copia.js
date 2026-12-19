// Baixar a cópia da terapia como arquivo (E2-F3-H2, parte 1). Mesmo caminho da cópia dos dados
// (exportar.js): o arquivo nasce na memória do aparelho (Blob) e é baixado por um link "blob:".
// Nada é enviado à internet e NADA é guardado (nem o nome, nem o conteúdo).
import { montarCopiaDaTerapia, nomeDaCopia } from './copia.js';
import { hoje } from '../dados/datas.js';

// Devolve { ok: true, nome } ou { ok: false } (sem detalhe: o erro original pode ter texto).
export function baixarCopiaDaTerapia() {
  try {
    // hoje() é chamado UMA vez: assim o dia do nome e o campo "dia" do arquivo sempre coincidem.
    const dia = hoje();
    const copia = montarCopiaDaTerapia(dia);
    const nome = nomeDaCopia(dia);
    const arquivo = new Blob([JSON.stringify(copia, null, 2)], { type: 'application/json' });
    const endereco = URL.createObjectURL(arquivo);
    const link = document.createElement('a');
    link.href = endereco;
    link.download = nome;
    document.body.append(link);
    link.click();
    link.remove();
    // Libera a memória depois de ~1 s (esperar um pouco evita perder o arquivo no Chrome Android).
    setTimeout(() => URL.revokeObjectURL(endereco), 1000);
    return { ok: true, nome };
  } catch {
    return { ok: false };
  }
}
