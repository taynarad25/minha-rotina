// Telas de "Esqueci o PIN: entrar com o código de recuperação e criar um PIN novo" (E2-F2-H3):
// código, espera, PIN novo, repetir o PIN novo e falha. O sucesso é a terapia aberta com uma faixa
// (desenhada em terapia-entrar.js). As REGRAS moram em terapia/fluxo-esqueci.js (sem tela).
//
// Regras desta tela:
//  - o código e o PIN novo só existem nos campos e passam direto ao fluxo; nunca vão a storage,
//    URL, título nem console. Ao trocar de passo ou sair, os nós saem do DOM (campos limpos);
//  - o campo do código é type="password" (letras escondidas), sem <form>, sem "name", sem botão de
//    copiar, colar especial ou mostrar;
//  - todo texto entra com textContent (via terapia-ui.js) e vem de TEXTOS_ESQUECI / MENSAGENS_PIN;
//  - qualquer erro mostra uma mensagem FIXA (nunca o erro do cofre);
//  - estas telas ficam sem barra de abas (terapia.js cuida disso, como no apagar).
import { TEXTOS_ESQUECI, MAXIMO_DIGITADO_CODIGO } from '../terapia/fluxo-esqueci.js';
import { textoTentativas } from '../terapia/fluxo-entrar.js';
import { MENSAGENS_PIN, TAMANHO_PIN } from '../terapia/pin-regras.js';
import { criarIcone } from './icone.js';
import {
  el, botao, criarTitulo, criarVoltar, criarRegiaoAviso, criarCampoPin, criarLinkApagar,
  ICONE_AVISO, ICONE_CHECK, MS_ABRINDO,
} from './terapia-ui.js';

