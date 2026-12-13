/*!
 * Eclipse UI · a parte que precisa de código
 * MIT · Lucas Sckenal
 *
 * <eui-lua tamanho="48" sombra="0.5" humor="feliz|pensa"></eui-lua>
 *   sombra: 0 é a lua coberta pelo eclipse, 1 é a lua cheia (use como andamento)
 * EclipseUI.andamento(el, 0.6)   a barra .e-andamento
 * EclipseUI.seletor(el)          a pílula que desliza no .e-seletor
 */
(() => {
  class EuiLua extends HTMLElement {
    static get observedAttributes() { return ['tamanho', 'sombra', 'humor']; }
    connectedCallback() {
      if (!this.firstChild) {
        this.setAttribute('aria-hidden', 'true');
        this.innerHTML = '<span class="e-lua-bola"><span class="e-lua-sombra"></span><span class="e-lua-olho e-e"></span><span class="e-lua-olho e-d"></span></span><span class="e-lua-estrela"></span>';
      }
      this.atualizar();
      // pisca de vez em quando, cada lua no seu ritmo
      const pisca = () => {
        if (!this.isConnected) return;
        if (this.getAttribute('humor') !== 'feliz') { this.classList.add('e-lua-pisca'); setTimeout(() => this.classList.remove('e-lua-pisca'), 140); }
        this._pisca = setTimeout(pisca, 3500 + Math.random() * 3500);
      };
      clearTimeout(this._pisca);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this._pisca = setTimeout(pisca, 1500 + Math.random() * 3000);
    }
    disconnectedCallback() { clearTimeout(this._pisca); }
    attributeChangedCallback() { this.atualizar(); }
    atualizar() {
      const t = parseFloat(this.getAttribute('tamanho')); if (t > 0) this.style.setProperty('--t', t + 'px');
      const s = this.getAttribute('sombra');
      const f = s === null ? 1 : Math.max(0, Math.min(1, parseFloat(s) || 0));
      this.style.setProperty('--e-sombra', Math.round(10 + f * 100) + '%');
    }
  }
  if (!customElements.get('eui-lua')) customElements.define('eui-lua', EuiLua);

  const EclipseUI = {
    andamento(el, f) { el.style.setProperty('--e-p', Math.max(0, Math.min(1, f))); },
    // a pílula do seletor desliza até o botão escolhido; clicar troca e avisa com o evento "escolheu"
    seletor(el) {
      let p = el.querySelector('.e-pilula');
      if (!p) { p = document.createElement('span'); p.className = 'e-pilula'; el.prepend(p); }
      const bts = [...el.querySelectorAll(':scope > button')];
      const por = b => { p.style.width = b.offsetWidth + 'px'; p.style.transform = `translateX(${b.offsetLeft - 3}px)`; };
      bts.forEach(b => b.addEventListener('click', () => {
        bts.forEach(x => { x.classList.toggle('e-on', x === b); x.setAttribute('aria-pressed', x === b); });
        por(b); el.dispatchEvent(new CustomEvent('escolheu', { detail: b.textContent.trim() }));
      }));
      requestAnimationFrame(() => por(bts.find(b => b.classList.contains('e-on')) || bts[0]));
    },
  };
  window.EclipseUI = EclipseUI;
  const comecar = () => document.querySelectorAll('.e-seletor').forEach(EclipseUI.seletor);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', comecar); else comecar();
})();
