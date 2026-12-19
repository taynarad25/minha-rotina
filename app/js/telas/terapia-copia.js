// Telas de "Restaurar uma cópia da terapia" (E2-F3-H2, parte 2): escolher o arquivo, código (com
// espera), confirmar a troca, PIN novo, repetir o PIN novo e falha. O sucesso é a terapia aberta com
// uma faixa (desenhada em terapia-entrar.js). As REGRAS moram em terapia/fluxo-copia.js (sem tela).
//
// Regras desta tela (iguais às do "Esqueci o PIN", telas/terapia-esqueci.js):
//  - o código e o PIN novo só existem nos campos e passam direto ao fluxo; nunca vão a storage, URL,
//    título nem console. Ao trocar de passo ou sair, os nós saem do DOM (campos limpos);
//  - o ARQUIVO escolhido só passa pelo seletor e vai direto ao fluxo: não guardamos nem o arquivo,
//    nem o nome, nem o endereço dele; os erros nunca mostram o nome nem um trecho do arquivo;
//  - o campo do código é type="password", sem <form>, sem "name", sem botão de copiar ou mostrar;
//  - todo texto entra com textContent (via terapia-ui.js) e vem de TEXTOS_RESTAURAR / MENSAGENS_PIN;
//  - qualquer erro mostra uma mensagem FIXA (nunca o erro do cofre);
//  - estas telas ficam sem barra de abas (terapia.js cuida disso, como no apagar e no esqueci).
import { TEXTOS_RESTAURAR, MAXIMO_DIGITADO_CODIGO_COPIA } from '../terapia/fluxo-copia.js';
import { textoTentativas } from '../terapia/fluxo-entrar.js';
import { diaParaExibir } from '../terapia/copia.js';
import { MENSAGENS_PIN, TAMANHO_PIN } from '../terapia/pin-regras.js';
import { criarIcone } from './icone.js';
import {
  el, botao, criarTitulo, criarVoltar, criarRegiaoAviso, criarCampoPin,
  ICONE_AVISO, ICONE_CHECK, MS_ABRINDO,
} from './terapia-ui.js';