// "esqueci" é o fluxo (fluxo-esqueci.js); "entrada" é o fluxo-entrar.js (estado 'esqueci' e freio).
// "criarEspera" vem de terapia-entrar.js (a mesma caixa de contagem da tela do PIN).
// "irParaPin()" volta à tela do PIN; "redesenhar(focar)" pede à terapia.js o estado atual.
export function criarTelasEsqueci({ secao, entrada, esqueci, apagar, criarEspera, redesenhar }) {
  // Recado de UMA vez só para a próxima tela: 'incorreto' | 'inesperado' (nunca o erro do cofre).
  let recado = null;

  // Volta um passo (botão, Esc, gesto). A terapia.js usa a mesma função.
  function voltarUmPasso() {
    const r = esqueci.voltar();
    if (r === null) return; // conferindo ou gravando: não faz nada
    if (r === 'origem') entrada.voltarDoEsqueci();
    redesenhar(true);
  }

  // Preenche a região um instante DEPOIS de ela estar na tela (assim o leitor de tela anuncia).
  function mostrarDepois(regiao, texto, opcoes) {
    setTimeout(() => { if (regiao.isConnected) regiao.mostrar(texto, opcoes); }, 100);
  }

  // Botão com "Aguarde..." e, passando de ~1 s, "Abrindo..." (D52). Devolve a função que para o relógio.
  function aguardar(botaoPrincipal) {
    botaoPrincipal.textContent = TEXTOS_ESQUECI.aguarde;
    const relogio = setTimeout(() => { botaoPrincipal.textContent = TEXTOS_ESQUECI.abrindo; }, MS_ABRINDO);
    return () => clearTimeout(relogio);
  }

  // O que fazer com o resultado de uma gravação do PIN novo (confirmar ou tentar de novo).
  function tratarGravacao(r) {
    if (r.motivo === 'ocupado') return;
    if (r.ok) { redesenhar(true); return; } // a terapia abriu (ou trancou, se escondeu)
    if (r.motivo === 'incorreto') recado = 'incorreto'; // o código deixou de conferir (conta no freio)
    if (r.motivo === 'escondido') entrada.voltarDoEsqueci();
    redesenhar(true); // 'espera' mostra a espera; 'falha' mostra a tela de falha
  }

  // Tela de espera e linha de "apagar": pedaço comum das telas do código.
  function criarBlocoApagar() {
    const bloco = el('div', 'bloco-apagar-esqueci');
    const frase = el('p', 'texto-apoio', TEXTOS_ESQUECI.ofertaApagar);
    const link = criarLinkApagar(() => { apagar.iniciar(); redesenhar(true); });
    bloco.append(frase, link);
    bloco.link = link;
    return bloco;
  }

  // ---------- Passo 1: o código ----------
  function desenharCodigo() {
    const aviso = recado; // consumido: aparece só nesta tela
    recado = null;
    const espera = entrada.verEspera();
    const esperando = !espera.ok;
    const ocupado = esqueci.estaOcupado();

    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_ESQUECI.titulo);
    const regiao = criarRegiaoAviso('aviso-esqueci');
    const texto = el('p', 'texto-grande', TEXTOS_ESQUECI.acolhimento);

    // Rótulo real, campo com letras escondidas e ajuda ligada por aria-describedby.
    const bloco = el('div', 'campo');
    const rotulo = el('label', '', TEXTOS_ESQUECI.rotuloCodigo);
    rotulo.htmlFor = 'codigo-esqueci';
    const campo = document.createElement('input');
    campo.id = 'codigo-esqueci';
    campo.type = 'password'; // letras escondidas; o teclado não aprende a palavra
    campo.className = 'entrada-codigo';
    campo.maxLength = MAXIMO_DIGITADO_CODIGO;
    campo.setAttribute('autocomplete', 'off');
    campo.setAttribute('autocorrect', 'off');
    campo.setAttribute('autocapitalize', 'off');
    campo.spellcheck = false;
    // Sem <form>, sem "name" e sem campo de usuário.
    const ajuda = el('p', 'texto-apoio', TEXTOS_ESQUECI.ajudaCodigo);
    ajuda.id = 'ajuda-esqueci';
    const papel = el('div', 'aviso-pin');
    papel.id = 'aviso-papel-esqueci';
    papel.append(criarIcone(ICONE_AVISO, 'icone'), el('span', '', TEXTOS_ESQUECI.avisoPapel));
    campo.setAttribute('aria-describedby', 'ajuda-esqueci aviso-papel-esqueci aviso-esqueci');
    bloco.append(rotulo, campo, ajuda);

    const continuar = botao(TEXTOS_ESQUECI.continuar, 'botao-salvar botao-largo');
    continuar.setAttribute('aria-live', 'polite'); // lê "Aguarde..." e "Abrindo..."
    const voltar = botao(TEXTOS_ESQUECI.voltar, 'botao-secundario botao-largo');
    voltar.addEventListener('click', voltarUmPasso);
    const apagarBloco = criarBlocoApagar();

    // Tudo desliga durante "Aguarde..."; na espera só "Voltar" e "Apagar e recomeçar" ficam ligados.
    function ligar(ligado) {
      campo.disabled = !ligado;
      continuar.disabled = !ligado;
      voltar.disabled = !ligado;
      topo.disabled = !ligado;
      apagarBloco.link.disabled = !ligado;
    }

    async function enviar() {
      if (esqueci.estaOcupado()) return; // clique duplo, Enter repetido: ignora
      ligar(false);
      const parar = aguardar(continuar);
      regiao.mostrar('');
      // O código sai do campo direto para o fluxo e não é guardado em lugar nenhum.
      const r = await esqueci.conferirCodigo(campo.value);
      parar();
      campo.value = ''; // certo ou errado, o campo termina vazio
      if (r.motivo === 'ocupado' || r.motivo === 'passo') return;
      if (r.motivo === 'escondido') { entrada.voltarDoEsqueci(); redesenhar(false); return; }
      if (r.motivo === 'incorreto') recado = 'incorreto';
      if (r.motivo === 'inesperado') recado = 'inesperado';
      redesenhar(true); // ok: passo do PIN novo; 'espera': tela de espera; erros: mesma tela com aviso
    }
    continuar.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
    campo.addEventListener('input', () => campo.classList.remove('com-erro')); // a borda de erro some na próxima tecla

    // Aviso fixo do último erro (e, se for o caso, quantas tentativas faltam).
    if (aviso === 'incorreto' && !esperando) {
      const faltam = entrada.tentativasRestantes();
      mostrarDepois(regiao, TEXTOS_ESQUECI.incorreto, faltam ? { apoio: textoTentativas(faltam) } : {});
      campo.classList.add('com-erro');
    } else if (aviso === 'inesperado' && !esperando) {
      mostrarDepois(regiao, TEXTOS_ESQUECI.inesperado);
    }

    if (esperando) {
      const painel = criarEspera();
      ligar(false);
      voltar.disabled = false; // "Voltar" e "Apagar e recomeçar" continuam ligados na espera
      topo.disabled = false;
      apagarBloco.link.disabled = false;
      secao.append(topo, h1, regiao, painel.caixa, painel.anuncio, texto, bloco, papel, continuar, voltar, apagarBloco);
      painel.iniciar(espera.segundos, () => { ligar(true); campo.focus(); });
      return h1; // o campo está desligado: o foco vai ao título
    }
    if (ocupado) {
      // A tela foi redesenhada enquanto conferia (ex.: escondeu o app): tudo desligado.
      ligar(false);
      continuar.textContent = TEXTOS_ESQUECI.aguarde;
    }
    secao.append(topo, h1, regiao, texto, bloco, papel, continuar, voltar, apagarBloco);
    return campo.disabled ? h1 : campo;
  }

  // ---------- Passos 2 e 3: PIN novo e repetir ----------
  function desenharPin(confirmar) {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(confirmar ? TEXTOS_ESQUECI.tituloConfirmar : TEXTOS_ESQUECI.tituloPinNovo);
    const regiaoOk = criarRegiaoAviso('aviso-codigo-ok');
    if (!confirmar) mostrarDepois(regiaoOk, TEXTOS_ESQUECI.codigoConferido, { icone: ICONE_CHECK, classe: 'aviso-feito' });
    const apoio = el('p', 'texto-apoio', confirmar ? TEXTOS_ESQUECI.apoioConfirmar : TEXTOS_ESQUECI.apoioPinNovo);
    const regiao = criarRegiaoAviso(confirmar ? 'aviso-esqueci-confirmar' : 'aviso-esqueci-pin');
    const bloco = criarCampoPin(
      confirmar ? TEXTOS_ESQUECI.rotuloConfirmar : TEXTOS_ESQUECI.rotuloPinNovo,
      confirmar ? 'pin-esqueci-confirmar' : 'pin-esqueci-novo',
      regiao,
    );
    const campo = bloco.campo;
    const principal = botao(confirmar ? TEXTOS_ESQUECI.criarPin : TEXTOS_ESQUECI.continuar, 'botao-salvar botao-largo');
    principal.setAttribute('aria-live', 'polite');
    const ocupado = esqueci.estaOcupado();

    function ligar(ligado) {
      campo.disabled = !ligado;
      principal.disabled = !ligado;
      topo.disabled = !ligado;
    }

    async function enviar() {
      if (esqueci.estaOcupado()) return;
      if (campo.value.length !== TAMANHO_PIN) {
        regiao.mostrar(MENSAGENS_PIN.tamanho);
        campo.focus();
        return;
      }
      if (!confirmar) {
        const r = esqueci.enviarPin(campo.value);
        if (r.ok) { redesenhar(true); return; }
        regiao.mostrar(MENSAGENS_PIN[r.motivo]);
        campo.limpar(); // PIN fácil: limpa e o foco volta ao campo
        campo.focus();
        return;
      }
      ligar(false);
      const parar = aguardar(principal);
      regiao.mostrar('');
      const r = await esqueci.enviarConfirmacao(campo.value); // grava; o cofre só abre depois
      parar();
      campo.limpar();
      if (r.motivo === 'diferentes') {
        ligar(true);
        principal.textContent = TEXTOS_ESQUECI.criarPin;
        regiao.mostrar(MENSAGENS_PIN.diferentes);
        campo.focus();
        return;
      }
      tratarGravacao(r);
    }
    principal.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });

    secao.append(topo, h1, ...(confirmar ? [] : [regiaoOk]), apoio, bloco, regiao, principal);
    if (ocupado) { ligar(false); principal.textContent = TEXTOS_ESQUECI.aguarde; return h1; }
    return campo;
  }

  // ---------- Falha ao gravar o PIN novo ----------
  function desenharFalha() {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_ESQUECI.tituloConfirmar);
    const regiao = criarRegiaoAviso('aviso-esqueci-falha');
    regiao.tabIndex = -1; // recebe o foco para o leitor de tela ler
    mostrarDepois(regiao, TEXTOS_ESQUECI.falha, { forte: true });
    const tentar = botao(TEXTOS_ESQUECI.tentarDeNovo, 'botao-salvar botao-largo');
    tentar.setAttribute('aria-live', 'polite');
    const voltar = botao(TEXTOS_ESQUECI.voltar, 'botao-secundario botao-largo');
    voltar.addEventListener('click', voltarUmPasso);
    tentar.addEventListener('click', async () => {
      if (esqueci.estaOcupado()) return;
      tentar.disabled = true;
      voltar.disabled = true;
      topo.disabled = true;
      const parar = aguardar(tentar);
      const r = await esqueci.tentarDeNovo();
      parar();
      tratarGravacao(r);
    });
    secao.append(topo, h1, regiao, tentar, voltar);
    return regiao;
  }

  // Escolhe o passo atual do fluxo. Devolve o elemento que recebe o foco.
  function desenhar() {
    const passo = esqueci.obterPasso();
    if (passo === 'pin') return desenharPin(false);
    if (passo === 'confirmar' || passo === 'salvando') return desenharPin(true);
    if (passo === 'falha') return desenharFalha();
    return desenharCodigo(); // 'codigo' e 'verificando'
  }

  return { desenhar, voltarUmPasso };
}
