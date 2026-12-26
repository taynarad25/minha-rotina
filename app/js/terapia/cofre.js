// Cofre da terapia: guarda os dados da terapia SEMPRE cifrados no aparelho.
// (Sem tela: a tela do PIN vem na história E2-F2-H1.)
//
// Linguagem honesta: o cofre é "protegido por PIN e criptografia no aparelho".
// Isso protege contra quem mexe no app; não promete nada contra quem copia os
// arquivos do navegador e tem muito tempo para tentar adivinhar o PIN.
//
// Regras que este arquivo segue (docs/terapia-seguranca.md, vetos e exigências):
//  - nunca guarda PIN, hash do PIN nem código de recuperação;
//  - nada de texto da terapia em lugar aberto (localStorage só recebe o envelope cifrado);
//  - nenhum console.* aqui (um erro poderia carregar texto da terapia);
//  - gravação atômica: o envelope novo só entra se abrir; senão o antigo fica;
//  - o arquivo guardado é validado de forma estrita antes de ser usado.
//
// Só este módulo mexe na chave 'minhaRotina:terapia'. As telas só falam com ele,
// do mesmo jeito que falam com o repositorio.js.

import {
  VERSAO,
  LIMITES,
  TAM_SAL,
  TAM_IV,
  TAM_CHAVE_EMBRULHADA,
  deBase64,
  criarChaveDados,
  embrulhar,
  desembrulhar,
  cifrar,
  decifrar,
} from './cripto.js';
import { normalizarCodigo, codigoValido } from './recuperacao.js';
import { CHAVE_FREIO } from './freio.js';
// copia.js também importa este arquivo (ciclo): tudo o que um usa do outro só é chamado depois de
// os dois terem carregado, então o ciclo é seguro.
import { copiaValida } from './copia.js';

// Chave PRÓPRIA da terapia no localStorage (nunca 'dados-corrompidos').
export const CHAVE_TERAPIA = 'minhaRotina:terapia';
// Se o envelope quebrar, guardamos uma cópia aqui (também só da terapia) e não apagamos nada.
export const CHAVE_TERAPIA_QUEBRADA = 'minhaRotina:terapia-quebrada';

// Toda chave da terapia no aparelho é igual a este prefixo ou começa por 'prefixo-' ou 'prefixo:'
// (cofre, cópia, freio...). Usado só para apagar e para conferir que não sobrou nada (E2-F3-H3).
// Chave nova da terapia deve entrar aqui DE PROPÓSITO. O arquivo de cópia da E2-F3-H2 NÃO fica
// no localStorage e não pode usar este prefixo se não for para ser apagado.
export const PREFIXO_TERAPIA = 'minhaRotina:terapia';

// Diz se uma chave do armazenamento é da terapia ('minhaRotina:terapias-x' NÃO é).
export function ehChaveDaTerapia(chave) {
  return typeof chave === 'string'
    && (chave === PREFIXO_TERAPIA || chave.startsWith(PREFIXO_TERAPIA + '-') || chave.startsWith(PREFIXO_TERAPIA + ':'));
}

const LIMITE_BYTES = 2 * 1024 * 1024; // 2 MB

// Só para testes: baixa o número de iterações para a suíte rodar rápido.
// O app NUNCA chama isto; o padrão é 1.200.000, o piso é 300.000 e o teto não muda (D79).
export function definirIteracoesSoParaTestes({ padrao, minimo }) {
  // Trava 1: no navegador (onde existe "document") isto nunca pode rodar.
  if (typeof document !== 'undefined') throw new Error('so para testes');
  // Trava 2: os números precisam ser inteiros positivos, e o mínimo não passa do padrão.
  const inteiroPositivo = (n) => Number.isInteger(n) && n > 0;
  if (!inteiroPositivo(padrao) || !inteiroPositivo(minimo) || minimo > padrao) {
    throw new Error('iteracoes invalidas');
  }
  LIMITES.padrao = padrao;
  LIMITES.minimoPin = minimo;
  LIMITES.minimoCodigo = minimo;
}

