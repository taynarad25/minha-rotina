// Telas de "Apagar a terapia deste aparelho e recomeçar" (E2-F3-H3): passo 1 (aviso),
// passo 2 (digitar a palavra), "Apagando..." e a falha. O sucesso é o convite de sempre, com uma
// faixa (desenhada em terapia.js). As REGRAS moram em terapia/fluxo-apagar.js (sem tela).
//
// Regras desta tela:
//  - nunca pede o PIN nem o código;
//  - a palavra digitada só existe no campo e passa direto a apagar.apagar(); não vai a
//    storage, URL, title nem console; ao sair ou redesenhar, os nós saem do DOM;
//  - todo texto entra com textContent (via terapia-ui.js);
//  - o campo NÃO é de senha (a palavra aparece), e não há <form> (o Enter é tratado aqui).
import { TEXTOS_APAGAR, palavraConfere } from '../terapia/fluxo-apagar.js';
import { criarIcone } from './icone.js';
import { el, botao, criarTitulo, criarVoltar, criarRegiaoAviso, criarLinkRestaurar, ICONE_AVISO } from './terapia-ui.js';

// "apagar" é o fluxo (fluxo-apagar.js). "copia" é o fluxo de restaurar (fluxo-copia.js): o link
// "Restaurar uma cópia" o inicia e o Voltar dele traz de volta ao passo 1 daqui.
// "redesenhar(focar)" pede à terapia.js o estado atual.
export function criarTelasApagar({ secao, apagar, copia, redesenhar }) {
  // Volta um passo (botão Voltar do cabeçalho); a terapia.js redesenha.
  function voltarUmPasso() {
    apagar.voltar();
    redesenhar(true);
  }
  // "Não apagar": volta direto à tela de origem, sem apagar nada.
  function naoApagar() {
    apagar.sair();
    redesenhar(true);
  }

  // Bloco "Vai ser apagado" / "Não será apagado": título e lista curta.
  function criarLista(titulo, itens) {
    const bloco = el('div', 'bloco-lista-apagar');
    bloco.append(el('h2', '', titulo));
    const ul = el('ul', 'lista-apagar');
    for (const item of itens) ul.append(el('li', '', item));
    bloco.append(ul);
    return bloco;
  }

  // Passo 1: aviso. O foco inicial vai em "Não apagar" (o botão seguro).
  function desenharAviso() {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_APAGAR.tituloAviso);
    h1.id = 'titulo-apagar';
    const acolhe = el('p', 'texto-grande', TEXTOS_APAGAR.acolhimento);

    // Caixa em destaque: ícone, texto e negrito (nunca só cor).
    const caixa = el('div', 'aviso-pin aviso-forte');
    const textos = el('div', 'textos-aviso');
    const aviso = el('span', '', TEXTOS_APAGAR.irreversivel);
    aviso.id = 'aviso-irreversivel';
    textos.append(aviso, el('p', 'apoio-aviso', TEXTOS_APAGAR.irreversivelApoio));
    caixa.append(criarIcone(ICONE_AVISO, 'icone'), textos);
    // O título é lido junto com o aviso (leitor de tela não perde "Isso não pode ser desfeito.").
    h1.setAttribute('aria-describedby', 'aviso-irreversivel');

    const serApagado = criarLista('Vai ser apagado', TEXTOS_APAGAR.seraApagado);
    const naoApagado = criarLista('Não será apagado', TEXTOS_APAGAR.naoSeraApagado);
    // As frases de cópia vêm de TEXTOS_APAGAR (uma fonte só) e o link leva à restauração.
    const fraseCopia = el('p', 'texto-apoio', TEXTOS_APAGAR.fraseCopia);
    const copiaAntiga = el('p', 'texto-apoio', TEXTOS_APAGAR.copiaAntiga);
    const restaurar = criarLinkRestaurar(() => { if (copia.iniciar().ok) redesenhar(true); }, TEXTOS_APAGAR.restaurarCopia);

    const barra = el('div', 'barra-fim-tela');
    const nao = botao('Não apagar', 'botao-salvar botao-largo');
    nao.setAttribute('aria-describedby', 'aviso-irreversivel');
    nao.addEventListener('click', naoApagar);
    const continuar = botao('Continuar', 'botao-secundario botao-largo');
    continuar.addEventListener('click', () => { apagar.continuar(); redesenhar(true); });
    barra.append(nao, continuar);

    const coluna = el('div', 'coluna-cheia');
    coluna.setAttribute('role', 'group');
    coluna.setAttribute('aria-labelledby', 'titulo-apagar');
    coluna.append(topo, h1, acolhe, caixa, serApagado, naoApagado, fraseCopia, copiaAntiga, restaurar, barra);
    secao.append(coluna);
    return nao;
  }

  // Passo 2: digitar a palavra. Também é a tela de "Apagando..." (tudo desligado).
  function desenharConfirmar() {
    const apagando = apagar.obterPasso() === 'apagando';
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_APAGAR.tituloConfirmar);
    const depois = el('p', 'texto-apoio', TEXTOS_APAGAR.depoisDisso);

    const bloco = el('div', 'campo');
    const rotulo = el('label', '', TEXTOS_APAGAR.rotuloCampo);
    rotulo.htmlFor = 'palavra-apagar';
    const campo = document.createElement('input');
    campo.id = 'palavra-apagar';
    campo.type = 'text'; // a palavra aparece (não é senha)
    campo.className = 'entrada-codigo';
    campo.maxLength = 20;
    campo.setAttribute('autocomplete', 'off');
    campo.setAttribute('autocorrect', 'off');
    campo.setAttribute('autocapitalize', 'characters');
    campo.spellcheck = false;
    const apoio = el('p', 'texto-apoio', TEXTOS_APAGAR.apoioCampo);
    apoio.id = 'apoio-palavra';
    // Linha de status: o leitor lê "Pronto..." quando o botão liga e "Apagando...". Sempre no DOM.
    const status = el('p', 'texto-apoio', apagando ? TEXTOS_APAGAR.apagando : TEXTOS_APAGAR.botaoDesligado);
    status.id = 'status-apagar';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    campo.setAttribute('aria-describedby', 'apoio-palavra status-apagar');
    bloco.append(rotulo, campo, apoio);

    const barra = el('div', 'barra-fim-tela');
    const nao = botao('Não apagar', 'botao-salvar botao-largo');
    nao.addEventListener('click', naoApagar);
    // Botão destrutivo: branco, borda âmbar e ⚠ (nunca o azul de destaque).
    const agora = botao('', 'botao-apagar-agora botao-largo');
    const textoAgora = el('span', '', 'Apagar agora');
    agora.append(criarIcone(ICONE_AVISO, 'icone-botao'), textoAgora);
    agora.disabled = true;

    // Liga ou desliga "Apagar agora" conforme a palavra digitada (digitar errado não é erro).
    function atualizar() {
      const ok = palavraConfere(campo.value);
      agora.disabled = !ok;
      status.textContent = ok ? TEXTOS_APAGAR.botaoLigado : TEXTOS_APAGAR.botaoDesligado;
    }
    campo.addEventListener('input', atualizar);

    // Desliga os 4 controles de uma vez (sem toque duplo).
    function travarTudo() {
      topo.disabled = true;
      campo.disabled = true;
      nao.disabled = true;
      agora.disabled = true;
    }

    // Um toque (ou Enter) só: tudo desliga e aparece "Apagando...". O 2º toque não faz nada.
    async function executar() {
      if (agora.disabled || !palavraConfere(campo.value)) return;
      travarTudo();
      textoAgora.textContent = TEXTOS_APAGAR.apagando;
      status.textContent = TEXTOS_APAGAR.apagando;
      await apagar.apagar(campo.value); // a palavra passa direto, sem ser guardada
      redesenhar(true); // sucesso: convite; falha: tela da falha
    }
    agora.addEventListener('click', executar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); executar(); } });

    if (apagando) {
      travarTudo();
      textoAgora.textContent = TEXTOS_APAGAR.apagando;
    }
    barra.append(nao, agora);
    const coluna = el('div', 'coluna-cheia');
    coluna.append(topo, h1, depois, bloco, status, barra);
    secao.append(coluna);
    return campo;
  }

  // Falha: continua no passo do apagar, com "Tentar de novo". Mensagem FIXA, sem detalhe.
  function desenharFalha() {
    const topo = criarVoltar(voltarUmPasso);
    const h1 = criarTitulo(TEXTOS_APAGAR.tituloAviso);
    const regiao = criarRegiaoAviso('aviso-apagar-falha');
    h1.setAttribute('aria-describedby', 'aviso-apagar-falha');
    // O aviso entra um instante depois de a região estar na tela, para o leitor anunciar.
    setTimeout(() => {
      if (regiao.isConnected) regiao.mostrar(TEXTOS_APAGAR.falha, { apoio: TEXTOS_APAGAR.falhaApoio, forte: true });
    }, 100);

    const barra = el('div', 'barra-fim-tela');
    const tentar = botao('Tentar de novo', 'botao-salvar botao-largo');
    const nao = botao('Não apagar', 'botao-secundario botao-largo');
    nao.addEventListener('click', naoApagar);
    // Desliga tudo enquanto repete (sem toque duplo); o resultado redesenha a tela.
    tentar.addEventListener('click', async () => {
      tentar.disabled = true;
      nao.disabled = true;
      topo.disabled = true;
      tentar.textContent = TEXTOS_APAGAR.apagando;
      await apagar.tentarDeNovo();
      redesenhar(true);
    });
    barra.append(tentar, nao);
    const coluna = el('div', 'coluna-cheia');
    coluna.append(topo, h1, regiao, barra);
    secao.append(coluna);
    return h1;
  }

  // Escolhe a tela pelo passo do fluxo. Devolve o elemento que recebe o foco.
  function desenhar() {
    const passo = apagar.obterPasso();
    if (passo === 'aviso') return desenharAviso();
    if (passo === 'confirmar' || passo === 'apagando') return desenharConfirmar();
    return desenharFalha();
  }

  return { desenhar };
}
