// Telas de "Entrar na aba Terapia com o PIN" (E2-F2-H2, parte 1): entrar, destrancada
// (provisória), falha ao salvar e "Esqueci o PIN: em breve". Quem decide qual desenhar é
// terapia.js; a lógica (PIN certo/errado, trancar, salvar antes) mora em
// terapia/fluxo-entrar.js (sem tela, testado no Node).
//
// Regras de segurança desta tela:
//  - o PIN só existe na variável "pin" dentro de enviar() e no campo; o campo é limpo ao terminar;
//  - qualquer erro mostra uma mensagem FIXA (nunca o erro do cofre); nada vai a console/URL/storage;
//  - todo texto entra com textContent (via terapia-ui.js).
import { MENSAGENS_ENTRAR } from '../terapia/fluxo-entrar.js';
import { MENSAGENS_PIN, TAMANHO_PIN } from '../terapia/pin-regras.js';
import { criarIcone } from './icone.js';
import {
  el, botao, criarTitulo, criarVoltar, criarRegiaoAviso, criarCampoPin,
  ICONE_CADEADO, ICONE_CADEADO_ABERTO,
} from './terapia-ui.js';

// Se abrir demorar mais que isto, o botão troca "Aguarde..." por "Abrindo..." (D52).
const MS_ABRINDO = 1000;

// "redesenhar(focar)" pede à terapia.js para desenhar de novo o estado atual.
export function criarTelasEntrar({ secao, entrada, redesenhar, irParaDia }) {
  // Mostra na região o recado guardado (trancada, ja-existe...) ou nada.
  function mostrarRecado(regiao) {
    const r = entrada.obterRecado();
    if (r === 'trancada') {
      regiao.mostrar(MENSAGENS_ENTRAR.trancada, { apoio: MENSAGENS_ENTRAR['trancada-apoio'], icone: ICONE_CADEADO });
    } else if (r === 'trancada-sem-salvar') {
      regiao.mostrar(MENSAGENS_ENTRAR['trancada-sem-salvar'], { icone: ICONE_CADEADO });
    } else if (r === 'ja-existe') {
      regiao.mostrar(MENSAGENS_ENTRAR['ja-existe'], { forte: true });
    }
  }

  // Cofre existente e trancado: cadeado, "Terapia protegida", campo do PIN.
  function desenharEntrar() {
    const h1 = criarTitulo('Terapia');
    const regiao = criarRegiaoAviso('aviso-entrar');
    mostrarRecado(regiao);
    const linha = el('p', 'linha-trancada');
    linha.append(criarIcone(ICONE_CADEADO, 'icone-grande'), el('span', '', 'Terapia protegida'));
    const apoio = el('p', 'texto-apoio', 'Digite seu PIN para entrar.');
    const bloco = criarCampoPin('PIN de 6 números', 'pin-entrar', regiao);
    const campo = bloco.campo;
    const entrar = botao('Entrar', 'botao-salvar botao-largo');
    entrar.setAttribute('aria-live', 'polite'); // lê "Aguarde..." e "Abrindo..."
    const esqueci = botao('Esqueci o PIN', 'botao-link');

    // A faixa some quando ela começa a digitar (menos o aviso de "só números").
    campo.addEventListener('input', () => {
      if (regiao.textContent !== MENSAGENS_PIN['nao-numerico']) {
        regiao.mostrar('');
        entrada.limparRecado();
      }
    });

    function ligar(ligado) {
      campo.disabled = !ligado;
      esqueci.disabled = !ligado;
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
      if (r.motivo === 'incorreto') {
        regiao.mostrar(MENSAGENS_ENTRAR.incorreto);
        campo.classList.add('com-erro');
      } else if (r.motivo !== 'ocupado') {
        regiao.mostrar(MENSAGENS_ENTRAR.inesperado);
      }
      campo.focus();
    }
    entrar.addEventListener('click', enviar);
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } });
    esqueci.addEventListener('click', () => { entrada.irParaEsqueci(); redesenhar(true); });

    secao.append(h1, regiao, linha, apoio, bloco, entrar, esqueci);
    return campo;
  }

  // Aberta (provisória até a E2-F4 trazer os registros).
  function desenharDestrancada() {
    const caixa = el('div', 'caixa-pronta');
    const h1 = criarTitulo('');
    h1.append(criarIcone(ICONE_CADEADO_ABERTO, 'icone-grande'), el('span', '', 'Terapia protegida'));
    h1.className = 'titulo-terapia titulo-com-icone';
    const texto = el('p', 'texto-apoio', 'Você entrou. Registrar o dia chega nas próximas etapas.');
    const aviso = criarRegiaoAviso('aviso-destrancada');
    aviso.mostrar('Por enquanto, não guarde nada de verdade aqui.');
    const trancar = botao('Trancar agora', 'botao-salvar botao-largo');
    const ir = botao('Ir para o Dia', 'botao-secundario botao-largo');
    trancar.addEventListener('click', async () => {
      trancar.disabled = true;
      await entrada.trancarAgora();
      redesenhar(true); // tranca (campo do PIN) ou mostra a falha ao salvar
    });
    ir.addEventListener('click', () => { if (irParaDia) irParaDia(); });
    caixa.append(h1, texto, aviso, trancar, ir);
    secao.append(caixa);
    return h1;
  }

  // Não deu para salvar antes de trancar: a terapia continua aberta e ela escolhe.
  function desenharFalhaGravacao() {
    const caixa = el('div', 'caixa-pronta');
    const h1 = criarTitulo('');
    h1.append(criarIcone(ICONE_CADEADO_ABERTO, 'icone-grande'), el('span', '', 'Terapia protegida'));
    h1.className = 'titulo-terapia titulo-com-icone';
    const aviso = criarRegiaoAviso('aviso-gravacao');
    aviso.mostrar(MENSAGENS_ENTRAR['gravacao-falhou'], { forte: true });
    const apoio = el('p', 'texto-apoio', MENSAGENS_ENTRAR['gravacao-falhou-apoio']);
    const tentar = botao('Tentar salvar de novo', 'botao-salvar botao-largo');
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

  // "Esqueci o PIN": em breve (a E2-F2-H3 faz de verdade).
  function desenharEsqueci() {
    const voltar = () => { entrada.voltarDoEsqueci(); redesenhar(true); };
    const topo = criarVoltar(voltar);
    const h1 = criarTitulo('Esqueci o PIN');
    const texto = el('p', 'texto-grande', 'Em breve.');
    const apoio = el('p', 'texto-apoio', 'Esta parte ainda está sendo feita. Sua terapia continua guardada e nada foi apagado.');
    const b = botao('Voltar', 'botao-salvar botao-largo');
    b.addEventListener('click', voltar);
    secao.append(topo, h1, texto, apoio, b);
    return h1;
  }

  return { desenharEntrar, desenharDestrancada, desenharFalhaGravacao, desenharEsqueci };
}
