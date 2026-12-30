// Telas do humor do dia (E2-F4-H1): conferem, LENDO o código (padrão D61), o que não dá para ver sem
// navegador: textos exatos do design, as 5 carinhas, acessibilidade (radiogroup), ligação com a
// entrada e com o fluxo, recados R1 a R4 e varredura (sem innerHTML, console, estilo inline, storage).
// O roteiro no celular (toque, foco, leitor de tela, e-ink) fica com a usuária.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (arq) => readFileSync(new URL('../app/' + arq, import.meta.url), 'utf8');
const semComentarios = (t) => t.split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
// Corpo de uma função interna (indentada com 2 espaços) até a próxima.
function corpo(texto, nome) {
  const ini = texto.indexOf(`  function ${nome}(`) >= 0 ? texto.indexOf(`  function ${nome}(`) : texto.indexOf(`  async function ${nome}(`);
  assert.ok(ini >= 0, `função ${nome} não achada`);
  const fim = texto.slice(ini + 10).search(/\n  (async )?function /);
  return fim === -1 ? texto.slice(ini) : texto.slice(ini, ini + 10 + fim);
}

const humorTela = semComentarios(ler('js/telas/terapia-humor.js'));
const entrar = semComentarios(ler('js/telas/terapia-entrar.js'));
const tela = semComentarios(ler('js/telas/terapia.js'));
const css = ler('css/componentes.css');
const { TEXTOS_HUMOR, ROSTOS } = await import('../app/js/telas/terapia-humor.js');
const { MENSAGENS_ENTRAR } = await import('../app/js/terapia/fluxo-entrar.js');

