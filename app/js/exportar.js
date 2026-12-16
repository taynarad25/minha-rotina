// Baixar uma cópia dos dados como arquivo (D33). Nada é enviado à internet:
// o arquivo é criado no próprio aparelho e baixado por um link "blob:".
import { montarCopia } from './dados/repositorio.js';
import { hoje } from './dados/datas.js';

// Devolve 'vazio' (nada para exportar, não baixa) ou 'ok'. Se algo falhar, lança erro.
export async function baixarCopia() {
  const copia = await montarCopia();
  // Sem tarefas e sem rotinas, o arquivo só teria as áreas iniciais: não vale baixar.
  if (copia.tarefas.length === 0 && copia.rotinas.length === 0) return 'vazio';

  // 1) Transforma os dados em texto JSON legível e cria um "arquivo" na memória (Blob).
  const arquivo = new Blob([JSON.stringify(copia, null, 2)], { type: 'application/json' });
  const endereco = URL.createObjectURL(arquivo);

  // 2) Cria um link invisível com o nome do arquivo (dia do aparelho) e clica nele por código.
  const link = document.createElement('a');
  link.href = endereco;
  link.download = `minha-rotina-${hoje()}.json`;
  document.body.append(link);
  link.click();
  link.remove();

  // 3) Libera a memória depois de ~1 s (esperar um pouco evita perder o arquivo no Chrome Android).
  setTimeout(() => URL.revokeObjectURL(endereco), 1000);
  return 'ok';
}
