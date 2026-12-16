// Limites de tamanho dos textos, num lugar só. As telas (formulários) e a
// conferência da cópia de dados (validar-copia.js) usam os MESMOS números.
export const MAX_TITULO = 120;
export const MAX_OBSERVACAO = 500;
export const MAX_NOME_AREA = 60;

// Tamanho máximo do arquivo de cópia (D34): 2 MB.
// A conta é feita em CARACTERES (texto.length), e cada caractere ocupa 1 byte ou mais em
// UTF-8. Ou seja, caracteres <= bytes: se passou no teste em caracteres, o arquivo real
// também cabe. Por isso o teste é seguro (pode barrar um pouco menos, nunca mais).
export const LIMITE_TAMANHO_ARQUIVO = 2 * 1024 * 1024;
