// "Restaurar uma cópia da terapia" (E2-F3-H2, parte 2): as REGRAS do fluxo, sem tela.
// A tela (telas/terapia-copia.js) só desenha o passo atual e chama estas funções.
//
// Passos:  arquivo -> lendo -> codigo -> verificando -> (substituir) -> pin -> confirmar -> salvando
//          -> (terapia aberta)      'falha' = não gravou e o que estava no aparelho continua igual
//          'nenhum' = fluxo parado (a tela de origem é quem aparece).
//
// Regras de segurança (docs/backlog.md "Critérios de aceite: E2-F3-H2", docs/terapia-seguranca.md):
//  - NADA muda no aparelho antes da gravação final (cofre.restaurarCopia). Até lá, tudo é só memória;
//  - o arquivo é conferido por inteiro (ler-copia.js) antes de pedir qualquer segredo;
//  - o freio é o MESMO do PIN e do "Esqueci o PIN" (mesma chave, mesmas esperas). Só o erro
//    'segredo-errado' conta. Código fora do formato nem vai ao cofre e não conta. Qualquer outro erro
//    vira mensagem fixa e não conta. Durante a espera o cofre NÃO é chamado, nem com o código certo;
//  - o código é testado com a cópia ANTES de pedir o PIN novo (cofre.conferirCopiaComCodigo: não
//    grava, não abre o cofre). O cofre fica trancado entre os passos;
//  - se já houver terapia no aparelho (boa ou quebrada), há um passo de confirmação da troca;
//  - o arquivo, o código, o PIN novo e a confirmação NUNCA vão a storage, URL, título, console ou
//    variável global. Esconder o app, sair da aba ou 2 min parada (do código em diante) descartam tudo;
//  - o que se escolheu no seletor de arquivos NÃO é guardado: só o objeto já conferido fica na memória.
//
// O cofre e o freio vêm de fora (injetados) para o teste usar o de verdade ou um de mentira.
import { normalizarCodigo, codigoValido } from './recuperacao.js';
import { validarPin as validarPinPadrao, TAMANHO_PIN } from './pin-regras.js';
import { lerArquivoDaCopia } from './ler-copia.js';
import { ehSegredoErrado } from './erro-cofre.js';

