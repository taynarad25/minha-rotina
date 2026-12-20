// Pergunta comum a todos os fluxos da terapia (entrar, "esqueci o PIN", restaurar cópia, trocar o PIN).
// Fica num lugar só (E2-F2-H4) para o freio de tentativas contar SEMPRE do mesmo jeito.
//
// Só o erro "segredo errado" do cofre é PIN (ou código) errado de verdade e conta no freio.
// Todo o resto (cofre quebrado, armazenamento cheio, TypeError...) NÃO conta: vira uma mensagem fixa.
export function ehSegredoErrado(erro) {
  return !!erro && erro.name === 'ErroCofre' && erro.codigo === 'segredo-errado';
}
