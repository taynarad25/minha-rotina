// Tela "Nova": formulário para criar uma TAREFA.
// (A opção Rotina entra na história E1-F5-H1; a estrutura já está pronta:
//  é só acrescentar outro formulário e um seletor Tarefa|Rotina no topo.)
//
// Os campos (título, área, data, observação) e suas regras vêm de componentes-form.js,
// o mesmo módulo usado pela folha "Editar tarefa".
import { criarTarefa } from '../dados/repositorio.js';
import { criarCamposTarefa } from './componentes-form.js';

// "avisar" e "irParaDia" vêm do abas.js (ver iniciarAbas).
export function criarTela({ avisar, irParaDia } = {}) {
  const secao = document.createElement('section');
  secao.className = 'tela-nova';

  const titulo = document.createElement('h1');
  titulo.textContent = 'Nova';

  // Aqui entrará o seletor Tarefa|Rotina (E1-F5-H1), escolhendo qual formulário mostrar.
  const form = criarFormularioTarefa({ avisar, irParaDia });
  secao.append(titulo, form);

  // O abas.js chama "atualizar" toda vez que a aba Nova é mostrada. Assim uma área criada,
  // renomeada ou removida em "Gerenciar áreas" aparece nos chips sem recarregar a página.
  // O título digitado e as outras escolhas ficam como estão.
  secao.atualizar = () => form.recarregarAreas();
  return secao;
}

// Formulário de TAREFA (devolve o <form> pronto).
function criarFormularioTarefa({ avisar, irParaDia }) {
  const form = document.createElement('form');
  form.noValidate = true; // as mensagens são nossas (mais claras e acessíveis)
  form.setAttribute('aria-label', 'Nova tarefa');

  const campos = criarCamposTarefa('nova');

  // ---- Botão Salvar (fixo acima das abas) ----
  const barra = document.createElement('div');
  barra.className = 'barra-salvar';
  const salvar = document.createElement('button');
  salvar.type = 'submit';
  salvar.className = 'botao-salvar';
  salvar.textContent = 'Salvar';
  // Erro geral (falha do repositório)
  const erroGeral = document.createElement('p');
  erroGeral.className = 'erro-geral';
  erroGeral.setAttribute('role', 'alert');
  erroGeral.hidden = true;
  barra.append(erroGeral, salvar);

  form.append(...campos.blocos, barra);

  // Aparência de "desativado" enquanto falta título ou data (mas o botão continua tocável).
  function atualizarAparenciaSalvar() {
    salvar.classList.toggle('incompleto', campos.incompleto());
  }
  form.addEventListener('input', atualizarAparenciaSalvar);
  form.addEventListener('click', atualizarAparenciaSalvar);

  // ---- Salvar ----
  let salvando = false; // trava contra toque duplo
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (salvando) return;
    erroGeral.hidden = true;

    // Valida; o foco vai ao PRIMEIRO campo com problema.
    if (!campos.validar()) {
      atualizarAparenciaSalvar();
      return;
    }

    salvando = true;
    salvar.disabled = true;
    try {
      const { titulo, areaId, data, observacao } = campos.ler();
      await criarTarefa({ titulo, areaId, data, feita: false, observacao });
      // Sucesso: limpa, vai para o Dia e avisa.
      campos.reiniciar();
      atualizarAparenciaSalvar();
      if (irParaDia) irParaDia();
      if (avisar) avisar('Tarefa salva.');
    } catch (erro) {
      // Mantém o que foi digitado para ela tentar de novo.
      erroGeral.textContent = 'Não foi possível salvar neste aparelho.';
      erroGeral.hidden = false;
    } finally {
      // Único ponto que reabilita o botão.
      salvando = false;
      salvar.disabled = false;
    }
  });

  atualizarAparenciaSalvar();
  form.recarregarAreas = campos.recarregarAreas; // usado pela tela para atualizar os chips
  return form;
}
