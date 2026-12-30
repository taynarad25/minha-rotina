// Cartão "Como você se sentiu hoje?" (E2-F4-H1, D80 a D84): fica no topo da terapia ABERTA.
// A lógica (guardar, tirar, o que está marcado e ainda não guardado) mora em terapia/fluxo-humor.js
// (sem tela, testada no Node). Aqui só DESENHAMOS o que o fluxo diz e chamamos os métodos dele.
//
// Regras desta tela (docs/design.md, "Registrar o humor do dia"):
//  - todo texto entra com textContent; innerHTML só dentro de criarIcone (desenhos FIXOS nossos);
//  - o humor nunca vai para título da aba, URL, console nem storage: só existe na tela e no cofre;
//  - sem vermelho/verde de "bom e ruim", sem sequência, sem gráfico, sem "você ainda não registrou";
//  - o estado nunca é só cor: sempre ícone ou palavras junto (tracejado, ✓, texto).
//
// Os estados do cartão (cada um é uma combinação do que o fluxo sabe):
//   carregando  lendo o cofre (carinhas desligadas)
//   vazio       nada guardado e nada marcado ("Guardar" desligado)
//   pendente    marcou e ainda não guardou
//   trocando    já havia humor guardado e ela marcou outra carinha
//   guardado    humor do dia guardado (cartão verde-claro)
//   bloqueado   dado ilegível ou falha ao ler (nada é gravado nem apagado)
// Por cima disso, duas coisas passageiras: "guardando"/"tirando" (tudo desligado) e uma falha.
import { palavraDaNota, NOTAS } from '../terapia/humor.js';
import { formatarParaExibir, hoje } from '../dados/datas.js';
import { criarIcone } from './icone.js';
import { criarFolha, criarBotaoFolha } from './componentes-folha.js';
import { el, botao, criarRegiaoAviso, ICONE_AVISO, ICONE_CHECK } from './terapia-ui.js';

// Todos os textos do cartão, uma vez só (o teste confere com o design).
export const TEXTOS_HUMOR = {
  pergunta: 'Como você se sentiu hoje?',
  carregando: 'Carregando...',
  vazio: 'Toque na carinha que mais combina com hoje.',
  dicaGuardar: 'Marque uma carinha para guardar.',
  guardar: 'Guardar',
  guardarTroca: 'Guardar a troca',
  deixar: 'Deixar como estava',
  guardando: 'Guardando...',
  tentarDeNovo: 'Tentar de novo',
  marcado: (nota) => `Marcado: ${nota} (${palavraDaNota(nota)}). Ainda não guardado.`,
  marcadoFalado: (nota) => `Marcado: ${nota}, ${palavraDaNota(nota)}. Ainda não guardado.`,
  trocando: (nota, antes) => `Marcado: ${nota} (${palavraDaNota(nota)}). Ainda não guardado. Guardado até agora: ${antes} (${palavraDaNota(antes)}).`,
  trocandoFalado: (nota, antes) => `Marcado: ${nota}, ${palavraDaNota(nota)}. Ainda não guardado. Guardado até agora: ${antes}, ${palavraDaNota(antes)}.`,
  guardado: (nota) => `Humor de hoje: ${nota} (${palavraDaNota(nota)})`,
  guardadoFalado: (nota) => `Humor de hoje guardado: ${nota}, ${palavraDaNota(nota)}. Guardado só neste aparelho.`,
  soNesteAparelho: 'Guardado só neste aparelho',
  quererTrocar: 'Quer trocar? Toque em outra carinha até a meia-noite.',
  tirar: 'Tirar o humor de hoje',
  falhaGuardar: 'Não foi possível guardar o humor. A nota que você marcou continua aqui.',
  outraAba: (outra, agora) =>
    `Em outra aba este dia estava como ${outra} (${palavraDaNota(outra)}). Ficou o que você escolheu agora: ${agora} (${palavraDaNota(agora)}).`,
  // Folha de confirmação ("perguntar" da terapia).
  folhaTitulo: 'Tirar o humor de hoje?',
  folhaTexto: (nota) =>
    `O humor de hoje (${nota}, ${palavraDaNota(nota)}) será apagado deste aparelho. Os outros dias não mudam. Você pode marcar de novo depois.`,
  manter: 'Manter o humor',
  tirando: 'Tirando...',
  tirado: 'O humor de hoje foi tirado.',
  falhaTirar: 'Não foi possível tirar o humor. Ele continua guardado.',
  // Sem texto no design: frases curtas no mesmo tom (dívida registrada para o design conferir).
  ilegivel: 'Não foi possível ler o humor guardado neste aparelho. Nada foi apagado.',
  falhaAbrir: 'Não foi possível abrir o humor de hoje agora.',
};

