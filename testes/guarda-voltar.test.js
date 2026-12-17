// Testes do Voltar do Android nos passos do código (E2-F2-H2), sem tela.
// Usam um "histórico" de mentira que se comporta como o do navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import { criarGuardaVoltar } from '../app/js/terapia/guarda-voltar.js';

// Histórico falso: pilha de estados; back() dispara o popstate (como o navegador, depois).
function historicoFalso() {
  const h = { pilha: [null], ouvinte: null };
  h.pushState = (estado) => { h.pilha.push(estado); };
  h.back = () => { h.pilha.pop(); h.pendente = true; };
  // O navegador avisa o popstate de forma assíncrona: aqui o teste dispara quando quer.
  h.disparar = () => { h.pendente = false; h.ouvinte(); };
  return h;
}

function montar() {
  const h = historicoFalso();
  const avisos = [];
  const g = criarGuardaVoltar({ historico: h, aoVoltar: () => avisos.push('voltou') });
  h.ouvinte = () => g.aoPopstate();
  return { h, g, avisos };
}

test('ligar coloca UMA entrada com estado próprio (sem "subtela", para o abas.js ignorar)', () => {
  const { h, g } = montar();
  g.ligar();
  g.ligar();
  assert.equal(h.pilha.length, 2);
  assert.deepEqual(h.pilha[1], { terapiaGuarda: true });
  assert.equal('subtela' in h.pilha[1], false);
});

test('Voltar do Android: avisa a tela e recoloca a entrada (o gesto nunca sai da aba)', () => {
  const { h, g, avisos } = montar();
  g.ligar();
  h.pilha.pop(); h.disparar(); // o usuário apertou Voltar
  assert.deepEqual(avisos, ['voltou']);
  assert.equal(h.pilha.length, 2); // a entrada voltou
  h.pilha.pop(); h.disparar(); // Voltar de novo (com a pergunta aberta)
  assert.deepEqual(avisos, ['voltou', 'voltou']);
  assert.equal(h.pilha.length, 2);
});

test('desligar tira a entrada sem avisar a tela', () => {
  const { h, g, avisos } = montar();
  g.ligar();
  g.desligar();
  h.disparar(); // o popstate causado por nós
  assert.deepEqual(avisos, []);
  assert.equal(h.pilha.length, 1);
  assert.equal(g.estaAtiva(), false);
  g.desligar(); // já desligada: não faz nada
  assert.equal(h.pilha.length, 1);
});

test('com a guarda desligada, popstate normal não faz nada', () => {
  const { h, g, avisos } = montar();
  h.disparar();
  assert.deepEqual(avisos, []);
  assert.equal(g.estaAtiva(), false);
});

test('depois de responder "Sair" (desligar) o Voltar seguinte não pergunta mais', () => {
  const { h, g, avisos } = montar();
  g.ligar();
  h.pilha.pop(); h.disparar();       // Voltar -> pergunta
  g.desligar(); h.disparar();         // respondeu "Sair": tira a entrada
  h.disparar();                       // um popstate qualquer depois
  assert.deepEqual(avisos, ['voltou']);
});