// ---------- Erros com mensagens FIXAS ----------
// Nunca repassamos o erro original do navegador (ele poderia carregar trechos do texto).
const MENSAGENS = {
  'segredo-errado': 'PIN ou código incorreto.',
  'cofre-trancado': 'O cofre está trancado.',
  'cofre-inexistente': 'Ainda não existe cofre da terapia.',
  'cofre-ja-existe': 'Já existe um cofre da terapia.',
  'cofre-aberto': 'O cofre está aberto.',
  'cofre-quebrado': 'Os dados da terapia estão ilegíveis e foram preservados.',
  'pin-invalido': 'PIN em formato inválido.',
  'codigo-invalido': 'Código de recuperação em formato inválido.',
  'dados-invalidos': 'Dados da terapia inválidos.',
  'dados-grandes': 'Dados da terapia grandes demais.',
  'conflito-gravacao': 'O cofre mudou durante a operação; tente de novo.',
  'falha-gravar': 'Não foi possível gravar a terapia neste aparelho.',
  'cofre-mudou': 'O cofre mudou em outra aba ou neste aparelho; entre de novo.',
  'cofre-resto': 'Sobrou resto de uma terapia apagada; apague de novo.',
};

export class ErroCofre extends Error {
  constructor(codigo) {
    super(MENSAGENS[codigo] || 'Erro no cofre.');
    this.name = 'ErroCofre';
    this.codigo = codigo;
  }
}

// ---------- Estado em memória ----------
// A chave dos dados (NÃO extraível) só existe aqui enquanto o cofre está aberto.
// Trancar = jogar a referência fora.
// Junto da chave guardamos "de qual envelope" ela é (E2-F2-H6), só em memória:
//   texto      = o texto EXATO do envelope guardado quando abriu (ou quando esta aba gravou por último);
//   fechaduras = as duas fechaduras (PIN e código) em texto. Sal e IV novos a cada troca, então isto
//                funciona como a "identidade" do cofre, sem mudar o formato do arquivo.
// Assim, toda gravação e leitura confere se o disco ainda é o cofre desta aba.
let aberto = null; // { chave, texto, fechaduras }

export function estaAberto() {
  return aberto !== null;
}

export function trancar() {
  aberto = null;
}

// Trancar a aba na hora quando OUTRA aba mudar o cofre (E2-F2-H7, D77).
// O navegador dispara o evento "storage" só nas OUTRAS abas (nunca na que gravou). Reagimos quando:
//   - e.key === null (alguém limpou todo o armazenamento), ou
//   - e.key é a chave do envelope da terapia.
// Qualquer outra chave (o freio, as tarefas...) é ignorada: o freio mudando NÃO tranca.
// Depois conferimos o disco: só se o cofre virou OUTRO (apagado, restaurado, PIN ou código trocado,
// ilegível) esta aba tranca (só joga a chave fora, sem apagar nada) e chama "callback" para a tela
// redesenhar. Se só os dados mudaram com a mesma chave ('dados'), fica como está (D69).
// Devolve uma função que remove o ouvinte. Nada é lido em voz alta nem registrado: só o texto cru
// é comparado, e ele nunca sai daqui.
export function aoMudarPorFora(callback) {
  function ouvinte(e) {
    if (!e || (e.key !== null && e.key !== CHAVE_TERAPIA)) return;
    if (aberto === null) return; // esta aba nem estava aberta: nada a trancar
    if (situacaoDoAberto() !== 'outro') return;
    trancar();
    callback();
  }
  globalThis.addEventListener('storage', ouvinte);
  return () => globalThis.removeEventListener('storage', ouvinte);
}

// "Identidade" de um envelope: as duas fechaduras. Se só os dados mudaram, é igual.
function fechadurasDe(env) {
  return JSON.stringify([env.pin, env.recuperacao]);
}

// Lê o texto como envelope SEM efeitos colaterais (não copia nada). Devolve o envelope ou null.
function envelopeDoTexto(texto) {
  if (typeof texto !== 'string' || texto.length > LIMITE_BYTES) return null;
  try {
    const env = JSON.parse(texto);
    return envelopeValido(env) ? env : null;
  } catch {
    return null;
  }
}

// Compara o que está no disco agora com o cofre que ESTA aba abriu. Síncrona (sem esperar nada).
//  'trancado' = esta aba não está aberta;
//  'igual'    = o disco é exatamente o que a aba conhece;
//  'dados'    = só os dados mudaram (outra aba gravou com a MESMA chave): a chave ainda serve;
//  'outro'    = apagado, restaurado, PIN ou código trocado, ou ilegível: esta aba não vale mais.
function situacaoDoAberto() {
  if (aberto === null) return 'trancado';
  const texto = localStorage.getItem(CHAVE_TERAPIA);
  if (texto === aberto.texto) return 'igual';
  const env = envelopeDoTexto(texto);
  if (env === null) return 'outro';
  return fechadurasDe(env) === aberto.fechaduras ? 'dados' : 'outro';
}