// Desenhos das 5 carinhas: linhas pretas sobre branco, SEM cor de pele, amarelo, verde nem vermelho.
// Elas diferem pela boca e pelas sobrancelhas (não pela cor). Área de 32 x 32. Texto FIXO nosso.
const ROSTO_BASE = '<circle cx="16" cy="16" r="13"/><circle cx="11.5" cy="14" r="1" fill="currentColor"/><circle cx="20.5" cy="14" r="1" fill="currentColor"/>';
export const ROSTOS = {
  1: ROSTO_BASE + '<path d="M8 10 L13 12 M24 10 L19 12"/><path d="M8 25 Q16 17 24 25"/>', // boca bem para baixo, sobrancelhas inclinadas
  2: ROSTO_BASE + '<path d="M9 11 L13 12 M23 11 L19 12"/><path d="M9 24 Q16 20 23 24"/>', // curva leve para baixo
  3: ROSTO_BASE + '<path d="M9 23 L23 23"/>',                                              // boca reta
  4: ROSTO_BASE + '<path d="M9 21 Q16 26 23 21"/>',                                        // curva leve para cima
  5: ROSTO_BASE + '<path d="M8 20 Q16 30 24 20"/>',                                        // sorriso aberto
};
const CAIXA_ROSTO = '0 0 32 32';
// Lápis (marcado, ainda não guardado): ícone para o estado não depender só do tracejado.
const ICONE_LAPIS = '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>';
// "i" de informação (aviso de outra aba).
const ICONE_INFO = '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>';

export function criarRosto(nota, classe) {
  return criarIcone(ROSTOS[nota], classe, CAIXA_ROSTO);
}