// ---------- Textos fixos (todos aqui, num lugar só; sem culpa e sem susto) ----------
export const TEXTOS_RESTAURAR = {
  // Portas
  portaConvite: 'Tenho uma cópia da terapia',
  portaLink: 'Restaurar uma cópia',
  fraseQuebrada: 'Se você tem uma cópia da terapia, dá para trazê-la de volta.',
  // Passo 1: o arquivo
  tituloArquivo: 'Restaurar uma cópia da terapia',
  acolhimento: 'Tudo bem, dá para trazer sua terapia de volta.',
  explicaArquivo:
    'Escolha o arquivo da cópia, chamado minha-terapia-...json. Depois você vai digitar o código de recuperação do papel.',
  copiaAntiga: 'Uma cópia antiga continua abrindo com o código com que foi feita.',
  vaiConferir: 'Você poderá conferir antes de a terapia deste aparelho ser trocada.',
  escolher: 'Escolher o arquivo',
  escolherOutro: 'Escolher outro arquivo',
  voltar: 'Voltar',
  aguarde: 'Aguarde...',
  abrindo: 'Abrindo...',
  // Erros do arquivo (fixos: nunca o nome do arquivo, nunca um trecho dele)
  erroNaoCopia: 'Este arquivo não é uma cópia da terapia. Escolha um arquivo chamado minha-terapia-...json.',
  erroIlegivel: 'Não consegui ler esta cópia. Sua terapia continua como estava. Tente outra cópia.',
  erroGrande: 'Este arquivo é grande demais para ser uma cópia da terapia. Sua terapia continua como estava. Escolha outra cópia.',
  // Passo 2: o código
  tituloCodigo: 'Digite o código de recuperação',
  arquivoConferido: 'Arquivo conferido.',
  acolhimentoCodigo: 'Agora digite o código de recuperação que você anotou no papel.',
  rotuloCodigo: 'Código de recuperação',
  ajudaCodigo:
    'O código tem 24 caracteres (letras e números). Pode digitar com ou sem espaços e hífens, em maiúsculas ou minúsculas. As letras ficam escondidas enquanto você digita.',
  avisoPapel: 'Quem tem o código e o arquivo abre a terapia. Guarde os dois em lugares diferentes.',
  continuar: 'Continuar',
  incorreto: 'Esse código não confere. Confira o papel e tente de novo.',
  inesperado: 'Não foi possível conferir agora. Tente de novo.',
  // Passo 3: trocar a terapia que já existe
  tituloSubstituir: 'Trocar a terapia deste aparelho?',
  avisoSubstituir: (data) =>
    `Isto troca a terapia que está neste aparelho pela da cópia de ${data}. O que foi escrito depois dessa data e não está na cópia some. Não dá para desfazer.`,
  apoioSubstituir: 'Seu PIN de agora deixa de abrir. Você vai criar um PIN novo no próximo passo.',
  apoioSubstituirQuebrada:
    'A terapia guardada aqui não abre. A cópia de segurança que o app guarda dela só é apagada depois que tudo der certo.',
  cancelar: 'Cancelar',
  trocar: 'Trocar pela cópia',
  // Passos 4 e 5: PIN novo
  tituloPinNovo: 'Escolha um PIN novo',
  codigoConferido: 'Código conferido. Agora escolha um PIN novo.',
  apoioPinNovo:
    'Este PIN vai abrir a terapia da cópia neste aparelho. Use 6 números que você lembre, mas que outra pessoa não adivinhe.',
  rotuloPinNovo: 'PIN novo de 6 números',
  tituloConfirmar: 'Digite o PIN novo de novo',
  apoioConfirmar: 'Só para ter certeza.',
  rotuloConfirmar: 'Repita o PIN novo',
  restaurar: 'Restaurar a terapia',
  // Falha ao gravar (título próprio, E2-F2-H4: antes reaproveitava o da tela de confirmar o PIN)
  tituloFalha: 'Não foi possível restaurar a cópia',
  falha: 'Não consegui guardar a terapia. O que estava no aparelho continua como estava. Libere espaço e tente de novo.',
  tentarDeNovo: 'Tentar de novo',
  // Sucesso (faixa na terapia aberta) e variação "escondeu o app"
  sucesso: (data) => `Terapia restaurada da cópia de ${data}.`,
  sucessoApoio1: 'Seu PIN novo já vale. Vale o código de recuperação desta cópia.',
  sucessoApoio2: 'Se você trocou de código depois dessa cópia, guarde o papel certo.',
  // Dica da `seguranca` (D64): a troca de código em si é a história E2-F7-H1.
  sucessoApoio3: 'Se o código de recuperação vazou, apague as cópias antigas que você guardou.',
  sucessoEscondeu: 'Terapia restaurada. Entre com o PIN novo.',
};

// Parada do código em diante: depois disso tudo é descartado (decisão do `seguranca`, como no Esqueci).
export const TEMPO_PARADA_COPIA_MS = 2 * 60 * 1000;
export const MAXIMO_DIGITADO_CODIGO_COPIA = 40;