// Para erro 'conflito-gravacao' vindo DEPOIS de uma espera: reclassifica. Se o cofre virou outro,
// tranca e avisa 'cofre-mudou'; se só os dados mudaram, continua aberto e devolve o conflito.
// "sessao" é o objeto aberto de quando a operação começou (se a aba trancou no meio, não mexe).
function tratarConflito(erro, sessao) {
  if (erro && erro.name === 'ErroCofre' && erro.codigo === 'conflito-gravacao'
      && sessao !== null && aberto === sessao && situacaoDoAberto() === 'outro') {
    trancar();
    return new ErroCofre('cofre-mudou');
  }
  return erro;
}

// ---------- Validação estrita do envelope ----------

function objetoSimples(x) {
  return x !== null && typeof x === 'object' && !Array.isArray(x);
}

// Confere que o objeto tem EXATAMENTE estes campos (nem a mais, nem a menos).
function camposExatos(obj, campos) {
  const chaves = Object.keys(obj);
  return chaves.length === campos.length && campos.every((c) => chaves.includes(c));
}

function base64Com(texto, tamanho) {
  const bytes = deBase64(texto);
  return bytes !== null && bytes.length === tamanho;
}

// papel: 'pin' (leva o campo "tipo") ou 'recuperacao' (código, sem "tipo").
export function fechaduraValida(f, papel) {
  const comTipo = papel === 'pin';
  if (!objetoSimples(f)) return false;
  const campos = ['iteracoes', 'sal', 'iv', 'chaveEmbrulhada'];
  if (comTipo) campos.push('tipo');
  if (!camposExatos(f, campos)) return false;
  if (comTipo && f.tipo !== 'pin6' && f.tipo !== 'senha') return false;
  // Cada papel tem o seu piso: a fechadura do PIN leva "tipo"; a do código não.
  const piso = comTipo ? LIMITES.minimoPin : LIMITES.minimoCodigo;
  return (
    Number.isInteger(f.iteracoes) &&
    f.iteracoes >= piso &&
    f.iteracoes <= LIMITES.maximo &&
    base64Com(f.sal, TAM_SAL) &&
    base64Com(f.iv, TAM_IV) &&
    base64Com(f.chaveEmbrulhada, TAM_CHAVE_EMBRULHADA)
  );
}

// Os dois nomes que as outras partes usam (dívida do arquiteto da E2-F3-H2): a fechadura do PIN
// leva o campo "tipo"; a do código de recuperação não.
export const fechaduraDoPinValida = (f) => fechaduraValida(f, 'pin');
export const fechaduraDoCodigoValida = (f) => fechaduraValida(f, 'recuperacao');

// Os dados cifrados ({ iv, texto }) têm a forma certa? (usado também pela cópia da terapia)
export function dadosCifradosValidos(d) {
  if (!objetoSimples(d) || !camposExatos(d, ['iv', 'texto'])) return false;
  const texto = deBase64(d.texto);
  // O texto cifrado tem no mínimo os 16 bytes da etiqueta do GCM.
  return base64Com(d.iv, TAM_IV) && texto !== null && texto.length >= 16;
}

// Devolve true se o envelope tem a forma esperada. Tudo ou nada: um campo ruim recusa tudo.
export function envelopeValido(env) {
  if (!objetoSimples(env)) return false;
  if (!camposExatos(env, ['versao', 'pin', 'recuperacao', 'dados'])) return false;
  if (env.versao !== VERSAO) return false;
  if (!fechaduraDoPinValida(env.pin)) return false;
  if (!fechaduraDoCodigoValida(env.recuperacao)) return false;
  return dadosCifradosValidos(env.dados);
}

// ---------- Ler e gravar o envelope no localStorage ----------

// Devolve o envelope guardado, ou null se nunca houve cofre.
// Se o texto existir mas estiver quebrado: NÃO apaga; copia para a chave própria
// da terapia e avisa com erro 'cofre-quebrado'.
function lerEnvelope() {
  const lido = lerEnvelopeComTexto();
  return lido === null ? null : lido.env;
}

// Igual a lerEnvelope, mas devolve também o texto lido ({ env, texto }): assim a operação usa UMA
// leitura só como base (nunca dois getItem que poderiam divergir).
function lerEnvelopeComTexto() {
  const texto = localStorage.getItem(CHAVE_TERAPIA);
  if (texto === null) return null;
  let env = null;
  if (texto.length <= LIMITE_BYTES) {
    try {
      env = JSON.parse(texto);
    } catch {
      env = null;
    }
  }
  if (env === null || !envelopeValido(env)) {
    try {
      // Só copia se ainda não houver cópia igual (evita regravar à toa).
      if (localStorage.getItem(CHAVE_TERAPIA_QUEBRADA) !== texto) {
        localStorage.setItem(CHAVE_TERAPIA_QUEBRADA, texto);
      }
    } catch {
      // Sem espaço para a cópia: seguimos sem apagar o original.
    }
    throw new ErroCofre('cofre-quebrado');
  }
  return { env, texto };
}

