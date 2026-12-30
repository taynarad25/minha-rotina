// DOM de mentira, bem pequeno, para testar telas no Node sem navegador e sem bibliotecas.
// Só tem o que o cartão do humor e as folhas usam. Não é um navegador: não há layout nem foco real.
class No {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.filhos = [];
    this.pai = null;
    this.atributos = {};
    this.ouvintes = {};
    this.className = '';
    this.id = '';
    this.disabled = false;
    this.inert = false;
    this.tabIndex = 0;
    this.texto = '';
    const no = this;
    const classes = () => new Set(no.className.split(' ').filter(Boolean));
    this.classList = {
      add: (c) => { no.className = [...classes().add(c)].join(' '); },
      remove: (c) => { const s = classes(); s.delete(c); no.className = [...s].join(' '); },
      contains: (c) => classes().has(c),
      toggle(c, ligar = !classes().has(c)) { if (ligar) this.add(c); else this.remove(c); },
    };
  }
  set textContent(t) { this.replaceChildren(); this.texto = String(t); }
  get textContent() { return this.texto + this.filhos.map((f) => f.textContent).join(''); }
  setAttribute(n, v) { this.atributos[n] = String(v); }
  getAttribute(n) { return this.atributos[n] ?? null; }
  toggleAttribute(n, ligar) { if (ligar) this.atributos[n] = ''; else delete this.atributos[n]; }
  append(...novos) { for (const n of novos) { n.pai = this; this.filhos.push(n); } }
  replaceChildren(...novos) {
    for (const f of this.filhos) f.pai = null;
    this.filhos = [];
    this.texto = '';
    this.append(...novos);
  }
  remove() { if (this.pai) { this.pai.filhos = this.pai.filhos.filter((f) => f !== this); this.pai = null; } }
  get isConnected() { return this === globalThis.document.body || Boolean(this.pai && this.pai.isConnected); }
  addEventListener(tipo, fn) { (this.ouvintes[tipo] ||= []).push(fn); }
  focus() { globalThis.document.activeElement = this; }
  // Toque: chama os ouvintes de "click" (botão desligado não responde, como no navegador).
  click() { if (!this.disabled) for (const fn of this.ouvintes.click || []) fn({ target: this }); }
  // Todos os botões abaixo deste nó.
  botoes() {
    return this.filhos.flatMap((f) => [...(f.tagName === 'BUTTON' ? [f] : []), ...f.botoes()]);
  }
}

export function instalarDomFalso() {
  const body = new No('body');
  globalThis.document = {
    body,
    activeElement: body,
    createElement: (tag) => new No(tag),
    createElementNS: (_ns, tag) => new No(tag),
    getElementById: () => null,
    addEventListener() {},
    removeEventListener() {},
  };
  return globalThis.document;
}
