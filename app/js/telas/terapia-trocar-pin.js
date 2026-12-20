// Telas de "Trocar o PIN" com a terapia aberta (E2-F2-H4): PIN atual (com a espera), PIN novo,
// repetir o PIN novo ("Aguarde...") e falha. O sucesso é a terapia aberta com uma faixa
// (desenhada em terapia-entrar.js). As REGRAS moram em terapia/fluxo-trocar-pin.js (sem tela).
//
// Regras desta tela:
//  - o PIN atual, o novo e a confirmação só existem nos campos e passam direto ao fluxo; nunca vão
//    a storage, URL, título nem console. Ao trocar de passo ou sair, os nós saem do DOM (campos limpos);
//  - todo texto entra com textContent (via terapia-ui.js) e vem de TEXTOS_TROCAR_PIN / MENSAGENS_PIN;
//  - qualquer erro mostra uma mensagem FIXA (nunca o erro do cofre);
//  - estas telas ficam sem barra de abas (terapia.js cuida disso) e usam a MESMA guarda do botão
//    Voltar do Android que os outros fluxos (terapia.js liga uma vez só; aqui nada liga nem desliga).
import { TEXTOS_TROCAR_PIN } from '../terapia/fluxo-trocar-pin.js';
import { textoTentativas } from '../terapia/fluxo-entrar.js';
import { MENSAGENS_PIN } from '../terapia/pin-regras.js';
import {
  el, botao, criarTitulo, criarVoltar, criarRegiaoAviso, criarCampoPin, MS_ABRINDO,
} from './terapia-ui.js';