// "cofre" precisa ter: estaAberto, estadoDoCofre, conferirCopiaComCodigo, restaurarCopia, trancar.
// "freio" (freio.js): podeTentar, aoErrar. Obrigatório (é o freio compartilhado com o PIN).
// "aoGravar({ escondeu, dia })": avisa quem abre a terapia (entrada.aposRestaurar) DEPOIS de gravar.
// "aoExpirar": a tela volta à origem (tudo já foi descartado). "lerArquivo" e "relogio": só os testes mudam.
export function criarFluxoCopia({
  cofre, freio, validarPin = validarPinPadrao, aoGravar = () => {}, aoExpirar = () => {},
  lerArquivo = lerArquivoDaCopia, relogio = {},
}) {
  const agendar = relogio.agendar || ((f, ms) => { const id = setTimeout(f, ms); if (id && id.unref) id.unref(); return id; });
  const cancelarRelogio = relogio.cancelar || ((id) => clearTimeout(id));
  let cronometro = null;

  let passo = 'nenhum';
  let copia = null;           // o objeto da cópia JÁ conferido (só texto embaralhado); só na memória
  let codigo = '';            // o código já conferido (normalizado); só na memória
  let pinNovo = '';           // o PIN novo escolhido; só na memória
  let erroArquivo = null;     // 'nao-copia' | 'ilegivel' | 'grande' (recado para a tela do arquivo)
  let substituindo = null;    // 'ok' | 'quebrado' | null: havia terapia no aparelho ao conferir o código
  let confirmou = false;      // ela confirmou a troca
  let escondeuNoMeio = false; // o app foi escondido enquanto conferia ou gravava
  // "Geração": muda toda vez que o fluxo zera. Uma leitura de arquivo que termina depois disso é velha
  // e é jogada fora, mesmo que o fluxo já tenha voltado ao passo 'lendo' com outro arquivo.
  let geracao = 0;

  const ocupado = () => passo === 'lendo' || passo === 'verificando' || passo === 'salvando';
  // Do código em diante há segredo na memória: só aí vale a parada de 2 minutos.
  const esperaParada = () => ['codigo', 'substituir', 'pin', 'confirmar', 'falha'].includes(passo);
  function pararCronometro() { if (cronometro !== null) { cancelarRelogio(cronometro); cronometro = null; } }
  function ajustarCronometro() {
    pararCronometro();
    if (esperaParada()) cronometro = agendar(vencer, TEMPO_PARADA_COPIA_MS);
  }
  function vencer() {
    cronometro = null;
    if (ocupado()) { escondeuNoMeio = true; return; }
    if (!esperaParada()) return;
    zerar();
    aoExpirar();
  }
  function irPara(novo) { passo = novo; ajustarCronometro(); }

  // Esquece tudo e para o fluxo (a tela volta à origem).
  function zerar() {
    copia = null; codigo = ''; pinNovo = ''; erroArquivo = null; substituindo = null;
    confirmou = false; escondeuNoMeio = false;
    geracao += 1;
    irPara('nenhum');
  }

  function barradoPeloFreio() {
    const vez = freio.podeTentar();
    return vez.ok ? null : { ok: false, motivo: 'espera', segundos: vez.segundos };
  }

  // Última etapa (e "Tentar de novo"): grava de verdade. Só aqui o aparelho muda.
  async function gravar() {
    const barrado = barradoPeloFreio();
    if (barrado) { zerar(); return barrado; } // outra aba pôs a espera: descarta tudo
    // Apareceu terapia neste aparelho DEPOIS de ela passar pelo passo "sem terapia aqui"
    // (outra aba): nunca troca sem confirmar, volta ao passo da confirmação.
    if (!confirmou) {
      const estado = cofre.estadoDoCofre();
      if (estado !== 'nenhum') {
        substituindo = estado === 'quebrado' ? 'quebrado' : 'ok';
        pinNovo = '';
        irPara('substituir');
        return { ok: false, motivo: 'substituir' };
      }
    }
    irPara('salvando');
    try {
      await cofre.restaurarCopia(copia, codigo, pinNovo, 'pin6');
    } catch (erro) {
      try { cofre.trancar(); } catch { /* nada a fazer */ }
      // O código deixou de conferir: conta no freio e volta ao passo do código.
      if (ehSegredoErrado(erro)) {
        freio.aoErrar();
        const escondeu = escondeuNoMeio;
        if (escondeu) { zerar(); return { ok: false, motivo: 'escondido' }; }
        codigo = ''; pinNovo = ''; confirmou = false;
        irPara('codigo');
        return { ok: false, motivo: 'incorreto' };
      }
      // Outra aba criou ou mudou a terapia durante a espera: nada foi trocado. Volta ao passo da
      // confirmação para ela ver o que há agora antes de confirmar de novo (nunca troca às cegas).
      if (erro && erro.codigo === 'conflito-gravacao' && !escondeuNoMeio) {
        const estado = cofre.estadoDoCofre();
        if (estado !== 'nenhum') {
          confirmou = false;
          substituindo = estado === 'quebrado' ? 'quebrado' : 'ok';
          pinNovo = '';
          irPara('substituir');
          return { ok: false, motivo: 'substituir' };
        }
      }
      // Qualquer outra falha: nada ficou pela metade e o erro original nunca sai daqui.
      if (escondeuNoMeio) { zerar(); return { ok: false, motivo: 'escondido' }; }
      irPara('falha');
      return { ok: false, motivo: 'falha' };
    }
    const escondeu = escondeuNoMeio;
    const dia = copia.dia;
    zerar();
    // O cofre já gravou. Se avisar a entrada lançar erro, não dizemos "falha" (mentiria):
    // trancamos e pedimos para entrar com o PIN novo.
    try {
      const retorno = aoGravar({ escondeu, dia });
      // A entrada pode dizer { ok: false } (não conseguiu abrir): a restauração gravou de verdade,
      // então é o mesmo caso: tranca e pede o PIN novo. Só ok === false conta (undefined é normal).
      if (retorno && retorno.ok === false) {
        try { cofre.trancar(); } catch { /* nada a fazer */ }
        return { ok: true, escondeu: true, dia };
      }
    } catch {
      try { cofre.trancar(); } catch { /* nada a fazer */ }
      return { ok: true, escondeu: true, dia };
    }
    return { ok: true, escondeu, dia };
  }

  return {
    obterPasso: () => passo,
    estaAtivo: () => passo !== 'nenhum',
    estaOcupado: ocupado,
    // Recado do arquivo recusado (para a tela do passo 1); some quando ela escolhe outro.
    obterErroArquivo: () => erroArquivo,
    // 'ok' | 'quebrado' | null: a tela da confirmação escolhe o texto por isso.
    obterSubstituindo: () => substituindo,
    // Já havia terapia no aparelho ao abrir o fluxo? (a tela do arquivo mostra a linha "poderá conferir")
    haTerapiaAqui: () => cofre.estadoDoCofre() !== 'nenhum',
    // Só a data da cópia já conferida (AAAA-MM-DD), para a tela mostrar "cópia de DD/MM/AAAA".
    obterDia: () => (copia ? copia.dia : null),
    // Toque ou tecla na tela: reinicia a contagem da parada.
    tocou() { if (esperaParada()) ajustarCronometro(); },

    // Porta de entrada: só com o cofre FECHADO (nunca com a terapia aberta).
    iniciar() {
      if (passo !== 'nenhum') return { ok: false, motivo: 'ocupado' };
      if (cofre.estaAberto()) return { ok: false, motivo: 'aberto' };
      erroArquivo = null;
      irPara('arquivo');
      return { ok: true };
    },

    // Passo 1: o arquivo escolhido. Devolve { ok: true } ou { ok: false, motivo }:
    //   'nao-copia' | 'ilegivel' | 'grande' (fica no passo 1, com o recado) | 'passo' | 'ocupado'
    //   'cancelado' (saiu do fluxo enquanto lia: o resultado é jogado fora)
    async escolherArquivo(arquivo) {
      if (ocupado()) return { ok: false, motivo: 'ocupado' };
      if (passo !== 'arquivo') return { ok: false, motivo: 'passo' };
      erroArquivo = null;
      irPara('lendo');
      const minha = geracao;
      const r = await lerArquivo(arquivo); // devolve só { ok, copia } ou { ok:false, motivo } fixo
      if (passo !== 'lendo' || minha !== geracao) return { ok: false, motivo: 'cancelado' };
      if (!r || r.ok !== true) {
        erroArquivo = r && ['nao-copia', 'ilegivel', 'grande'].includes(r.motivo) ? r.motivo : 'ilegivel';
        irPara('arquivo');
        return { ok: false, motivo: erroArquivo };
      }
      copia = r.copia;
      irPara('codigo');
      return { ok: true };
    },

    // Passo 2: o código. Devolve { ok: true, substituir: boolean } ou { ok: false, motivo }:
    //   'ocupado' | 'passo' | 'espera' (com "segundos") | 'incorreto' | 'inesperado'
    //   'ilegivel' (o código abriu, mas a cópia não: volta ao passo 1 com o recado) | 'escondido'
    async conferirCodigo(texto) {
      if (ocupado()) return { ok: false, motivo: 'ocupado' };
      if (passo !== 'codigo') return { ok: false, motivo: 'passo' };
      const barrado = barradoPeloFreio();
      if (barrado) return barrado;
      const normalizado = typeof texto === 'string' ? normalizarCodigo(texto) : '';
      // Forma errada: nem vai ao cofre e não conta no freio (nada foi testado).
      if (!codigoValido(normalizado)) return { ok: false, motivo: 'incorreto' };

      irPara('verificando');
      try {
        await cofre.conferirCopiaComCodigo(copia, normalizado); // não grava, não abre o cofre
      } catch (erro) {
        const escondeu = escondeuNoMeio;
        escondeuNoMeio = false;
        if (escondeu) { zerar(); return { ok: false, motivo: 'escondido' }; }
        if (ehSegredoErrado(erro)) {
          freio.aoErrar();
          irPara('codigo');
          return { ok: false, motivo: 'incorreto' };
        }
        if (erro && erro.name === 'ErroCofre' && (erro.codigo === 'cofre-quebrado' || erro.codigo === 'dados-invalidos')) {
          copia = null;
          erroArquivo = 'ilegivel';
          irPara('arquivo');
          return { ok: false, motivo: 'ilegivel' };
        }
        irPara('codigo');
        return { ok: false, motivo: 'inesperado' };
      }
      if (escondeuNoMeio) { zerar(); return { ok: false, motivo: 'escondido' }; }
      codigo = normalizado;
      const estado = cofre.estadoDoCofre();
      confirmou = false;
      if (estado === 'nenhum') {
        substituindo = null;
        irPara('pin');
        return { ok: true, substituir: false };
      }
      substituindo = estado === 'quebrado' ? 'quebrado' : 'ok';
      irPara('substituir');
      return { ok: true, substituir: true };
    },

    // Passo 3: "Trocar pela cópia".
    confirmarSubstituicao() {
      if (passo !== 'substituir') return { ok: false, motivo: 'passo' };
      confirmou = true;
      irPara('pin');
      return { ok: true };
    },

    // Passo 4: PIN novo (mesma regra da criação). Devolve { ok } ou { ok:false, motivo }
    // com motivo 'tamanho' | 'nao-numerico' | 'obvio' | 'passo'.
    enviarPin(texto) {
      if (passo !== 'pin') return { ok: false, motivo: 'passo' };
      const r = validarPin(typeof texto === 'string' ? texto : '');
      if (!r.ok) return { ok: false, motivo: r.motivo };
      pinNovo = texto;
      irPara('confirmar');
      return { ok: true };
    },

    // Passo 5: repetir o PIN novo e gravar. Devolve { ok: true, escondeu, dia } ou { ok: false, motivo }:
    //   'diferentes' (fica no passo) | 'espera' | 'incorreto' | 'substituir' | 'falha' | 'escondido' | 'ocupado' | 'passo'
    async enviarConfirmacao(texto) {
      if (ocupado()) return { ok: false, motivo: 'ocupado' };
      if (passo !== 'confirmar') return { ok: false, motivo: 'passo' };
      if (typeof texto !== 'string' || texto.length !== TAMANHO_PIN || texto !== pinNovo) {
        return { ok: false, motivo: 'diferentes' };
      }
      return gravar();
    },

    // Depois de uma falha: repete a gravação com o que ainda está na memória.
    async tentarDeNovo() {
      if (ocupado()) return { ok: false, motivo: 'ocupado' };
      if (passo !== 'falha') return { ok: false, motivo: 'passo' };
      return gravar();
    },

    // Voltar (botão do cabeçalho) recua UM passo. Devolve o passo novo, 'origem' ou null (não dá agora).
    //   confirmar -> pin -> codigo (o código sai da memória) -> arquivo (o arquivo sai) -> origem
    //   substituir -> codigo ; falha -> origem
    voltar() {
      if (ocupado()) return null;
      switch (passo) {
        case 'confirmar': pinNovo = ''; irPara('pin'); return 'pin';
        case 'pin':
        case 'substituir': codigo = ''; pinNovo = ''; confirmou = false; substituindo = null; irPara('codigo'); return 'codigo';
        case 'codigo': copia = null; codigo = ''; erroArquivo = null; irPara('arquivo'); return 'arquivo';
        case 'arquivo':
        case 'falha': zerar(); return 'origem';
        default: return null;
      }
    },

    // "Cancelar" (passo 3), Esc e Voltar do Android nele: descarta tudo e volta à origem.
    // Devolve false durante "Aguarde...".
    cancelar() {
      if (passo === 'nenhum' || ocupado()) return false;
      zerar();
      return true;
    },

    // Esconder o app ou trocar de aba. No passo do arquivo não há segredo (e o seletor de arquivos do
    // celular pode esconder o app): nada é descartado. Do código em diante, descarta tudo.
    // Devolve 'ocupado' (conferindo ou gravando: termina e depois descarta), 'ignorou' ou 'descartou'.
    aoEsconder() {
      if (ocupado() && passo !== 'lendo') { escondeuNoMeio = true; return 'ocupado'; }
      if (passo === 'nenhum' || passo === 'arquivo' || passo === 'lendo') return 'ignorou';
      zerar();
      return 'descartou';
    },

    // Sair da aba Terapia: descarta tudo (menos conferindo ou gravando, que terminam e descartam).
    sair() {
      if (passo === 'nenhum') return 'ignorou';
      if (passo === 'verificando' || passo === 'salvando') { escondeuNoMeio = true; return 'ocupado'; }
      zerar();
      return 'descartou';
    },
  };
}