// Cria o cartão. "humor" é o fluxo (terapia/fluxo-humor.js).
// "aoAbrirFolha(f)" e "aoFecharFolha()" avisam a tela da terapia que uma folha abriu/fechou
// (para o botão Voltar do Android fechar a pergunta em vez de sair).
// Devolve { cartao, iniciar(), limpar() }: a tela põe o cartão no lugar, chama iniciar() e,
// quando a tela é redesenhada, limpar().
export function criarCartaoHumor({ humor, aoAbrirFolha = () => {}, aoFecharFolha = () => {} }) {
  let vivo = true;          // false depois de limpar(): nada mais mexe nesta tela
  let carregando = true;    // esperando o cofre ser lido
  let falhaAbrir = false;   // não deu para ler o cofre
  let ocupado = null;       // null | 'guardando' | 'tirando'
  let falha = null;         // null | 'guardar' | 'tirar'
  let faixaTirado = false;  // mostra "O humor de hoje foi tirado." até ela mexer em outra coisa
  let folha = null;         // a folha de confirmação, se estiver aberta
  let linkTirar = null;     // o link "Tirar o humor de hoje" (para devolver o foco)

  // ---------- Esqueleto: tudo fica no DOM; só o conteúdo muda ----------
  const cartao = el('div', 'cartao-humor');
  cartao.setAttribute('role', 'group');
  cartao.setAttribute('aria-labelledby', 'humor-pergunta');
  const pergunta = el('h2', 'humor-pergunta', TEXTOS_HUMOR.pergunta);
  pergunta.id = 'humor-pergunta';
  const data = el('p', 'humor-data', '');
  data.id = 'humor-data';
  // Linha de estado: role=status (o leitor de tela fala quando muda) e recebe foco depois de uma ação.
  const estado = el('p', 'humor-estado', '');
  estado.setAttribute('role', 'status');
  estado.setAttribute('aria-live', 'polite');
  estado.tabIndex = -1;
  const grupo = el('div', 'humor-carinhas');
  grupo.setAttribute('role', 'radiogroup');
  grupo.setAttribute('aria-labelledby', 'humor-pergunta');
  grupo.setAttribute('aria-describedby', 'humor-data');
  const faixa = criarRegiaoAviso('humor-faixa'); // role=status; falhas, aviso de outra aba, "foi tirado"
  faixa.tabIndex = -1;
  const detalhes = el('div', 'humor-detalhes'); // "Guardado só neste aparelho" e "Quer trocar?"
  const botoes = el('div', 'humor-botoes');

  // As 5 carinhas são botões de rádio. O desenho fica escondido do leitor; ele lê "4, Bem".
  const carinhas = NOTAS.map(({ nota, palavra }) => {
    const b = botao('', 'carinha');
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', `${nota}, ${palavra}`);
    const selo = criarIcone(ICONE_CHECK, 'carinha-selo'); // ✓ da carinha guardada
    selo.setAttribute('hidden', '');
    b.append(criarRosto(nota, 'rosto'), el('span', 'carinha-numero', String(nota)), el('span', 'carinha-palavra', palavra), selo);
    b.addEventListener('click', () => escolher(nota));
    b.addEventListener('keydown', (e) => aoTeclar(e, nota));
    grupo.append(b);
    return { nota, b, selo };
  });

  cartao.append(pergunta, data, estado, grupo, faixa, detalhes, botoes);

  // ---------- Leitura do estado ----------
  function modo() {
    if (carregando) return 'carregando';
    if (falhaAbrir || humor.estaIlegivel()) return 'bloqueado';
    const g = humor.obterGuardado();
    const p = humor.obterPendente();
    if (p === null) return g === null ? 'vazio' : 'guardado';
    return g === null ? 'pendente' : 'trocando';
  }

  // Linha de estado: o que se VÊ (escondido do leitor) e o que o leitor FALA (escondido da vista).
  function mostrarEstado(visual, falado, { forte = false, icone = null, nota = null } = {}) {
    const v = el('span', 'humor-estado-visual' + (forte ? ' humor-estado-forte' : ''));
    v.setAttribute('aria-hidden', 'true');
    if (icone) v.append(criarIcone(icone, 'icone'));
    if (nota !== null) v.append(criarRosto(nota, 'rosto-mini'));
    v.append(el('span', '', visual));
    estado.replaceChildren(v, el('span', 'so-leitor', falado));
  }

  // ---------- Desenho ----------
  // Redesenha só as partes que mudam. As carinhas NÃO são recriadas (o foco fica onde está).
  function atualizar() {
    if (!vivo) return;
    const m = modo();
    const g = humor.obterGuardado();
    const p = humor.obterPendente();
    const marcada = p !== null ? p.nota : g;
    const dia = humor.obterDia() || hoje();
    data.textContent = formatarParaExibir(dia, { comDiaDaSemana: true });
    cartao.classList.toggle('cartao-guardado', m === 'guardado');

    // Carinhas: marcada (aria-checked), tracejada se pendente, verde com ✓ se guardada.
    const desligadas = ocupado !== null || m === 'carregando' || m === 'bloqueado';
    for (const { nota, b, selo } of carinhas) {
      b.setAttribute('aria-checked', String(marcada === nota));
      // Tab entra na marcada (ou na 1ª se nenhuma está marcada); as setas andam dentro do grupo.
      b.tabIndex = (marcada === null ? nota === 1 : marcada === nota) ? 0 : -1;
      b.disabled = desligadas;
      const guardadaAqui = g !== null && g === nota;
      b.classList.toggle('carinha-pendente', p !== null && p.nota === nota);
      b.classList.toggle('carinha-guardada', guardadaAqui && m !== 'trocando');
      b.classList.toggle('carinha-so-selo', guardadaAqui && m === 'trocando'); // na troca fica só o ✓
      selo.toggleAttribute('hidden', !guardadaAqui);
    }

    // Linha de estado.
    detalhes.replaceChildren();
    if (ocupado === 'guardando') mostrarEstado(TEXTOS_HUMOR.guardando, TEXTOS_HUMOR.guardando);
    else if (ocupado === 'tirando') mostrarEstado(TEXTOS_HUMOR.tirando, TEXTOS_HUMOR.tirando);
    else if (m === 'carregando') mostrarEstado(TEXTOS_HUMOR.carregando, TEXTOS_HUMOR.carregando);
    else if (m === 'bloqueado') {
      const t = humor.estaIlegivel() ? TEXTOS_HUMOR.ilegivel : TEXTOS_HUMOR.falhaAbrir;
      mostrarEstado(t, t, { icone: ICONE_AVISO });
    } else if (m === 'vazio') mostrarEstado(TEXTOS_HUMOR.vazio, TEXTOS_HUMOR.vazio);
    else if (m === 'pendente') {
      mostrarEstado(TEXTOS_HUMOR.marcado(p.nota), TEXTOS_HUMOR.marcadoFalado(p.nota), { icone: ICONE_LAPIS });
    } else if (m === 'trocando') {
      mostrarEstado(TEXTOS_HUMOR.trocando(p.nota, g), TEXTOS_HUMOR.trocandoFalado(p.nota, g), { icone: ICONE_LAPIS });
    } else {
      // guardado: ✓ + carinha pequena + "Humor de hoje: 4 (Bem)", e as duas linhas de apoio.
      mostrarEstado(TEXTOS_HUMOR.guardado(g), TEXTOS_HUMOR.guardadoFalado(g), { forte: true, icone: ICONE_CHECK, nota: g });
      const so = el('p', 'humor-so-aparelho');
      so.append(criarIcone(ICONE_CHECK, 'icone'), el('span', '', TEXTOS_HUMOR.soNesteAparelho));
      detalhes.append(so, el('p', 'humor-trocar', TEXTOS_HUMOR.quererTrocar));
    }

    desenharFaixa(m);
    desenharBotoes(m);
  }

  // Faixa de mensagem (uma por vez): falha > aviso de outra aba > "foi tirado".
  function desenharFaixa(m) {
    const aviso = humor.obterAviso();
    if (falha === 'guardar') faixa.mostrar(TEXTOS_HUMOR.falhaGuardar, { forte: true });
    else if (falha === 'tirar') faixa.mostrar(TEXTOS_HUMOR.falhaTirar, { forte: true });
    else if (m === 'guardado' && aviso !== null && aviso.tipo === 'outro-humor') {
      faixa.mostrar(TEXTOS_HUMOR.outraAba(aviso.nota, humor.obterGuardado()), { icone: ICONE_INFO, classe: 'aviso-info' });
    } else if (m === 'vazio' && faixaTirado) {
      faixa.mostrar(TEXTOS_HUMOR.tirado, { icone: ICONE_CHECK, classe: 'aviso-feito' });
    } else faixa.mostrar('');
  }

  // Botões de cada estado.
  function desenharBotoes(m) {
    botoes.replaceChildren();
    linkTirar = null;
    if (ocupado === 'guardando') {
      const b = botao(TEXTOS_HUMOR.guardando, 'botao-salvar botao-largo');
      b.disabled = true;
      botoes.append(b);
    } else if (ocupado === 'tirando') {
      // O "Tirando..." aparece na folha; aqui nada para tocar.
    } else if (m === 'bloqueado') {
      if (!humor.estaIlegivel()) botoes.append(botaoGuardarOuTentar(TEXTOS_HUMOR.tentarDeNovo, () => carregar()));
    } else if (m === 'vazio') {
      botoes.append(el('p', 'humor-dica', TEXTOS_HUMOR.dicaGuardar));
      const b = botao(TEXTOS_HUMOR.guardar, 'botao-salvar botao-largo');
      b.disabled = true;
      botoes.append(b);
    } else if (m === 'pendente' || m === 'trocando') {
      if (falha === 'guardar') {
        botoes.append(botaoGuardarOuTentar(TEXTOS_HUMOR.tentarDeNovo, guardar));
      } else {
        botoes.append(botaoGuardarOuTentar(m === 'trocando' ? TEXTOS_HUMOR.guardarTroca : TEXTOS_HUMOR.guardar, guardar));
      }
      if (m === 'trocando' && falha !== 'guardar') {
        const deixar = botao(TEXTOS_HUMOR.deixar, 'botao-secundario botao-largo');
        deixar.addEventListener('click', deixarComoEstava);
        botoes.append(deixar);
      }
    } else if (m === 'guardado') {
      if (falha === 'tirar') {
        botoes.append(botaoGuardarOuTentar(TEXTOS_HUMOR.tentarDeNovo, () => perguntarTirar(null)));
        const manter = botao(TEXTOS_HUMOR.manter, 'botao-secundario botao-largo');
        manter.addEventListener('click', () => { falha = null; atualizar(); if (linkTirar) linkTirar.focus(); });
        botoes.append(manter);
      } else {
        // Link-botão, sem cor de alerta (a confirmação vem na folha).
        linkTirar = botao(TEXTOS_HUMOR.tirar, 'botao-link botao-link-tirar-humor');
        linkTirar.addEventListener('click', () => perguntarTirar(linkTirar));
        botoes.append(linkTirar);
      }
    }
  }

  // Botão principal azul que roda uma ação (Guardar, Guardar a troca, Tentar de novo).
  function botaoGuardarOuTentar(texto, acao) {
    const b = botao(texto, 'botao-salvar botao-largo');
    b.addEventListener('click', acao);
    return b;
  }

  // ---------- Ações ----------

  // Ela tocou numa carinha: só MARCA (em memória). Guardar é um passo à parte.
  function escolher(nota) {
    if (ocupado !== null || !humor.escolher(nota)) return;
    falha = null;
    faixaTirado = false;
    atualizar();
    carinhas[nota - 1].b.focus(); // a carinha tocada mantém o foco
  }

  // Teclado no grupo de rádio: setas movem e marcam; Espaço e Enter marcam (o clique já cuida).
  function aoTeclar(e, nota) {
    const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!passo) return;
    e.preventDefault();
    escolher(((nota - 1 + passo + 5) % 5) + 1);
  }

  // "Deixar como estava": larga a troca sem gravar nada (1 toque).
  function deixarComoEstava() {
    if (ocupado !== null) return;
    humor.desistir();
    falha = null;
    atualizar();
    estado.focus();
  }

  // "Guardar" / "Guardar a troca" / "Tentar de novo". Uma gravação só: toque duplo não repete.
  async function guardar() {
    if (ocupado !== null || humor.obterPendente() === null) return;
    ocupado = 'guardando';
    falha = null;
    atualizar();
    const r = await humor.guardar();
    if (!vivo) return; // trancou ou a tela foi trocada: quem redesenhou já cuidou de tudo
    ocupado = null;
    if (r.ok) {
      atualizar();
      estado.focus(); // o leitor diz "Humor de hoje guardado: 4, Bem. Guardado só neste aparelho."
    } else if (r.motivo === 'ilegivel') {
      atualizar(); // vira "bloqueado"
      estado.focus();
    } else {
      // 'nao-guardou' (ou 'trancou' sem a tela ter trancado): a nota continua marcada.
      falha = 'guardar';
      atualizar();
      faixa.focus(); // foco na caixa; o botão "Tentar de novo" vem logo depois (Tab)
    }
  }

  // "Tirar o humor de hoje": pergunta primeiro (folha). O foco inicial é "Manter o humor" (o seguro).
  function perguntarTirar(origem) {
    const nota = humor.obterGuardado();
    if (ocupado !== null || nota === null || folha !== null) return;
    const f = criarFolha({
      focoAoFechar: origem, // ao fechar, o foco volta ao link (ou a nada, se ele já não existe)
      estaOcupada: () => ocupado === 'tirando',
      aoFechar: (resultado) => {
        folha = null;
        aoFecharFolha();
        if (!vivo) return;
        if (resultado === 'tirou' || resultado === 'falhou') mostrarFimDeTirar(resultado === 'tirou');
        // 'cancelou' (Manter, Esc, toque no fundo): nada muda; o foco já voltou ao link.
      },
    });
    folha = f;
    const h2 = el('h2', 'titulo-confirma', TEXTOS_HUMOR.folhaTitulo);
    const texto = el('p', 'texto-apoio', TEXTOS_HUMOR.folhaTexto(nota));
    const manter = criarBotaoFolha(TEXTOS_HUMOR.manter, 'botao-salvar');
    // Botão que apaga: borda âmbar e ⚠ (nunca azul preenchido, nunca "Sim"). Repete a consequência.
    const tirar = criarBotaoFolha('', 'botao-apagar-agora');
    const rotuloTirar = el('span', '', TEXTOS_HUMOR.tirar);
    tirar.append(criarIcone(ICONE_AVISO, 'icone-botao'), rotuloTirar);
    manter.addEventListener('click', () => f.fechar('cancelou'));
    tirar.addEventListener('click', async () => {
      if (ocupado !== null) return;
      ocupado = 'tirando';
      manter.disabled = true;
      tirar.disabled = true;
      rotuloTirar.textContent = TEXTOS_HUMOR.tirando;
      const r = await humor.tirar();
      if (!vivo) return; // trancou: limpar() já fechou a folha
      ocupado = null;
      // O Voltar do Android pode ter fechado a folha durante o "Tirando...": aí o fechar() não avisa
      // mais ninguém, e o cartão precisa ser acertado aqui.
      if (folha !== f) mostrarFimDeTirar(r.ok);
      else f.fechar(r.ok ? 'tirou' : 'falhou');
    });
    const par = el('div', 'botoes-folha botoes-empilham');
    par.append(manter, tirar);
    f.folha.setAttribute('aria-label', TEXTOS_HUMOR.folhaTitulo);
    f.folha.append(h2, texto, par);
    aoAbrirFolha(f);
    f.abrir(manter);
  }

  // Cartão depois de tentar tirar: "foi tirado" ou a caixa de falha, com o foco nela.
  function mostrarFimDeTirar(deuCerto) {
    faixaTirado = deuCerto;
    falha = deuCerto ? null : 'tirar';
    atualizar();
    if (deuCerto) estado.focus(); else faixa.focus();
  }

  // Lê o cofre e desenha. Se já sabemos o dia certo, desenha na hora (sem "Carregando...") e
  // confere de novo em seguida; o dia só muda aqui, ao redesenhar (a virada do dia, D81).
  async function carregar() {
    falhaAbrir = false;
    if (humor.estaCarregado() && (humor.obterPendente() !== null || humor.obterDia() === hoje())) carregando = false;
    else carregando = true;
    atualizar();
    const r = await humor.abrir();
    if (!vivo) return;
    carregando = false;
    falhaAbrir = !r.ok && r.motivo !== 'ilegivel';
    atualizar();
  }

  return {
    cartao,
    iniciar: carregar,
    // A tela vai ser redesenhada (esconder o app, trancar, trocar de aba): fecha a pergunta e para tudo.
    limpar() {
      vivo = false; // primeiro desliga: o aoFechar da folha já não mexe em nada
      if (folha !== null) folha.fechar('cancelou');
    },
  };
}
