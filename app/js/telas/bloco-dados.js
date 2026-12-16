// Bloco "Meus dados" (fim da tela Dia): aviso de onde os dados ficam, "Baixar cópia dos meus
// dados" (D33) e "Restaurar cópia" (D34). Foi tirado do dia.js para ele não ficar enorme.
//
// Uso: criarBlocoDados({ avisar, aoRestaurar })
//   avisar      -> aviso curto na parte de baixo da tela (vem do abas.js)
//   aoRestaurar -> chamada depois de restaurar, para a tela do Dia redesenhar os dados
//
// Segurança: nada é enviado à internet; o arquivo é lido só no aparelho.
// Todo texto entra na tela com textContent. innerHTML só nos ícones, que são nossos.
import { baixarCopia } from '../exportar.js';
import { conferirCopia, restaurarCopia } from '../dados/repositorio.js';
import { LIMITE_BYTES } from '../dados/validar-copia.js';
import { abrirFolhaRestaurar } from './folha-restaurar.js';

// Mensagens calmas (design.md): sempre dizem que os dados continuam como estavam.
const ERROS = {
  invalido: 'Não consegui ler este arquivo. Seus dados continuam como estavam. Escolha um arquivo baixado por este app (nome minha-rotina-...json).',
  'versao-nova': 'Esta cópia vem de uma versão mais nova do app. Seus dados continuam como estavam. Atualize o app (feche e abra de novo) e tente outra vez.',
  vazia: 'Esta cópia está vazia, então não troquei nada. Seus dados continuam como estavam. Escolha outra cópia.',
  grande: 'Este arquivo é grande demais para ser uma cópia do app. Seus dados continuam como estavam. Escolha um arquivo baixado por este app (nome minha-rotina-...json).',
  gravar: 'Não consegui guardar a cópia. Seus dados continuam como estavam. Libere espaço no aparelho e tente de novo.',
};

// Cria um <svg> decorativo (o texto do botão já diz o que ele faz).
function criarIcone(desenho) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icone-botao');
  svg.innerHTML = desenho;
  return svg;
}

// Botão secundário de largura total, com ícone + texto.
function criarBotaoCopia(desenho, texto) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao-secundario botao-copia';
  const rotulo = document.createElement('span');
  rotulo.textContent = texto;
  botao.append(criarIcone(desenho), rotulo);
  return botao;
}

