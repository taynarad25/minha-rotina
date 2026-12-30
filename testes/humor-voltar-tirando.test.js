// E2-F4-H1: o Voltar do Android fecha a folha enquanto aparece "Tirando...". O cartão precisa
// mostrar o resultado mesmo assim. Usa um DOM de mentira (auxiliar-dom.js). Dados FICTÍCIOS.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarDomFalso } from './auxiliar-dom.js';

instalarDomFalso();
const { criarCartaoHumor, TEXTOS_HUMOR } = await import('../app/js/telas/terapia-humor.js');
const { criarFluxoHumor } = await import('../app/js/terapia/fluxo-humor.js');
const { hoje } = await import('../app/js/dados/datas.js');

const esperar = () => new Promise((r) => setImmediate(r));

// Abre o cartão com o humor 4 guardado, pede para tirar e fecha a folha como o Voltar faz,
// com a gravação ainda presa. Devolve o cartão e como terminar a gravação.
async function voltarDuranteTirando() {
  const gravacao = {};
  const cofre = {
    lerDados: async () => ({ versao: 1, dias: { [hoje()]: { humor: 4 } } }),
    gravarDados: () => new Promise((ok, falhar) => { Object.assign(gravacao, { ok, falhar }); }),
  };
  let folha = null;
  const { cartao, iniciar } = criarCartaoHumor({
    humor: criarFluxoHumor({ cofre, hoje }),
    aoAbrirFolha: (f) => { folha = f; },
  });
  document.body.replaceChildren(cartao);
  await iniciar();
  cartao.botoes().find((b) => b.textContent === TEXTOS_HUMOR.tirar).click();
  folha.folha.botoes().find((b) => b.textContent === TEXTOS_HUMOR.tirar).click();
  await esperar();
  folha.fechar('cancelou');
  return { cartao, gravacao };
}

test('Voltar durante "Tirando..." e a gravação dá certo: o cartão diz que foi tirado', async () => {
  const { cartao, gravacao } = await voltarDuranteTirando();
  gravacao.ok();
  await esperar();
  assert.ok(cartao.textContent.includes(TEXTOS_HUMOR.tirado));
  assert.ok(cartao.textContent.includes(TEXTOS_HUMOR.vazio));
  assert.ok(!cartao.textContent.includes(TEXTOS_HUMOR.guardado(4)), 'não mostra o humor apagado');
});

test('Voltar durante "Tirando..." e a gravação falha: o cartão avisa que o humor continua guardado', async () => {
  const { cartao, gravacao } = await voltarDuranteTirando();
  gravacao.falhar(new Error('detalhe fictício'));
  await esperar();
  assert.ok(cartao.textContent.includes(TEXTOS_HUMOR.falhaTirar));
  assert.ok(cartao.textContent.includes(TEXTOS_HUMOR.guardado(4)));
  assert.ok(!cartao.textContent.includes(TEXTOS_HUMOR.tirando));
});
