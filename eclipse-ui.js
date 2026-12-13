/*!
 * Eclipse UI · a parte que precisa de código
 * MIT · Lucas Sckenal
 *
 * <eui-lua tamanho="48" sombra="0.5" humor="feliz|pensa"></eui-lua>
 *   sombra: 0 é a lua coberta pelo eclipse, 1 é a lua cheia (use como andamento)
 * EclipseUI.andamento(el, 0.6)   a barra .e-andamento
 * EclipseUI.seletor(el)          a pílula que desliza no .e-seletor
 * EclipseUI.aviso("Salvo", { acao: "Desfazer", aoClicar, duracao })
 * EclipseUI.ilha(el)             a pílula preta que cresce até o conteúdo (clique abre e fecha)
 * <eui-ascii forma="lupa" vivo></eui-ascii>   o desenho em caracteres que se transforma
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
  // um aviso que cai do alto, como a ilha; some sozinho (ou no clique da ação)
  EclipseUI.aviso = (texto, { acao, aoClicar, duracao = 3200 } = {}) => {
    let caixa = document.querySelector('.e-avisos');
    if (!caixa) { caixa = document.createElement('div'); caixa.className = 'e-avisos'; caixa.setAttribute('aria-live', 'polite'); document.body.appendChild(caixa); }
    const a = document.createElement('div'); a.className = 'e-aviso';
    const lua = document.createElement('eui-lua'); lua.setAttribute('tamanho', '26'); lua.setAttribute('humor', 'feliz');
    const t = document.createElement('span'); t.textContent = texto;
    a.append(lua, t);
    const sai = () => { if (a.classList.contains('e-sai')) return; a.classList.add('e-sai'); setTimeout(() => a.remove(), 400); };
    if (acao) { const b = document.createElement('button'); b.textContent = acao; b.onclick = () => { aoClicar && aoClicar(); sai(); }; a.appendChild(b); }
    caixa.appendChild(a);
    setTimeout(sai, duracao);
    return sai;
  };
  // o menu (popover) aparece logo embaixo do botão que abriu
  EclipseUI.menu = m => {
    m.addEventListener('toggle', e => {
      if (e.newState !== 'open') return;
      const b = document.querySelector(`[popovertarget="${m.id}"]`); if (!b) return;
      const r = b.getBoundingClientRect(), w = m.offsetWidth;
      m.style.position = 'fixed'; m.style.inset = 'auto';
      m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      m.style.top = (r.bottom + 8) + 'px';
    });
    m.addEventListener('click', e => { if (e.target.closest('button')) m.hidePopover(); });
  };
  // o deslizante pinta o trilho até onde está
  EclipseUI.deslizante = d => { const p = () => d.style.setProperty('--e-v', ((d.value - d.min) / ((d.max || 100) - d.min) * 100) + '%'); d.addEventListener('input', p); p(); };
  // a ilha: mede o que tem dentro e cresce até lá
  EclipseUI.ilha = el => {
    const curta = el.querySelector('.e-curta'), aberta = el.querySelector('.e-aberta-dentro');
    const medir = () => {
      const f = el.classList.contains('e-aberta') ? aberta : curta;
      el.style.setProperty('--e-l', f.scrollWidth + 'px'); el.style.setProperty('--e-a', f.scrollHeight + 'px');
    };
    el.setAttribute('role', 'button'); el.tabIndex = 0;
    const troca = () => { el.classList.toggle('e-aberta'); el.setAttribute('aria-expanded', el.classList.contains('e-aberta')); medir(); };
    el.addEventListener('click', e => { if (!e.target.closest('button,a,input')) troca(); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); troca(); } });
    medir();
    return { abrir() { if (!el.classList.contains('e-aberta')) troca(); }, fechar() { if (el.classList.contains('e-aberta')) troca(); }, medir };
  };

  // ---- o desenho em caracteres: cada forma é uma função de brilho; a troca vem do centro, embaralhando ----
  const RAMPA = ' .,:;-=+*#%@', COLS = 34, ROWS = 18, ASP = (COLS * 6.02) / (ROWS * 10);
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const faixa = (d, w) => 1 - sm(w * 0.55, w, Math.abs(d));
  const seg = (u, v, ax, ay, bx, by) => { const px = u - ax, py = v - ay, dx = bx - ax, dy = by - ay; const h = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy))); return Math.hypot(px - dx * h, py - dy * h); };
  const FORMAS = {
    eclipse(u, v) { const d = Math.hypot(u, v); if (d < 0.5) return 0.06 * (1 - d * 2); const a = Math.atan2(v, u); const r = 0.55 + 0.45 * Math.sin(a * 9) * Math.sin(a * 5 + 1); return Math.exp(-(((d - 0.53) / 0.06) ** 2)) + 0.7 * Math.exp(-(d - 0.53) / 0.22) * r; },
    lupa(u, v) { const d = Math.hypot(u + 0.14, v + 0.14); let b = faixa(d - 0.42, 0.1); b = Math.max(b, faixa(seg(u, v, 0.17, 0.17, 0.7, 0.7), 0.12)); if (d < 0.36) b = Math.max(b, 0.16 * (1 - d / 0.36), Math.hypot(u + 0.3, v + 0.3) < 0.09 ? 0.55 : 0); return b; },
    engrenagem(u, v) { const d = Math.hypot(u, v), a = Math.atan2(v, u); const R = 0.56 + 0.11 * sm(-0.25, 0.25, Math.sin(a * 8)); if (d > R || d < 0.18) return 0; return 0.55 + 0.45 * (d / R) * (0.6 - 0.4 * v); },
    onda(u, v) { let b = 0; for (let k = 0; k < 3; k++) { const y = -0.38 + k * 0.38 + 0.13 * Math.sin(u * 4.2 + k * 1.4); b = Math.max(b, faixa(v - y, 0.09) * (1 - 0.22 * k)); } return b * (1 - sm(0.7, 1, Math.abs(u) / ASP)); },
    bussola(u, v) { const d = Math.hypot(u, v); let b = faixa(d - 0.62, 0.06); const a = Math.atan2(v, u); if (Math.abs(d - 0.5) < 0.05 && Math.abs(Math.sin(a * 4)) < 0.25) b = Math.max(b, 0.6); const n = Math.abs(u) / 0.13 + Math.abs(v) / 0.48; if (n < 1) b = Math.max(b, v < 0 ? 1 : 0.45); return b; },
    estrela(u, v) { const s = Math.pow(Math.pow(Math.abs(u) / 0.78, 0.5) + Math.pow(Math.abs(v) / 0.78, 0.5), 2); return s < 1 ? 0.62 + 0.5 * (1 - s) : 0.4 * Math.exp(-(s - 1) / 0.3); },
  };
  const cache = {};
  const grade = nome => cache[nome] || (cache[nome] = (() => {
    const f = FORMAS[nome] || FORMAS.eclipse, out = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const u = ((c + 0.5) / COLS * 2 - 1) * ASP, v = (r + 0.5) / ROWS * 2 - 1;
      let b = f(u, v) * (0.82 + 0.18 * -v);
      const h = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453; if (b > 0.04) b += (h - Math.floor(h) - 0.5) * 0.12;
      out.push(Math.max(0, Math.min(RAMPA.length - 1, Math.round(b * (RAMPA.length - 1)))));
    }
    return out;
  })());
  class EuiAscii extends HTMLElement {
    static get observedAttributes() { return ['forma', 'vivo']; }
    connectedCallback() { this.setAttribute('aria-hidden', 'true'); this.de = this.para = this.getAttribute('forma') || 'eclipse'; this.troca = 0; this.atrasos(); this.anda(); }
    disconnectedCallback() { clearInterval(this.rel); this.rel = 0; }
    attributeChangedCallback(n) {
      if (!this.isConnected) return;
      if (n === 'forma') { const f = this.getAttribute('forma') || 'eclipse'; if (f !== this.para) { this.de = this.para; this.para = f; this.troca = Date.now(); this.atrasos(); } }
      this.anda();
    }
    atrasos() { this.at = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) this.at.push(Math.hypot((c / COLS - 0.5) * ASP, r / ROWS - 0.5) * 900 + Math.random() * 300); }
    texto() {
      const A = grade(this.de), B = grade(this.para), el = Date.now() - this.troca, tick = Math.floor(Date.now() / 140), vivo = this.hasAttribute('vivo');
      let t = '', parado = true;
      for (let i = 0; i < A.length; i++) {
        let k;
        if (el < this.at[i]) { k = A[i]; parado = false; }
        else if (el < this.at[i] + 200) { k = (A[i] || B[i]) ? 1 + Math.floor(Math.random() * (RAMPA.length - 1)) : 0; parado = false; }
        else k = B[i];
        if (vivo && k > 1) { const h = Math.sin(i * 91.7 + tick * 13.1) * 9999; if (h - Math.floor(h) < 0.03) k += h * 7 % 2 > 1 ? 1 : -1; }
        t += RAMPA[Math.max(0, Math.min(RAMPA.length - 1, k))];
        if (i % COLS === COLS - 1) t += '\n';
      }
      return [t, parado];
    }
    anda() {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.troca = 0; this.textContent = this.texto()[0]; return; }
      if (this.rel) return;
      const passo = () => { const [t, parado] = this.texto(); this.textContent = t; if (parado && !this.hasAttribute('vivo')) { clearInterval(this.rel); this.rel = 0; } };
      passo(); this.rel = setInterval(passo, 90);
    }
  }
  if (!customElements.get('eui-ascii')) customElements.define('eui-ascii', EuiAscii);

  window.EclipseUI = EclipseUI;
  const comecar = () => {
    document.querySelectorAll('.e-seletor').forEach(EclipseUI.seletor);
    document.querySelectorAll('.e-menu[popover][id]').forEach(EclipseUI.menu);
    document.querySelectorAll('.e-deslizante').forEach(EclipseUI.deslizante);
    document.querySelectorAll('.e-ilha').forEach(EclipseUI.ilha);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', comecar); else comecar();
})();
