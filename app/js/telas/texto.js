// Pequenos textos em português usados por mais de uma tela.

// "1 tarefa" / "4 tarefas" (zero aparece como "0 tarefas").
export function contar(n, singular, plural) {
  return `${n} ${n === 1 ? singular : plural}`;
}
