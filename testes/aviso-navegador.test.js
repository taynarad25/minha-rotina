// E2-F3-H1: aviso de que limpar o navegador apaga a terapia (D37).
// O projeto não usa navegador nos testes (D61): conferimos a constante e o código-fonte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  TITULO_AVISO_NAVEGADOR, TEXTO_AVISO_NAVEGADOR, TEXTO_AVISO_NAVEGADOR_LONGO,
} from '../app/js/telas/terapia-ui.js';

const ler = (arq) => readFileSync(new URL('../app/js/' + arq, import.meta.url), 'utf8');
const UI = ler('telas/terapia-ui.js');
const TELA = ler('telas/terapia.js');
const ENTRAR = ler('telas/terapia-entrar.js');

test('os textos têm as três situações e dizem que PIN e código não recuperam', () => {
  for (const t of [TEXTO_AVISO_NAVEGADOR, TEXTO_AVISO_NAVEGADOR_LONGO]) {
    assert.match(t, /navegador/);
    assert.match(t, /trocar de celular/);
    assert.match(t, /desinstalar o app/);
    assert.match(t, /PIN e o código/);
    assert.match(t, /cópia/);
    assert.doesNotMatch(t, /!|cuidado|perigo|você deve|inviolável|100%/i);
  }
  assert.equal(TITULO_AVISO_NAVEGADOR, 'Se você limpar o navegador');
  // Parte 1 da E2-F3-H2: já dá para baixar; restaurar ainda "chega em breve".
  const frase = 'Só uma cópia em arquivo ajuda; você já pode baixar uma aqui na terapia aberta. Para devolvê-la ao app, a restauração chega em breve.';
  assert.ok(TEXTO_AVISO_NAVEGADOR.endsWith(frase));
  assert.ok(TEXTO_AVISO_NAVEGADOR_LONGO.endsWith(frase));
});

test('o texto está escrito uma vez só (na constante) e é usado nos 3 lugares', () => {
  // Frase-chave só aparece em terapia-ui.js, nunca copiada nas telas.
  assert.ok(!TELA.includes('Sua terapia fica só neste aparelho'));
  assert.ok(!ENTRAR.includes('Sua terapia fica só neste aparelho'));
  // Explicação: 5º bloco, depois de "Se perder os dois".
  const posPerder = TELA.indexOf("'Se perder os dois'");
  const posQuinto = TELA.indexOf('TITULO_AVISO_NAVEGADOR, TEXTO_AVISO_NAVEGADOR_LONGO]');
  assert.notEqual(posPerder, -1, 'bloco "Se perder os dois" não encontrado em terapia.js');
  assert.notEqual(posQuinto, -1, '5º bloco do aviso não encontrado em terapia.js');
  assert.ok(posPerder < posQuinto, 'o 5º bloco deve vir depois de "Se perder os dois"');
  // Convite normal e convite depois de apagar: as duas montagens levam a caixa antes do botão.
  const convite = TELA.slice(TELA.indexOf('function desenharConvite'), TELA.indexOf('function desenharQuebrada'));
  assert.equal((convite.match(/criarAvisoNavegador\(\), b\)/g) || []).length, 2,
    'o aviso deve estar nos dois convites (normal e depois de apagar), antes do botão');
  // Tela "Terapia protegida" logo depois de criar o PIN: aviso entre o texto e "Ir para o Dia",
  // e a frase "não guarde nada de verdade" continua no texto dela (D57).
  const pronta = TELA.slice(TELA.indexOf('function desenharPronta'), TELA.indexOf('// ---------- Folhas'));
  assert.ok(pronta.includes("caixa.append(h1, texto, criarAvisoNavegador('aviso-navegador-pronta'), copia.faixa, copia.botao, ir)"),
    'desenharPronta deve ter o aviso entre o texto e o botão "Ir para o Dia" (com o botão da cópia no meio)');
  assert.ok(pronta.includes('não guarde nada de verdade aqui'), 'desenharPronta perdeu o "não guarde"');
  // Terapia aberta: depois da faixa de PIN novo, acima de "Trancar agora".
  assert.match(ENTRAR, /criarAvisoNavegador\('aviso-navegador'\)/);
  assert.match(ENTRAR, /caixa\.append\(h1, texto, avisoNavegador, aviso, copia\.faixa, copia\.botao, trancar, ir\)/);
  const posFaixa = ENTRAR.indexOf('caixa.append(faixa)');
  const posAviso = ENTRAR.indexOf('caixa.append(h1, texto, avisoNavegador');
  assert.notEqual(posFaixa, -1, 'faixa de PIN novo não encontrada em terapia-entrar.js');
  assert.notEqual(posAviso, -1, 'montagem da terapia aberta não encontrada em terapia-entrar.js');
  assert.ok(posFaixa < posAviso, 'a faixa de PIN novo deve vir antes do aviso de limpar o navegador');
  // O texto entra por textContent (el), nunca por innerHTML.
  assert.match(UI, /el\('span', '', TEXTO_AVISO_NAVEGADOR\)/);
});

test('a frase antiga "ou trocar de celular" do bloco do código saiu', () => {
  assert.ok(!TELA.includes('esqueça o PIN ou trocar de celular'));
  assert.ok(!TELA.includes('esquecer o PIN ou trocar de celular'));
  assert.ok(TELA.includes('Ele serve se você esquecer o PIN. Para trocar de celular, vale a cópia em arquivo.'));
});

test('"não guarde nada de verdade" continua onde estava (D57)', () => {
  assert.ok(TELA.includes('não guarde nada de verdade aqui'));
  assert.ok(ENTRAR.includes('Por enquanto, não guarde nada de verdade aqui.'));
  assert.ok(ler('terapia/fluxo-apagar.js').includes('ainda não guarde nada de verdade aqui'));
});

test('o aviso não guarda nada novo (sem storage, cookie, URL nem innerHTML)', () => {
  const trecho = UI.slice(UI.indexOf('export function criarAvisoNavegador'), UI.indexOf('// Campo de PIN'));
  assert.doesNotMatch(trecho, /localStorage|sessionStorage|indexedDB|cookie|location|history|innerHTML|console/);
});