function exigirEnvelopeComTexto() {
  const lido = lerEnvelopeComTexto();
  if (lido === null) throw new ErroCofre('cofre-inexistente');
  return lido;
}

function exigirEnvelope() {
  return exigirEnvelopeComTexto().env;
}

// Existe um cofre guardado? Responde 'nenhum', 'ok' ou 'quebrado'.
// Sem envelope mas com resto (cópia quebrada, recado...), a resposta é 'quebrado'.
// Assim a aba nunca oferece um cofre novo por cima de resto (E2-F3-H3).
// Só o freio não conta como resto (ver restoSemFreio).
export function estadoDoCofre() {
  try {
    if (lerEnvelope() !== null) return 'ok';
    return restoSemFreio().length === 0 ? 'nenhum' : 'quebrado';
  } catch {
    return 'quebrado';
  }
}

// Lista as chaves da terapia que existem no localStorage (as três conhecidas e qualquer
// outra com o prefixo). Só LÊ.
function chavesDaTerapia() {
  const achadas = new Set();
  for (const chave of [CHAVE_TERAPIA, CHAVE_TERAPIA_QUEBRADA, CHAVE_FREIO]) {
    if (localStorage.getItem(chave) !== null) achadas.add(chave);
  }
  // Varre o resto (ex.: um recado) quando o armazenamento permite listar as chaves.
  if (typeof localStorage.key === 'function') {
    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i);
      if (ehChaveDaTerapia(chave)) achadas.add(chave);
    }
  }
  return [...achadas];
}

// O que sobrou da terapia SEM contar o freio. Só o freio (a contagem de erros do código) não é "terapia":
// ele nasce sozinho quando ela erra o código ao restaurar uma cópia em um aparelho sem cofre
// (E2-F3-H2). Contá-lo faria a aba mostrar "cofre quebrado" num aparelho vazio. Qualquer outro resto
// (cópia quebrada, recado...) continua contando.
function restoSemFreio() {
  return chavesDaTerapia().filter((chave) => chave !== CHAVE_FREIO);
}

// ---------- Apagar a terapia deste aparelho (E2-F3-H3) ----------
// ÚNICA porta para apagar. Devolve { ok: true } ou { ok: false, motivo } com motivo FIXO:
//   'aberto' = o cofre está aberto (recusa: ela precisa trancar antes);
//   'falha'  = algum passo falhou ou sobrou resto. É seguro repetir (chave que já sumiu não dá erro).
// Ordem (se algo falhar no meio, o pior é sobrar a cópia ou o freio, nunca um cofre sem freio):
//   1) cópia 'terapia-quebrada'  2) envelope 'terapia'  3) freio 'terapia-freio'
// Cada passo é CONFERIDO por leitura; ao primeiro que falhar, paramos (não seguimos adiante).
// Por fim varre qualquer outra chave com o prefixo e confere que não sobrou nenhuma.
// Nunca mostra, registra nem repassa o erro original.
export function apagarTerapia() {
  if (aberto !== null) return { ok: false, motivo: 'aberto' };
  try {
    for (const chave of [CHAVE_TERAPIA_QUEBRADA, CHAVE_TERAPIA, CHAVE_FREIO]) {
      localStorage.removeItem(chave);
      if (localStorage.getItem(chave) !== null) return { ok: false, motivo: 'falha' };
    }
    for (const chave of chavesDaTerapia()) localStorage.removeItem(chave);
    if (chavesDaTerapia().length > 0) return { ok: false, motivo: 'falha' };
  } catch {
    return { ok: false, motivo: 'falha' };
  }
  return { ok: true };
}

