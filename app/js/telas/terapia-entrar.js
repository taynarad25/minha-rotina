// Telas de "Entrar na aba Terapia com o PIN" (E2-F2-H2, partes 1 e 2): entrar (com o aviso de
// tentativas e a espera por erros seguidos), destrancada (provisória) e falha ao salvar.
// A tela "Esqueci o PIN" (código de recuperação e PIN novo, E2-F2-H3) fica em terapia-esqueci.js.
// Quem decide qual desenhar é terapia.js; a lógica (PIN certo/errado, trancar, salvar antes) mora em
// terapia/fluxo-entrar.js (sem tela, testado no Node).
//
// Regras de segurança desta tela:
//  - o PIN só existe na variável "pin" dentro de enviar() e no campo; o campo é limpo ao terminar;
//  - qualquer erro mostra uma mensagem FIXA (nunca o erro do cofre); nada vai a console/URL/storage;
//  - todo texto entra com textContent (via terapia-ui.js).
import { MENSAGENS_ENTRAR, textoTentativas, textoEspera } from '../terapia/fluxo-entrar.js';
import { formatarEspera, falarEspera } from '../terapia/freio.js';
import { TEXTOS_ESQUECI } from '../terapia/fluxo-esqueci.js';
import { MENSAGENS_PIN, TAMANHO_PIN } from '../terapia/pin-regras.js';
import { TEXTOS_RESTAURAR } from '../terapia/fluxo-copia.js';
import { TEXTOS_TROCAR_PIN } from '../terapia/fluxo-trocar-pin.js';
import { baixarCopiaDaTerapia } from '../terapia/baixar-copia.js';
import { diaParaExibir } from '../terapia/copia.js';
import { criarIcone } from './icone.js';
import { criarCartaoHumor } from './terapia-humor.js';
import {
  el, botao, criarTitulo, criarTituloComIcone, criarRegiaoAviso, criarCampoPin, criarLinkApagar, criarLinkRestaurar,
  ICONE_CADEADO, ICONE_CADEADO_ABERTO, ICONE_RELOGIO, ICONE_CHECK, MS_ABRINDO, criarAvisoNavegador, criarBaixarCopia,
  mostrarFaixaPronta,
} from './terapia-ui.js';