// "trocar" é o fluxo (fluxo-trocar-pin.js); "entrada" é o fluxo-entrar.js (freio e tela do PIN).
// "criarEspera" vem de terapia-entrar.js (a mesma caixa de contagem da tela do PIN).
// "redesenhar(focar)" pede à terapia.js o estado atual. "focarBotaoTrocar()" pede que, ao voltar à
// terapia aberta, o foco fique no botão "Trocar o PIN".
export function criarTelasTrocarPin({ secao, entrada, trocar, criarEspera, redesenhar, focarBotaoTrocar }) {
  // Recado de UMA vez só para a próxima tela: 'incorreto' (PIN atual não conferiu).
  let recado = null;

  // Volta um passo (botão, Esc, gesto). A terapia.js usa a mesma função.
  function voltarUmPasso() {
    const r = trocar.voltar();
    if (r === null) return; // gravando: não faz nada
    if (r === 'origem') focarBotaoTrocar(); // volta à terapia aberta e o foco fica no botão
    redesenhar(true);
  }

  // Preenche a região um instante DEPOIS de ela estar na tela (assim o leitor de tela anuncia).
  function mostrarDepois(regiao, texto, opcoes) {
    setTimeout(() => { if (regiao.isConnected) regiao.mostrar(texto, opcoes); }, 100);
  }

  // Botão com "Aguarde..." e, passando de ~1 s, "Abrindo..." (D52). Devolve a função que para o relógio.
  function aguardar(botaoPrincipal) {
    botaoPrincipal.textContent = TEXTOS_TROCAR_PIN.aguarde;
    const relogio = setTimeout(() => { botaoPrincipal.textContent = TEXTOS_TROCAR_PIN.abrindo; }, MS_ABRINDO);
    return () => clearTimeout(relogio);
  }

  // O que fazer com o resultado de uma gravação (confirmar ou tentar de novo).
  function tratarGravacao(r) {
    if (r.motivo === 'ocupado') return;
    if (r.motivo === 'incorreto') recado = 'incorreto'; // PIN atual errado: volta ao passo 1 (conta no freio)
    // A terapia trancou antes de gravar: nada foi gravado, mas ela não pode ficar aberta por trás.
    if (r.motivo === 'trancada') entrada.aposTrocarNaoGravou();
    // ok: terapia aberta com a faixa (ou tela do PIN, se trancou); 'espera': espera; 'falha': a falha.
    redesenhar(true);
  }

  // ---------- Passo 1: o PIN atual (e a espera) ----------
  function desenharAtual() {
    const aviso = recado; // consumido: aparece só nesta tela
    recado = null;
    const espera = entrada.verEspera();
    const esperando = !espera.ok;

    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_TROCAR_PIN.titulo);
    const regiao = criarRegiaoAviso('aviso-trocar-atual');
    const texto = el('p', 'texto-grande', TEXTOS_TROCAR_PIN.acolhimento);
    const bloco = criarCampoPin(TEXTOS_TROCAR_PIN.rotuloAtual, 'pin-trocar-atual', regiao);
    const campo = bloco.campo;
    const apoio = el('p', 'texto-apoio', TEXTOS_TROCAR_PIN.apoioCodigo);
    const continuar = botao(TEXTOS_TROCAR_PIN.continuar, 'botao-salvar botao-largo');
    const voltar = botao(TEXTOS_TROCAR_PIN.voltar, 'botao-secundario botao-largo');
    voltar.addEventListener('click', voltarUmPasso);

    // Na espera, só "Voltar" fica ligado (campo e "Continuar" desligados).
    function ligar(ligado) {
      campo.disabled = !ligado;
      continuar.disabled = !ligado;
    }

    function enviar() {
      const r = trocar.enviarAtual(campo.value); // o PIN sai do campo direto para o fluxo
      if (r.ok || r.motivo === 'espera' || r.motivo === 'passo') { campo.limpar(); redesenhar(true); return; }
      regiao.mostrar(MENSAGENS_PIN[r.motivo]); // 'tamanho' ou 'nao-numerico': não conta no freio
      campo.limpar();
      campo.focus();
    }
    continuar.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
    campo.addEventListener('input', () => campo.classList.remove('com-erro')); // a borda de erro some na próxima tecla

    // Aviso fixo do último erro (e, se for o caso, quantas tentativas faltam).
    if (aviso === 'incorreto' && !esperando) {
      const faltam = entrada.tentativasRestantes();
      mostrarDepois(regiao, TEXTOS_TROCAR_PIN.naoConfere, faltam ? { apoio: textoTentativas(faltam) } : {});
      campo.classList.add('com-erro');
    }

    if (esperando) {
      const painel = criarEspera();
      ligar(false);
      secao.append(topo, h1, regiao, painel.caixa, painel.anuncio, texto, bloco, apoio, continuar, voltar);
      painel.iniciar(espera.segundos, () => { ligar(true); campo.focus(); });
      return h1; // o campo está desligado: o foco vai ao título
    }
    secao.append(topo, h1, regiao, texto, bloco, apoio, continuar, voltar);
    return campo;
  }

  // ---------- Passo 2: o PIN novo ----------
  function desenharNovo() {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_TROCAR_PIN.titulo);
    const regiao = criarRegiaoAviso('aviso-trocar-novo');
    const bloco = criarCampoPin(TEXTOS_TROCAR_PIN.rotuloNovo, 'pin-trocar-novo', regiao);
    const campo = bloco.campo;
    const apoio = el('p', 'texto-apoio', TEXTOS_TROCAR_PIN.apoioNovo);
    const continuar = botao(TEXTOS_TROCAR_PIN.continuar, 'botao-salvar botao-largo');

    function enviar() {
      const r = trocar.enviarNovo(campo.value);
      if (r.ok || r.motivo === 'passo') { campo.limpar(); redesenhar(true); return; }
      // 'igual' tem texto próprio; os outros vêm de MENSAGENS_PIN (a mesma regra da criação).
      regiao.mostrar(r.motivo === 'igual' ? TEXTOS_TROCAR_PIN.igual : MENSAGENS_PIN[r.motivo]);
      campo.limpar(); // nada foi gravado; limpa e o foco volta ao campo
      campo.focus();
    }
    continuar.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });

    secao.append(topo, h1, bloco, apoio, regiao, continuar);
    return campo;
  }

  // ---------- Passo 3: repetir o PIN novo (e "Aguarde...") ----------
  function desenharConfirmar() {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_TROCAR_PIN.titulo);
    const apoio = el('p', 'texto-apoio', TEXTOS_TROCAR_PIN.apoioConfirmar);
    const regiao = criarRegiaoAviso('aviso-trocar-confirmar');
    const bloco = criarCampoPin(TEXTOS_TROCAR_PIN.rotuloConfirmar, 'pin-trocar-confirmar', regiao);
    const campo = bloco.campo;
    const principal = botao(TEXTOS_TROCAR_PIN.trocar, 'botao-salvar botao-largo');
    principal.setAttribute('aria-live', 'polite'); // lê "Aguarde..." e "Abrindo..."
    const ocupado = trocar.estaOcupado();

    function ligar(ligado) {
      campo.disabled = !ligado;
      principal.disabled = !ligado;
      topo.disabled = !ligado;
    }

    async function enviar() {
      if (trocar.estaOcupado()) return; // clique duplo, Enter repetido: ignora
      ligar(false);
      const parar = aguardar(principal);
      regiao.mostrar('');
      const r = await trocar.enviarConfirmacao(campo.value); // grava (uma só chamada ao cofre)
      parar();
      campo.limpar(); // certo ou errado, o campo termina vazio
      if (r.motivo === 'diferentes') {
        ligar(true);
        principal.textContent = TEXTOS_TROCAR_PIN.trocar;
        regiao.mostrar(MENSAGENS_PIN.diferentes);
        campo.focus();
        return;
      }
      tratarGravacao(r);
    }
    principal.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });

    secao.append(topo, h1, apoio, bloco, regiao, principal);
    if (ocupado) { ligar(false); principal.textContent = TEXTOS_TROCAR_PIN.aguarde; return h1; }
    return campo;
  }

  // ---------- Falha ao gravar ----------
  function desenharFalha() {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_TROCAR_PIN.titulo);
    const regiao = criarRegiaoAviso('aviso-trocar-falha');
    regiao.tabIndex = -1; // recebe o foco para o leitor de tela ler
    mostrarDepois(regiao, TEXTOS_TROCAR_PIN.falha, { forte: true });
    const tentar = botao(TEXTOS_TROCAR_PIN.tentarDeNovo, 'botao-salvar botao-largo');
    tentar.setAttribute('aria-live', 'polite');
    const voltar = botao(TEXTOS_TROCAR_PIN.voltar, 'botao-secundario botao-largo');
    voltar.addEventListener('click', voltarUmPasso);
    tentar.addEventListener('click', async () => {
      if (trocar.estaOcupado()) return;
      tentar.disabled = true;
      voltar.disabled = true;
      topo.disabled = true;
      const parar = aguardar(tentar);
      const r = await trocar.tentarDeNovo();
      parar();
      tratarGravacao(r);
    });
    secao.append(topo, h1, regiao, tentar, voltar);
    return regiao;
  }

  // ---------- Fechadura que não é de 6 números: nada é gravado ----------
  function desenharIndisponivel() {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_TROCAR_PIN.titulo);
    const regiao = criarRegiaoAviso('aviso-trocar-indisponivel');
    regiao.tabIndex = -1;
    mostrarDepois(regiao, TEXTOS_TROCAR_PIN.indisponivel, { forte: true });
    const voltar = botao(TEXTOS_TROCAR_PIN.voltar, 'botao-secundario botao-largo');
    voltar.addEventListener('click', voltarUmPasso);
    secao.append(topo, h1, regiao, voltar);
    return regiao;
  }

  // Escolhe o passo atual do fluxo. Devolve o elemento que recebe o foco.
  function desenhar() {
    const passo = trocar.obterPasso();
    if (passo === 'novo') return desenharNovo();
    if (passo === 'confirmar' || passo === 'salvando') return desenharConfirmar();
    if (passo === 'falha') return desenharFalha();
    if (passo === 'indisponivel') return desenharIndisponivel();
    return desenharAtual();
  }

  return { desenhar, voltarUmPasso };
}