// Grava o envelope novo SÓ se ele abrir (exigência 5).
// "verificar" é uma função que tenta abrir o envelope novo; se ela falhar, nada é gravado.
// "textoBase" é o texto que estava guardado quando a operação COMEÇOU (null = nada).
// Duas operações ao mesmo tempo partem do mesmo texto: a primeira que grava vence, e a
// outra vê que o armazenamento mudou e desiste (senão uma apagaria a mudança da outra).
async function gravarEnvelope(env, verificar, textoBase) {
  if (!envelopeValido(env)) throw new ErroCofre('dados-invalidos');
  const texto = JSON.stringify(env);
  if (texto.length > LIMITE_BYTES) throw new ErroCofre('dados-grandes');
  const chaveVerificada = await verificar(env); // se falhar, o antigo continua intacto
  // Conferência e gravação acontecem no mesmo instante (sem "await" no meio).
  const antigo = localStorage.getItem(CHAVE_TERAPIA);
  if (antigo !== textoBase) throw new ErroCofre('conflito-gravacao');
  try {
    localStorage.setItem(CHAVE_TERAPIA, texto);
    if (localStorage.getItem(CHAVE_TERAPIA) !== texto) throw new Error('divergiu');
  } catch {
    // Falhou na gravação: tenta deixar o antigo como estava.
    try {
      if (antigo === null) localStorage.removeItem(CHAVE_TERAPIA);
      else localStorage.setItem(CHAVE_TERAPIA, antigo);
    } catch {
      // nada mais a fazer
    }
    throw new ErroCofre('falha-gravar');
  }
  // Devolve também o texto gravado: a aba guarda isso como "o que eu sei do disco".
  return { chave: chaveVerificada, texto };
}

// ---------- Conferir segredos ----------

// PIN: 'pin6' = exatamente 6 números; 'senha' = texto de 8 a 128 caracteres.
function pinValido(pin, tipo) {
  if (typeof pin !== 'string') return false;
  if (tipo === 'pin6') return /^[0-9]{6}$/.test(pin);
  if (tipo === 'senha') return pin.length >= 8 && pin.length <= 128;
  return false;
}

// Abre uma fechadura (não extraível) e confirma que a chave serve para os dados.
async function abrirFechadura(env, papel, segredo, extraivel) {
  let chave;
  try {
    chave = await desembrulhar(env[papel], segredo, papel, extraivel);
  } catch {
    throw new ErroCofre('segredo-errado'); // GCM recusou: segredo errado (ou adulterado)
  }
  return chave;
}

// Confirma que a chave abre os dados do envelope.
async function conferirDados(env, chave) {
  try {
    await decifrar(chave, env.dados);
  } catch {
    throw new ErroCofre('cofre-quebrado');
  }
}

// ---------- Operações públicas ----------

// Cria o cofre pela primeira vez. "codigo" vem do gerarCodigo() (recuperacao.js).
// "dados" é o objeto inicial da terapia (pode ser vazio).
// Deixa o cofre ABERTO ao terminar.
export async function criarCofre({ pin, tipo = 'pin6', codigo, dados = {} }) {
  if (lerEnvelope() !== null) throw new ErroCofre('cofre-ja-existe');
  // Resto de uma terapia apagada pela metade (cópia, freio): nunca criar por cima.
  // Aqui NÃO há cofre de verdade, então o recado certo é "sobrou resto", não "já existe".
  if (restoSemFreio().length > 0) throw new ErroCofre('cofre-resto');
  if (!objetoSimples(dados)) throw new ErroCofre('dados-invalidos');
  const codigoNorm = normalizarCodigo(codigo);
  if (!pinValido(pin, tipo)) throw new ErroCofre('pin-invalido');
  if (!codigoValido(codigoNorm)) throw new ErroCofre('codigo-invalido');

  // 1) chave dos dados aleatória (extraível só agora, para ser embrulhada)
  const chaveExtraivel = await criarChaveDados();
  // 2) duas fechaduras, cada uma com sal e IV próprios
  const fechaduraPin = await embrulhar(chaveExtraivel, pin, 'pin', LIMITES.padrao);
  const fechaduraRec = await embrulhar(chaveExtraivel, codigoNorm, 'recuperacao', LIMITES.padrao);
  // 3) dados cifrados com IV novo
  const cifrados = await cifrar(chaveExtraivel, JSON.stringify(dados));
  // (a referência extraível sai de escopo ao fim da função)

  const env = {
    versao: VERSAO,
    pin: { tipo, ...fechaduraPin },
    recuperacao: fechaduraRec,
    dados: cifrados,
  };
  // Só grava se o PIN realmente abrir o envelope novo.
  const gravado = await gravarEnvelope(env, async (e) => {
    const chave = await abrirFechadura(e, 'pin', pin, false);
    await conferirDados(e, chave);
    return chave;
  }, null); // null: ainda não havia nada guardado
  aberto = { chave: gravado.chave, texto: gravado.texto, fechaduras: fechadurasDe(env) };
  // O freio de uma terapia anterior não passa para a nova (A1): sai junto com a criação.
  try { localStorage.removeItem(CHAVE_FREIO); } catch { /* seguimos */ }
}

