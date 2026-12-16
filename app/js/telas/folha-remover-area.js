// Folha "Remover [área]?": só abre quando a área TEM tarefas (sem tarefas, remove direto).
// Oferece as duas opções da D24 e Cancelar. O foco começa em "Cancelar" (o caminho seguro).
//
// Uso: abrirFolhaRemoverArea({ nome, tarefas, feitas, rotinas, focoAoFechar, aoFechar })
// aoFechar(resultado): { tipo: 'cancelou' } ou { tipo: 'removeu', tarefas, rotinas, itens }.
// Texto do nome da área: só textContent.
import { removerArea } from '../dados/repositorio.js';
import { contar } from './texto.js';
import { criarFolha, criarBotaoFolha } from './componentes-folha.js';

const ERRO_REMOVER = 'Não consegui remover. Seus dados continuam como estavam. Tente de novo.';

// Aviso de que apagar não tem volta. Só com tarefas (o caso até a E4): "A tarefa será apagada" /
// "As 4 tarefas serão apagadas". Com rotinas também: "3 tarefas e 1 rotina serão apagadas".
function fraseApagar(tarefas, rotinas) {
  if (rotinas > 0) {
    return `⚠ ${contar(tarefas, 'tarefa', 'tarefas')} e ${contar(rotinas, 'rotina', 'rotinas')} serão apagadas. Não dá para desfazer.`;
  }
  return `⚠ ${tarefas === 1 ? 'A tarefa será apagada' : `As ${tarefas} tarefas serão apagadas`}. Não dá para desfazer.`;
}

export function abrirFolhaRemoverArea({ id, nome, tarefas, feitas, rotinas, focoAoFechar, aoFechar }) {
  let ocupado = false;
  const f = criarFolha({ focoAoFechar, aoFechar, estaOcupada: () => ocupado });

  const titulo = document.createElement('h2');
  titulo.id = 'folha-remover-titulo';
  titulo.textContent = `Remover ${nome}?`;

  // "Casa tem 4 tarefas. O que você quer fazer com elas?" (rotinas só entram se existirem, D39)
  const total = tarefas + rotinas;
  const partes = [contar(tarefas, 'tarefa', 'tarefas')];
  if (rotinas > 0) partes.push(contar(rotinas, 'rotina', 'rotinas'));
  const texto = document.createElement('p');
  texto.id = 'folha-remover-texto';
  texto.textContent = `${nome} tem ${partes.join(' e ')}. O que você quer fazer com ${total === 1 ? 'ela' : 'elas'}?`
    + (feitas > 0 ? ' Contando as que já estão feitas.' : '');
  f.folha.setAttribute('aria-labelledby', titulo.id);
  f.folha.setAttribute('aria-describedby', texto.id);

  // Cada opção = botão + frase de apoio ligada a ele (aria-describedby).
  function criarOpcao(rotulo, classe, idApoio, textoApoio, comAviso) {
    const grupo = document.createElement('div');
    grupo.className = 'opcao-remover';
    const botao = criarBotaoFolha(rotulo, classe);
    botao.setAttribute('aria-describedby', idApoio);
    const apoio = document.createElement('p');
    apoio.id = idApoio;
    apoio.className = comAviso ? 'apoio-opcao aviso-restaurar' : 'apoio-opcao';
    apoio.textContent = textoApoio;
    grupo.append(botao, apoio);
    return { grupo, botao };
  }
  const manter = criarOpcao('Remover a área e manter as tarefas', 'botao-salvar', 'remover-apoio-manter',
    'As tarefas ficam em Sem área e continuam aparecendo na tela do dia.', false);
  const apagar = criarOpcao('Remover a área e apagar as tarefas', 'botao-secundario', 'remover-apoio-apagar',
    fraseApagar(tarefas, rotinas), true);
  const cancelar = criarBotaoFolha('Cancelar', 'botao-neutro');
  const erro = document.createElement('p');
  erro.className = 'mensagem-copia erro-copia';
  erro.setAttribute('role', 'status');

  f.folha.append(titulo, texto, manter.grupo, apagar.grupo, cancelar, erro);
  cancelar.addEventListener('click', () => { if (!ocupado) f.fechar({ tipo: 'cancelou' }); });

  async function remover(itens, botaoEscolhido, rotuloOriginal) {
    if (ocupado) return;
    ocupado = true;
    erro.textContent = '';
    for (const b of [manter.botao, apagar.botao, cancelar]) b.disabled = true;
    botaoEscolhido.textContent = 'Removendo...';
    let resultado;
    try {
      resultado = await removerArea(id, { itens });
    } catch (e) {
      console.error('Falha ao remover a área.');
      resultado = { ok: false };
    }
    ocupado = false;
    if (resultado.ok) {
      f.fechar({ tipo: 'removeu', tarefas: resultado.tarefas, rotinas: resultado.rotinas, itens });
      return;
    }
    // Falhou: nada mudou; a folha continua aberta e o foco volta ao Cancelar.
    for (const b of [manter.botao, apagar.botao, cancelar]) b.disabled = false;
    botaoEscolhido.textContent = rotuloOriginal;
    erro.textContent = `⚠ ${ERRO_REMOVER}`;
    cancelar.focus();
  }
  manter.botao.addEventListener('click', () => remover('manter', manter.botao, 'Remover a área e manter as tarefas'));
  apagar.botao.addEventListener('click', () => remover('apagar', apagar.botao, 'Remover a área e apagar as tarefas'));

  f.abrir(cancelar);
}
