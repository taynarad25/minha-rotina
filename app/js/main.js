import { listarAreas } from './dados/repositorio.js';

// Ponto de entrada do app. Por enquanto só registra o service worker.
// (Depois: abrir a aba Dia e ligar as abas.)

// Service worker é o que permite ao navegador tratar o site como app instalável.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('sw.js')
    .catch((erro) => console.error('Falha ao registrar o sw.js:', erro));
}

// Prepara os dados ao abrir: na primeira vez cria as áreas iniciais.
// Se algo falhar, a página continua funcionando.
listarAreas().catch(() => console.error('Falha ao preparar os dados.'));