// Abre o cofre com o PIN. Se errar, lança ErroCofre('segredo-errado') e nada muda.
export async function abrirComPin(pin) {
  const { env, texto } = exigirEnvelopeComTexto();
  const chave = await abrirFechadura(env, 'pin', String(pin), false);
  await conferirDados(env, chave);
  concluirAbertura(env, texto, chave);
}

// Depois da espera da derivação, relê o disco: se mudou enquanto esperávamos (outra aba apagou,
// restaurou ou trocou o PIN), NÃO abre. Sem "await" entre a conferência e o "aberto = ...".
function concluirAbertura(env, texto, chave) {
  if (localStorage.getItem(CHAVE_TERAPIA) !== texto) throw new ErroCofre('cofre-mudou');
  aberto = { chave, texto, fechaduras: fechadurasDe(env) };
}

// Abre o cofre com o código de recuperação.
export async function abrirComCodigo(codigo) {
  const { env, texto } = exigirEnvelopeComTexto();
  const chave = await abrirFechadura(env, 'recuperacao', normalizarCodigo(codigo), false);
  await conferirDados(env, chave);
  concluirAbertura(env, texto, chave);
}

// Cópia da terapia (E2-F3-H2): entrega o envelope guardado, SÓ com a terapia aberta.
// Quem monta o arquivo é copia.js; aqui só garantimos a regra e o estado:
//   trancado -> 'cofre-trancado'; sem cofre -> 'cofre-inexistente'; ilegível -> 'cofre-quebrado'
// (o envelope quebrado NÃO é copiado para o arquivo; só a cópia interna de sempre é preservada).
// Não decifra nada e não devolve chave: o envelope já é só texto embaralhado.
export function lerEnvelopeParaCopia() {
  if (!estaAberto()) throw new ErroCofre('cofre-trancado');
  const situacao = situacaoDoAberto();
  if (situacao === 'outro') { trancar(); throw new ErroCofre('cofre-mudou'); }
  // 'dados': outra aba gravou com a mesma chave; a cópia sai com o texto mais novo, mas esta aba
  // NÃO passa a "conhecer" esse texto (só lerDados faz isso): assim não grava por cima sem ler.
  return exigirEnvelope();
}

// Qual o tipo da fechadura do PIN ('pin6' ou 'senha')? A tela usa isto para saber
// quantos dígitos pedir. Não revela nada secreto.
export function tipoDoPin() {
  return exigirEnvelope().pin.tipo;
}

// Lê os dados da terapia (o cofre precisa estar aberto).
// Se outra aba só gravou dados (mesma chave), lê o texto novo e passa a conhecê-lo.
export async function lerDados() {
  if (!estaAberto()) throw new ErroCofre('cofre-trancado');
  const sessao = aberto;
  if (situacaoDoAberto() === 'outro') { trancar(); throw new ErroCofre('cofre-mudou'); }
  const textoLido = localStorage.getItem(CHAVE_TERAPIA);
  const env = envelopeDoTexto(textoLido);
  if (env === null) { trancar(); throw new ErroCofre('cofre-mudou'); }
  let texto;
  try {
    texto = await decifrar(sessao.chave, env.dados);
  } catch {
    throw new ErroCofre('cofre-quebrado');
  }
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new ErroCofre('cofre-quebrado');
  }
  // Agora esta aba conhece o texto que leu (só se ainda for a mesma sessão).
  if (aberto === sessao) sessao.texto = textoLido;
  return dados;
}

// Grava os dados da terapia (o cofre precisa estar aberto). IV novo a cada gravação.
// A base é o que ESTA aba sabe (aberto.texto), nunca "o que está no disco agora".
export async function gravarDados(dados) {
  if (!estaAberto()) throw new ErroCofre('cofre-trancado');
  if (!objetoSimples(dados)) throw new ErroCofre('dados-invalidos');
  const sessao = aberto;
  const situacao = situacaoDoAberto();
  if (situacao === 'outro') { trancar(); throw new ErroCofre('cofre-mudou'); }
  // Outra aba gravou dados no meio: não sobrescreve em silêncio; quem chama precisa ler de novo com lerDados antes de gravar.
  if (situacao === 'dados') throw new ErroCofre('conflito-gravacao');
  // Duas gravações ao mesmo tempo NESTA aba: a segunda dá conflito na hora. Sem isto, quem chegasse
  // depois de a primeira terminar usaria o texto já atualizado como base e sobrescreveria a primeira
  // em silêncio (corrida que aparecia em ~2% das rodadas de testes/cofre-duas-abas.test.js).
  if (sessao.gravando) throw new ErroCofre('conflito-gravacao');
  const base = sessao.texto; // a base é fixada AGORA, antes de qualquer espera
  const env = envelopeDoTexto(base);
  if (env === null) { trancar(); throw new ErroCofre('cofre-mudou'); }
  sessao.gravando = true;
  try {
    const novo = { ...env, dados: await cifrar(sessao.chave, JSON.stringify(dados)) };
    const gravado = await gravarEnvelope(novo, async (e) => {
      await conferirDados(e, sessao.chave); // confirma que o novo abre antes de trocar
      return sessao.chave;
    }, base);
    if (aberto === sessao) sessao.texto = gravado.texto;
  } catch (erro) {
    throw tratarConflito(erro, sessao);
  } finally {
    sessao.gravando = false;
  }
}