// "redesenhar(focar)" pede à terapia.js para desenhar de novo o estado atual.
// "apagar" é o fluxo de apagar (fluxo-apagar.js): os links só chamam apagar.iniciar().
// "copia" é o fluxo de restaurar uma cópia (fluxo-copia.js): o link só chama copia.iniciar().
// "trocar" é o fluxo de trocar o PIN (fluxo-trocar-pin.js): o botão da terapia aberta só chama trocar.iniciar().
// "humor" é o fluxo do humor do dia (fluxo-humor.js); "aoAbrirFolha" e "aoFecharFolha" avisam a tela da
// terapia quando a pergunta "Tirar o humor de hoje?" abre ou fecha (para o Voltar do Android fechá-la).
export function criarTelasEntrar({ secao, entrada, apagar, copia, trocar, humor, aoAbrirFolha, aoFecharFolha, redesenhar, irParaDia }) {
  // O cartão do humor que está na tela agora (só existe na terapia aberta).
  let cartaoHumor = null;
  // Ao voltar da troca do PIN para a terapia aberta, o foco fica no botão "Trocar o PIN" (uma vez só).
  let focoNoBotaoTrocar = false;
  function focarBotaoTrocar() { focoNoBotaoTrocar = true; }

  // Para a contagem da tela de espera (se houver uma rodando). Chamada ao trocar de tela.
  let pararContagem = null;
  function limpar() {
    if (pararContagem) { pararContagem(); pararContagem = null; }
    // A tela vai ser trocada: o cartão fecha a pergunta e para de mexer na tela (o pendente fica no fluxo).
    if (cartaoHumor) { cartaoHumor.limpar(); cartaoHumor = null; }
  }

  // Mostra na região o recado guardado (trancada, ja-existe...) ou nada.
  // Se havia humor marcado, o aviso dele (R1 a R4, E2-F4-H1) vem junto, SEM nunca dizer a nota.
  function mostrarRecado(regiao) {
    const r = entrada.obterRecado();
    const aviso = entrada.obterAvisoHumor(); // 'guardado' | 'nao-guardado' | null
    if (mostrarRecadoDoHumor(regiao, r, aviso)) return;
    // Outro recado já está na faixa: o humor (se houver) entra como segunda linha.
    const extra = aviso === 'guardado' ? MENSAGENS_ENTRAR['humor-extra-guardado']
      : aviso === 'nao-guardado' ? MENSAGENS_ENTRAR['humor-extra-nao-guardado'] : null;
    const mostrar = (texto, opcoes = {}) => {
      regiao.mostrar(texto, extra && !opcoes.apoio ? { ...opcoes, apoio: extra } : opcoes);
    };
    if (r === 'trancada') {
      mostrar(MENSAGENS_ENTRAR.trancada, { apoio: MENSAGENS_ENTRAR['trancada-apoio'], icone: ICONE_CADEADO });
    } else if (r === 'trancada-sem-salvar') {
      mostrar(MENSAGENS_ENTRAR['trancada-sem-salvar'], { icone: ICONE_CADEADO });
    } else if (r === 'trancada-outra-aba') {
      mostrar(MENSAGENS_ENTRAR['trancada-outra-aba'], { icone: ICONE_CADEADO });
    } else if (r === 'pin-novo-escondeu') {
      // Ela escondeu o app enquanto o PIN novo era gravado: o PIN novo vale, a terapia está trancada.
      mostrar(TEXTOS_ESQUECI.sucessoEscondeu, { icone: ICONE_CHECK, classe: 'aviso-feito' });
    } else if (r === 'copia-escondeu') {
      // Escondeu o app enquanto a cópia era gravada: o PIN novo vale, a terapia está trancada.
      mostrar(TEXTOS_RESTAURAR.sucessoEscondeu, { icone: ICONE_CHECK, classe: 'aviso-feito' });
    } else if (r === 'pin-nao-trocado') {
      mostrar(MENSAGENS_ENTRAR['pin-nao-trocado'], { icone: ICONE_CADEADO });
    } else if (r === 'pin-trocado-trancou') {
      // A terapia trancou no meio da troca do PIN: o PIN novo vale, só falta entrar com ele.
      mostrar(TEXTOS_TROCAR_PIN.sucessoTrancou, { icone: ICONE_CHECK, classe: 'aviso-feito' });
    } else if (r === 'ja-existe') {
      mostrar(MENSAGENS_ENTRAR['ja-existe'], { forte: true });
    }
  }

  // Os 4 recados do humor (docs/design.md, "Trancar com humor ainda não guardado"). Devolve true se mostrou.
  //   R1 (✓): trancou sozinha e guardou        R2 (✓): "Trancar agora" e guardou
  //   R3 (⚠): trancou e NÃO guardou            R4 (⚠): mudada em outra aba e NÃO guardou
  function mostrarRecadoDoHumor(regiao, recado, aviso) {
    if (aviso === 'guardado' && recado === 'trancada') {
      regiao.mostrar(MENSAGENS_ENTRAR['humor-r1'], { apoio: MENSAGENS_ENTRAR['trancada-apoio'], icone: ICONE_CHECK, classe: 'aviso-feito' });
      return true;
    }
    if (aviso === 'guardado' && recado === null) {
      regiao.mostrar(MENSAGENS_ENTRAR['humor-r2'], { icone: ICONE_CHECK, classe: 'aviso-feito' });
      return true;
    }
    if (aviso === 'nao-guardado' && recado === 'trancada-outra-aba') {
      regiao.mostrar(MENSAGENS_ENTRAR['humor-r4']); // ⚠ (ícone padrão da faixa)
      return true;
    }
    if (aviso === 'nao-guardado' && (recado === 'trancada' || recado === 'trancada-sem-salvar' || recado === null)) {
      regiao.mostrar(MENSAGENS_ENTRAR['humor-r3']); // ⚠
      return true;
    }
    return false;
  }

  // O recado entra um instante DEPOIS de a região já estar na tela: só assim o leitor de tela
  // anuncia a mudança (uma região que já nasce cheia pode passar em branco). O campo também
  // aponta para a região (aria-describedby), então o recado é lido ao receber o foco.
  function mostrarRecadoDepois(regiao) {
    setTimeout(() => { if (regiao.isConnected) mostrarRecado(regiao); }, 100);
  }

  // Tela de espera: caixa com a contagem (escondida do leitor de tela) e uma região só para
  // leitor que anuncia no começo e no fim, nunca segundo a segundo.
  // Devolve { caixa, anuncio, iniciar(segundos, aoFim) }.
  function criarEspera() {
    const caixa = el('div', 'aviso-pin aviso-espera');
    caixa.setAttribute('aria-hidden', 'true'); // o que o leitor ouve vem do "anuncio"
    const textos = el('div', 'textos-aviso');
    const frase = el('span', '', '');
    const contagem = el('strong', 'contagem-espera', '');
    textos.append(frase, contagem);
    caixa.append(criarIcone(ICONE_RELOGIO, 'icone'), textos);
    const anuncio = el('div', 'so-leitor');
    anuncio.setAttribute('role', 'status');
    anuncio.setAttribute('aria-live', 'polite');
    anuncio.id = 'anuncio-espera';

    function iniciar(segundos, aoFim) {
      let atual = segundos;
      frase.textContent = 'Muitas tentativas. Tente de novo em';
      contagem.textContent = formatarEspera(atual);
      // O anúncio entra depois de a região estar na tela (ver mostrarRecadoDepois).
      setTimeout(() => {
        if (anuncio.isConnected && contagem.textContent !== '') {
          anuncio.textContent = textoEspera(falarEspera(atual));
        }
      }, 100);
      // A cada meio segundo confere o relógio; só troca o número quando ele muda.
      const id = setInterval(() => {
        if (!caixa.isConnected) { clearInterval(id); return; } // a tela foi trocada
        const v = entrada.verEspera();
        if (v.ok) {
          limpar();
          frase.textContent = MENSAGENS_ENTRAR['espera-fim'];
          contagem.textContent = '';
          anuncio.textContent = MENSAGENS_ENTRAR['espera-fim'];
          aoFim();
        } else if (v.segundos !== atual) {
          atual = v.segundos;
          contagem.textContent = formatarEspera(atual);
        }
      }, 500);
      pararContagem = () => clearInterval(id);
    }
    return { caixa, anuncio, iniciar };
  }

  // Cofre existente e trancado: cadeado, "Terapia protegida", campo do PIN.
  // Se os erros seguidos pedem espera, a mesma tela vem com a contagem e o campo desligado.
  function desenharEntrar() {
    limpar();
    const espera = entrada.verEspera();
    const esperando = !espera.ok;
    const h1 = criarTitulo('Terapia');
    const regiao = criarRegiaoAviso('aviso-entrar');
    if (!esperando) mostrarRecadoDepois(regiao);
    const linha = el('p', 'linha-trancada');
    linha.append(criarIcone(ICONE_CADEADO, 'icone-grande'), el('span', '', 'Terapia protegida'));
    const apoio = el('p', 'texto-apoio', esperando ? MENSAGENS_ENTRAR['espera-apoio'] : 'Digite seu PIN para entrar.');
    const bloco = criarCampoPin('PIN de 6 números', 'pin-entrar', regiao);
    const campo = bloco.campo;
    const entrar = botao('Entrar', 'botao-salvar botao-largo');
    entrar.setAttribute('aria-live', 'polite'); // lê "Aguarde..." e "Abrindo..."
    const esqueci = botao('Esqueci o PIN', 'botao-link');
    // "Restaurar uma cópia" (E2-F3-H2): depois de "Esqueci o PIN" e antes de "Apagar e recomeçar".
    const restaurar = criarLinkRestaurar(() => { if (copia.iniciar().ok) redesenhar(true); });
    // "Apagar e recomeçar": abaixo de "Esqueci o PIN". Fica ligado durante toda a espera (é a saída).
    const apagarLink = criarLinkApagar(() => { apagar.iniciar(); redesenhar(true); });

    // A faixa some quando ela começa a digitar (menos o aviso de "só números").
    // Atenção: o campo (terapia-ui.js) trata a tecla ANTES de nós; se ele acabou de mostrar o
    // aviso "só números" na região, esse texto é exatamente MENSAGENS_PIN['nao-numerico'] e fica.
    campo.addEventListener('input', () => {
      if (regiao.textContent !== MENSAGENS_PIN['nao-numerico']) {
        regiao.mostrar('');
        entrada.limparRecado();
      }
    });

    // Durante "Aguarde..." tudo desliga; na espera por erros só "Esqueci o PIN" continua ligado.
    function ligar(ligado) {
      campo.disabled = !ligado;
      esqueci.disabled = !ligado;
      restaurar.disabled = !ligado;
      apagarLink.disabled = !ligado;
      entrar.disabled = !ligado;
    }

    async function enviar() {
      if (entrada.estaOcupada()) return; // clique duplo: ignora
      if (campo.value.length !== TAMANHO_PIN) {
        regiao.mostrar(MENSAGENS_PIN.tamanho);
        campo.focus();
        return;
      }
      ligar(false);
      entrar.textContent = 'Aguarde...';
      regiao.mostrar('');
      entrada.limparRecado();
      const relogio = setTimeout(() => { entrar.textContent = 'Abrindo...'; }, MS_ABRINDO);
      // O PIN sai do campo direto para o cofre e não é guardado em lugar nenhum.
      const r = await entrada.entrar(campo.value);
      clearTimeout(relogio);
      campo.limpar(); // certo ou errado, o campo termina vazio
      if (r.ok || r.motivo === 'escondido') { redesenhar(true); return; }
      if (!campo.isConnected) return; // a tela já foi trocada enquanto esperava
      ligar(true);
      entrar.textContent = 'Entrar';
      // Mensagens FIXAS: o erro original do cofre nunca chega aqui.
      if (r.motivo === 'espera' || (r.motivo === 'incorreto' && !entrada.verEspera().ok)) {
        redesenhar(true); // o 5º erro (ou outra aba) leva à tela de espera
        return;
      }
      if (r.motivo === 'incorreto') {
        // Do 3º ao 4º erro, uma 2ª linha diz quantas tentativas faltam (sem dizer nada sobre o PIN).
        const faltam = entrada.tentativasRestantes();
        regiao.mostrar(MENSAGENS_ENTRAR.incorreto, faltam ? { apoio: textoTentativas(faltam) } : {});
        campo.classList.add('com-erro');
      } else if (r.motivo !== 'ocupado') {
        regiao.mostrar(MENSAGENS_ENTRAR.inesperado);
      }
      campo.focus();
    }
    entrar.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
    esqueci.addEventListener('click', () => { entrada.irParaEsqueci(); redesenhar(true); });

    if (esperando) {
      const painel = criarEspera();
      ligar(false);
      esqueci.disabled = false; // "Esqueci o PIN", "Restaurar uma cópia" e "Apagar e recomeçar" continuam ligados
      restaurar.disabled = false;
      apagarLink.disabled = false;
      secao.append(h1, regiao, painel.caixa, painel.anuncio, linha, apoio, bloco, entrar, esqueci, restaurar, apagarLink);
      painel.iniciar(espera.segundos, () => {
        ligar(true);
        apoio.remove();
        campo.focus();
      });
      return h1; // o campo está desligado: o foco vai ao título
    }
    secao.append(h1, regiao, linha, apoio, bloco, entrar, esqueci, restaurar, apagarLink);
    return campo;
  }

  // Aberta (provisória até a E2-F4 trazer os registros).
  // Depois do PIN novo (E2-F2-H3) vem uma faixa no topo, lida pelo leitor de tela.
  function desenharDestrancada() {
    const caixa = el('div', 'caixa-pronta');
    const h1 = criarTituloComIcone(ICONE_CADEADO_ABERTO, 'Terapia protegida');
    const texto = el('p', 'texto-apoio', 'Você entrou.');
    caixa.className = 'caixa-pronta caixa-com-humor'; // em tela estreita cede espaço para as 5 carinhas
    // Cartão do humor do dia (E2-F4-H1): logo depois de "Você entrou." e antes do aviso do navegador.
    cartaoHumor = criarCartaoHumor({ humor, aoAbrirFolha, aoFecharFolha });
    // Aviso de limpar o navegador (E2-F3-H1): sempre visível, depois da faixa "PIN novo criado".
    const avisoNavegador = criarAvisoNavegador('aviso-navegador');
    const trocarPin = botao(TEXTOS_TROCAR_PIN.botao, 'botao-secundario botao-largo'); // sem ícone, rótulo fixo
    const trancar = botao('Trancar agora', 'botao-salvar botao-largo');
    const ir = botao('Ir para o Dia', 'botao-secundario botao-largo');
    // Abre o passo 1 da troca. Se a terapia já não estiver aberta, o redesenho mostra a tela certa.
    trocarPin.addEventListener('click', () => { trocar.iniciar(); redesenhar(true); });
    trancar.addEventListener('click', async () => {
      trancar.disabled = true;
      await entrada.trancarAgora();
      redesenhar(true); // tranca (campo do PIN) ou mostra a falha ao salvar
    });
    ir.addEventListener('click', () => { if (irParaDia) irParaDia(); });
    let foco = h1;
    if (entrada.obterRecado() === 'copia-restaurada') {
      // Cópia da terapia restaurada (E2-F3-H2): a faixa recebe o foco e é lida pelo leitor de tela.
      const faixa = criarRegiaoAviso('aviso-copia-restaurada');
      faixa.tabIndex = -1;
      const dia = entrada.obterDiaRestaurado();
      setTimeout(() => {
        if (!faixa.isConnected) return;
        mostrarFaixaPronta(faixa, TEXTOS_RESTAURAR.sucesso(diaParaExibir(dia)), [
          TEXTOS_RESTAURAR.sucessoApoio1, TEXTOS_RESTAURAR.sucessoApoio2, TEXTOS_RESTAURAR.sucessoApoio3,
        ]);
      }, 100);
      caixa.append(faixa);
      foco = faixa;
    } else if (entrada.obterRecado() === 'pin-novo') {
      // A faixa recebe o foco para o leitor ler; o texto entra um instante depois da região.
      const faixa = criarRegiaoAviso('aviso-pin-novo');
      faixa.tabIndex = -1;
      setTimeout(() => {
        if (faixa.isConnected) {
          faixa.mostrar(TEXTOS_ESQUECI.sucesso, { apoio: TEXTOS_ESQUECI.sucessoApoio, icone: ICONE_CHECK, classe: 'aviso-feito' });
        }
      }, 100);
      caixa.append(faixa);
      foco = faixa;
    } else if (entrada.obterRecado() === 'pin-trocado') {
      // PIN trocado (E2-F2-H4): faixa lida pelo leitor de tela, com o foco nela.
      const faixa = criarRegiaoAviso('aviso-pin-trocado');
      faixa.tabIndex = -1;
      setTimeout(() => {
        if (!faixa.isConnected) return;
        mostrarFaixaPronta(faixa, TEXTOS_TROCAR_PIN.sucesso, [TEXTOS_TROCAR_PIN.sucessoApoio]);
        // Em tela pequena a página volta rolada para baixo (onde estava o botão "Trocar o PIN"):
        // traz a faixa para a vista, senão ela fica acima da tela e a usuária não vê a confirmação.
        faixa.scrollIntoView({ block: 'center' });
      }, 100);
      caixa.append(faixa);
      foco = faixa;
    }
    // Baixar a cópia da terapia (E2-F3-H2): só com a terapia aberta, logo acima de "Trocar o PIN".
    const baixar = criarBaixarCopia(baixarCopiaDaTerapia);
    // Só uma faixa de recado por vez: se ela baixar a cópia, a do PIN trocado sai e fica a da cópia.
    baixar.botao.addEventListener('click', () => {
      if (entrada.obterRecado() === 'pin-trocado') {
        entrada.limparRecado();
        const faixaPin = caixa.querySelector('#aviso-pin-trocado');
        if (faixaPin) faixaPin.replaceChildren();
      }
    });
    caixa.append(h1, texto, cartaoHumor.cartao, avisoNavegador, baixar.faixa, baixar.botao, trocarPin, trancar, ir);
    secao.append(caixa);
    cartaoHumor.iniciar(); // lê o cofre e desenha o cartão (já com o cartão na tela)
    // Voltou da troca do PIN sem trocar: o foco fica no botão "Trocar o PIN".
    if (focoNoBotaoTrocar) { focoNoBotaoTrocar = false; if (foco === h1) foco = trocarPin; }
    return foco;
  }

  // Não deu para salvar antes de trancar: a terapia continua aberta e ela escolhe.
  function desenharFalhaGravacao() {
    const caixa = el('div', 'caixa-pronta');
    const h1 = criarTituloComIcone(ICONE_CADEADO_ABERTO, 'Terapia protegida');
    const aviso = criarRegiaoAviso('aviso-gravacao');
    aviso.mostrar(MENSAGENS_ENTRAR['gravacao-falhou'], { forte: true });
    const apoio = el('p', 'texto-apoio', MENSAGENS_ENTRAR['gravacao-falhou-apoio']);
    const tentar = botao('Tentar guardar de novo', 'botao-salvar botao-largo');
    const assim = botao('Trancar mesmo assim', 'botao-secundario botao-largo');
    tentar.addEventListener('click', async () => {
      tentar.disabled = true;
      assim.disabled = true;
      await entrada.trancarAgora();
      redesenhar(true);
    });
    assim.addEventListener('click', () => { entrada.trancarMesmoAssim(); redesenhar(true); });
    caixa.append(h1, aviso, apoio, tentar, assim);
    secao.append(caixa);
    return h1;
  }

  // criarEspera é compartilhada com a tela "Esqueci o PIN" (mesma caixa de contagem e mesmo limpar).
  return { desenharEntrar, desenharDestrancada, desenharFalhaGravacao, criarEspera, limpar, focarBotaoTrocar };
}
