// Formato da "cópia da terapia" (E2-F3-H2): o arquivo minha-terapia-AAAA-MM-DD.json.
// Este módulo é a ÚNICA definição do formato. A parte 1 (baixar) usa montarCopiaDaTerapia;
// a parte 2 (restaurar) usa copiaValida (via ler-copia.js e o cofre) para conferir o arquivo antes de qualquer coisa.
//
// O que vai no arquivo (só o que já está embaralhado):
//   versao, tipo, dia (só AAAA-MM-DD), recuperacao (a fechadura do CÓDIGO) e dados (cifrados).
// O que NUNCA vai: a fechadura do PIN (6 números seriam testados um a um por quem achasse o
// arquivo), texto aberto da terapia, chave, PIN ou código.
import { lerEnvelopeParaCopia, fechaduraDoCodigoValida, dadosCifradosValidos } from './cofre.js';
import { hoje } from '../dados/datas.js';

// Versão do FORMATO DO ARQUIVO (D62): independente da versão do cofre. Só sobe quando o formato
// do arquivo mudar; nesse caso copiaValida deve aceitar também as versões anteriores, pois
// cópias antigas continuam abrindo.
export const VERSAO_COPIA = 1;
// Tamanho máximo de um arquivo de cópia (o mesmo do cofre).
export const LIMITE_BYTES_COPIA = 2 * 1024 * 1024;
export const TIPO_COPIA = 'copia-terapia';
// Os campos, na ordem em que aparecem no arquivo.
export const CAMPOS_COPIA = ['versao', 'tipo', 'dia', 'recuperacao', 'dados'];

// Nome do arquivo para um dia (AAAA-MM-DD, dia do aparelho).
export function nomeDaCopia(dia) {
  return `minha-terapia-${dia}.json`;
}

// Monta o objeto da cópia. Só funciona com a terapia aberta; senão lança ErroCofre
// ('cofre-trancado', 'cofre-inexistente' ou 'cofre-quebrado'). "dia" só existe para os testes.
export function montarCopiaDaTerapia(dia = hoje()) {
  const env = lerEnvelopeParaCopia();
  // Copiamos campo a campo (nada de "...env"), assim a fechadura do PIN nunca entra por engano.
  return {
    versao: VERSAO_COPIA,
    tipo: TIPO_COPIA,
    dia,
    recuperacao: { ...env.recuperacao },
    dados: { ...env.dados },
  };
}

// Conferência RÍGIDA de um objeto de cópia (a parte 2 usa para o arquivo escolhido):
// campos exatos, versão e tipo certos, dia real e fechadura/dados no formato do cofre.
// O limite de tamanho (LIMITE_BYTES_COPIA) fica com quem LÊ o arquivo (parte 2): precisa ser
// conferido ANTES do JSON.parse, por isso não é checado aqui.
export function copiaValida(c) {
  if (c === null || typeof c !== 'object' || Array.isArray(c)) return false;
  const chaves = Object.keys(c); // só chaves próprias: __proto__ herdado não conta
  if (chaves.length !== CAMPOS_COPIA.length || !CAMPOS_COPIA.every((k) => chaves.includes(k))) return false;
  return (
    c.versao === VERSAO_COPIA &&
    c.tipo === TIPO_COPIA &&
    diaValido(c.dia) &&
    fechaduraDoCodigoValida(c.recuperacao) &&
    dadosCifradosValidos(c.dados)
  );
}

// "AAAA-MM-DD" de um dia que existe no calendário (2026-02-31 não vale).
function diaValido(dia) {
  if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return false;
  const d = new Date(dia + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dia;
}

// "AAAA-MM-DD" -> "DD/MM/AAAA" (a data da cópia nas telas). Só chamar com um dia já conferido.
export function diaParaExibir(dia) {
  const [a, m, d] = String(dia).split('-');
  return `${d}/${m}/${a}`;
}