// "copia" é o fluxo (fluxo-copia.js); "entrada" dá a espera do freio; "criarEspera" é a caixa de contagem
// de terapia-entrar.js; "redesenhar(focar)" pede à terapia.js o estado atual (a origem, se o fluxo parou).
export function criarTelasCopia({ secao, entrada, copia, criarEspera, redesenhar }) {
  // Recado de UMA vez só para a próxima tela do código: 'incorreto' | 'inesperado'.
  let recado = null;

  // Voltar do cabeçalho e o botão "Voltar": recua um passo.
  function voltarUmPasso() {
    if (copia.voltar() === null) return; // lendo, conferindo ou gravando: não faz nada
    redesenhar(true);
  }
  // Esc e Voltar do Android: igual, mas na confirmação da troca valem "Cancelar" (descarta tudo).
  function voltarTeclado() {
    if (copia.obterPasso() === 'substituir') {
      if (copia.cancelar()) redesenhar(true);
      return;
    }
    voltarUmPasso();
  }

  function mostrarDepois(regiao, texto, opcoes) {
    setTimeout(() => { if (regiao.isConnected) regiao.mostrar(texto, opcoes); }, 100);
  }
  // "Aguarde..." e, passando de ~1 s, "Abrindo..." (D52). Devolve a função que para o relógio.
  function aguardar(botaoPrincipal) {
    botaoPrincipal.textContent = TEXTOS_RESTAURAR.aguarde;
    const relogio = setTimeout(() => { botaoPrincipal.textContent = TEXTOS_RESTAURAR.abrindo; }, MS_ABRINDO);
    return () => clearTimeout(relogio);
  }

  // ---------- Passo 1: escolher o arquivo ----------
  const ERROS_ARQUIVO = {
    'nao-copia': TEXTOS_RESTAURAR.erroNaoCopia,
    ilegivel: TEXTOS_RESTAURAR.erroIlegivel,
    grande: TEXTOS_RESTAURAR.erroGrande,
  };

  function desenharArquivo() {
    const lendo = copia.obterPasso() === 'lendo';
    const erro = copia.obterErroArquivo();
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_RESTAURAR.tituloArquivo);
    const regiao = criarRegiaoAviso('aviso-copia-arquivo');
    regiao.tabIndex = -1; // no erro, recebe o foco para o leitor de tela ler
    const acolhe = el('p', 'texto-grande', TEXTOS_RESTAURAR.acolhimento);
    const explica = el('p', 'texto-apoio', TEXTOS_RESTAURAR.explicaArquivo);
    const antiga = el('p', 'texto-apoio', TEXTOS_RESTAURAR.copiaAntiga);
    const linhas = [acolhe, explica, antiga];
    if (copia.haTerapiaAqui()) linhas.push(el('p', 'texto-apoio', TEXTOS_RESTAURAR.vaiConferir));

    // Seletor de arquivos escondido, fora da ordem de Tab (como o da cópia dos dados).
    const seletor = document.createElement('input');
    seletor.type = 'file';
    seletor.accept = '.json,application/json';
    seletor.hidden = true;
    seletor.tabIndex = -1;

    const escolher = botao(erro ? TEXTOS_RESTAURAR.escolherOutro : TEXTOS_RESTAURAR.escolher, 'botao-salvar botao-largo');
    escolher.setAttribute('aria-live', 'polite');
    const voltar = botao(TEXTOS_RESTAURAR.voltar, 'botao-secundario botao-largo');
    voltar.addEventListener('click', voltarUmPasso);

    escolher.addEventListener('click', () => { if (!copia.estaOcupado()) seletor.click(); });
    // Arquivo escolhido: vai direto ao fluxo. Fechar o seletor sem escolher não dispara nada.
    seletor.addEventListener('change', async () => {
      const arquivo = seletor.files && seletor.files[0];
      if (!arquivo || copia.estaOcupado()) return;
      escolher.disabled = true; voltar.disabled = true; topo.disabled = true;
      escolher.textContent = TEXTOS_RESTAURAR.aguarde;
      const r = await copia.escolherArquivo(arquivo);
      seletor.value = ''; // não fica nada do arquivo no seletor (e dá para escolher o mesmo de novo)
      if (r.motivo === 'cancelado') return; // saiu do fluxo enquanto lia
      redesenhar(true); // ok: passo do código; erro: esta tela de novo, com o aviso
    });

    if (erro) mostrarDepois(regiao, ERROS_ARQUIVO[erro] || ERROS_ARQUIVO.ilegivel, { forte: true });
    secao.append(topo, h1, regiao, ...linhas, escolher, voltar, seletor);
    if (lendo) { escolher.disabled = true; voltar.disabled = true; topo.disabled = true; escolher.textContent = TEXTOS_RESTAURAR.aguarde; }
    return erro ? regiao : h1; // foco: a caixa do erro; senão o título
  }

  // ---------- Passo 2: o código ----------
  function desenharCodigo() {
    const aviso = recado; // consumido: aparece só nesta tela
    recado = null;
    const espera = entrada.verEspera();
    const esperando = !espera.ok;
    const ocupado = copia.estaOcupado();

    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_RESTAURAR.tituloCodigo);
    const regiao = criarRegiaoAviso('aviso-copia-codigo');
    const conferido = criarRegiaoAviso('aviso-copia-arquivo-ok');
    mostrarDepois(conferido, TEXTOS_RESTAURAR.arquivoConferido, { icone: ICONE_CHECK, classe: 'aviso-feito' });
    const texto = el('p', 'texto-grande', TEXTOS_RESTAURAR.acolhimentoCodigo);

    const bloco = el('div', 'campo');
    const rotulo = el('label', '', TEXTOS_RESTAURAR.rotuloCodigo);
    rotulo.htmlFor = 'codigo-copia';
    const campo = document.createElement('input');
    campo.id = 'codigo-copia';
    campo.type = 'password'; // letras escondidas; o teclado não aprende a palavra
    campo.className = 'entrada-codigo';
    campo.maxLength = MAXIMO_DIGITADO_CODIGO_COPIA;
    campo.setAttribute('autocomplete', 'off');
    campo.setAttribute('autocorrect', 'off');
    campo.setAttribute('autocapitalize', 'off');
    campo.spellcheck = false;
    // Sem <form>, sem "name" e sem campo de usuário.
    const ajuda = el('p', 'texto-apoio', TEXTOS_RESTAURAR.ajudaCodigo);
    ajuda.id = 'ajuda-copia';
    const papel = el('div', 'aviso-pin');
    papel.id = 'aviso-papel-copia';
    papel.append(criarIcone(ICONE_AVISO, 'icone'), el('span', '', TEXTOS_RESTAURAR.avisoPapel));
    campo.setAttribute('aria-describedby', 'ajuda-copia aviso-papel-copia aviso-copia-codigo');
    bloco.append(rotulo, campo, ajuda);

    const continuar = botao(TEXTOS_RESTAURAR.continuar, 'botao-salvar botao-largo');
    continuar.setAttribute('aria-live', 'polite'); // lê "Aguarde..." e "Abrindo..."
    const voltar = botao(TEXTOS_RESTAURAR.voltar, 'botao-secundario botao-largo');
    voltar.addEventListener('click', voltarUmPasso);

    function ligar(ligado) {
      campo.disabled = !ligado;
      continuar.disabled = !ligado;
      voltar.disabled = !ligado;
      topo.disabled = !ligado;
    }

    async function enviar() {
      if (copia.estaOcupado()) return; // clique duplo, Enter repetido: ignora
      ligar(false);
      const parar = aguardar(continuar);
      regiao.mostrar('');
      // O código sai do campo direto para o fluxo e não é guardado em lugar nenhum.
      const r = await copia.conferirCodigo(campo.value);
      parar();
      campo.value = ''; // certo ou errado, o campo termina vazio
      if (r.motivo === 'ocupado' || r.motivo === 'passo') return;
      if (r.motivo === 'incorreto') recado = 'incorreto';
      if (r.motivo === 'inesperado') recado = 'inesperado';
      redesenhar(r.motivo !== 'escondido'); // ok: troca ou PIN novo; 'espera' e erros: esta tela de novo
    }
    continuar.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
    campo.addEventListener('input', () => campo.classList.remove('com-erro'));

    if (aviso === 'incorreto' && !esperando) {
      const faltam = entrada.tentativasRestantes();
      mostrarDepois(regiao, TEXTOS_RESTAURAR.incorreto, faltam ? { apoio: textoTentativas(faltam) } : {});
      campo.classList.add('com-erro');
    } else if (aviso === 'inesperado' && !esperando) {
      mostrarDepois(regiao, TEXTOS_RESTAURAR.inesperado);
    }

    if (esperando) {
      const painel = criarEspera();
      ligar(false);
      voltar.disabled = false; // na espera só "Voltar" fica ligado
      topo.disabled = false;
      secao.append(topo, h1, regiao, painel.caixa, painel.anuncio, conferido, texto, bloco, papel, continuar, voltar);
      painel.iniciar(espera.segundos, () => { ligar(true); campo.focus(); });
      return h1; // o campo está desligado: o foco vai ao título
    }
    if (ocupado) { ligar(false); continuar.textContent = TEXTOS_RESTAURAR.aguarde; }
    secao.append(topo, h1, regiao, conferido, texto, bloco, papel, continuar, voltar);
    return campo.disabled ? h1 : campo;
  }

  // ---------- Passo 3: confirmar a troca (só se já existe terapia neste aparelho) ----------
  function desenharSubstituir() {
    const quebrada = copia.obterSubstituindo() === 'quebrado';
    const topo = criarVoltar(voltarUmPasso); // volta a pedir o código
    const h1 = criarTitulo(TEXTOS_RESTAURAR.tituloSubstituir);
    h1.setAttribute('aria-describedby', 'aviso-substituir'); // o leitor não perde o aviso
    const caixa = el('div', 'aviso-pin aviso-forte');
    const textos = el('div', 'textos-aviso');
    const aviso = el('span', '', TEXTOS_RESTAURAR.avisoSubstituir(diaParaExibir(copia.obterDia())));
    aviso.id = 'aviso-substituir';
    textos.append(aviso);
    caixa.append(criarIcone(ICONE_AVISO, 'icone'), textos);
    const apoio = el('p', 'texto-apoio', quebrada ? TEXTOS_RESTAURAR.apoioSubstituirQuebrada : TEXTOS_RESTAURAR.apoioSubstituir);

    const barra = el('div', 'barra-fim-tela');
    // "Cancelar" é o botão seguro e principal (azul, foco inicial). Nunca "Sim" ou "OK".
    const cancelar = botao(TEXTOS_RESTAURAR.cancelar, 'botao-salvar botao-largo');
    cancelar.addEventListener('click', () => { if (copia.cancelar()) redesenhar(true); });
    // Destrutivo: branco, borda âmbar e ⚠ (nunca azul preenchido, nunca vermelho); repete a consequência.
    const trocar = botao('', 'botao-apagar-agora botao-largo');
    trocar.append(criarIcone(ICONE_AVISO, 'icone-botao'), el('span', '', TEXTOS_RESTAURAR.trocar));
    trocar.addEventListener('click', () => { copia.confirmarSubstituicao(); redesenhar(true); });
    barra.append(cancelar, trocar);

    const coluna = el('div', 'coluna-cheia');
    coluna.append(topo, h1, caixa, apoio, barra);
    secao.append(coluna);
    return cancelar;
  }

  // ---------- Passos 4 e 5: PIN novo e repetir ----------
  function desenharPin(confirmar) {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(confirmar ? TEXTOS_RESTAURAR.tituloConfirmar : TEXTOS_RESTAURAR.tituloPinNovo);
    const regiaoOk = criarRegiaoAviso('aviso-copia-codigo-ok');
    if (!confirmar) mostrarDepois(regiaoOk, TEXTOS_RESTAURAR.codigoConferido, { icone: ICONE_CHECK, classe: 'aviso-feito' });
    const apoio = el('p', 'texto-apoio', confirmar ? TEXTOS_RESTAURAR.apoioConfirmar : TEXTOS_RESTAURAR.apoioPinNovo);
    const regiao = criarRegiaoAviso(confirmar ? 'aviso-copia-confirmar' : 'aviso-copia-pin');
    const bloco = criarCampoPin(
      confirmar ? TEXTOS_RESTAURAR.rotuloConfirmar : TEXTOS_RESTAURAR.rotuloPinNovo,
      confirmar ? 'pin-copia-confirmar' : 'pin-copia-novo',
      regiao,
    );
    const campo = bloco.campo;
    const principal = botao(confirmar ? TEXTOS_RESTAURAR.restaurar : TEXTOS_RESTAURAR.continuar, 'botao-salvar botao-largo');
    principal.setAttribute('aria-live', 'polite');
    const ocupado = copia.estaOcupado();

    function ligar(ligado) {
      campo.disabled = !ligado;
      principal.disabled = !ligado;
      topo.disabled = !ligado;
    }

    async function enviar() {
      if (copia.estaOcupado()) return;
      if (campo.value.length !== TAMANHO_PIN) {
        regiao.mostrar(MENSAGENS_PIN.tamanho);
        campo.focus();
        return;
      }
      if (!confirmar) {
        const r = copia.enviarPin(campo.value);
        if (r.ok) { redesenhar(true); return; }
        regiao.mostrar(MENSAGENS_PIN[r.motivo]);
        campo.limpar(); // PIN fácil: limpa e o foco volta ao campo
        campo.focus();
        return;
      }
      ligar(false);
      const parar = aguardar(principal);
      regiao.mostrar('');
      const r = await copia.enviarConfirmacao(campo.value); // grava; o cofre só abre se o PIN novo e o código abrirem
      parar();
      campo.limpar();
      if (r.motivo === 'diferentes') {
        ligar(true);
        principal.textContent = TEXTOS_RESTAURAR.restaurar;
        regiao.mostrar(MENSAGENS_PIN.diferentes);
        campo.focus();
        return;
      }
      tratarGravacao(r);
    }
    principal.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });

    secao.append(topo, h1, ...(confirmar ? [] : [regiaoOk]), apoio, bloco, regiao, principal);
    if (ocupado) { ligar(false); principal.textContent = TEXTOS_RESTAURAR.aguarde; return h1; }
    return campo;
  }

  // O que fazer com o resultado de uma gravação (confirmar ou tentar de novo).
  function tratarGravacao(r) {
    if (r.motivo === 'ocupado') return;
    if (r.motivo === 'incorreto') recado = 'incorreto'; // o código deixou de conferir (conta no freio)
    redesenhar(true); // ok: a terapia abriu (ou trancou, se escondeu); 'espera': a espera; 'falha': a falha
  }

  // ---------- Falha ao gravar ----------
  function desenharFalha() {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_RESTAURAR.tituloConfirmar);
    const regiao = criarRegiaoAviso('aviso-copia-falha');
    regiao.tabIndex = -1; // recebe o foco para o leitor de tela ler
    mostrarDepois(regiao, TEXTOS_RESTAURAR.falha, { forte: true });
    const tentar = botao(TEXTOS_RESTAURAR.tentarDeNovo, 'botao-salvar botao-largo');
    tentar.setAttribute('aria-live', 'polite');
    const voltar = botao(TEXTOS_RESTAURAR.voltar, 'botao-secundario botao-largo');
    voltar.addEventListener('click', voltarUmPasso);
    tentar.addEventListener('click', async () => {
      if (copia.estaOcupado()) return;
      tentar.disabled = true; voltar.disabled = true; topo.disabled = true;
      const parar = aguardar(tentar);
      const r = await copia.tentarDeNovo();
      parar();
      tratarGravacao(r);
    });
    secao.append(topo, h1, regiao, tentar, voltar);
    return regiao;
  }

  // Escolhe o passo atual do fluxo. Devolve o elemento que recebe o foco.
  function desenhar() {
    const passo = copia.obterPasso();
    if (passo === 'codigo' || passo === 'verificando') return desenharCodigo();
    if (passo === 'substituir') return desenharSubstituir();
    if (passo === 'pin') return desenharPin(false);
    if (passo === 'confirmar' || passo === 'salvando') return desenharPin(true);
    if (passo === 'falha') return desenharFalha();
    return desenharArquivo(); // 'arquivo' e 'lendo'
  }

  return { desenhar, voltarUmPasso, voltarTeclado };
}
