// Página DESCARTÁVEL (E2-F2-H8, D78): mede o tempo do PBKDF2 neste aparelho.
// Usa a função REAL do app (derivarChaveFechadura). PIN e sal são inventados.
// Não guarda nada, não envia nada e não lê nada do aparelho.
import { derivarChaveFechadura, aleatorio, TAM_SAL } from './terapia/cripto.js';

const PIN_FICTICIO = '482916';
const VOLTAS = [300000, 600000, 1200000, 2000000];
const MEDICOES = 3;

// Derivações que cada operação faz hoje (conferido em cofre.js):
//  - Abrir com o PIN: 1 (abrirFechadura do PIN).
//  - Criar: 3 (embrulhar PIN + embrulhar código + conferir o PIN no envelope novo).
//  - Restaurar: 5 (conferir o código na tela + abrir com o código + embrulhar o PIN novo
//    + conferir o PIN novo + conferir o código no envelope novo).
const OPERACOES = [
  ['Abrir com o PIN', 1],
  ['Criar', 3],
  ['Restaurar', 5],
];

const botao = document.getElementById('medir');
const estado = document.getElementById('estado');
const caixa = document.getElementById('resultado');

const seg = (n) => n.toFixed(2).replace('.', ',');

// Uma derivação, com tempo em segundos.
async function medirUma(voltas) {
  const sal = aleatorio(TAM_SAL);
  const inicio = performance.now();
  await derivarChaveFechadura(PIN_FICTICIO, sal, voltas);
  return (performance.now() - inicio) / 1000;
}

// Deixa o navegador desenhar o texto novo antes da próxima conta pesada.
const respirar = () => new Promise((r) => setTimeout(r, 30));

async function medirTudo() {
  botao.disabled = true;
  caixa.value = '';
  const medias = [];
  try {
    for (const voltas of VOLTAS) {
      let soma = 0;
      for (let i = 1; i <= MEDICOES; i++) {
        estado.textContent = `Medindo... ${voltas.toLocaleString('pt-BR')} voltas (medição ${i} de ${MEDICOES})`;
        await respirar();
        soma += await medirUma(voltas);
      }
      medias.push(soma / MEDICOES);
    }
    const linhas = ['Tempo de uma conta do PIN (média de 3 medições):'];
    VOLTAS.forEach((v, i) => linhas.push(`${v.toLocaleString('pt-BR')} voltas: ${seg(medias[i])} s`));
    for (const [nome, vezes] of OPERACOES) {
      linhas.push('', `${nome} (${vezes} ${vezes === 1 ? 'conta' : 'contas'}):`);
      VOLTAS.forEach((v, i) => linhas.push(`  com ${v.toLocaleString('pt-BR')} voltas: ${seg(medias[i] * vezes)} s`));
    }
    caixa.value = linhas.join('\n');
    estado.textContent = 'Pronto. Copie o resultado abaixo e envie.';
  } catch {
    estado.textContent = 'Não deu certo neste navegador. Tente de novo ou avise.';
  } finally {
    botao.disabled = false;
  }
}

botao.addEventListener('click', medirTudo);