// Troca a fechadura de "papel" por outra com segredo novo, usando uma cópia
// EXTRAÍVEL temporária da chave dos dados (exigência 1). Sal e IV novos.
async function reembrulhar(env, base, chaveExtraivel, papel, segredoNovo, tipo) {
  const nova = await embrulhar(chaveExtraivel, segredoNovo, papel, LIMITES.padrao);
  const fechadura = papel === 'pin' ? { tipo, ...nova } : nova;
  const novoEnv = { ...env, [papel]: fechadura };
  // Só grava se o segredo novo realmente abrir o envelope novo.
  const gravado = await gravarEnvelope(novoEnv, async (e) => {
    const c = await abrirFechadura(e, papel, segredoNovo, false);
    await conferirDados(e, c);
    return c;
  }, base);
  return { chave: gravado.chave, texto: gravado.texto, fechaduras: fechadurasDe(novoEnv) };
}

// Troca o PIN. Exige o PIN atual. Os dados NÃO são recifrados (só a chave é reembrulhada).
export async function trocarPin(pinAtual, pinNovo, tipoNovo = 'pin6') {
  const { env, texto: base } = exigirEnvelopeComTexto(); // UMA leitura: envelope e base juntos
  if (!pinValido(pinNovo, tipoNovo)) throw new ErroCofre('pin-invalido');
  const sessao = aberto;
  try {
    const copia = await abrirFechadura(env, 'pin', String(pinAtual), true);
    adotar(sessao, base, await reembrulhar(env, base, copia, 'pin', pinNovo, tipoNovo));
  } catch (erro) {
    throw tratarConflito(erro, sessao);
  }
}

// Depois de trocar uma fechadura, decide o que esta aba passa a ser:
//  - não estava aberta (sessao nula, ex.: "esqueci o PIN"): abre com o envelope novo;
//  - estava aberta e conhecia o texto de onde partimos: passa a conhecer o novo;
//  - estava aberta mas defasada (outra aba só gravou dados): NÃO adota o texto novo (senão gravaria
//    por cima sem ler); tranca, e ela entra de novo com o PIN;
//  - trancou durante a espera: não reabre.
function adotar(sessao, base, novo) {
  if (sessao === null) { aberto = novo; return; }
  if (aberto !== sessao) return;
  if (sessao.texto === base) aberto = novo;
  else trancar();
}

// Troca o código de recuperação. Exige o PIN atual.
// Atenção (exigência 2): cópias antigas do envelope continuam abrindo com o código
// ANTIGO, porque a chave dos dados é a mesma. Girar a chave dos dados fica para
// a história da cópia/nuvem; a tela deve avisar isso.
export async function trocarCodigo(pinAtual, codigoNovo) {
  const { env, texto: base } = exigirEnvelopeComTexto();
  const codigoNorm = normalizarCodigo(codigoNovo);
  if (!codigoValido(codigoNorm)) throw new ErroCofre('codigo-invalido');
  const sessao = aberto;
  try {
    const copia = await abrirFechadura(env, 'pin', String(pinAtual), true);
    const novo = await reembrulhar(env, base, copia, 'recuperacao', codigoNorm);
    // Se esta aba estava aberta neste mesmo cofre, passa a conhecer o envelope novo
    // (senão ela mesma se trancaria na próxima gravação).
    if (sessao !== null && aberto === sessao) {
      if (sessao.texto === base) {
        sessao.texto = novo.texto;
        sessao.fechaduras = novo.fechaduras;
      } else {
        trancar(); // defasada (outra aba gravou dados): entra de novo com o PIN
      }
    }
  } catch (erro) {
    throw tratarConflito(erro, sessao);
  }
}

