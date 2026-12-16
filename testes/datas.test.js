// Testes das datas (app/js/dados/datas.js).
// Regra do app: data é um TEXTO "AAAA-MM-DD" no dia local. Aqui conferimos
// a escrita por extenso, a recusa de datas impossíveis e os limites (D25).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatarParaExibir, hoje, dataValida, dataDentroDoLimite, dataMaxima, DATA_MINIMA,
  somarDias, feitaEmValida,
} from '../app/js/dados/datas.js';

const anoAtual = hoje().slice(0, 4);
const outroAno = String(Number(anoAtual) + 1);

// ---- Escrita por extenso ----
test('formatarParaExibir: no ano atual não mostra o ano', () => {
  assert.equal(formatarParaExibir(`${anoAtual}-12-17`), '17 de dezembro');
  assert.equal(formatarParaExibir(`${anoAtual}-01-01`), '1 de janeiro');
});

test('formatarParaExibir: em outro ano mostra o ano', () => {
  assert.equal(formatarParaExibir(`${outroAno}-12-17`), `17 de dezembro de ${outroAno}`);
  assert.equal(formatarParaExibir('2020-03-05'), '5 de março de 2020');
});

test('formatarParaExibir: com dia da semana, começa com letra maiúscula', () => {
  // 01/01/2021 foi uma sexta-feira.
  assert.equal(
    formatarParaExibir('2021-01-01', { comDiaDaSemana: true }),
    'Sexta-feira, 1 de janeiro de 2021'
  );
  // No ano atual: confere o formato sem depender de qual dia da semana cai.
  const texto = formatarParaExibir(`${anoAtual}-12-17`, { comDiaDaSemana: true });
  assert.match(texto, /^[A-ZÁÉÍÓÚ][a-záéíóúç-]+, 17 de dezembro$/);
});

test('formatarParaExibir: virada de mês e de ano', () => {
  assert.equal(formatarParaExibir('2021-12-31'), '31 de dezembro de 2021');
  assert.equal(formatarParaExibir('2022-01-01'), '1 de janeiro de 2022');
  assert.equal(formatarParaExibir('2020-02-29'), '29 de fevereiro de 2020'); // ano bissexto
});

// ---- Data inválida (tabela: texto, esperado) ----
const validade = [
  ['2026-12-17', true],
  ['2024-02-29', true],   // bissexto
  ['2026-02-29', false],  // não é bissexto
  ['2026-02-31', false],  // 31/02 não existe
  ['2026-04-31', false],
  ['2026-13-01', false],
  ['2026-00-10', false],
  ['2026-01-00', false],
  ['2026-1-5', false],    // formato errado (sem zeros)
  ['17/12/2026', false],
  ['2026-12-17T10:00:00', false],
  ['', false],
  ['abc', false],
  [' 2026-12-17', false],
  [null, false],
  [undefined, false],
  [20261217, false],
];
for (const [texto, esperado] of validade) {
  test(`dataValida(${JSON.stringify(texto)}) é ${esperado}`, () => {
    assert.equal(dataValida(texto), esperado);
  });
}

// ---- Limites (D25): de 01/01/2020 até hoje + 10 anos ----
test('limites: 01/01/2020 é o primeiro dia aceito', () => {
  assert.equal(DATA_MINIMA, '2020-01-01');
  assert.equal(dataDentroDoLimite('2020-01-01'), true);
  assert.equal(dataDentroDoLimite('2019-12-31'), false);
});

test('limites: o último dia aceito é hoje + 10 anos', () => {
  const max = dataMaxima();
  assert.equal(dataDentroDoLimite(max), true);
  assert.equal(dataDentroDoLimite(somarDias(max, 1)), false);
  assert.equal(max.slice(0, 4), String(Number(anoAtual) + 10));
});

test('limites: 29/02 vira 28/02 quando o ano limite não é bissexto', () => {
  assert.equal(dataMaxima('2024-02-29'), '2034-02-28'); // 2034 não é bissexto
  assert.equal(dataMaxima('2020-02-29'), '2030-02-28');
  assert.equal(dataMaxima('2026-12-17'), '2036-12-17');
});

test('limites: data impossível nunca passa, mesmo "dentro" do intervalo', () => {
  assert.equal(dataDentroDoLimite('2026-02-31'), false);
});

// ---- somarDias na virada de mês e de ano ----
test('somarDias atravessa fim de mês e de ano', () => {
  assert.equal(somarDias('2026-12-31', 1), '2027-01-01');
  assert.equal(somarDias('2026-03-01', -1), '2026-02-28');
  assert.equal(somarDias('2024-03-01', -1), '2024-02-29');
  assert.equal(somarDias('2026-01-31', 15), '2026-02-15');
});

// ---- feitaEm ("AAAA-MM-DDTHH:MM:SS") ----
const casosFeitaEm = [
  ['2026-12-16T14:30:05', true],
  ['2026-12-16T23:59:59', true],
  ['2026-12-16T24:00:00', false],
  ['2026-12-16T10:60:00', false],
  ['2026-12-16T10:00:60', false],
  ['2026-02-30T10:00:00', false],
  ['2026-12-16', false],
  ['2026-12-16T10:00:00Z', false],
  [123, false],
  [null, false],
];
for (const [texto, esperado] of casosFeitaEm) {
  test(`feitaEmValida(${JSON.stringify(texto)}) é ${esperado}`, () => {
    assert.equal(feitaEmValida(texto), esperado);
  });
}