export function criarBlocoDados({ avisar, aoRestaurar } = {}) {
  const bloco = document.createElement('section');
  bloco.className = 'bloco-dados';
  bloco.setAttribute('aria-labelledby', 'titulo-meus-dados');
  const titulo = document.createElement('h2');
  titulo.id = 'titulo-meus-dados';
  titulo.textContent = 'Meus dados';

  // Aviso discreto: nesta etapa nada vai para a nuvem.
  const aviso = document.createElement('p');
  aviso.className = 'aviso-dados';
  aviso.textContent = 'Seus dados ficam só neste aparelho. Se você limpar os dados do navegador, trocar de celular ou desinstalar o app, perde tudo.';

  const apoio = document.createElement('p');
  apoio.className = 'apoio-dados';
  apoio.textContent = 'Ele traz suas tarefas, rotinas e áreas. O arquivo fica sem proteção no seu aparelho: guarde em lugar seguro e apague se não precisar mais. Para trazer uma cópia de volta, use Restaurar cópia.';

  const botaoBaixar = criarBotaoCopia('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>', 'Baixar cópia dos meus dados');
  const botaoRestaurar = criarBotaoCopia('<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>', 'Restaurar cópia'); // seta para cima
  botaoRestaurar.classList.add('botao-restaurar'); // 12px de espaço acima

  // Seletor de arquivos escondido: o botão "Restaurar cópia" o aciona (fora da ordem de Tab).
  const entradaArquivo = document.createElement('input');
  entradaArquivo.type = 'file';
  entradaArquivo.accept = '.json,application/json';
  entradaArquivo.hidden = true;
  entradaArquivo.tabIndex = -1;

  // Região de mensagem (lida pelo leitor de tela sem tirar o foco do botão).
  const mensagem = document.createElement('p');
  mensagem.className = 'mensagem-copia';
  mensagem.setAttribute('role', 'status'); // role status = aria-live polite
  mensagem.setAttribute('aria-live', 'polite');
  let relogioMensagem = null;
  function mostrarMensagem(texto, { erro = false } = {}) {
    clearTimeout(relogioMensagem);
    mensagem.classList.toggle('erro-copia', erro);
    mensagem.textContent = texto ? (erro ? '⚠ ' : '✓ ') + texto : '';
    // Sucesso some sozinho em ~6 s; o erro fica até a próxima tentativa.
    if (texto && !erro) relogioMensagem = setTimeout(() => { mensagem.textContent = ''; }, 6000);
  }

  // ---- Baixar cópia (D33) ----
  let baixando = false; // trava contra dois cliques seguidos
  botaoBaixar.addEventListener('click', async () => {
    if (baixando) return;
    baixando = true;
    try {
      const resultado = await baixarCopia();
      if (resultado === 'vazio') mostrarMensagem('Ainda não há tarefas nem rotinas para exportar.');
      else mostrarMensagem('Cópia baixada. Procure o arquivo na pasta Downloads. Ele não tem proteção: apague quando não precisar mais.');
    } catch (erro) {
      mostrarMensagem('Não consegui baixar. Seu navegador pode ter bloqueado o download. Tente de novo ou permita downloads para este site.', { erro: true });
    } finally {
      baixando = false;
      botaoBaixar.focus(); // o foco fica no botão
    }
  });

  // ---- Restaurar cópia (D34) ----
  // Passo 1: o botão abre o seletor de arquivos do aparelho.
  botaoRestaurar.addEventListener('click', () => {
    mostrarMensagem('');
    entradaArquivo.click();
  });

  let lendo = false; // trava enquanto o arquivo é lido e conferido
  // Passo 2: arquivo escolhido -> confere tudo ANTES de abrir a folha de confirmação.
  entradaArquivo.addEventListener('change', async () => {
    const arquivo = entradaArquivo.files && entradaArquivo.files[0];
    if (!arquivo || lendo) return; // fechou o seletor sem escolher: nada acontece
    lendo = true;
    try {
      // Limite de 2 MB já pelo tamanho do arquivo (antes de ler). A conferência repete o limite.
      if (arquivo.size > LIMITE_BYTES) { mostrarMensagem(ERROS.grande, { erro: true }); return; }
      let texto;
      try {
        texto = await arquivo.text(); // lido só no aparelho, sem rede
      } catch (_) {
        mostrarMensagem(ERROS.invalido, { erro: true });
        return;
      }
      const conferida = await conferirCopia(texto); // não grava nada
      if (!conferida.ok) {
        mostrarMensagem(ERROS[conferida.motivo] || ERROS.invalido, { erro: true });
        return;
      }
      // Arquivo bom: pede a confirmação. Só grava se ela tocar em "Substituir meus dados".
      abrirFolhaRestaurar({
        resumo: conferida.resumo,
        focoAoFechar: botaoRestaurar,
        aoSubstituir: async () => {
          const r = await restaurarCopia(conferida.dados);
          return r.ok ? { ok: true } : { ok: false, mensagem: ERROS.gravar };
        },
        aoFechar: (resultado) => {
          if (resultado !== 'restaurou') return; // cancelou: nada mudou
          if (aoRestaurar) aoRestaurar(); // a tela do Dia relê os dados (as outras telas se atualizam ao abrir)
          if (avisar) avisar('✓ Cópia restaurada.', { duracao: 6000 });
        },
      });
    } finally {
      // Limpa o seletor: assim dá para escolher o MESMO arquivo outra vez.
      entradaArquivo.value = '';
      lendo = false;
    }
  });

  bloco.append(titulo, aviso, apoio, botaoBaixar, botaoRestaurar, entradaArquivo, mensagem);
  return bloco;
}
