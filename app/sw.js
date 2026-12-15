// Service worker mínimo. Ainda NÃO guarda nada para uso offline (isso é a etapa E5).
// Só existe para o navegador reconhecer o site como instalável.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (evento) => evento.waitUntil(self.clients.claim()));
// Sem evento "fetch": as requisições seguem direto para a internet.