test('varredura: o cartão não usa innerHTML, console, storage, URL, título, estilo inline nem global', () => {
  assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b|new Function/.test(humorTela), 'innerHTML');
  assert.ok(!/console\s*\./.test(humorTela), 'console');
  assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(humorTela), 'storage');
  assert.ok(!/location\s*[.=]|history\s*\.|document\s*\.\s*title/.test(humorTela), 'URL, histórico ou título');
  assert.ok(!/\.style\b|setAttribute\(\s*['"]style/.test(humorTela), 'estilo inline');
  assert.ok(!/globalThis\s*\.\s*\w+\s*=|window\s*\.\s*\w+\s*=/.test(humorTela), 'global');
  assert.ok(!/clipboard|navigator\s*\.\s*share/.test(humorTela));
  // O innerHTML do app inteiro continua só no desenho fixo de icone.js.
  assert.ok(ler('js/telas/icone.js').includes('svg.innerHTML = desenho'));
});

test('textos exatos do design (cartão, folha e falhas)', () => {
  const T = TEXTOS_HUMOR;
  assert.equal(T.pergunta, 'Como você se sentiu hoje?');
  assert.equal(T.vazio, 'Toque na carinha que mais combina com hoje.');
  assert.equal(T.dicaGuardar, 'Marque uma carinha para guardar.');
  assert.equal(T.marcado(4), 'Marcado: 4 (Bem). Ainda não guardado.');
  assert.equal(T.marcadoFalado(4), 'Marcado: 4, Bem. Ainda não guardado.');
  assert.equal(T.trocando(3, 4), 'Marcado: 3 (Mais ou menos). Ainda não guardado. Guardado até agora: 4 (Bem).');
  assert.equal(T.guardado(4), 'Humor de hoje: 4 (Bem)');
  assert.equal(T.guardadoFalado(4), 'Humor de hoje guardado: 4, Bem. Guardado só neste aparelho.');
  assert.equal(T.soNesteAparelho, 'Guardado só neste aparelho');
  assert.equal(T.quererTrocar, 'Quer trocar? Toque em outra carinha até a meia-noite.');
  assert.deepEqual([T.guardar, T.guardarTroca, T.deixar, T.guardando, T.tentarDeNovo, T.tirar],
    ['Guardar', 'Guardar a troca', 'Deixar como estava', 'Guardando...', 'Tentar de novo', 'Tirar o humor de hoje']);
  assert.equal(T.falhaGuardar, 'Não foi possível guardar o humor. A nota que você marcou continua aqui.');
  assert.equal(T.outraAba(2, 4), 'Em outra aba este dia estava como 2 (Mal). Ficou o que você escolheu agora: 4 (Bem).');
  assert.equal(T.folhaTitulo, 'Tirar o humor de hoje?');
  assert.equal(T.folhaTexto(4), 'O humor de hoje (4, Bem) será apagado deste aparelho. Os outros dias não mudam. Você pode marcar de novo depois.');
  assert.deepEqual([T.manter, T.tirando, T.tirado], ['Manter o humor', 'Tirando...', 'O humor de hoje foi tirado.']);
  assert.equal(T.falhaTirar, 'Não foi possível tirar o humor. Ele continua guardado.');
  // Nada de pressão, sequência ou "você ainda não registrou".
  const tudo = JSON.stringify([T.vazio, T.dicaGuardar, T.quererTrocar, T.falhaGuardar]);
  assert.ok(!/dias seguidos|sequência|ainda não registrou|lembrete|média|gráfico/i.test(tudo));
});

test('as 5 carinhas: desenhos diferentes, só linhas pretas (currentColor), sem cor de "bom e ruim"', () => {
  assert.deepEqual(Object.keys(ROSTOS), ['1', '2', '3', '4', '5']);
  assert.equal(new Set(Object.values(ROSTOS)).size, 5, 'cinco desenhos diferentes');
  for (const d of Object.values(ROSTOS)) {
    assert.ok(!/#[0-9a-f]{3,6}|rgb|red|green|yellow/i.test(d), 'sem cor no desenho');
    assert.ok(!/<script|on\w+=|href/i.test(d));
  }
  assert.ok(ROSTOS[1].includes('M8 10 L13 12') && ROSTOS[5].includes('Q16 30'), 'mais mal tem sobrancelhas; muito bem tem sorriso aberto');
  assert.ok(humorTela.includes("criarIcone(ROSTOS[nota], classe, CAIXA_ROSTO)"));
  // Número e palavra sempre junto da carinha.
  assert.ok(humorTela.includes("el('span', 'carinha-numero', String(nota))") && humorTela.includes("el('span', 'carinha-palavra', palavra)"));
});

test('acessibilidade: radiogroup com nome e descrição, radios com nome "4, Bem", roving tabindex, setas', () => {
  for (const trecho of ["'role', 'radiogroup'", "'aria-labelledby', 'humor-pergunta'", "'aria-describedby', 'humor-data'",
    "'role', 'radio'", 'aria-label', '`${nota}, ${palavra}`', "'aria-checked'", 'b.tabIndex =', 'ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp']) {
    assert.ok(humorTela.includes(trecho), trecho);
  }
  // Linha de estado e faixa são regiões faladas, educadas (nunca assertive).
  assert.ok(humorTela.includes("estado.setAttribute('role', 'status')") && humorTela.includes("estado.setAttribute('aria-live', 'polite')"));
  assert.ok(humorTela.includes("criarRegiaoAviso('humor-faixa')"));
  assert.ok(!/assertive/.test(humorTela));
  // O que se vê fica escondido do leitor; ele ouve a frase falada (so-leitor).
  assert.ok(humorTela.includes("v.setAttribute('aria-hidden', 'true')") && humorTela.includes("el('span', 'so-leitor', falado)"));
  assert.ok(humorTela.includes('estado.tabIndex = -1') && humorTela.includes('faixa.tabIndex = -1'));
});

test('marcar NÃO grava; guardar chama o fluxo uma vez por vez; a nota continua marcada se falhar', () => {
  const esc = corpo(humorTela, 'escolher');
  assert.ok(esc.includes('humor.escolher(nota)') && !esc.includes('humor.guardar') && !esc.includes('humor.tirar'));
  assert.ok(esc.includes("carinhas[nota - 1].b.focus()"), 'a carinha tocada mantém o foco');
  const g = corpo(humorTela, 'guardar');
  assert.ok(g.includes("if (ocupado !== null || humor.obterPendente() === null) return;"), 'toque duplo não repete');
  assert.ok(g.includes("ocupado = 'guardando'") && g.includes('await humor.guardar()'));
  assert.ok(g.includes('if (!vivo) return;'), 'tela trocada no meio: não mexe em nada');
  assert.ok(g.includes("falha = 'guardar'") && !g.includes('humor.desistir'), 'falha não apaga a marcação');
  assert.ok(g.includes('estado.focus()') && g.includes('faixa.focus()'), 'foco na linha de estado ou na caixa');
  // "Deixar como estava" só larga a marcação.
  const d = corpo(humorTela, 'deixarComoEstava');
  assert.ok(d.includes('humor.desistir()') && !d.includes('guardar'));
});

test('tirar o humor: pergunta antes, foco em "Manter", botão com ⚠ e a consequência, nada de "Sim"', () => {
  const t = corpo(humorTela, 'perguntarTirar');
  assert.ok(t.includes('criarFolha(') && t.includes('f.abrir(manter)'), 'foco inicial no botão seguro');
  assert.ok(t.includes("criarBotaoFolha(TEXTOS_HUMOR.manter, 'botao-salvar')"));
  assert.ok(t.includes("'botao-apagar-agora'") && t.includes('ICONE_AVISO') && t.includes('TEXTOS_HUMOR.tirar'));
  assert.ok(!/'Sim'|'OK'|"Sim"/.test(t));
  assert.ok(t.includes('estaOcupada: () => ocupado === \'tirando\''), 'Esc e fundo não fecham enquanto tira');
  // humor.tirar só é chamado depois do toque no botão que apaga, e só ele.
  assert.equal((humorTela.match(/humor\.tirar\(\)/g) || []).length, 1);
  assert.ok(t.indexOf("tirar.addEventListener('click'") < t.indexOf('humor.tirar()'));
  assert.ok(t.includes("f.fechar(r.ok ? 'tirou' : 'falhou')"));
  assert.ok(t.includes("focoAoFechar: origem"), 'ao fechar, o foco volta ao link');
  // O link só existe com humor guardado e sem troca pendente.
  const b = corpo(humorTela, 'desenharBotoes');
  assert.ok(b.includes("linkTirar = botao(TEXTOS_HUMOR.tirar, 'botao-link botao-link-tirar-humor')"));
  assert.ok(b.indexOf("m === 'guardado'") > b.indexOf("m === 'pendente' || m === 'trocando'"));
});

test('limpar() fecha a pergunta e desliga o cartão; a virada de dia usa o dia do fluxo', () => {
  assert.ok(/limpar\(\) \{\s*vivo = false;[\s\S]*folha\.fechar\('cancelou'\)/.test(humorTela));
  assert.ok(humorTela.includes('humor.obterDia() || hoje()'), 'o dia mostrado é o do fluxo (D81)');
  assert.ok(humorTela.includes('humor.obterDia() === hoje()'), 'ao redesenhar, dia velho sem marcação é lido de novo');
  assert.ok(entrar.includes('if (cartaoHumor) { cartaoHumor.limpar(); cartaoHumor = null; }'));
});

test('terapia aberta: "Você entrou." sem a frase antiga, cartão antes do aviso do navegador', () => {
  assert.ok(entrar.includes("el('p', 'texto-apoio', 'Você entrou.')"));
  assert.ok(!/Registrar o dia chega|próximas etapas/.test(entrar + tela));
  assert.ok(entrar.includes('caixa.append(h1, texto, cartaoHumor.cartao, avisoNavegador, baixar.faixa'));
  assert.ok(entrar.includes('cartaoHumor.iniciar()'), 'lê o cofre com o cartão já na tela');
  // O foco inicial segue no título (o cartão só recebe foco depois de uma ação).
  assert.ok(!/cartaoHumor\.[a-z]*[Ff]oc/.test(entrar));
});

test('ligação com a entrada: pendente, gravar ao trancar, descartar com a chave, cofre mudou', () => {
  assert.ok(tela.includes('criarFluxoHumor({ cofre, hoje, aoCofreMudou: () => aoCofreMudouPorFora() })'));
  for (const trecho of ['obterPendente: humor.obterPendente', 'gravarPendente: humor.gravarPendente', 'aoDescartar: humor.descartar']) {
    assert.ok(tela.includes(trecho), trecho);
  }
  const f = corpo(tela, 'aoCofreMudouPorFora');
  assert.ok(f.includes('entrada.trancarPorFora()') && f.includes('desenhar('));
  assert.ok(tela.includes('cofre.aoMudarPorFora(aoCofreMudouPorFora)'));
  // A pergunta do humor responde ao Voltar do Android e usa a guarda única.
  assert.ok(tela.includes('aoAbrirFolha: (f) => { folhaAberta = f; usarGuarda(true); }'));
  assert.equal((tela.match(/guarda\.ligar\(\)/g) || []).length, 1);
  assert.ok(entrar.includes('humor, aoAbrirFolha, aoFecharFolha'));
});

test('recados R1 a R4 na tela do PIN: textos exatos, ícones e sem nunca mostrar a nota', () => {
  assert.equal(MENSAGENS_ENTRAR['humor-r1'], 'A terapia foi trancada. O humor que você tinha marcado foi guardado.');
  assert.equal(MENSAGENS_ENTRAR['humor-r2'], 'A terapia foi trancada. O humor que você marcou foi guardado.');
  assert.equal(MENSAGENS_ENTRAR['humor-r3'], 'A terapia foi trancada. O humor que você marcou não foi guardado. Depois de entrar, marque de novo.');
  assert.equal(MENSAGENS_ENTRAR['humor-r4'],
    'Por segurança, a terapia foi trancada porque foi mudada em outra aba. O humor que você marcou não foi guardado. Entre de novo com o PIN (se você trocou o PIN lá, use o PIN novo) e marque de novo.');
  // O texto de sempre continua igual (confirmado pelo design).
  assert.equal(MENSAGENS_ENTRAR['trancada-outra-aba'],
    'Por segurança, a terapia foi trancada porque foi mudada em outra aba. Entre de novo com o PIN (se você trocou o PIN lá, use o PIN novo).');
  const r = corpo(entrar, 'mostrarRecadoDoHumor');
  // R1: só com recado 'trancada' e linha de sempre. R2: só quando "Trancar agora" (recado null) guardou.
  assert.ok(/aviso === 'guardado' && recado === 'trancada'[\s\S]*humor-r1[\s\S]*trancada-apoio[\s\S]*ICONE_CHECK/.test(r));
  assert.ok(/aviso === 'guardado' && recado === null[\s\S]*humor-r2[\s\S]*ICONE_CHECK/.test(r));
  // R3 e R4 usam o ⚠ padrão da faixa; R4 só com o recado de outra aba.
  assert.ok(/aviso === 'nao-guardado' && recado === 'trancada-outra-aba'[\s\S]*humor-r4/.test(r));
  assert.ok(/aviso === 'nao-guardado' && \(recado === 'trancada'[\s\S]*humor-r3/.test(r));
  assert.ok(!/ICONE_CADEADO/.test(r), 'os recados do humor usam ✓ ou ⚠, não o cadeado');
  // Os textos nunca citam a nota nem a palavra dela.
  for (const k of ['humor-r1', 'humor-r2', 'humor-r3', 'humor-r4', 'humor-extra-guardado', 'humor-extra-nao-guardado']) {
    assert.ok(!/\d|Muito mal|Mais ou menos/.test(MENSAGENS_ENTRAR[k]), k);
  }
  // Os recados somem quando ela digita ou entra (já era assim: limparRecado também limpa o aviso do humor).
  assert.ok(entrar.includes('entrada.limparRecado()'));
  // O recado vem de entrada.obterAvisoHumor(), não de outra fonte.
  assert.ok(entrar.includes('entrada.obterAvisoHumor()'));
});

test('falha ao guardar ao trancar: textos do humor e botões "Tentar guardar de novo" e "Trancar mesmo assim"', () => {
  assert.equal(MENSAGENS_ENTRAR['gravacao-falhou'], 'Não foi possível guardar o humor que você marcou. A terapia continua aberta.');
  assert.equal(MENSAGENS_ENTRAR['gravacao-falhou-apoio'], 'Se trancar agora, o humor marcado não será guardado.');
  const f = corpo(entrar, 'desenharFalhaGravacao');
  assert.ok(f.includes("'Tentar guardar de novo', 'botao-salvar botao-largo'"));
  assert.ok(f.includes("'Trancar mesmo assim', 'botao-secundario botao-largo'"));
  assert.ok(f.includes('forte: true'), 'caixa ⚠ em 600');
});

test('a cópia baixada não leva o que está só marcado: nada de "pendente" em copia.js nem em baixar-copia.js', () => {
  assert.ok(!/pendente|humor/i.test(semComentarios(ler('js/terapia/baixar-copia.js'))));
  assert.ok(!/pendente/i.test(semComentarios(ler('js/terapia/copia.js'))));
  // E o cartão avisa com palavras que ainda não foi guardado.
  assert.ok(TEXTOS_HUMOR.marcado(3).includes('Ainda não guardado'));
});

test('estilos: todas as classes do cartão existem no CSS; tracejado, selo, foco, desligada e larguras estreitas', () => {
  for (const classe of ['cartao-humor', 'cartao-guardado', 'humor-pergunta', 'humor-data', 'humor-estado', 'humor-carinhas', 'carinha',
    'carinha-numero', 'carinha-palavra', 'carinha-pendente', 'carinha-guardada', 'carinha-selo', 'aviso-info', 'botao-link-tirar-humor',
    'humor-so-aparelho', 'rosto-mini', 'caixa-com-humor']) {
    assert.ok(new RegExp('\\.' + classe + '\\b').test(css), classe);
  }
  assert.ok(/\.carinha-pendente \{[^}]*dashed/.test(css), 'tracejada');
  assert.ok(/\.carinha:focus-visible/.test(css) && /\.carinha:disabled/.test(css));
  assert.ok(/\.carinha \{[^}]*min-height: 96px/.test(css), 'alvo alto');
  assert.ok(/max-width: 340px\) \{ \.cartao-humor/.test(css) && /min-width: 700px/.test(css));
  assert.ok(!/style="/.test(humorTela));
});