// "Esqueci o PIN": abre com o código e cria uma fechadura de PIN nova. Deixa aberto.
export async function redefinirPinComCodigo(codigo, pinNovo, tipoNovo = 'pin6') {
  const { env, texto: base } = exigirEnvelopeComTexto();
  if (!pinValido(pinNovo, tipoNovo)) throw new ErroCofre('pin-invalido');
  const sessao = aberto;
  try {
    const copia = await abrirFechadura(env, 'recuperacao', normalizarCodigo(codigo), true);
    adotar(sessao, base, await reembrulhar(env, base, copia, 'pin', pinNovo, tipoNovo));
  } catch (erro) {
    throw tratarConflito(erro, sessao);
  }
}

// ---------- Restaurar a cópia da terapia (E2-F3-H2, parte 2) ----------

// Passo "testar a abertura": confere que o CÓDIGO abre a cópia (fechadura e dados), SEM gravar nada
// e SEM abrir o cofre (aberto não muda). O freio e a mensagem ficam com quem chama.
// Lança ErroCofre: 'dados-invalidos' (cópia fora do formato), 'codigo-invalido', 'segredo-errado'
// (código errado: o único que conta no freio) ou 'cofre-quebrado' (o código abriu, mas os dados não).
export async function conferirCopiaComCodigo(copia, codigo) {
  if (!copiaValida(copia)) throw new ErroCofre('dados-invalidos');
  const codigoNorm = normalizarCodigo(codigo);
  if (!codigoValido(codigoNorm)) throw new ErroCofre('codigo-invalido');
  const chave = await abrirFechadura(copia, 'recuperacao', codigoNorm, false);
  await conferirDados(copia, chave);
}

// Remove uma chave; se falhar, tenta mais uma vez; se falhar de novo, segue (risco aceito: o apagar limpa).
function removerComUmaRepeticao(chave) {
  try {
    localStorage.removeItem(chave);
  } catch {
    try { localStorage.removeItem(chave); } catch { /* seguimos */ }
  }
}

// ÚNICA porta para restaurar. Troca a terapia deste aparelho (se houver, boa ou quebrada) pela da
// cópia, com PIN novo. Deixa o cofre ABERTO ao terminar (a tela abre a terapia).
// Ordem de segurança:
//  1) tudo é conferido antes de tocar no armazenamento (formato inteiro, PIN novo, código);
//  2) o envelope novo = fechadura do PIN NOVA + fechadura do código e dados DA CÓPIA;
//  3) gravarEnvelope só grava se o PIN novo E o código abrirem o envelope novo; se falhar, o que
//     estava no aparelho continua igual;
//  4) só depois do sucesso removemos a cópia 'terapia-quebrada' e o freio (se o remove falhar,
//     seguimos: o pior é sobrar a cópia quebrada, que o "apagar" limpa).
export async function restaurarCopia(copia, codigo, pinNovo, tipoNovo = 'pin6') {
  if (aberto !== null) throw new ErroCofre('cofre-aberto');
  if (!copiaValida(copia)) throw new ErroCofre('dados-invalidos');
  if (!pinValido(pinNovo, tipoNovo)) throw new ErroCofre('pin-invalido');
  const codigoNorm = normalizarCodigo(codigo);
  if (!codigoValido(codigoNorm)) throw new ErroCofre('codigo-invalido');
  const base = localStorage.getItem(CHAVE_TERAPIA); // o que há agora: envelope bom, quebrado ou nada
  const extraivel = await abrirFechadura(copia, 'recuperacao', codigoNorm, true);
  const fechaduraPin = await embrulhar(extraivel, pinNovo, 'pin', LIMITES.padrao);
  // Campo a campo (nada de "...copia"): só entra o que o envelope tem.
  const env = {
    versao: VERSAO,
    pin: { tipo: tipoNovo, ...fechaduraPin },
    recuperacao: { ...copia.recuperacao },
    dados: { ...copia.dados },
  };
  const gravado = await gravarEnvelope(env, async (e) => {
    const c = await abrirFechadura(e, 'pin', pinNovo, false);
    await conferirDados(e, c);
    // O código da cópia também precisa abrir o envelope novo (ele é a chave de recuperação).
    const porCodigo = await abrirFechadura(e, 'recuperacao', codigoNorm, false);
    await conferirDados(e, porCodigo);
    return c;
  }, base);
  aberto = { chave: gravado.chave, texto: gravado.texto, fechaduras: fechadurasDe(env) };
  // Nenhuma cópia do envelope substituído fica no aparelho (D71): o antigo só viveu na memória.
  // Se o remove falhar, tenta mais uma vez; se falhar de novo, seguimos (o "apagar" limpa).
  for (const k of [CHAVE_TERAPIA_QUEBRADA, CHAVE_FREIO]) removerComUmaRepeticao(k);
}
