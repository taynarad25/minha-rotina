// Agrupamento das tarefas por área (E1-F3-H1). Funções PURAS: não usam tela (DOM) nem
// localStorage, só recebem listas e devolvem listas. Por isso dá para testar no Node.
// Só LÊ os dados: nada aqui grava ou altera tarefas e áreas.
import { dataValida, feitaEmValida } from './datas.js';

// "Identidade" do grupo "Sem área". Não é um id de verdade: é só uma marca nossa para a tela
// saber que a linha é a do "Sem área" (os ids reais são gerados pelo app e não têm esse formato).
export const ID_SEM_AREA = '__sem_area__';

// Quantas tarefas feitas aparecem na tela de uma área (mais que isso, vai para o histórico).
export const LIMITE_FEITAS = 10;

// Uma área "boa" tem id e nome com texto. Área sem nome (dado quebrado) conta como inexistente,
// do mesmo jeito que visualDaAreaUnica: as tarefas dela caem em "Sem área" (D41).
function areaValida(area) {
  return area !== null && typeof area === 'object'
    && typeof area.id === 'string' && typeof area.nome === 'string' && area.nome.trim() !== '';
}

// Monta { id: área } só com as áreas boas. Object.create(null) evita nomes como "__proto__".
function indicePorId(areas) {
  const indice = Object.create(null);
  for (const a of areas) if (areaValida(a)) indice[a.id] = a;
  return indice;
}

// A que grupo a tarefa pertence: o id da área, se ela existe; senão ID_SEM_AREA.
// (Tarefa sem área, de área removida ou de área quebrada vai para "Sem área".)
export function grupoDaTarefa(tarefa, indice) {
  const id = tarefa ? tarefa.areaId : null;
  return typeof id === 'string' && id in indice ? id : ID_SEM_AREA;
}

const ehFeita = (t) => t.feita === true;

// Resumo para a aba Áreas: uma entrada por área boa, na ordem de criação, e "Sem área" por
// último SÓ se houver ao menos uma tarefa (pendente ou feita) sem área.
// Cada entrada: { id, area (null no "Sem área"), pendentes }. Só pendentes entram na conta.
export function resumoPorArea(tarefas, areas) {
  const indice = indicePorId(areas);
  const pendentes = new Map(); // id do grupo -> quantas pendentes
  let temSemArea = false;
  for (const t of tarefas) {
    const grupo = grupoDaTarefa(t, indice);
    if (grupo === ID_SEM_AREA) temSemArea = true;
    if (!ehFeita(t)) pendentes.set(grupo, (pendentes.get(grupo) || 0) + 1);
  }
  const linhas = [];
  for (const a of areas) {
    if (areaValida(a) && indice[a.id] === a) linhas.push({ id: a.id, area: a, pendentes: pendentes.get(a.id) || 0 });
  }
  if (temSemArea) linhas.push({ id: ID_SEM_AREA, area: null, pendentes: pendentes.get(ID_SEM_AREA) || 0 });
  return linhas;
}

// Texto da contagem de pendentes: "3 pendentes", "1 pendente" ou "Nada pendente" (nunca "0").
export function textoPendentes(n) {
  if (!n) return 'Nada pendente';
  return n === 1 ? '1 pendente' : `${n} pendentes`;
}

// Compara datas "AAAA-MM-DD" como texto (ordenam certo). Data inválida vai para o fim.
const dataParaOrdenar = (t) => (dataValida(t.data) ? t.data : '9999-99-99');

// Conteúdo da tela de uma área. "idArea" é o id da área ou ID_SEM_AREA.
// Devolve:
//   pendentes   : atrasadas primeiro e depois da data mais próxima à mais distante
//                 (ordenar a data do menor para o maior já faz isso; empate = ordem de criação,
//                 porque o sort do JS é estável)
//   feitas      : da mais recente para a mais antiga, no máximo LIMITE_FEITAS
//   haMaisFeitas: true se existem mais feitas do que as mostradas
//   vazio       : 'nenhuma' (sem tarefa alguma), 'nada-pendente' (só feitas) ou null
// Um id de área que não existe (ex.: removida) é tratado como "Sem área".
export function tarefasDaArea(tarefas, areas, idArea) {
  const indice = indicePorId(areas);
  const alvo = typeof idArea === 'string' && idArea in indice ? idArea : ID_SEM_AREA;
  const doGrupo = tarefas.filter((t) => grupoDaTarefa(t, indice) === alvo);

  const pendentes = doGrupo.filter((t) => !ehFeita(t))
    .sort((a, b) => (dataParaOrdenar(a) < dataParaOrdenar(b) ? -1 : dataParaOrdenar(a) > dataParaOrdenar(b) ? 1 : 0));

  // Feitas: feitaEm válido (texto "AAAA-MM-DDTHH:MM:SS" ordena como texto) vale mais que a falta dele.
  const chaveFeita = (t) => (feitaEmValida(t.feitaEm) ? t.feitaEm : '');
  const todasFeitas = doGrupo.filter(ehFeita)
    .sort((a, b) => (chaveFeita(a) < chaveFeita(b) ? 1 : chaveFeita(a) > chaveFeita(b) ? -1 : 0));

  let vazio = null;
  if (doGrupo.length === 0) vazio = 'nenhuma';
  else if (pendentes.length === 0) vazio = 'nada-pendente';

  return {
    idArea: alvo,
    area: alvo === ID_SEM_AREA ? null : indice[alvo],
    pendentes,
    feitas: todasFeitas.slice(0, LIMITE_FEITAS),
    haMaisFeitas: todasFeitas.length > LIMITE_FEITAS,
    vazio,
  };
}
