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
 * <eui-anel valor="0.6" texto="60%">   <eui-digitos valor="12:04">   <eui-orbita valores="0.3,0.7,1">
 * <eui-onda barras="48" vivo>   <eui-gota> (o + que pinga as ações)
 * EclipseUI.abas(el) · EclipseUI.numero(el) · EclipseUI.soltar(el)  (todos ligam sozinhos ao carregar)
 * EclipseUI.busca(el)            a paleta: filtra enquanto digita, ↑ ↓ e Enter (evento "escolheu")
 * <eui-tempo duracao="20" pedacos="0,6;9,14;16,20">   a linha do tempo em pedaços, com a agulha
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
      let atual = null;
      const por = b => {
        const fim = () => { p.style.width = b.offsetWidth + 'px'; p.style.transform = `translateX(${b.offsetLeft - 3}px)`; };
        if (atual && atual !== b) { const l = Math.min(atual.offsetLeft, b.offsetLeft), r = Math.max(atual.offsetLeft + atual.offsetWidth, b.offsetLeft + b.offsetWidth); p.style.width = (r - l) + 'px'; p.style.transform = `translateX(${l - 3}px)`; setTimeout(fim, 130); } else fim();
        atual = b;
      };
      bts.forEach(b => b.addEventListener('click', () => {
        bts.forEach(x => { x.classList.toggle('e-on', x === b); x.setAttribute('aria-pressed', x === b); });
        por(b); el.dispatchEvent(new CustomEvent('escolheu', { detail: b.textContent.trim() }));
      }));
      requestAnimationFrame(() => por(bts.find(b => b.classList.contains('e-on')) || bts[0]));
      new ResizeObserver(() => { const b = bts.find(x => x.classList.contains('e-on')) || bts[0]; if (b && b.offsetWidth) { atual = null; por(b); } }).observe(el);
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
    a.style.setProperty('--e-dura', duracao / 1000 + 's');
    caixa.appendChild(a);
    // o tempo para enquanto o mouse está em cima
    let resta = duracao, t0 = performance.now(), tm = setTimeout(sai, resta);
    a.addEventListener('pointerenter', () => { clearTimeout(tm); resta -= performance.now() - t0; });
    a.addEventListener('pointerleave', () => { t0 = performance.now(); tm = setTimeout(sai, Math.max(400, resta)); });
    // arrastar para o lado tira
    let x0 = null;
    a.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; a.setPointerCapture(e.pointerId); a.style.transition = 'none'; });
    a.addEventListener('pointermove', e => { if (x0 === null) return; const dx = e.clientX - x0; a.style.transform = `translateX(${dx}px)`; a.style.opacity = 1 - Math.min(.8, Math.abs(dx) / 200); });
    a.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; a.style.transition = ''; if (Math.abs(dx) > 70) { a.style.transform = `translateX(${Math.sign(dx) * 400}px)`; a.style.opacity = 0; setTimeout(() => a.remove(), 300); } else { a.style.transform = ''; a.style.opacity = ''; } });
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
    // teclado: abre com o foco no primeiro item, setas andam, Home e End vão às pontas, fechar devolve o foco
    m.setAttribute('role', 'menu');
    const itens = () => [...m.querySelectorAll(':scope > button:not([disabled])')];
    itens().forEach(b => { b.setAttribute('role', 'menuitem'); b.tabIndex = -1; });
    m.addEventListener('toggle', e => {
      const dono = document.querySelector(`[popovertarget="${m.id}"]`);
      if (dono) dono.setAttribute('aria-expanded', e.newState === 'open');
      if (e.newState === 'open') requestAnimationFrame(() => itens()[0]?.focus());
      else if (dono && m.contains(document.activeElement || null)) dono.focus();
    });
    m.addEventListener('keydown', e => {
      const l = itens(), i = l.indexOf(document.activeElement);
      const vai = k => { e.preventDefault(); l[(k + l.length) % l.length]?.focus(); };
      if (e.key === 'ArrowDown') vai(i + 1); else if (e.key === 'ArrowUp') vai(i - 1);
      else if (e.key === 'Home') vai(0); else if (e.key === 'End') vai(l.length - 1);
      else if (e.key === 'Tab') m.hidePopover();
    });
  };
  // o deslizante pinta o trilho até onde está
  EclipseUI.deslizante = d => {
    const caixa = d.closest('.e-desliza'), bolha = caixa && caixa.querySelector('.e-bolha');
    const p = () => { const f = (d.value - d.min) / ((d.max || 100) - d.min); d.style.setProperty('--e-v', f * 100 + '%'); if (caixa) caixa.style.setProperty('--e-v', `calc(${f * 100}% + ${(0.5 - f) * 20}px)`); if (bolha) bolha.textContent = (d.dataset.prefixo || '') + d.value + (d.dataset.sufixo || ''); };
    d.addEventListener('input', p); p();
  };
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
    // o texto mudou: a ilha cresce ou encolhe junto
    new MutationObserver(() => requestAnimationFrame(medir)).observe(el, { childList: true, subtree: true, characterData: true });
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
      const passo = () => { if (this.closest('.e-dorme')) return; const [t, parado] = this.texto(); this.textContent = t; if (parado && !this.hasAttribute('vivo')) { clearInterval(this.rel); this.rel = 0; } };
      passo(); this.rel = setInterval(passo, 90);
    }
  }
  if (!customElements.get('eui-ascii')) customElements.define('eui-ascii', EuiAscii);

  // ---- abas: o traço desliza até a escolhida ----
  EclipseUI.abas = el => {
    let t = el.querySelector('.e-traco'); if (!t) { t = document.createElement('span'); t.className = 'e-traco'; el.appendChild(t); }
    const bts = [...el.querySelectorAll(':scope > button')];
    let atual = null;
    const por = b => {
      const fim = () => { t.style.width = b.offsetWidth + 'px'; t.style.transform = `translateX(${b.offsetLeft}px)`; };
      if (atual && atual !== b) { const l = Math.min(atual.offsetLeft, b.offsetLeft), r = Math.max(atual.offsetLeft + atual.offsetWidth, b.offsetLeft + b.offsetWidth); t.style.width = (r - l) + 'px'; t.style.transform = `translateX(${l}px)`; setTimeout(fim, 130); } else fim();
      atual = b;
    };
    bts.forEach(b => { b.setAttribute('role', 'tab'); b.addEventListener('click', () => { bts.forEach(x => { x.classList.toggle('e-on', x === b); x.setAttribute('aria-selected', x === b); }); por(b); el.dispatchEvent(new CustomEvent('escolheu', { detail: b.textContent.trim() })); }); });
    el.setAttribute('role', 'tablist');
    const marca = () => bts.forEach(x => { const on = x.classList.contains('e-on'); x.tabIndex = on ? 0 : -1; x.setAttribute('aria-selected', on); });
    el.addEventListener('escolheu', marca); marca();
    el.addEventListener('keydown', e => {
      const i = bts.indexOf(document.activeElement); if (i < 0) return;
      const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: bts.length - 1 }[e.key]; if (k === undefined) return;
      e.preventDefault(); const b = bts[(k + bts.length) % bts.length]; b.focus(); b.click();
    });
    requestAnimationFrame(() => por(bts.find(b => b.classList.contains('e-on')) || bts[0]));
      new ResizeObserver(() => { const b = bts.find(x => x.classList.contains('e-on')) || bts[0]; if (b && b.offsetWidth) { atual = null; por(b); } }).observe(el);
  };
  // ---- número: o − e o + ----
  EclipseUI.numero = el => {
    const [menos, mais] = el.querySelectorAll(':scope > button'), i = el.querySelector('input');
    const passo = d => { const v = (parseFloat(i.value) || 0) + d * (parseFloat(i.step) || 1); const mn = i.min === '' ? -Infinity : +i.min, mx = i.max === '' ? Infinity : +i.max; const novo = Math.max(mn, Math.min(mx, v)); if (novo == i.value) { el.classList.remove('e-treme-n'); return; } i.value = novo; i.classList.remove('e-sobe', 'e-desce'); void i.offsetWidth; i.classList.add(d > 0 ? 'e-sobe' : 'e-desce'); i.dispatchEvent(new Event('input', { bubbles: true })); };
    menos.setAttribute('aria-label', 'Menos'); mais.setAttribute('aria-label', 'Mais');
    menos.onclick = () => passo(-1); mais.onclick = () => passo(1);
  };
  // ---- solte aqui: avisa com "soltou" (detail: os arquivos) ----
  EclipseUI.soltar = el => {
    let n = 0;
    el.addEventListener('dragenter', e => { e.preventDefault(); n++; el.classList.add('e-em-cima'); });
    el.addEventListener('dragover', e => e.preventDefault());
    el.addEventListener('dragleave', () => { if (--n <= 0) { n = 0; el.classList.remove('e-em-cima'); } });
    el.addEventListener('drop', e => { e.preventDefault(); n = 0; el.classList.remove('e-em-cima'); el.classList.remove('e-soltou'); void el.offsetWidth; el.classList.add('e-soltou'); el.dispatchEvent(new CustomEvent('soltou', { detail: [...(e.dataTransfer && e.dataTransfer.files || [])] })); });
  };

  // ---- anel de andamento ----
  class EuiAnel extends HTMLElement {
    static get observedAttributes() { return ['valor', 'texto', 'tamanho']; }
    connectedCallback() {
      if (!this.querySelector('svg')) this.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="e-fundo" cx="50" cy="50" r="44" pathLength="100"/><circle class="e-cheio" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><span></span>';
      this.setAttribute('role', 'progressbar'); this.atualizar();
    }
    attributeChangedCallback() { if (this.isConnected) this.atualizar(); }
    atualizar() {
      const v = Math.max(0, Math.min(1, parseFloat(this.getAttribute('valor')) || 0)), t = parseFloat(this.getAttribute('tamanho'));
      if (t > 0) this.style.setProperty('--t', t + 'px');
      const c = this.querySelector('.e-cheio'); if (c) requestAnimationFrame(() => c.setAttribute('stroke-dashoffset', String(100 - v * 100)));
      const s = this.querySelector('span'); if (s) s.textContent = this.getAttribute('texto') ?? '';
      this.setAttribute('aria-valuenow', Math.round(v * 100));
    }
  }
  if (!customElements.get('eui-anel')) customElements.define('eui-anel', EuiAnel);

  // ---- ícones: <eui-icone nome="casa" tamanho="18"></eui-icone>; traço fino, cor do texto ----
  const ICONES = {
    casa: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    notas: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
    tarefas: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
    agenda: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    projetos: '<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="10" rx="2"/>',
    conversa: '<path d="M5 18l-1 3 4-1.5A8.5 8.5 0 1 0 5 18z"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    busca: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
    certo: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    voltar: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    abaixo: '<path d="M6 9l6 6 6-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    filtro: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5z"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    compartilhar: '<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v12M7 8l5-5 5 5"/>',
    baixar: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    anexo: '<path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7-7l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4L15.6 7.5"/>',
    microfone: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    enviar: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    sino: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    cadeado: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    pessoa: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    pessoas: '<circle cx="9" cy="8.5" r="3.3"/><path d="M2.5 19.5a6.5 6.5 0 0 1 13 0"/><path d="M16 5.2a3.3 3.3 0 0 1 0 6.6M18 13.5a6.5 6.5 0 0 1 3.5 6"/>',
    pasta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    arquivo: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
    nuvem: '<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11a3.5 3.5 0 0 0 1 7z"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    tendencia: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    estrela: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
    coracao: '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z"/>',
    lixo: '<path class="e-tampa" d="M4 7h16M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    raio: '<path d="M13 2.5L5 14h6l-1 7.5L18 10h-6z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    lua: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    chuva: '<path d="M7 15h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 8a3.5 3.5 0 0 0 1 7z"/><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>',
    tocar: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pausar: '<path d="M8 5v14M16 5v14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    computador: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    celular: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>',
    codigo: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M12 15h5"/>',
    cartao: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/>',
    presente: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-2-4-6-3-5 0M12 8c2-4 6-3 5 0"/>',
    escudo: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/>',
    faisca: '<path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    telefone: '<path d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.6 6.6l1.4-2.3 4.5 1.8V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z"/>',
    mensagem: '<path d="M21 3L10 14M21 3l-6.5 18-3.5-7-7-3.5z"/>',
    camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
    foto: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 16l-5-5-9 9"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3"/>',
    musica: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    fone: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.5"/>',
    volume: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    mudo: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r=".8" fill="currentColor"/>',
    bateria: '<rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M21.5 10.5v3M6 10v4M9.5 10v4"/>',
    local: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    mapa: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    bussola: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    aviao: '<path d="M10.5 13.5L3 11l1.5-1.5 7.5.5 4.5-5a1.8 1.8 0 0 1 2.5 2.5l-5 4.5.5 7.5L13 21l-2.5-7.5"/>',
    carro: '<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M3.5 12h17v4.5h-17z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
    sacola: '<path d="M5 8h14l-1 12H6z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
    carrinho: '<path d="M3 4h2.5l2.2 11h10.8l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    etiqueta: '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.5"/>',
    dinheiro: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
    carteira: '<path d="M4 7.5a2 2 0 0 1 2-2h11v3"/><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M16 14h2"/>',
    porcentagem: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    pizza: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    livro: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    formatura: '<path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c3 2.5 8 2.5 11 0V11M21.5 9v5"/>',
    lampada: '<path d="M9 17.5h6M10 20.5h4"/><path d="M8.5 15a6.5 6.5 0 1 1 7 0c-.6.5-1 1.1-1 2.5h-5c0-1.4-.4-2-1-2.5z"/>',
    foguete: '<path d="M12 3c3.5 2 5 6 4.5 10.5L14 16h-4l-2.5-2.5C7 9 8.5 5 12 3z"/><circle cx="12" cy="9.5" r="1.8"/><path d="M10 16l-1.5 4.5L12 19l3.5 1.5L14 16M7.5 13.5L4.5 15l1.5-4M16.5 13.5l3 1.5-1.5-4"/>',
    planta: '<path d="M12 21v-9"/><path d="M12 12C12 7.5 8.5 5 4 5c0 4.5 3.5 7 8 7zM12 15c0-4 3-6.5 8-6.5 0 4-3 6.5-8 6.5z"/>',
    gota: '<path d="M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5z"/>',
    fogo: '<path d="M12 21a6.5 6.5 0 0 1-6.5-6.5c0-3.5 2.5-5.5 3.5-8.5 1.5 1.5 2 3 2 4.5 1-1.5 2-4 1.5-7 3.5 2.5 6 6.5 6 11A6.5 6.5 0 0 1 12 21z"/>',
    montanha: '<path d="M2.5 19.5l7-12 4.5 7.5 2.5-3.5 5 8z"/>',
    bandeira: '<path d="M5 21V4M5 4.5h12l-2.5 4 2.5 4H5"/>',
    marcador: '<path d="M6 3.5h12v17l-6-4-6 4z"/>',
    alfinete: '<path d="M9 3.5h6l-1 6 3.5 3.5h-11L10 9.5z"/><path d="M12 13v7.5"/>',
    caixa: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
    impressora: '<path d="M7 9V3.5h10V9"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
    teclado: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h1M9.5 10h1M13 10h1M16.5 10h1M7 14h10"/>',
    servidor: '<rect x="3.5" y="4" width="17" height="7" rx="2"/><rect x="3.5" y="13" width="17" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    'banco-dados': '<ellipse cx="12" cy="6" rx="7.5" ry="2.5"/><path d="M4.5 6v12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5V6M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5"/>',
    subir: '<path d="M7 18H6.5a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 17.5 8a4 4 0 0 1 .5 8"/><path d="M12 21v-9M8.5 15.5L12 12l3.5 3.5"/>',
    chave: '<circle cx="8" cy="15" r="4.5"/><path d="M11.5 12L20 3.5M16.5 7l2.5 2.5M14 9.5l2 2"/>',
    robo: '<rect x="4.5" y="8" width="15" height="11" rx="3.5"/><path d="M12 4.5V8M9 13v1.5M15 13v1.5M2.5 13v2.5M21.5 13v2.5"/><circle cx="12" cy="3.5" r="1"/>',
    sorriso: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
    alerta: '<path d="M12 4l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
    ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    'certo-circulo': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/>',
    'erro-circulo': '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',
    'mais-circulo': '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    atualizar: '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M4 3.5V8h4.5M20 20.5V16h-4.5"/>',
    repetir: '<path d="M17 2.5l3 3-3 3"/><path d="M4 11.5v-1a5 5 0 0 1 5-5h11M7 21.5l-3-3 3-3"/><path d="M20 12.5v1a5 5 0 0 1-5 5H4"/>',
    embaralhar: '<path d="M17 4.5l3 3-3 3M17 13.5l3 3-3 3"/><path d="M3.5 7.5h3.5c4.5 0 5.5 9 10 9h3M3.5 16.5h3.5c1.8 0 3-1.4 4-3M20 7.5h-3c-1.8 0-3 1.4-4 3"/>',
    avancar: '<path d="M5 5.5l9 6.5-9 6.5zM18.5 5v14"/>',
    recuar: '<path d="M19 5.5l-9 6.5 9 6.5zM5.5 5v14"/>',
    desfazer: '<path d="M9 14l-5-5 5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    refazer: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
    grade: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    ordenar: '<path d="M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5"/>',
    expandir: '<path d="M14.5 3.5h6v6M9.5 20.5h-6v-6M20.5 3.5l-7 7M3.5 20.5l7-7"/>',
    recolher: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/>',
    tesoura: '<circle cx="6" cy="6.5" r="2.5"/><circle cx="6" cy="17.5" r="2.5"/><path d="M8 8l12 10M8 16L20 6"/>',
    pincel: '<path d="M14.5 4.5l5 5-8 8-5-5z"/><path d="M6.5 12.5c-2 0-3.5 1.5-3.5 4v3.5h3.5c2.5 0 4-1.5 4-3.5"/>',
    paleta: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.8 0-1-.8-1.4-.8-2.4 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    camadas: '<path d="M12 3.5l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    cubo: '<path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z"/><path d="M3.5 7.3L12 12l8.5-4.7M12 12v9.5"/>',
    ramo: '<circle cx="6" cy="5.5" r="2.5"/><circle cx="6" cy="18.5" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 8v8M18 10.5c0 4-5 4-11.5 6.5"/>',
    inseto: '<rect x="7.5" y="7" width="9" height="13" rx="4.5"/><path d="M12 11v9M9 4.5l1.5 2.5M15 4.5L13.5 7M3.5 12h4M16.5 12h4M4 7.5l3.5 2M20 7.5l-3.5 2M4 18l3.5-2M20 18l-3.5-2"/>',
    sair: '<path d="M9.5 20.5H5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1h4.5"/><path d="M15 16.5L19.5 12 15 7.5M19.5 12H9"/>',
    entrar: '<path d="M14.5 3.5H19a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-4.5"/><path d="M9.5 16.5L14 12 9.5 7.5M14 12H3.5"/>',
    'olho-fechado': '<path d="M3 3l18 18M10.5 6a9 9 0 0 1 1.5-.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.3M6.6 6.7A16.5 16.5 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4.4-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    'cadeado-aberto': '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.6-1.7"/>',
    digital: '<path d="M6.5 7a7.5 7.5 0 0 1 11.6 1.8M4.5 13a7.5 7.5 0 0 1 .4-3.4M19.5 11.5v1.5a12 12 0 0 1-1.5 6M8 19.5a12 12 0 0 0 1.5-6.5V12a2.5 2.5 0 0 1 5 0v1.5a15 15 0 0 1-1 5.5M12 12v2.5a17 17 0 0 1-1.5 6.5"/>',
  };
  class EuiIcone extends HTMLElement {
    static get observedAttributes() { return ['nome', 'tamanho', 'vivo']; }
    connectedCallback() { this.setAttribute('aria-hidden', 'true'); this.desenha(); }
    attributeChangedCallback() { if (this.isConnected) this.desenha(); }
    desenha() {
      const t = parseFloat(this.getAttribute('tamanho')) || 18;
      this.innerHTML = `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONES[this.getAttribute('nome')] || ''}</svg>`;
      if (this.hasAttribute('vivo')) this.querySelectorAll('path,circle,rect').forEach(p => p.setAttribute('pathLength', '1'));
    }
  }
  if (!customElements.get('eui-icone')) customElements.define('eui-icone', EuiIcone);
  EclipseUI.icones = Object.keys(ICONES);

  // ---- gráficos: barras, rosca e área. Os números vêm de atributos; entram animados e mostram o valor no toque ----
  const lista = (el, a) => (el.getAttribute(a) || '').split(',').map(x => x.trim()).filter(x => x !== '');
  const numeros = (el, a) => lista(el, a).map(Number).filter(n => !isNaN(n));
  const fmt = (el, v) => (el.getAttribute('prefixo') || '') + v.toLocaleString('pt-BR') + (el.getAttribute('sufixo') || '');

  // <eui-barras valores="4,7,3,9,6" rotulos="S,T,Q,Q,S" destaque="3" sufixo="h"></eui-barras>
  // empilhadas: valores="2|1|0.5,3|1|1" cores="#5B8CFF,#3DDC97,#F5B544" series="Cálculo,Física,Inglês"
  class EuiBarras extends HTMLElement {
    static get observedAttributes() { return ['valores', 'rotulos', 'destaque', 'cores', 'series']; }
    connectedCallback() { this.setAttribute('role', 'img'); this.desenha(); }
    attributeChangedCallback() { if (this.isConnected) this.desenha(); }
    desenha() {
      const grupos = lista(this, 'valores').map(g => g.split('|').map(Number).filter(n => !isNaN(n))), r = lista(this, 'rotulos');
      const pilha = grupos.some(g => g.length > 1), tot = grupos.map(g => g.reduce((a, b) => a + b, 0)), max = Math.max(...tot, 1), d = this.getAttribute('destaque');
      const k = pilha ? -1 : d === null ? tot.indexOf(Math.max(...tot)) : +d;
      const cores = lista(this, 'cores'), series = lista(this, 'series'), paleta = ['var(--e-cor)', '#5B8CFF', '#F5B544', '#E0607E', '#A98BFF'];
      const cor = j => cores[j] || paleta[j % 5];
      this.classList.toggle('e-pilha', pilha);
      this.innerHTML = grupos.map((g, i) => `<div class="e-coluna${i === k ? ' e-on' : ''}" style="--v:${(tot[i] / max).toFixed(3)};--i:${i}" tabindex="0"><span class="e-valor">${pilha ? g.map((n, j) => `${series[j] ? series[j] + ' ' : ''}${fmt(this, n)}`).join(' · ') : fmt(this, tot[i])}</span><i>${pilha ? g.map((n, j) => `<u style="flex:${n};background:${cor(j)}"></u>`).join('') : ''}</i><small>${r[i] ?? ''}</small></div>`).join('')
        + (pilha && series.length ? `<div class="e-barras-leg">${series.map((x, j) => `<span style="--c:${cor(j)}">${x}</span>`).join('')}</div>` : '');
      this.setAttribute('aria-label', grupos.map((g, i) => `${r[i] ?? i + 1}: ${fmt(this, tot[i])}`).join(', '));
    }
  }
  if (!customElements.get('eui-barras')) customElements.define('eui-barras', EuiBarras);

  // <eui-rosca valores="41,22,13" cores="#5B8CFF,#3DDC97,#F5B544" rotulos="Arquivos,Notas,Gravações" texto="76%" legenda></eui-rosca>
  class EuiRosca extends HTMLElement {
    static get observedAttributes() { return ['valores', 'cores', 'rotulos', 'texto', 'total']; }
    connectedCallback() { this.setAttribute('role', 'img'); this.desenha(); }
    attributeChangedCallback() { if (this.isConnected) this.desenha(); }
    desenha() {
      const v = numeros(this, 'valores'), c = lista(this, 'cores'), r = lista(this, 'rotulos');
      const soma = v.reduce((a, b) => a + b, 0), total = parseFloat(this.getAttribute('total')) || soma || 1, pad = cores => cores[0];
      const paleta = ['var(--eui-destaque)', '#5B8CFF', '#F5B544', '#E0607E', '#A98BFF'];
      let ac = 0;
      const fatias = v.map((n, i) => { const f = n / total * 100, s = `<circle class="e-fatia" cx="50" cy="50" r="40" pathLength="100" style="--ini:${ac};--tam:${Math.max(0, f - .8)};--c:${c[i] || paleta[i % 5]};--i:${i}"><title>${r[i] ?? ''} ${fmt(this, n)}</title></circle>`; ac += f; return s; }).join('');
      const leg = this.hasAttribute('legenda') ? `<ul class="e-rosca-leg">${v.map((n, i) => `<li style="--c:${c[i] || paleta[i % 5]}"><span>${r[i] ?? ''}</span><b>${fmt(this, n)}</b></li>`).join('')}</ul>` : '';
      this.innerHTML = `<div class="e-rosca-disco"><svg viewBox="0 0 100 100"><circle class="e-rosca-fundo" cx="50" cy="50" r="40"/>${fatias}</svg><span class="e-rosca-meio">${this.getAttribute('texto') ?? ''}</span></div>${leg}`;
      this.setAttribute('aria-label', v.map((n, i) => `${r[i] ?? i + 1}: ${fmt(this, n)}`).join(', '));
      requestAnimationFrame(() => requestAnimationFrame(() => this.classList.add('e-entrou')));
    }
  }
  if (!customElements.get('eui-rosca')) customElements.define('eui-rosca', EuiRosca);

  // <eui-area valores="12,18,15,24,30,28,36" rotulos="seg,ter,qua,qui,sex,sáb,dom" sufixo=" mil"></eui-area>
  class EuiArea extends HTMLElement {
    static get observedAttributes() { return ['valores', 'rotulos']; }
    connectedCallback() { this.setAttribute('role', 'img'); this.desenha(); }
    attributeChangedCallback() { if (this.isConnected) this.desenha(); }
    desenha() {
      const v = numeros(this, 'valores'), r = lista(this, 'rotulos'); if (v.length < 2) { this.innerHTML = ''; return; }
      const max = Math.max(...v) * 1.12, min = Math.min(0, ...v), W = 100, H = 40, id = 'e-a' + Math.random().toString(36).slice(2, 8);
      const pts = v.map((n, i) => [i / (v.length - 1) * W, H - (n - min) / (max - min) * H]);
      let d = `M${pts[0][0]},${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`; }
      this.innerHTML = `<div class="e-area-plano"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--e-cor,var(--eui-destaque))" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--e-cor,var(--eui-destaque))" stop-opacity="0"/></linearGradient></defs><path class="e-area-cheio" d="${d} L${W},${H} L0,${H} Z" style="fill:url(#${id})"/><path class="e-area-linha" d="${d}"/></svg><i class="e-area-guia" hidden></i><i class="e-area-ponto" hidden></i><span class="e-area-dica" hidden></span></div><div class="e-area-rotulos">${r.map(x => `<small>${x}</small>`).join('')}</div>`;
      const plano = this.querySelector('.e-area-plano'), guia = plano.querySelector('.e-area-guia'), ponto = plano.querySelector('.e-area-ponto'), dica = plano.querySelector('.e-area-dica');
      const mostra = i => { const [x, y] = pts[i]; [guia, ponto, dica].forEach(e => { e.hidden = false; e.style.left = x + '%'; }); ponto.style.top = (y / H * 100) + '%'; dica.textContent = (r[i] ? r[i] + ' · ' : '') + fmt(this, v[i]); };
      plano.addEventListener('pointermove', e => { const b = plano.getBoundingClientRect(); mostra(Math.round((e.clientX - b.left) / b.width * (v.length - 1))); });
      plano.addEventListener('pointerleave', () => [guia, ponto, dica].forEach(e => e.hidden = true));
      this.setAttribute('aria-label', v.map((n, i) => `${r[i] ?? i + 1}: ${fmt(this, n)}`).join(', '));
      requestAnimationFrame(() => requestAnimationFrame(() => this.classList.add('e-entrou')));
    }
  }
  if (!customElements.get('eui-area')) customElements.define('eui-area', EuiArea);

  // ---- cronograma do dia: <div class="e-cronograma" data-de="8" data-ate="18"><div class="e-evento" data-ini="9:00" data-fim="10:30" style="--c:#3DDC97"><b>…</b><small>…</small></div></div>
  // a lib põe as horas do lado, os blocos no lugar e a linha do agora ----
  EclipseUI.cronograma = el => {
    if (el.dataset.eCronograma) return el; el.dataset.eCronograma = '1';
    const de = +el.dataset.de || 8, ate = +el.dataset.ate || 18, span = (ate - de) * 60, min = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
    const dia = document.createElement('div'); dia.className = 'e-cronograma-dia';
    const horas = document.createElement('div'); horas.className = 'e-cronograma-horas';
    for (let h = de; h <= ate; h += 2) horas.insertAdjacentHTML('beforeend', `<span style="--h:${(h - de) * 60 / span}">${h}h</span>`);
    el.querySelectorAll(':scope > .e-evento').forEach(ev => { ev.style.setProperty('--ini', (min(ev.dataset.ini) - de * 60) / span); ev.style.setProperty('--dur', (min(ev.dataset.fim) - min(ev.dataset.ini)) / span); dia.append(ev); });
    const agora = document.createElement('i'); agora.className = 'e-agora-linha'; dia.append(agora);
    el.append(horas, dia);
    const anda = () => { const d = new Date(), t = (d.getHours() * 60 + d.getMinutes() - de * 60) / span; agora.hidden = t < 0 || t > 1; agora.style.top = (Math.min(1, Math.max(0, t)) * 100) + '%'; };
    anda(); setInterval(anda, 60000);
    return el;
  };

  // ---- tabela que ordena, filtra e pagina: <div class="e-tabela" data-por-pagina="5"><table>… <th data-ordem="numero">…</th></table></div>
  // um <input data-e-filtra="#id-da-tabela"> filtra as linhas ----
  EclipseUI.tabela = el => {
    if (el.dataset.eTabela) return el; el.dataset.eTabela = '1';
    const tb = el.querySelector('tbody'); if (!tb) return el;
    const linhas = [...tb.rows], por = +el.dataset.porPagina || 0; let pag = 0, filtro = '';
    const pe = document.createElement('div'); pe.className = 'e-tabela-pe';
    pe.innerHTML = '<span></span><div><button class="e-ic" data-p="-1" aria-label="Página anterior"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></button><button class="e-ic" data-p="1" aria-label="Próxima página"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button></div>';
    if (por) el.append(pe);
    const mostra = () => {
      const vis = linhas.filter(l => !filtro || l.textContent.toLowerCase().includes(filtro));
      linhas.forEach(l => l.hidden = true);
      const max = por ? Math.max(0, Math.ceil(vis.length / por) - 1) : 0; pag = Math.min(pag, max);
      (por ? vis.slice(pag * por, pag * por + por) : vis).forEach(l => { l.hidden = false; tb.append(l); });
      if (por) { pe.querySelector('span').textContent = vis.length ? `${pag * por + 1}–${Math.min(vis.length, pag * por + por)} de ${vis.length}` : 'Nada encontrado'; pe.querySelector('[data-p="-1"]').disabled = pag === 0; pe.querySelector('[data-p="1"]').disabled = pag >= max; }
    };
    pe.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { pag += +b.dataset.p; mostra(); } });
    el.querySelectorAll('th[data-ordem]').forEach((th, _, ths) => {
      th.tabIndex = 0; th.setAttribute('aria-sort', 'none');
      const col = th.cellIndex, num = th.dataset.ordem === 'numero';
      const ordena = () => {
        const sobe = th.getAttribute('aria-sort') !== 'ascending';
        ths.forEach(x => x.setAttribute('aria-sort', 'none')); th.setAttribute('aria-sort', sobe ? 'ascending' : 'descending');
        const val = l => { const t = (l.cells[col]?.dataset.valor ?? l.cells[col]?.textContent ?? '').trim(); return num ? parseFloat(t.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')) || 0 : t.toLowerCase(); };
        linhas.sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * (sobe ? 1 : -1)); pag = 0; mostra();
      };
      th.addEventListener('click', ordena); th.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ordena(); } });
    });
    if (el.id) document.querySelectorAll(`[data-e-filtra="#${el.id}"]`).forEach(i => i.addEventListener('input', () => { filtro = i.value.trim().toLowerCase(); pag = 0; mostra(); }));
    mostra(); return el;
  };

  // ---- data: <eui-data valor="2026-12-20"></eui-data> o campo que abre o mês; avisa "escolheu" com a data ----
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  class EuiData extends HTMLElement {
    connectedCallback() {
      if (this.querySelector('.e-data-campo')) return;
      const v = this.getAttribute('valor'); this.sel = v ? new Date(v + 'T12:00') : null; this.vendo = new Date(this.sel || Date.now()); this.vendo.setDate(1);
      this.innerHTML = `<button type="button" class="e-data-campo" aria-haspopup="dialog" aria-expanded="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg><span></span></button><div class="e-data-painel" role="dialog" aria-label="Escolher a data" hidden><header><button type="button" class="e-ic" data-m="-1" aria-label="Mês anterior"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></button><b></b><button type="button" class="e-ic" data-m="1" aria-label="Próximo mês"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button></header><div class="e-mes"></div><footer><button type="button" class="e-bt e-sec e-pq" data-hoje>Hoje</button></footer></div>`;
      const campo = this.querySelector('.e-data-campo'), painel = this.querySelector('.e-data-painel');
      const abre = on => { painel.hidden = !on; campo.setAttribute('aria-expanded', on); if (on) { this.desenha(); painel.querySelector('.e-mes .e-on, .e-mes .e-hoje, .e-mes button')?.focus(); } };
      campo.addEventListener('click', () => abre(painel.hidden));
      painel.addEventListener('click', e => {
        const m = e.target.closest('[data-m]'); if (m) { this.vendo.setMonth(this.vendo.getMonth() + +m.dataset.m); this.desenha(); return; }
        const d = e.target.closest('[data-dia]') || (e.target.closest('[data-hoje]') && { dataset: { dia: isoD(new Date()) } });
        if (d) { this.sel = new Date(d.dataset.dia + 'T12:00'); this.setAttribute('valor', d.dataset.dia); this.escreve(); abre(false); campo.focus(); this.dispatchEvent(new CustomEvent('escolheu', { bubbles: true, detail: d.dataset.dia })); }
      });
      painel.addEventListener('keydown', e => {
        if (e.key === 'Escape') { abre(false); campo.focus(); return; }
        const passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!passo) return;
        const at = document.activeElement?.dataset?.dia; if (!at) return; e.preventDefault();
        const n = new Date(at + 'T12:00'); n.setDate(n.getDate() + passo);
        if (n.getMonth() !== this.vendo.getMonth()) { this.vendo = new Date(n); this.vendo.setDate(1); this.desenha(); }
        painel.querySelector(`[data-dia="${isoD(n)}"]`)?.focus();
      });
      document.addEventListener('pointerdown', e => { if (!painel.hidden && !this.contains(e.target)) abre(false); });
      this.escreve();
    }
    escreve() { this.querySelector('.e-data-campo span').textContent = this.sel ? `${this.sel.getDate()} de ${MESES[this.sel.getMonth()]} de ${this.sel.getFullYear()}` : (this.getAttribute('vazio') || 'Escolher a data'); }
    desenha() {
      const v = this.vendo, g = this.querySelector('.e-mes'), hoje = isoD(new Date()), sel = this.sel && isoD(this.sel);
      this.querySelector('.e-data-painel header b').textContent = `${MESES[v.getMonth()]} ${v.getFullYear()}`;
      const ini = new Date(v); ini.setDate(1 - v.getDay());
      let h = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<b>${x}</b>`).join('');
      for (let i = 0; i < 42; i++) { const d = new Date(ini); d.setDate(ini.getDate() + i); const k = isoD(d), fora = d.getMonth() !== v.getMonth(); h += `<button type="button" data-dia="${k}" class="${k === sel ? 'e-on ' : ''}${k === hoje ? 'e-hoje ' : ''}${fora ? 'e-fora' : ''}" tabindex="${k === sel || (!sel && k === hoje) ? 0 : -1}">${d.getDate()}</button>`; }
      g.innerHTML = h;
    }
  }
  if (!customElements.get('eui-data')) customElements.define('eui-data', EuiData);

  // ---- envio de arquivos: const e = EclipseUI.envio(lista); const a = e.adiciona('foto.png', 2.4e6); a.anda(0.4); a.pronto() | a.falha('Sem rede') ----
  EclipseUI.envio = el => {
    const tam = b => b >= 1e6 ? (b / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB' : Math.round(b / 1e3) + ' KB';
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const adiciona = (nome, bytes = 0) => {
      const it = document.createElement('div'); it.className = 'e-envio-item';
      it.innerHTML = `<i class="e-envio-ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/></svg></i><div class="e-envio-tx"><b>${esc(nome)}</b><small>${tam(bytes)} · <span>enviando</span></small><div class="e-envio-barra"><i></i></div></div><button class="e-ic" aria-label="Cancelar o envio de ${esc(nome)}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
      el.append(it);
      const st = it.querySelector('small span'), bar = it.querySelector('.e-envio-barra i'); let fim = false;
      const ctl = {
        anda: p => { if (fim) return ctl; p = Math.max(0, Math.min(1, p)); bar.style.width = (p * 100) + '%'; st.textContent = Math.round(p * 100) + '%'; return ctl; },
        pronto: () => { fim = true; bar.style.width = '100%'; it.classList.add('e-certo'); st.textContent = 'enviado'; it.querySelector('button').setAttribute('aria-label', 'Tirar ' + nome); return ctl; },
        falha: (m = 'falhou') => { fim = true; it.classList.add('e-erro'); st.textContent = m; return ctl; },
        el: it, cancelado: false,
      };
      it.querySelector('button').addEventListener('click', () => { ctl.cancelado = true; fim = true; it.classList.add('e-sai'); setTimeout(() => it.remove(), 300); el.dispatchEvent(new CustomEvent('cancelou', { detail: nome })); });
      return ctl;
    };
    return { adiciona };
  };

  // ---- mapa de calor: <eui-calor valores="0,2,5,…" fim="2026-12-13"></eui-calor> um quadradinho por dia, uma coluna por semana ----
  class EuiCalor extends HTMLElement {
    static get observedAttributes() { return ['valores', 'fim']; }
    connectedCallback() { this.setAttribute('role', 'img'); this.desenha(); }
    attributeChangedCallback() { if (this.isConnected) this.desenha(); }
    desenha() {
      let v = numeros(this, 'valores'); if (!v.length) return;
      const fim = this.getAttribute('fim') ? new Date(this.getAttribute('fim') + 'T12:00') : new Date();
      const ini = new Date(fim); ini.setDate(fim.getDate() - (v.length - 1)); ini.setDate(ini.getDate() - ini.getDay());
      const pad = Math.round((new Date(fim).setHours(12) - ini.setHours(12)) / 864e5) + 1 - v.length; v = Array(Math.max(0, pad)).fill(null).concat(v);
      const max = Math.max(...v.filter(x => x != null), 1), nivel = n => n == null ? -1 : n === 0 ? 0 : Math.min(4, Math.ceil(n / max * 4));
      const semanas = Math.ceil(v.length / 7); let meses = '', cel = '', ult = -1;
      for (let s = 0; s < semanas; s++) { const d = new Date(ini); d.setDate(ini.getDate() + s * 7); if (d.getMonth() !== ult) { meses += `<span style="grid-column:${s + 1}">${MESES[d.getMonth()].slice(0, 3)}</span>`; ult = d.getMonth(); } }
      v.forEach((n, i) => { const d = new Date(ini); d.setDate(ini.getDate() + i); cel += n == null ? '<i class="e-vazio-dia"></i>' : `<i data-n="${nivel(n)}" title="${d.getDate()} de ${MESES[d.getMonth()]}: ${fmt(this, n)}"></i>`; });
      this.innerHTML = `<div class="e-calor-meses" style="grid-template-columns:repeat(${semanas},1fr)">${meses}</div><div class="e-calor-grade" style="grid-template-columns:repeat(${semanas},1fr)">${cel}</div><div class="e-calor-leg"><small>menos</small><i data-n="0"></i><i data-n="1"></i><i data-n="2"></i><i data-n="3"></i><i data-n="4"></i><small>mais</small></div>`;
      this.setAttribute('aria-label', `${v.filter(x => x).length} dias com atividade`);
    }
  }
  if (!customElements.get('eui-calor')) customElements.define('eui-calor', EuiCalor);

  // ---- medidor: <eui-medidor valor="0.72" texto="72%" rotulo="da cota"></eui-medidor> meia-lua que enche ----
  class EuiMedidor extends HTMLElement {
    static get observedAttributes() { return ['valor', 'texto', 'rotulo']; }
    connectedCallback() { this.setAttribute('role', 'meter'); this.desenha(); }
    attributeChangedCallback() { if (this.isConnected) this.desenha(); }
    desenha() {
      const v = Math.max(0, Math.min(1, parseFloat(this.getAttribute('valor')) || 0));
      if (!this.querySelector('svg')) this.innerHTML = `<svg viewBox="0 0 100 56"><path class="e-medidor-fundo" d="M8 50a42 42 0 0 1 84 0" pathLength="100"/><path class="e-medidor-cheio" d="M8 50a42 42 0 0 1 84 0" pathLength="100"/></svg><b></b><small></small>`;
      this.style.setProperty('--v', v); this.querySelector('b').textContent = this.getAttribute('texto') ?? Math.round(v * 100) + '%'; this.querySelector('small').textContent = this.getAttribute('rotulo') ?? '';
      this.classList.toggle('e-alto', v >= (parseFloat(this.getAttribute('alerta')) || 0.9));
      this.setAttribute('aria-valuenow', Math.round(v * 100)); this.setAttribute('aria-valuemin', 0); this.setAttribute('aria-valuemax', 100);
      requestAnimationFrame(() => requestAnimationFrame(() => this.classList.add('e-entrou')));
    }
  }
  if (!customElements.get('eui-medidor')) customElements.define('eui-medidor', EuiMedidor);

  // ---- funil: <eui-funil valores="1200,480,96" rotulos="Visitas,Cadastros,Compras"></eui-funil> ----
  class EuiFunil extends HTMLElement {
    static get observedAttributes() { return ['valores', 'rotulos']; }
    connectedCallback() { this.setAttribute('role', 'img'); this.desenha(); }
    attributeChangedCallback() { if (this.isConnected) this.desenha(); }
    desenha() {
      const v = numeros(this, 'valores'), r = lista(this, 'rotulos'), max = Math.max(...v, 1);
      this.innerHTML = v.map((n, i) => `<div class="e-funil-etapa" style="--v:${(n / max).toFixed(3)};--i:${i}"><span>${r[i] ?? ''}</span><i><b>${fmt(this, n)}</b></i>${i ? `<em>${Math.round(n / v[i - 1] * 100)}% da etapa antes</em>` : '<em></em>'}</div>`).join('');
      this.setAttribute('aria-label', v.map((n, i) => `${r[i] ?? i + 1}: ${fmt(this, n)}`).join(', '));
    }
  }
  if (!customElements.get('eui-funil')) customElements.define('eui-funil', EuiFunil);

  // ---- a busca que abre a paleta: <label class="e-procurar" data-e-comandos> (precisa de EclipseUI.comandos) ----
  document.addEventListener('focusin', e => { const p = e.target.closest && e.target.closest('.e-procurar[data-e-comandos]'); if (!p) return; e.target.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })); });

  // ==== a última rodada ====
  // ---- código de verificação: <div class="e-verifica" data-casas="6"></div>; avisa "completou" com o código ----
  EclipseUI.verifica = el => {
    if (el.dataset.eVerifica) return el; el.dataset.eVerifica = '1';
    const n = +el.dataset.casas || 6; el.setAttribute('role', 'group'); el.setAttribute('aria-label', el.getAttribute('aria-label') || 'Código de verificação');
    el.innerHTML = Array.from({ length: n }, (_, i) => `<input inputmode="numeric" maxlength="1" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="Número ${i + 1} de ${n}">`).join('');
    const cs = [...el.querySelectorAll('input')];
    const confere = () => { const v = cs.map(c => c.value).join(''); el.classList.toggle('e-cheio', v.length === n); if (v.length === n) el.dispatchEvent(new CustomEvent('completou', { detail: v })); };
    const poe = (i, txt) => { [...txt.replace(/\D/g, '')].slice(0, n - i).forEach((d, k) => { cs[i + k].value = d; }); cs[Math.min(n - 1, i + txt.replace(/\D/g, '').length)].focus(); confere(); };
    cs.forEach((c, i) => {
      c.addEventListener('input', () => { const d = c.value.replace(/\D/g, ''); if (d.length > 1) return poe(i, d); c.value = d; if (d && i < n - 1) cs[i + 1].focus(); confere(); });
      c.addEventListener('keydown', e => { if (e.key === 'Backspace' && !c.value && i) { cs[i - 1].focus(); cs[i - 1].value = ''; e.preventDefault(); confere(); } if (e.key === 'ArrowLeft' && i) cs[i - 1].focus(); if (e.key === 'ArrowRight' && i < n - 1) cs[i + 1].focus(); });
      c.addEventListener('paste', e => { e.preventDefault(); poe(i, (e.clipboardData || window.clipboardData).getData('text')); });
      c.addEventListener('focus', () => c.select());
    });
    return { el, limpa: () => { cs.forEach(c => c.value = ''); cs[0].focus(); confere(); }, erro: () => { el.classList.remove('e-treme'); void el.offsetWidth; el.classList.add('e-treme'); } };
  };

  // ---- força da senha: <input type="password" data-e-forca="#barra"> + <div class="e-forca" id="barra"></div> ----
  EclipseUI.forca = (inp, el) => {
    el.innerHTML = '<div class="e-forca-barra"><i></i><i></i><i></i><i></i></div><small></small>';
    const nomes = ['Muito fraca', 'Fraca', 'Boa', 'Forte', 'Muito forte'];
    const mede = () => {
      const v = inp.value, falta = [];
      if (v.length < 8) falta.push('8 letras ou mais'); if (!/\d/.test(v)) falta.push('um número'); if (!/[A-Z]/.test(v) || !/[a-z]/.test(v)) falta.push('maiúscula e minúscula'); if (!/[^\w\s]/.test(v)) falta.push('um símbolo');
      const nota = v ? Math.min(4, 4 - falta.length + (v.length >= 14 ? 1 : 0)) : -1;
      el.dataset.nivel = nota; el.querySelector('small').textContent = !v ? '' : nota >= 3 ? nomes[nota] : `${nomes[Math.max(0, nota)]}: falta ${falta.slice(0, 2).join(' e ')}`;
    };
    inp.addEventListener('input', mede); mede(); return el;
  };

  // ---- etiquetas num campo: <div class="e-etiquetas"><input placeholder="Adicionar"></div>; Enter vira etiqueta; avisa "mudou" ----
  EclipseUI.etiquetas = (el, iniciais = []) => {
    const inp = el.querySelector('input'); const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const lista = () => [...el.querySelectorAll('.e-etiqueta')].map(t => t.dataset.v);
    const avisa = () => el.dispatchEvent(new CustomEvent('mudou', { detail: lista() }));
    const poe = v => { v = v.trim().replace(/,$/, ''); if (!v || lista().includes(v)) return; const t = document.createElement('span'); t.className = 'e-etiqueta'; t.dataset.v = v; t.innerHTML = `${esc(v)}<button type="button" aria-label="Tirar ${esc(v)}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`; t.querySelector('button').addEventListener('click', () => { t.remove(); inp.focus(); avisa(); }); el.insertBefore(t, inp); avisa(); };
    inp.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ',') && inp.value.trim()) { e.preventDefault(); poe(inp.value); inp.value = ''; } if (e.key === 'Backspace' && !inp.value) { const u = el.querySelector('.e-etiqueta:last-of-type'); if (u) { u.remove(); avisa(); } } });
    el.addEventListener('click', e => { if (e.target === el) inp.focus(); });
    iniciais.forEach(poe); return { el, lista, poe };
  };

  // ---- avaliação com luas: <eui-avaliacao valor="3"></eui-avaliacao>; avisa "escolheu" ----
  class EuiAvaliacao extends HTMLElement {
    connectedCallback() {
      if (this.querySelector('button')) return; const n = +this.getAttribute('de') || 5;
      this.setAttribute('role', 'radiogroup'); this.setAttribute('aria-label', this.getAttribute('aria-label') || 'Nota');
      this.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" role="radio" aria-label="${i + 1} de ${n}" style="--i:${i}"><eui-lua class="e-ayla" tamanho="26" sombra="0.48"></eui-lua></button>`).join('');
      const bs = [...this.querySelectorAll('button')];
      const marca = v => { this.setAttribute('valor', v); bs.forEach((b, i) => { b.classList.toggle('e-on', i < v); b.setAttribute('aria-checked', i === v - 1); b.tabIndex = i === Math.max(0, v - 1) ? 0 : -1; }); };
      bs.forEach((b, i) => {
        b.addEventListener('click', () => { marca(i + 1); b.classList.remove('e-pulou'); void b.offsetWidth; b.classList.add('e-pulou'); this.dispatchEvent(new CustomEvent('escolheu', { bubbles: true, detail: i + 1 })); });
        b.addEventListener('pointerenter', () => bs.forEach((x, k) => x.classList.toggle('e-quase', k <= i)));
        b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); const j = Math.max(0, Math.min(n - 1, i + d)); bs[j].focus(); bs[j].click(); } });
      });
      this.addEventListener('pointerleave', () => bs.forEach(x => x.classList.remove('e-quase')));
      marca(+this.getAttribute('valor') || 0);
    }
  }
  if (!customElements.get('eui-avaliacao')) customElements.define('eui-avaliacao', EuiAvaliacao);

  // ---- boas-vindas em passos: <div class="e-boas-vindas"><section>…</section><section>…</section></div>; avisa "terminou" ----
  EclipseUI.boasVindas = el => {
    if (el.dataset.eBv) return el; el.dataset.eBv = '1';
    const ps = [...el.querySelectorAll(':scope > section')]; let i = 0;
    const pe = document.createElement('footer'); pe.className = 'e-bv-pe';
    pe.innerHTML = `<button type="button" class="e-bt e-sec e-pq" data-pula>Pular</button><div class="e-bv-pontos">${ps.map((_, k) => `<button type="button" aria-label="Passo ${k + 1}"></button>`).join('')}</div><button type="button" class="e-bt e-destaque e-pq" data-vai>Próximo</button>`;
    el.append(pe);
    const vai = k => { i = Math.max(0, Math.min(ps.length - 1, k)); ps.forEach((p, j) => { p.hidden = j !== i; p.classList.toggle('e-volta', j < i); }); pe.querySelectorAll('.e-bv-pontos button').forEach((b, j) => b.classList.toggle('e-on', j === i)); pe.querySelector('[data-vai]').textContent = i === ps.length - 1 ? 'Começar' : 'Próximo'; pe.querySelector('[data-pula]').style.visibility = i === ps.length - 1 ? 'hidden' : ''; };
    pe.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.vai !== undefined) { if (i === ps.length - 1) el.dispatchEvent(new CustomEvent('terminou')); else vai(i + 1); } else if (b.dataset.pula !== undefined) el.dispatchEvent(new CustomEvent('terminou', { detail: 'pulou' })); else vai([...b.parentNode.children].indexOf(b)); });
    let x0 = null; el.addEventListener('pointerdown', e => x0 = e.clientX); el.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 50) vai(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    vai(0); return { el, vai };
  };

  // ---- menu do botão direito: <div data-e-menu-direito="meu-menu">…</div> + <div class="e-menu" id="meu-menu" popover>…</div> ----
  document.addEventListener('contextmenu', e => {
    const alvo = e.target.closest && e.target.closest('[data-e-menu-direito]'); if (!alvo) return;
    const m = document.getElementById(alvo.dataset.eMenuDireito); if (!m || !m.showPopover) return;
    e.preventDefault(); if (m.matches(':popover-open')) m.hidePopover(); m.showPopover();
    const w = m.offsetWidth, h = m.offsetHeight; m.style.position = 'fixed'; m.style.inset = 'auto';
    m.style.left = Math.min(innerWidth - w - 8, e.clientX) + 'px'; m.style.top = Math.min(innerHeight - h - 8, e.clientY) + 'px';
    m.querySelector('button,a')?.focus();
  });

  // ---- divisor arrastável: <div class="e-divisor"><div>…</div><div>…</div></div> (o JS põe a alça; setas também movem) ----
  EclipseUI.divisor = el => {
    if (el.dataset.eDivisor) return el; el.dataset.eDivisor = '1';
    const [a] = el.children; const al = document.createElement('div'); al.className = 'e-divisor-alca'; al.tabIndex = 0; al.setAttribute('role', 'separator'); al.setAttribute('aria-label', 'Arraste para mudar o tamanho');
    a.after(al); const vert = el.classList.contains('e-vertical');
    const poe = p => { p = Math.max(.15, Math.min(.85, p)); el.style.setProperty('--e-p', p); al.setAttribute('aria-valuenow', Math.round(p * 100)); };
    poe(parseFloat(getComputedStyle(el).getPropertyValue('--e-p')) || .5);
    let pega = false;
    al.addEventListener('pointerdown', e => { pega = true; al.setPointerCapture(e.pointerId); el.classList.add('e-arrastando'); });
    al.addEventListener('pointermove', e => { if (!pega) return; const r = el.getBoundingClientRect(); poe(vert ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width); });
    al.addEventListener('pointerup', () => { pega = false; el.classList.remove('e-arrastando'); });
    al.addEventListener('keydown', e => { const d = { ArrowLeft: -.05, ArrowUp: -.05, ArrowRight: .05, ArrowDown: .05 }[e.key]; if (d) { e.preventDefault(); poe((parseFloat(el.style.getPropertyValue('--e-p')) || .5) + d); } });
    al.addEventListener('dblclick', () => poe(.5));
    return el;
  };

  // ---- puxar para atualizar: EclipseUI.puxa(lista, async () => { … }) a Ayla passa pelas fases enquanto carrega ----
  EclipseUI.puxa = (el, recarrega) => {
    const topo = document.createElement('div'); topo.className = 'e-puxa-topo'; topo.innerHTML = '<eui-lua class="e-ayla" tamanho="28" sombra="0.48"></eui-lua><small>Puxe para atualizar</small>';
    el.prepend(topo); el.classList.add('e-puxa');
    let y0 = null, d = 0, ocupado = false;
    el.addEventListener('pointerdown', e => { if (el.scrollTop <= 0 && !ocupado) { y0 = e.clientY; el.setPointerCapture(e.pointerId); } });
    el.addEventListener('pointermove', e => { if (y0 == null) return; d = Math.max(0, Math.min(110, (e.clientY - y0) * .55)); el.style.setProperty('--e-puxa', d + 'px'); topo.querySelector('small').textContent = d > 64 ? 'Solte para atualizar' : 'Puxe para atualizar'; topo.querySelector('eui-lua').style.rotate = (d * 3) + 'deg'; });
    const solta = async () => {
      if (y0 == null) return; y0 = null; el.style.removeProperty('--e-puxa');
      if (d > 64) { ocupado = true; el.classList.add('e-puxando'); topo.querySelector('small').textContent = 'Atualizando…'; try { await recarrega?.(); } finally { el.classList.remove('e-puxando'); ocupado = false; } }
      d = 0; topo.querySelector('eui-lua').style.rotate = '';
    };
    el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
    return el;
  };

  // ---- contador que rola até o valor: <eui-contador valor="12480" prefixo="R$ " casas="0"></eui-contador> ----
  class EuiContador extends HTMLElement {
    static get observedAttributes() { return ['valor']; }
    connectedCallback() { this.anda(); }
    attributeChangedCallback() { if (this.isConnected) this.anda(); }
    anda() {
      const alvo = parseFloat(this.getAttribute('valor')) || 0, casas = +this.getAttribute('casas') || 0, de = this.atual ?? 0, t0 = performance.now(), dur = +this.getAttribute('duracao') || 1400;
      const f = v => (this.getAttribute('prefixo') || '') + v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + (this.getAttribute('sufixo') || '');
      this.setAttribute('aria-label', f(alvo)); cancelAnimationFrame(this.raf);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.atual = alvo; this.textContent = f(alvo); return; }
      const passo = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); this.atual = de + (alvo - de) * e; this.textContent = f(this.atual); if (p < 1) this.raf = requestAnimationFrame(passo); else this.atual = alvo; };
      const vai = () => { this.raf = requestAnimationFrame(passo); };
      if ('IntersectionObserver' in window && this.atual == null) { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); vai(); } }); o.observe(this); this.textContent = f(de); } else vai();
    }
  }
  if (!customElements.get('eui-contador')) customElements.define('eui-contador', EuiContador);

  // ---- antes e depois: <div class="e-antes-depois"><img …antes><img …depois></div> (a alavanca vem do JS) ----
  EclipseUI.antesDepois = el => {
    if (el.dataset.eAd) return el; el.dataset.eAd = '1';
    const al = document.createElement('input'); al.type = 'range'; al.min = 0; al.max = 100; al.value = 50; al.className = 'e-ad-alavanca'; al.setAttribute('aria-label', 'Antes e depois');
    const linha = document.createElement('i'); linha.className = 'e-ad-linha';
    el.append(linha, al); const poe = () => el.style.setProperty('--e-p', al.value + '%'); al.addEventListener('input', poe); poe(); return el;
  };

  // ---- tendência pequena dentro de texto ou tabela: <eui-tendencia valores="3,5,4,8"></eui-tendencia> ----
  class EuiTendencia extends HTMLElement {
    static get observedAttributes() { return ['valores']; }
    connectedCallback() { this.desenha(); }
    attributeChangedCallback() { if (this.isConnected) this.desenha(); }
    desenha() {
      const v = numeros(this, 'valores'); if (v.length < 2) return; const mx = Math.max(...v), mn = Math.min(...v), W = 60, H = 18;
      const pts = v.map((n, i) => `${(i / (v.length - 1) * W).toFixed(1)},${(H - 2 - (n - mn) / ((mx - mn) || 1) * (H - 4)).toFixed(1)}`);
      const sobe = v[v.length - 1] >= v[0]; this.classList.toggle('e-desce', !sobe);
      this.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts.join(' ')}"/><circle cx="${pts[pts.length - 1].split(',')[0]}" cy="${pts[pts.length - 1].split(',')[1]}" r="2"/></svg>`;
      this.setAttribute('role', 'img'); this.setAttribute('aria-label', sobe ? 'subindo' : 'descendo');
    }
  }
  if (!customElements.get('eui-tendencia')) customElements.define('eui-tendencia', EuiTendencia);

  // ---- lanterna: <div class="e-lanterna"> um brilho segue o mouse dentro dela ----
  document.addEventListener('pointermove', e => { const l = e.target.closest && e.target.closest('.e-lanterna'); if (!l) return; const r = l.getBoundingClientRect(); l.style.setProperty('--e-x', (e.clientX - r.left) + 'px'); l.style.setProperty('--e-y', (e.clientY - r.top) + 'px'); });

  // ---- estrelas: EclipseUI.estrelas(elemento) as estrelas da Ayla caem de onde ele está, por um instante ----
  EclipseUI.estrelas = (de, n = 26) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = (de && de.getBoundingClientRect) ? de.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'e-estrela-confete';
      const ang = Math.random() * Math.PI * 2, v = 60 + Math.random() * 140, tam = 8 + Math.random() * 10;
      s.style.cssText = `left:${cx}px;top:${cy}px;width:${tam}px;height:${tam}px;--dx:${Math.cos(ang) * v}px;--dy:${Math.sin(ang) * v - 60}px;--cai:${120 + Math.random() * 160}px;--gira:${(Math.random() - .5) * 540}deg;animation-delay:${Math.random() * 80}ms`;
      document.body.append(s); s.addEventListener('animationend', () => s.remove());
    }
  };

  // ---- carregando com a Ayla: <eui-carrega texto="Carregando"></eui-carrega> a lua passa pelas fases ----
  class EuiCarrega extends HTMLElement {
    connectedCallback() {
      if (this.querySelector('eui-lua')) return; this.setAttribute('role', 'status');
      this.innerHTML = `<eui-lua tamanho="${+this.getAttribute('tamanho') || 40}" sombra="0"></eui-lua>${this.getAttribute('texto') ? `<span>${this.getAttribute('texto')}</span>` : ''}`;
      const l = this.querySelector('eui-lua'); let f = 0;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { l.setAttribute('sombra', '0.5'); return; }
      this.t = setInterval(() => { f = (f + 1) % 16; l.setAttribute('sombra', (f <= 8 ? f / 8 : (16 - f) / 8).toFixed(3)); }, 110);
    }
    disconnectedCallback() { clearInterval(this.t); }
  }
  if (!customElements.get('eui-carrega')) customElements.define('eui-carrega', EuiCarrega);

  // ---- chip que liga e desliga: <button class="e-chip-liga" aria-pressed="false">Pesquisar</button> ----
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.e-chip-liga'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); b.dispatchEvent(new CustomEvent('mudou', { bubbles: true, detail: b.getAttribute('aria-pressed') === 'true' })); });

  // ---- dígitos que rolam: cada casa é uma fita de 0 a 9 ----
  class EuiDigitos extends HTMLElement {
    static get observedAttributes() { return ['valor']; }
    connectedCallback() { if (!this.hasAttribute('role')) this.setAttribute('role', 'img'); this.atualizar(); }
    attributeChangedCallback() { if (this.isConnected) this.atualizar(); }
    atualizar() {
      const v = this.getAttribute('valor') || '0';
      this.setAttribute('aria-label', v);
      const casas = [...this.children];
      if (casas.length !== v.length || casas.some((c, i) => (c.dataset.n === undefined) !== !/\d/.test(v[i]))) {
        this.innerHTML = [...v].map(ch => /\d/.test(ch) ? '<span class="e-casa" data-n><span>' + '0123456789'.split('').map(d => '<b>' + d + '</b>').join('') + '</span></span>' : '<span class="e-casa"><span><b>' + ch + '</b></span></span>').join('');
      }
      [...this.children].forEach((c, i) => { c.setAttribute('aria-hidden', 'true'); if (/\d/.test(v[i])) c.firstChild.style.transform = `translateY(-${v[i]}em)`; });
    }
  }
  if (!customElements.get('eui-digitos')) customElements.define('eui-digitos', EuiDigitos);

  // ---- órbita: uma volta para cada agente, a lua no meio (a sombra é a média) ----
  class EuiOrbita extends HTMLElement {
    static get observedAttributes() { return ['valores']; }
    connectedCallback() { this.atualizar(); }
    attributeChangedCallback() { if (this.isConnected) this.atualizar(); }
    atualizar() {
      const v = (this.getAttribute('valores') || '0').split(',').map(x => Math.max(0, Math.min(1, parseFloat(x) || 0)));
      if (!this.querySelector('svg') || this.querySelectorAll('.e-volta').length !== v.length) {
        const R = v.map((_, i) => 26 + i * (22 / Math.max(1, v.length - 1 || 1)));
        this.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + v.map((_, i) => `<circle class="e-rosca-fundo" cx="50" cy="50" r="${R[i]}"/><circle class="e-volta" cx="50" cy="50" r="${R[i]}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(${-90 + i * 120} 50 50)"/>`).join('') + '</svg><eui-lua></eui-lua>';
      }
      const lua = this.querySelector('eui-lua'), t = this.getBoundingClientRect().width || 200;
      lua.setAttribute('tamanho', Math.round(t * 0.3));
      const media = v.reduce((a, b) => a + b, 0) / v.length;
      lua.setAttribute('sombra', media.toFixed(3)); lua.setAttribute('humor', media >= 1 ? 'feliz' : '');
      this.querySelectorAll('.e-volta').forEach((c, i) => { c.setAttribute('stroke-dashoffset', String(100 - v[i] * 100)); c.classList.toggle('e-pronto', v[i] >= 1); });
    }
  }
  if (!customElements.get('eui-orbita')) customElements.define('eui-orbita', EuiOrbita);

  // ---- onda do som: barras que respiram (vivo) ou o desenho parado de valores ----
  class EuiOnda extends HTMLElement {
    static get observedAttributes() { return ['vivo', 'valores']; }
    connectedCallback() { this.setAttribute('aria-hidden', 'true'); const n = parseInt(this.getAttribute('barras')) || 40; if (!this.children.length) this.innerHTML = '<i></i>'.repeat(n); this.anda(); }
    disconnectedCallback() { clearInterval(this.rel); this.rel = 0; }
    attributeChangedCallback() { if (this.isConnected) this.anda(); }
    anda() {
      const bs = [...this.children], vals = (this.getAttribute('valores') || '').split(',').map(parseFloat).filter(x => !isNaN(x));
      const pinta = t => bs.forEach((b, i) => { const v = vals.length ? vals[i % vals.length] : .2 + .8 * Math.abs(Math.sin(t * 5 + i * 1.3) * Math.sin(t * 2.1 + i * .5)); b.style.height = Math.max(6, v * 100) + '%'; });
      clearInterval(this.rel); this.rel = 0;
      if (this.hasAttribute('vivo') && !matchMedia('(prefers-reduced-motion: reduce)').matches) this.rel = setInterval(() => { if (!this.closest('.e-dorme')) pinta(performance.now() / 1000); }, 90);
      pinta(1.7);
    }
  }
  if (!customElements.get('eui-onda')) customElements.define('eui-onda', EuiOnda);

  // ---- gota: o + que pinga as ações (filtro líquido); cada botão filho é uma ação ----
  class EuiGota extends HTMLElement {
    connectedCallback() {
      if (this._pronta) return; this._pronta = true;
      if (!document.getElementById('e-goo')) {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.style.position = 'absolute';
        s.innerHTML = '<filter id="e-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="9"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"/></filter>';
        document.body.appendChild(s);
      }
      const acoes = [...this.querySelectorAll(':scope > button')];
      const mais = document.createElement('button'); mais.className = 'e-gota-mais'; mais.setAttribute('aria-label', 'Ações'); mais.setAttribute('aria-expanded', 'false');
      mais.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
      const mancha = document.createElement('span'); mancha.className = 'e-gota-mancha'; mancha.setAttribute('aria-hidden', 'true');
      mancha.innerHTML = '<i></i>' + acoes.map(() => '<i></i>').join('');
      this.prepend(mancha); this.appendChild(mais);
      const ang = this.getAttribute('para') === 'baixo' ? 90 : -90, n = acoes.length;
      const pos = i => { const a = (ang + (i - (n - 1) / 2) * 50) * Math.PI / 180; return [Math.cos(a) * 92, Math.sin(a) * 92]; };
      const gotas = [...mancha.children].slice(1);
      const troca = abre => {
        this.classList.toggle('e-aberta', abre); mais.setAttribute('aria-expanded', abre);
        acoes.forEach((b, i) => { const [x, y] = abre ? pos(i) : [0, 0]; const tr = `translate(${x}px,${y}px)`; b.style.transform = tr; gotas[i].style.transform = tr; gotas[i].style.transitionDelay = b.style.transitionDelay = (abre ? i * 50 : 0) + 'ms'; b.tabIndex = abre ? 0 : -1; });
      };
      mais.onclick = () => troca(!this.classList.contains('e-aberta'));
      acoes.forEach(b => b.addEventListener('click', () => troca(false)));
      document.addEventListener('click', e => { if (!this.contains(e.target)) troca(false); });
      troca(false);
    }
  }
  if (!customElements.get('eui-gota')) customElements.define('eui-gota', EuiGota);

  // ---- a paleta de busca: filtra os resultados, ↑ ↓ andam, Enter escolhe ----
  EclipseUI.busca = el => {
    const inp = el.querySelector('input'), bts = [...el.querySelectorAll('.e-resultados > button')];
    const sem = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    let cur = 0;
    const vis = () => bts.filter(b => !b.hidden);
    const marca = () => { const v = vis(); cur = Math.max(0, Math.min(v.length - 1, cur)); bts.forEach(b => b.classList.toggle('e-on', b === v[cur])); };
    inp.addEventListener('input', () => { const q = sem(inp.value.trim()); bts.forEach(b => b.hidden = !!q && !sem(b.textContent + ' ' + (b.dataset.palavras || '')).includes(q)); cur = 0; marca(); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur += e.key === 'ArrowDown' ? 1 : -1; marca(); const v = vis()[cur]; v && v.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { const v = vis()[cur]; if (v) v.click(); }
    });
    bts.forEach(b => { b.addEventListener('click', () => el.dispatchEvent(new CustomEvent('escolheu', { detail: b.textContent.trim() }))); b.addEventListener('mouseenter', () => { cur = vis().indexOf(b); marca(); }); });
    marca();
  };

  // ---- a linha do tempo em pedaços: a onda dentro de cada um, clicar escolhe e leva a agulha ----
  class EuiTempo extends HTMLElement {
    static get observedAttributes() { return ['pedacos', 'duracao', 'posicao']; }
    connectedCallback() {
      if (!this._pronta) {
        this._pronta = true; this.tabIndex = 0; this.setAttribute('role', 'slider');
        this.addEventListener('pointerdown', e => { this.setPointerCapture(e.pointerId); this.leva(e); this._pega = true; });
        this.addEventListener('pointermove', e => { if (this._pega) this.leva(e); });
        this.addEventListener('pointerup', () => { this._pega = false; });
        this.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); this.posicao = this.posicao + (e.key === 'ArrowRight' ? .5 : -.5); } });
      }
      this.monta();
    }
    attributeChangedCallback(n) { if (!this.isConnected) return; if (n === 'posicao') this.agulha(); else this.monta(); }
    get pedacos() { return (this.getAttribute('pedacos') || '0,10').split(';').map(p => p.split(',').map(Number)).filter(p => p.length === 2 && p[1] > p[0]); }
    get duracao() { return this.pedacos.reduce((t, [a, b]) => t + b - a, 0) || 1; }
    get posicao() { return parseFloat(this.getAttribute('posicao')) || 0; }
    set posicao(v) { this.setAttribute('posicao', Math.max(0, Math.min(this.duracao, v)).toFixed(2)); this.dispatchEvent(new CustomEvent('mudou', { detail: this.posicao })); }
    monta() {
      const ps = this.pedacos, T = this.duracao;
      const onda = (a, n) => Array.from({ length: n }, (_, i) => { const t = a + i * 0.25; return Math.max(.12, Math.abs(Math.sin(t * 1.7) * Math.cos(t * .6))); });
      this.innerHTML = '<div class="e-pedacos">' + ps.map(([a, b], i) => `<div class="e-pedaco" data-i="${i}" style="flex:${b - a} 1 0">` + onda(a, Math.max(2, Math.round((b - a) / T * 120))).map(h => `<u style="height:${Math.round(h * 30)}px"></u>`).join('') + '</div>').join('') + '</div><span class="e-agulha"></span>';
      this.agulha();
    }
    agulha() { const T = this.duracao, a = this.querySelector('.e-agulha'); if (a) a.style.left = (this.posicao / T * 100) + '%'; this.setAttribute('aria-valuenow', this.posicao); this.setAttribute('aria-valuemax', T); }
    leva(e) {
      const r = this.getBoundingClientRect(); this.posicao = (e.clientX - r.left) / r.width * this.duracao;
      const p = e.target.closest('.e-pedaco'); if (p) { this.querySelectorAll('.e-pedaco').forEach(x => x.classList.toggle('e-on', x === p)); this.dispatchEvent(new CustomEvent('escolheu', { detail: +p.dataset.i })); }
    }
  }
  if (!customElements.get('eui-tempo')) customElements.define('eui-tempo', EuiTempo);

  // ---- pronto para ver: Ajustar abre o campo, Aceitar some com o cartão (eventos "aceitou", "ajustou", "descartou") ----
  EclipseUI.pronto = el => {
    el.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => {
      const o = b.dataset.e;
      if (o === 'ajustar') { el.classList.toggle('e-ajustando'); const i = el.querySelector('.e-ajuste input'); if (i && el.classList.contains('e-ajustando')) setTimeout(() => i.focus(), 200); return; }
      el.classList.add('e-aceito'); el.dispatchEvent(new CustomEvent(o === 'aceitar' ? 'aceitou' : 'descartou'));
    }));
    const i = el.querySelector('.e-ajuste input');
    if (i) i.addEventListener('keydown', e => { if (e.key === 'Enter' && i.value.trim()) { el.dispatchEvent(new CustomEvent('ajustou', { detail: i.value.trim() })); i.value = ''; el.classList.remove('e-ajustando'); } });
  };
  // ---- segurar para apagar: segura 0,9 s e solta o evento "segurou" ----
  EclipseUI.segurar = (el, ms = 900) => {
    let t0 = 0, raf = 0;
    const solta = () => { cancelAnimationFrame(raf); if (!el.classList.contains('e-foi')) el.style.setProperty('--e-p', 0); };
    const anda = () => { const f = Math.min(1, (performance.now() - t0) / ms); el.style.setProperty('--e-p', f); if (f >= 1) { el.classList.add('e-foi'); el.dispatchEvent(new CustomEvent('segurou')); } else raf = requestAnimationFrame(anda); };
    el.addEventListener('pointerdown', () => { if (el.classList.contains('e-foi')) return; t0 = performance.now(); anda(); });
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(ev => el.addEventListener(ev, solta));
    el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !el.classList.contains('e-foi')) { e.preventDefault(); t0 = performance.now(); anda(); } });
    el.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') solta(); });
  };
  // ---- kanban: arrastar os cartões entre as colunas (evento "moveu" na coluna que recebe) ----
  EclipseUI.kanban = el => {
    let pega = null;
    const liga = t => { if (t._eLigada) return; t._eLigada = true; t.draggable = true; t.tabIndex = 0; t.setAttribute('aria-roledescription', 'cartão que se move'); t.setAttribute('aria-pressed', 'false'); t.addEventListener('dragstart', () => { pega = t; t.classList.add('e-arrastando'); }); t.addEventListener('dragend', () => { t.classList.remove('e-arrastando'); el.querySelectorAll('section').forEach(s => s.classList.remove('e-alvo')); }); };
    el.querySelectorAll('.e-tarefa').forEach(liga);
    if (el._eKanban) return el._eKanban;
    el.querySelectorAll(':scope > section').forEach(sec => {
      sec.addEventListener('dragover', e => { e.preventDefault(); sec.classList.add('e-alvo'); });
      sec.addEventListener('dragleave', e => { if (!sec.contains(e.relatedTarget)) sec.classList.remove('e-alvo'); });
      sec.addEventListener('drop', e => { e.preventDefault(); sec.classList.remove('e-alvo'); if (!pega) return; sec.querySelector('.e-cartoes').appendChild(pega); conta(); sec.dispatchEvent(new CustomEvent('moveu', { detail: pega })); });
    });
    const conta = () => el.querySelectorAll(':scope > section').forEach(s => { const n = s.querySelector('header span'); if (n) n.textContent = s.querySelectorAll('.e-tarefa').length; });
    conta();
    // pelo teclado: Espaço ou Enter pega o cartão, as setas levam (lado = coluna, cima e baixo = lugar), Espaço solta, Esc desfaz
    const fala = document.createElement('span'); fala.setAttribute('aria-live', 'assertive'); fala.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    el.appendChild(fala);
    const cols = () => [...el.querySelectorAll(':scope > section')], nomeCol = s => (s.querySelector('header')?.firstChild?.textContent || '').trim();
    const nomeT = t => (t.firstChild?.textContent || t.textContent).trim();
    const onde = t => { const s = t.closest('section'), ts = [...s.querySelectorAll('.e-tarefa')]; return `${nomeCol(s)}, ${ts.indexOf(t) + 1} de ${ts.length}`; };
    let teclado = null, movendo = false; // { t, pai, depois }
    const solta = (cancela) => {
      const { t, pai, depois } = teclado; teclado = null; t.classList.remove('e-pega-tec'); t.setAttribute('aria-pressed', 'false');
      if (cancela) { pai.insertBefore(t, depois && depois.parentNode === pai ? depois : null); t.focus(); fala.textContent = `${nomeT(t)} voltou para ${onde(t)}.`; conta(); return; }
      conta(); fala.textContent = `${nomeT(t)} ficou em ${onde(t)}.`;
      if (t.closest('.e-cartoes') !== pai) t.closest('section').dispatchEvent(new CustomEvent('moveu', { detail: t }));
    };
    el.addEventListener('keydown', e => {
      const t = e.target.closest?.('.e-tarefa'); if (!t || !el.contains(t)) return;
      const cs = cols(), ci = cs.indexOf(t.closest('section')), irmas = [...t.parentElement.querySelectorAll('.e-tarefa')], i = irmas.indexOf(t);
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (teclado) return solta(false);
        teclado = { t, pai: t.parentElement, depois: t.nextSibling }; t.classList.add('e-pega-tec'); t.setAttribute('aria-pressed', 'true');
        fala.textContent = `Pegou ${nomeT(t)}. As setas levam, Espaço solta, Esc desfaz.`; return;
      }
      if (e.key === 'Escape' && teclado) { e.preventDefault(); return solta(true); }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
      e.preventDefault();
      if (teclado) {
        movendo = true;
        if (d[0]) { const alvo = cs[ci + d[0]]; if (!alvo) { movendo = false; return; } const lista = alvo.querySelector('.e-cartoes'), ts = [...lista.querySelectorAll('.e-tarefa')]; lista.insertBefore(t, ts[Math.min(i, ts.length)] || null); }
        else { const j = i + d[1]; if (j < 0 || j >= irmas.length) { movendo = false; return; } t.parentElement.insertBefore(t, d[1] < 0 ? irmas[j] : irmas[j].nextSibling); }
        t.focus(); movendo = false; conta(); fala.textContent = onde(t);
      } else {
        let alvo = null;
        if (d[1]) alvo = irmas[i + d[1]];
        else for (let k = ci + d[0]; k >= 0 && k < cs.length && !alvo; k += d[0]) { const ts = [...cs[k].querySelectorAll('.e-tarefa')]; alvo = ts[Math.min(i, ts.length - 1)]; }
        if (alvo) alvo.focus();
      }
    });
    // no toque: segurar o cartão um instante pega; o dedo leva; soltar deixa na coluna de baixo
    let toque = null;
    el.addEventListener('pointerdown', e => {
      const t = e.target.closest('.e-tarefa'); if (!t || e.pointerType === 'mouse' || !el.contains(t)) return;
      const x0 = e.clientX, y0 = e.clientY;
      toque = { t, x0, y0, pegou: false, tm: setTimeout(() => { if (!toque) return; toque.pegou = true; t.classList.add('e-pega-tec', 'e-arrastando'); navigator.vibrate && navigator.vibrate(12); fala.textContent = `Pegou ${nomeT(t)}.`; }, 380) };
    });
    const alvoToque = (x, y) => { const d = document.elementFromPoint(x, y); return d && d.closest('.e-kanban > section') && el.contains(d) ? d.closest('.e-kanban > section') : null; };
    el.addEventListener('pointermove', e => {
      if (!toque) return;
      if (!toque.pegou) { if (Math.hypot(e.clientX - toque.x0, e.clientY - toque.y0) > 8) { clearTimeout(toque.tm); toque = null; } return; }
      e.stopPropagation(); toque.t.style.translate = `${e.clientX - toque.x0}px ${e.clientY - toque.y0}px`;
      const s = alvoToque(e.clientX, e.clientY); el.querySelectorAll(':scope > section').forEach(x => x.classList.toggle('e-alvo', x === s));
    });
    const fimToque = e => {
      if (!toque) return; clearTimeout(toque.tm); const { t, pegou } = toque; toque = null; if (!pegou) return;
      e.stopPropagation(); t.style.translate = ''; t.classList.remove('e-pega-tec', 'e-arrastando');
      const s = alvoToque(e.clientX, e.clientY); el.querySelectorAll(':scope > section').forEach(x => x.classList.remove('e-alvo'));
      if (s && s !== t.closest('section')) { s.querySelector('.e-cartoes').appendChild(t); conta(); s.dispatchEvent(new CustomEvent('moveu', { detail: t })); }
      fala.textContent = `${nomeT(t)} ficou em ${onde(t)}.`;
    };
    el.addEventListener('pointerup', fimToque); el.addEventListener('pointercancel', fimToque);
    // enquanto leva o cartão, a página não rola
    el.addEventListener('touchmove', e => { if (toque && toque.pegou) e.preventDefault(); }, { passive: false });
    el.addEventListener('contextmenu', e => { if (e.target.closest('.e-tarefa')) e.preventDefault(); });
    el.addEventListener('focusout', e => { if (teclado && !movendo && e.target === teclado.t && !el.contains(e.relatedTarget)) solta(false); });
    return (el._eKanban = { liga: t => { liga(t); conta(); }, conta });
  };
  // ---- gaveta: abre do lado direito; Esc e clique fora fecham ----
  EclipseUI.gaveta = el => {
    const fecha = () => el.classList.remove('e-aberta');
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
    document.addEventListener('pointerdown', e => { if (el.classList.contains('e-aberta') && !el.contains(e.target) && !e.target.closest('[data-e-gaveta]')) fecha(); });
    document.querySelectorAll(`[data-e-gaveta="${el.id}"]`).forEach(b => b.addEventListener('click', () => el.classList.toggle('e-aberta')));
    return { abrir: () => el.classList.add('e-aberta'), fechar: fecha };
  };
  // ---- seletor 2D: a bola anda nos dois eixos (evento "mudou" com {x, y} de 0 a 1) ----
  EclipseUI.seletor2d = el => {
    ['e-h', 'e-v', 'e-bola'].forEach(c => { if (!el.querySelector('.' + c)) { const s = document.createElement('span'); s.className = c; el.appendChild(s); } });
    const leva = e => { const r = el.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); el.style.setProperty('--e-x', x * 100 + '%'); el.style.setProperty('--e-y', y * 100 + '%'); el.dispatchEvent(new CustomEvent('mudou', { detail: { x, y } })); };
    let pega = false;
    el.addEventListener('pointerdown', e => { pega = true; el.setPointerCapture(e.pointerId); leva(e); });
    el.addEventListener('pointermove', e => { if (pega) leva(e); });
    el.addEventListener('pointerup', () => { pega = false; });
  };
  // ---- sino: toca e abre a lista ----
  EclipseUI.sino = (b, lista) => {
    const toca = () => { b.classList.remove('e-toca'); void b.offsetWidth; b.classList.add('e-toca'); };
    b.addEventListener('click', () => { toca(); lista.hidden = !lista.hidden; const c = b.querySelector('.e-conta'); if (c && !lista.hidden) c.remove(); });
    const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    // chega('Texto', 'Quem · agora'): o sino toca, o número sobe e o aviso entra no topo da lista
    const chega = (texto, quem = 'agora', max = 6) => {
      toca();
      const it = document.createElement('button'); it.className = 'e-nova e-chegou'; it.innerHTML = `${esc(texto)}<span>${esc(quem)}</span>`;
      lista.prepend(it); [...lista.children].slice(max).forEach(x => x.remove());
      if (lista.hidden) { let c = b.querySelector('.e-conta'); if (!c) { c = document.createElement('span'); c.className = 'e-conta'; c.textContent = '0'; b.appendChild(c); } c.textContent = +c.textContent + 1; c.classList.remove('e-pula'); void c.offsetWidth; c.classList.add('e-pula'); }
      return it;
    };
    return { chega };
  };
  // ---- ir ao fim: aparece quando a lista rola para cima ----
  EclipseUI.irFim = (rola, bt) => {
    const ve = () => { bt.hidden = rola.scrollHeight - rola.scrollTop - rola.clientHeight < 40; };
    rola.addEventListener('scroll', ve, { passive: true }); bt.addEventListener('click', () => rola.scrollTo({ top: rola.scrollHeight, behavior: 'smooth' })); ve();
  };

  // ---- céu da lua: o eclipse é a Ayla (a lua com os olhos, a coroa em fios e a estrela como anel de diamante) ----
  EclipseUI.noite = el => {
    if (el.querySelector(':scope > .e-noite-eclipse')) return el;
    const e = document.createElement('i'); e.className = 'e-noite-eclipse'; e.setAttribute('aria-hidden', 'true');
    const st = document.createElement('i'); st.className = 'e-ne-estrelas'; st.setAttribute('aria-hidden', 'true'); el.prepend(st);
    e.innerHTML = '<b class="e-ne-coroa"></b><b class="e-ne-coroa"></b><b class="e-ne-lua"><i></i><i></i></b><b class="e-ne-estrela"></b>';
    el.prepend(e); ceuGL(el); return el;
  };
  // o céu em WebGL: a noite chega como uma onda de seda a partir da lente do tema de vidro, com um brilho de pôr do sol na frente,
  // e o céu respira devagar quando parado. Sem WebGL fica o degradê do CSS.
  const ceuGL = el => {
    if (el._eCeu || matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
    const cv = document.createElement('canvas'); cv.className = 'e-ceu-gl'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' }); if (!gl) return;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 R,O,L;uniform float T,C;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int k=0;k<4;k++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
vec3 g(vec3 a,vec3 b,vec3 c,vec3 d,float t){t=clamp(t,0.,1.);return t<.3?mix(a,b,t/.3):t<.62?mix(b,c,(t-.3)/.32):mix(c,d,(t-.62)/.38);}
void main(){vec2 u=gl_FragCoord.xy/R;u.y=1.-u.y;float as=R.x/R.y;
float fl=fb(u*2.2+vec2(T*.018,-T*.012));float tg=length((u-L)/vec2(1.2,.9))+(fl-.5)*.08;
vec3 dia=g(vec3(1.,.957,.886),vec3(.984,.851,.769),vec3(.788,.851,.949),vec3(.933,.949,.976),tg);
vec3 noi=g(vec3(.106,.165,.322),vec3(.055,.094,.22),vec3(.024,.039,.094),vec3(.016,.024,.055),tg);
vec2 q=(u-O)*vec2(as,1.);float d=length(q),mx=length(vec2(max(O.x,1.-O.x)*as,max(O.y,1.-O.y)))+.1;
float r=mix(-.35,mx+.5,C);vec2 dr=q/max(d,.001);
float w=(fb(dr*1.1+vec2(T*.04,-T*.03)+d*.35)-.5)*.2+(fb(dr*2.4+vec2(-T*.06,T*.05)+d*.9)-.5)*.05;
float e=r-d+w;float m=smoothstep(-.26,.26,e);vec3 col=mix(dia,noi,m);
float sc=sin(clamp(C,0.,1.)*3.14159);float bd=exp(-pow(e/.17,2.))*sc;
vec3 sd=mix(vec3(1.,.7,.5),vec3(.58,.6,.95),smoothstep(-.18,.18,e));col=mix(col,col+sd*.42,bd);
col+=(h(gl_FragCoord.xy+T)-.5)/255.;gl_FragColor=vec4(col,1.);}`;
    const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); if (!a || !b) return;
    const pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const U = k => gl.getUniformLocation(pr, k), uR = U('R'), uO = U('O'), uL = U('L'), uT = U('T'), uC = U('C');
    el.prepend(cv); el.classList.add('e-com-gl');
    let vis = true, ult = 0, ox = .5, oy = .5, mx = 1, ultC = -1; const t0 = performance.now(), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(el);
    const tam = () => { const k = Math.min(devicePixelRatio || 1, 1.5) * .6, w = Math.max(1, Math.round(el.clientWidth * k)), hh = Math.max(1, Math.round(el.clientHeight * k)); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh); } };
    const lC = () => { const v = parseFloat(getComputedStyle(el).getPropertyValue('--c')); return isNaN(v) ? 1 : v; };
    el._eCeu = { local: c => { const r = -.35 + (mx + .5 + .35) * c; return Math.min(1, Math.max(0, (r + .26) / .52)); } };
    const desenha = agora => {
      requestAnimationFrame(desenha);
      if (!vis || document.hidden) return;
      const c = lC(), mexe = Math.abs(c - ultC) > .0005; if (!mexe && agora - ult < (quieto ? 1e9 : 50)) return; ult = agora; ultC = c;
      tam(); const rs = getComputedStyle(document.documentElement), r = el.getBoundingClientRect(), px = parseFloat(rs.getPropertyValue('--e-ceu-ox')), py = parseFloat(rs.getPropertyValue('--e-ceu-oy'));
      if (!isNaN(px) && r.width) { ox = (px - r.left) / r.width; oy = (py - r.top) / r.height; }
      const as = r.width / Math.max(1, r.height); mx = Math.hypot(Math.max(ox, 1 - ox) * as, Math.max(oy, 1 - oy)) + .1;
      const cs = getComputedStyle(el), lx = parseFloat(cs.getPropertyValue('--e-lua-x')) / 100, ly = parseFloat(cs.getPropertyValue('--e-lua-y')) / 100;
      gl.uniform2f(uR, cv.width, cv.height); gl.uniform2f(uO, ox, oy); gl.uniform2f(uL, isNaN(lx) ? .78 : lx, isNaN(ly) ? .22 : ly); gl.uniform1f(uT, quieto ? 0 : (agora - t0) / 1000); gl.uniform1f(uC, c);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // a lua da Ayla e a coroa seguem a onda no lugar onde estão
      const lxx = isNaN(lx) ? .78 : lx, lyy = isNaN(ly) ? .22 : ly, rr = -.35 + (mx + .85) * c, el2 = rr - Math.hypot((lxx - ox) * as, lyy - oy), ml = Math.min(1, Math.max(0, (el2 + .26) / .52)), sm = ml * ml * (3 - 2 * ml);
      el.style.setProperty('--e-ceu-lua', (c <= .001 || c >= .999 ? c : sm).toFixed(3));
    };
    requestAnimationFrame(desenha);
  };
  // ---- pilha de avisos: juntos num maço, abrem com o mouse, o foco ou um toque; data-e-tira tira um ----
  EclipseUI.pilha = el => {
    if (el._ePilha) return el._ePilha;
    const tira = li => { li.classList.add('e-sai'); setTimeout(() => li.remove(), 380); };
    el.addEventListener('click', e => { const t = e.target.closest('[data-e-tira]'); if (t) { e.stopPropagation(); tira(t.closest('li')); return; } el.classList.toggle('e-aberta'); });
    document.addEventListener('pointerdown', e => { if (!el.contains(e.target)) el.classList.remove('e-aberta'); });
    const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    // poe({ titulo, texto, quando, icone }): o aviso novo chega por cima
    const poe = ({ titulo = '', texto = '', quando = 'agora', icone = '<eui-lua tamanho="30"></eui-lua>' } = {}) => {
      const li = document.createElement('li'); li.className = 'e-chega';
      li.innerHTML = `${icone}<span><b>${esc(titulo)}</b>${esc(texto)}</span><small>${esc(quando)}</small><button data-e-tira aria-label="Tirar o aviso"></button>`;
      el.prepend(li); li.addEventListener('animationend', () => li.classList.remove('e-chega'), { once: true }); return li;
    };
    return (el._ePilha = { poe, tira });
  };

  // ---- mapa de fluxo: liga cada nó aos da coluna seguinte com curvas; a gota anda pelo caminho aceso ----
  class EuiFluxo extends HTMLElement {
    connectedCallback() { requestAnimationFrame(() => this.desenha()); if (!this._ro) { this._ro = new ResizeObserver(() => this.desenha()); this._ro.observe(this); } }
    disconnectedCallback() { this._ro && this._ro.disconnect(); this._ro = null; }
    desenha() {
      let svg = this.querySelector(':scope > svg');
      if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('aria-hidden', 'true'); this.prepend(svg); }
      // mede sem o zoom de quem está em volta (transform: scale), senão as linhas não encostam nos nós
      const R = this.getBoundingClientRect(), k = this.offsetWidth ? R.width / this.offsetWidth : 1; if (!k) return;
      const pos = el => { const r = el.getBoundingClientRect(); return { l: (r.left - R.left) / k, r: (r.right - R.left) / k, y: (r.top - R.top + r.height / 2) / k }; };
      const cols = [...this.querySelectorAll('.e-coluna')];
      let linhas = '', pontas = '', gotas = '', n = 0;
      for (let c = 0; c < cols.length - 1; c++) {
        const de = [...cols[c].querySelectorAll('.e-no')], para = [...cols[c + 1].querySelectorAll('.e-no')];
        de.forEach(a => para.forEach(b => {
          const pa = pos(a), pb = pos(b), x1 = pa.r, y1 = pa.y, x2 = pb.l, y2 = pb.y, m = (x1 + x2) / 2;
          const d = `M${x1.toFixed(1)},${y1.toFixed(1)} C${m.toFixed(1)},${y1.toFixed(1)} ${m.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
          const aceso = a.classList.contains('e-feito') && (b.classList.contains('e-trabalhando') || b.classList.contains('e-feito'));
          linhas += `<path d="${d}" class="${aceso ? 'e-luz' : ''}"/>`;
          pontas += `<circle class="e-porta${aceso ? ' e-acesa' : ''}" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.5"/><circle class="e-porta${aceso ? ' e-acesa' : ''}" cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.5"/>`;
          // uma gota por caminho que chega no nó que trabalha; cada uma sai numa hora, para não chegarem juntas
          if (aceso && b.classList.contains('e-trabalhando')) { const t = (n++ * .8).toFixed(1); gotas += `<g class="e-gota-fluxo" opacity="0"><circle r="7" class="e-halo"/><circle r="3"/><animateMotion dur="1.6s" begin="${t}s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.8;1" dur="1.6s" begin="${t}s" repeatCount="indefinite"/></g>`; }
        }));
      }
      svg.innerHTML = linhas + pontas + gotas;
    }
  }
  if (!customElements.get('eui-fluxo')) customElements.define('eui-fluxo', EuiFluxo);

  // ---- abas de documento: clicar escolhe, o × fecha (eventos "escolheu" e "fechou") ----
  EclipseUI.docs = el => {
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
      if (e.target.tagName === 'I') { const prox = b.nextElementSibling || b.previousElementSibling; const era = b.classList.contains('e-on'); b.remove(); if (era && prox) prox.classList.add('e-on'); el.dispatchEvent(new CustomEvent('fechou', { detail: b.textContent.trim() })); return; }
      el.querySelectorAll(':scope > button').forEach(x => x.classList.toggle('e-on', x === b)); el.dispatchEvent(new CustomEvent('escolheu', { detail: b.textContent.trim() }));
    });
  };
  // ---- buscar: marca o que achou no texto e anda com Enter (e Shift+Enter) ----
  EclipseUI.buscar = (barra, alvo) => {
    const inp = barra.querySelector('input'), conta = barra.querySelector('.e-conta'), orig = alvo.textContent;
    let cur = 0;
    const pinta = () => {
      const q = inp.value; alvo.textContent = orig; if (!q) { if (conta) conta.textContent = ''; return; }
      const partes = orig.split(q), n = partes.length - 1; cur = n ? ((cur % n) + n) % n : 0;
      alvo.innerHTML = ''; partes.forEach((t, i) => { alvo.append(t); if (i < n) { const m = document.createElement('mark'); m.className = 'e-achado' + (i === cur ? ' e-atual' : ''); m.textContent = q; alvo.append(m); } });
      if (conta) conta.textContent = n ? `${cur + 1} de ${n}` : 'nada';
    };
    inp.addEventListener('input', () => { cur = 0; pinta(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); cur += e.shiftKey ? -1 : 1; pinta(); } });
  };
  // ---- carrossel: os pontos trocam, e ele anda sozinho a cada 5 s (para no toque) ----
  EclipseUI.carrossel = (el, ms = 5000) => {
    const sl = [...el.querySelectorAll('.e-slides > article')]; let pts = el.querySelector('.e-pontos');
    if (!pts) { pts = document.createElement('div'); pts.className = 'e-pontos'; el.appendChild(pts); }
    pts.innerHTML = sl.map((_, i) => `<button aria-label="Destaque ${i + 1}"></button>`).join('');
    let i = Math.max(0, sl.findIndex(s => s.classList.contains('e-on'))), t = 0, parado = false;
    const vai = n => { i = (n + sl.length) % sl.length; sl.forEach((s, k) => s.classList.toggle('e-on', k === i)); [...pts.children].forEach((p, k) => p.classList.toggle('e-on', k === i)); };
    [...pts.children].forEach((p, k) => p.onclick = () => vai(k));
    el.addEventListener('pointerenter', () => parado = true); el.addEventListener('pointerleave', () => parado = false);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) t = setInterval(() => { if (!parado && el.isConnected) vai(i + 1); }, ms);
    vai(i);
    return { ir: vai };
  };
  // ---- calculadora: as teclas fazem a conta de verdade (sem eval: + − × ÷ e %) ----
  EclipseUI.calculadora = el => {
    const conta = el.querySelector('.e-conta'), previa = el.querySelector('.e-previa'), fita = el.querySelector('.e-fita');
    let s = '';
    const fmt = n => Number.isFinite(n) ? (Math.round(n * 1e10) / 1e10).toLocaleString('pt-BR', { maximumFractionDigits: 10 }) : 'Erro';
    const calcula = t => {
      const tk = t.replace(/,/g, '.').match(/\d*\.?\d+%?|[+\-×÷]/g); if (!tk) return NaN;
      const num = x => x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x);
      const pilha = []; let op = '+', i = 0;
      if (tk[0] === '-') { tk.splice(0, 2, '-' + tk[1]); }
      for (; i < tk.length; i++) {
        const x = tk[i];
        if ('+-×÷'.includes(x) && x.length === 1) { op = x; continue; }
        const v = num(x);
        if (op === '+') pilha.push(v); else if (op === '-') pilha.push(-v); else if (op === '×') pilha.push(pilha.pop() * v); else pilha.push(pilha.pop() / v);
      }
      return pilha.reduce((a, b) => a + b, 0);
    };
    const mostra = () => { conta.innerHTML = (s || '0').replace(/[+\-×÷]/g, m => `<span class="e-op">${m}</span>`); const r = calcula(s); previa.textContent = /[+\-×÷%]/.test(s.slice(1)) && Number.isFinite(r) ? fmt(r) : ''; };
    el.querySelectorAll('.e-teclas > button').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k ?? b.textContent.trim();
      if (k === 'AC') s = ''; else if (k === '⌫') s = s.slice(0, -1);
      else if (k === '=') { const r = calcula(s); if (fita && s) { const l = document.createElement('span'); l.textContent = `${s} = ${fmt(r)}`; fita.appendChild(l); while (fita.children.length > 3) fita.firstChild.remove(); } s = Number.isFinite(r) ? fmt(r).replace(/\./g, '') : ''; }
      else if (k === '±') s = s.startsWith('-') ? s.slice(1) : '-' + s;
      else s += k;
      mostra();
    }));
    mostra();
  };

  // ---- a luz que segue o mouse (.e-bt e qualquer .e-luz) ----
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.e-bt, .e-luz'); if (!el) return;
    const r = el.getBoundingClientRect(); el.style.setProperty('--e-mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--e-my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  // ---- botão com estados: carregar(), pronto(), falhar() e voltar() ----
  EclipseUI.botao = b => {
    if (!b.querySelector('.e-bt-tx')) {
      const tx = document.createElement('span'); tx.className = 'e-bt-tx'; while (b.firstChild) tx.appendChild(b.firstChild); b.appendChild(tx);
      b.insertAdjacentHTML('beforeend', '<span class="e-bt-carga" aria-hidden="true"></span><span class="e-bt-ok" aria-hidden="true"></span>');
    }
    const limpa = () => b.classList.remove('e-carregando', 'e-feito', 'e-falhou');
    return {
      carregar() { limpa(); b.classList.add('e-carregando'); b.setAttribute('aria-busy', 'true'); },
      pronto(ms = 1600) { limpa(); b.removeAttribute('aria-busy'); b.classList.add('e-feito'); EclipseUI.som && EclipseUI.som.toca('certo'); if (ms) setTimeout(limpa, ms); },
      falhar() { limpa(); b.removeAttribute('aria-busy'); void b.offsetWidth; b.classList.add('e-falhou'); EclipseUI.som && EclipseUI.som.toca('erro'); setTimeout(limpa, 500); },
      voltar: limpa,
    };
  };
  // ---- o realce que desliza entre os itens de um container ----
  EclipseUI.deslize = (el, sel = ':scope > button, :scope > .e-linha, :scope > a') => {
    if (el.querySelector(':scope > .e-realce')) return;
    el.setAttribute('data-e-deslize', '');
    const r = document.createElement('span'); r.className = 'e-realce'; el.prepend(r);
    let primeira = true;
    el.addEventListener('pointerover', e => {
      const it = e.target.closest(sel.split(',').map(x => x.trim().replace(':scope > ', '')).join(','));
      if (!it || it.parentElement !== el || it.hidden) return;
      if (primeira) { r.style.transition = 'none'; requestAnimationFrame(() => { r.style.transition = ''; }); primeira = false; }
      r.style.width = it.offsetWidth + 'px'; r.style.height = it.offsetHeight + 'px'; r.style.transform = `translate(${it.offsetLeft}px, ${it.offsetTop}px)`; r.classList.add('e-ve');
    });
    el.addEventListener('pointerleave', () => { r.classList.remove('e-ve'); primeira = true; });
  };

  // ---- trilho de atividade: passo('Bash', 'Rodando os testes'), feito(), erro(), espera() ----
  EclipseUI.atividade = (ol, max = 7) => {
    const atual = () => ol.querySelector(':scope > li.e-rodando');
    const passo = (rot, tx) => {
      const a = atual(); if (a) a.classList.remove('e-rodando');
      const li = document.createElement('li'); li.className = 'e-rodando e-novo';
      li.innerHTML = '<span></span><i></i><p></p>'; li.children[0].textContent = rot; li.children[2].textContent = tx;
      ol.appendChild(li); setTimeout(() => li.classList.remove('e-novo'), 600);
      const vivos = [...ol.children].filter(x => !x.classList.contains('e-saindo'));
      if (vivos.length > max) { const v = vivos[0]; v.classList.add('e-saindo'); setTimeout(() => v.remove(), 360); }
      return li;
    };
    const muda = c => { const a = atual(); if (a) { a.classList.remove('e-rodando'); if (c) a.classList.add(c); } };
    return { passo, feito: () => muda(''), erro: () => muda('e-erro'), espera: () => muda('e-espera') };
  };
  // ---- permissões: a linha inteira liga e desliga, e o contador de cada grupo rola ----
  EclipseUI.permissoes = sec => {
    const conta = sec.querySelector(':scope > header > small');
    const caixas = [...sec.querySelectorAll('.e-perm input[type=checkbox]')];
    let antes = -1;
    const atual = () => {
      const n = caixas.filter(c => c.checked).length;
      sec.querySelectorAll('.e-perm').forEach(p => p.classList.toggle('e-on', p.querySelector('input').checked));
      if (conta) {
        if (!conta.querySelector('em')) conta.innerHTML = '<em></em>&nbsp;de ' + caixas.length;
        const em = conta.querySelector('em'); em.textContent = n;
        if (antes >= 0 && n !== antes) { em.classList.remove('e-sobe', 'e-desce'); void em.offsetWidth; em.classList.add(n > antes ? 'e-sobe' : 'e-desce'); }
      }
      antes = n;
    };
    sec.addEventListener('click', e => {
      const p = e.target.closest('.e-perm'); if (!p || e.target.closest('label')) return;
      const c = p.querySelector('input'); c.checked = !c.checked; c.dispatchEvent(new Event('change', { bubbles: true }));
    });
    sec.addEventListener('change', atual); atual();
  };
  // ---- hora: a roda, as setas ou arrastar mudam; os números rolam ----
  EclipseUI.hora = el => {
    let [h, m] = (el.dataset.valor || '09:00').split(':').map(Number);
    const passoMin = +(el.dataset.passo || 5);
    if (!el.querySelector('.e-h')) el.innerHTML = '<span class="e-h"><b></b></span>:<span class="e-m"><b></b></span><small></small><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>';
    const H = el.querySelector('.e-h'), M = el.querySelector('.e-m'), S = el.querySelector('small');
    const rola = (x, c) => { x.classList.remove('e-sobe', 'e-desce'); void x.offsetWidth; x.classList.add(c); };
    const mostra = (d) => {
      const h12 = ((h + 11) % 12) + 1, hs = String(h12).padStart(2, '0'), ms = String(m).padStart(2, '0');
      if (H.textContent !== hs) { H.firstChild.textContent = hs; if (d) rola(H, d > 0 ? 'e-sobe' : 'e-desce'); }
      if (M.textContent !== ms) { M.firstChild.textContent = ms; if (d) rola(M, d > 0 ? 'e-sobe' : 'e-desce'); }
      S.textContent = h < 12 ? 'AM' : 'PM';
      el.dataset.valor = String(h).padStart(2, '0') + ':' + ms;
      el.setAttribute('aria-label', 'Hora: ' + el.dataset.valor);
    };
    const anda = d => { let t = (h * 60 + m + d * passoMin + 1440) % 1440; h = Math.floor(t / 60); m = t % 60; mostra(d); el.dispatchEvent(new CustomEvent('mudou', { detail: el.dataset.valor })); };
    el.tabIndex = 0;
    el.addEventListener('wheel', e => { e.preventDefault(); anda(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    el.addEventListener('keydown', e => { if (e.key === 'ArrowUp') { e.preventDefault(); anda(1); } if (e.key === 'ArrowDown') { e.preventDefault(); anda(-1); } });
    let y0 = null;
    el.addEventListener('pointerdown', e => { y0 = e.clientY; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (y0 === null) return; const d = Math.trunc((y0 - e.clientY) / 12); if (d) { anda(d > 0 ? 1 : -1); y0 = e.clientY; } });
    el.addEventListener('pointerup', () => { y0 = null; });
    mostra(0);
  };
  // ---- dias da semana: cada um liga e desliga ----
  EclipseUI.dias = el => el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.classList.toggle('e-on'); b.setAttribute('aria-pressed', b.classList.contains('e-on')); el.dispatchEvent(new CustomEvent('mudou', { detail: [...el.children].map(x => x.classList.contains('e-on')) })); });

  // ---- pergunta do agente: o botão responde, e a caixa vira o recado ----
  EclipseUI.pergunta = el => el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.parentElement.parentElement !== el || el.classList.contains('e-respondida')) return;
    const p = el.querySelector(':scope > p'); el.classList.add('e-respondida');
    p.innerHTML = (b.dataset.depois || (b.classList.contains('e-sim') ? 'Permitido. Ele continua.' : 'Negado. Ele segue sem isso.'));
    el.dispatchEvent(new CustomEvent('respondeu', { detail: b.dataset.v || b.textContent }));
  });
  // ---- histórico: abre um por vez ----
  EclipseUI.historico = el => el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !b.parentElement || b.parentElement.parentElement !== el) return;
    const d = b.parentElement, ab = !d.classList.contains('e-aberto');
    el.querySelectorAll(':scope > div.e-aberto').forEach(x => x.classList.remove('e-aberto'));
    d.classList.toggle('e-aberto', ab); b.setAttribute('aria-expanded', ab);
  });
  // ---- jeitos: escolher troca a frase de exemplo ----
  EclipseUI.jeitos = el => {
    const ex = el.nextElementSibling && el.nextElementSibling.matches('.e-exemplo') ? el.nextElementSibling.querySelector('p') : null;
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      el.querySelectorAll('button').forEach(x => { x.classList.toggle('e-on', x === b); x.setAttribute('aria-checked', x === b); });
      if (ex && b.dataset.exemplo) { ex.textContent = b.dataset.exemplo; ex.classList.remove('e-troca'); void ex.offsetWidth; ex.classList.add('e-troca'); }
      el.dispatchEvent(new CustomEvent('mudou', { detail: b.dataset.v || b.textContent }));
    });
  };
  // ---- coreografia: as coisas entram uma depois da outra, como numa dança ----
  // EclipseUI.coreografia(container ou lista, { de: 'baixo'|'cima'|'esquerda'|'direita'|'perto', passo: 45, dura: 550 })
  EclipseUI.coreografia = (alvo, { de = 'baixo', passo = 45, dura = 550, atraso = 0 } = {}) => {
    const l = alvo instanceof Element ? [...alvo.children] : [...alvo];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
    const ini = { baixo: 'translateY(16px)', cima: 'translateY(-16px)', esquerda: 'translateX(-20px)', direita: 'translateX(20px)', perto: 'scale(.9)' }[de] || 'translateY(16px)';
    const curva = getComputedStyle(document.documentElement).getPropertyValue('--eui-curva').trim() || 'cubic-bezier(.16,1,.3,1)';
    return Promise.all(l.map((el, i) => el.animate([{ opacity: 0, transform: ini, filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: dura, delay: atraso + i * passo, easing: curva, fill: 'backwards' }).finished.catch(() => {})));
  };
  // ---- copiar: devolve true só quando copiou de verdade (http, permissão negada e navegador velho caem no plano B) ----
  EclipseUI.copia = async texto => {
    try { await navigator.clipboard.writeText(texto); return true; } catch {}
    const t = document.createElement('textarea'); t.value = texto; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    t.remove(); return ok;
  };
  // ---- toast: EclipseUI.toast('Salvo <b>agora</b>', 'Mostrar', () => …) ----
  EclipseUI.toast = (html, botao, acao, ms = 4200) => {
    let t = document.querySelector('.e-toast[data-e-sozinho]');
    if (!t) { t = document.createElement('div'); t.className = 'e-toast'; t.dataset.eSozinho = ''; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = '<span></span>'; t.firstChild.innerHTML = html;
    if (botao) { const b = document.createElement('button'); b.textContent = botao; b.onclick = () => { t.classList.remove('e-ve'); acao && acao(); }; t.appendChild(b); }
    requestAnimationFrame(() => t.classList.add('e-ve')); EclipseUI.som && EclipseUI.som.toca('pop');
    clearTimeout(t._tm); t._tm = setTimeout(() => t.classList.remove('e-ve'), ms);
  };
  // ---- fila: o × tira a mensagem ----
  EclipseUI.fila = el => el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = b.parentElement; s.classList.add('e-saindo'); setTimeout(() => s.remove(), 300); });
  // ---- solte aqui: liga quando um arquivo entra na área ----
  EclipseUI.soltar = (area, aviso) => {
    // sem aviso (a peça simples): a própria área acende com e-em-cima e pulsa ao soltar
    if (!(aviso instanceof Element)) {
      let k = 0;
      area.addEventListener('dragenter', e => { e.preventDefault(); k++; area.classList.add('e-em-cima'); });
      area.addEventListener('dragover', e => e.preventDefault());
      area.addEventListener('dragleave', () => { if (--k <= 0) { k = 0; area.classList.remove('e-em-cima'); } });
      area.addEventListener('drop', e => { e.preventDefault(); k = 0; area.classList.remove('e-em-cima', 'e-soltou'); void area.offsetWidth; area.classList.add('e-soltou'); area.dispatchEvent(new CustomEvent('soltou', { detail: e.dataTransfer.files })); });
      return;
    }
    let n = 0;
    area.addEventListener('dragenter', e => { e.preventDefault(); n++; aviso.classList.add('e-on'); });
    area.addEventListener('dragover', e => { e.preventDefault(); aviso.classList.add('e-perto'); });
    area.addEventListener('dragleave', () => { if (--n <= 0) { n = 0; aviso.classList.remove('e-on', 'e-perto'); } });
    area.addEventListener('drop', e => { e.preventDefault(); n = 0; aviso.classList.remove('e-on', 'e-perto'); area.dispatchEvent(new CustomEvent('soltou', { detail: e.dataTransfer.files })); });
  };
  // ---- escolhas simples: membros (vários) e cores (uma) ----
  EclipseUI.escolha = (el, varias) => el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.parentElement !== el) return;
    if (varias) b.classList.toggle('e-on'); else el.querySelectorAll(':scope > button').forEach(x => x.classList.toggle('e-on', x === b));
    el.dispatchEvent(new CustomEvent('mudou', { detail: [...el.querySelectorAll(':scope > .e-on')].map(x => x.dataset.v || x.textContent.trim()) }));
  });
  // ---- fala: o botão de ouvir lê a frase (voz do navegador) ----
  EclipseUI.fala = el => { const b = el.querySelector('button'); if (!b) return; b.addEventListener('click', () => {
    const s = window.speechSynthesis; if (!s) return; s.cancel();
    const u = new SpeechSynthesisUtterance(el.querySelector('span').textContent); u.lang = document.documentElement.lang || 'pt-BR';
    u.onend = u.onerror = () => el.classList.remove('e-falando'); el.classList.add('e-falando'); s.speak(u);
  }); };

  // ---- Dock: cresce perto do mouse; o clique faz pular e acende o ponto ----
  EclipseUI.dock = (el, max = 1.55, alcance = 150) => {
    const itens = [...el.querySelectorAll(':scope > button')];
    let raf = 0, mx = null, base = null, x0 = 0;
    // os centros de quando tudo está pequeno: medir de novo a cada quadro faria o Dock tremer
    const mede = () => { x0 = 0; base = itens.map(b => { const r = b.getBoundingClientRect(); return r.left + r.width / 2; }); };
    const desenha = () => { raf = 0; itens.forEach((b, i) => { let z = 1; if (mx !== null && base) { const d = Math.abs(mx - (x0 + base[i])); z = 1 + (max - 1) * Math.max(0, Math.cos(Math.min(1, d / alcance) * Math.PI / 2)); } b.style.setProperty('--e-z', z.toFixed(3)); }); };
    el.addEventListener('pointerenter', () => { if (!base || mx === null) mede(); });
    el.addEventListener('pointermove', e => { if (!base) mede(); mx = e.clientX; if (!raf) raf = requestAnimationFrame(desenha); });
    el.addEventListener('pointerleave', () => { mx = null; base = null; if (!raf) raf = requestAnimationFrame(desenha); });
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.parentElement !== el) return; if (!b.classList.contains('e-aberto')) { b.classList.remove('e-pulando'); void b.offsetWidth; b.classList.add('e-pulando'); setTimeout(() => { b.classList.remove('e-pulando'); b.classList.add('e-aberto'); }, 900); } else b.classList.remove('e-aberto'); });
  };
  // ---- Centro de Controle: os círculos e blocos ligam; as barras se arrastam ----
  EclipseUI.centro = el => {
    el.addEventListener('click', e => { const r = e.target.closest('.e-redondo, button.e-bloco:not(.e-grade-2)'); if (!r) return; r.classList.toggle('e-on'); r.setAttribute('aria-pressed', r.classList.contains('e-on')); });
    el.querySelectorAll('.e-barra-cc').forEach(b => {
      const larga = b.classList.contains('e-larga');
      const poe = e => { const r = b.getBoundingClientRect(); const v = larga ? (e.clientX - r.left) / r.width : 1 - (e.clientY - r.top) / r.height; const p = Math.max(0, Math.min(1, v)); b.style.setProperty('--e-v', p * 100 + '%'); b.setAttribute('aria-valuenow', Math.round(p * 100)); b.dispatchEvent(new CustomEvent('mudou', { detail: p })); };
      b.setAttribute('role', 'slider'); b.tabIndex = 0;
      b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); poe(e); b.onpointermove = poe; });
      b.addEventListener('pointerup', () => { b.onpointermove = null; });
      b.addEventListener('keydown', e => { const v = parseFloat(b.style.getPropertyValue('--e-v')) || 50; const d = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[e.key]; if (d) { e.preventDefault(); b.style.setProperty('--e-v', Math.max(0, Math.min(100, v + d)) + '%'); } });
    });
  };
  // ---- portal: leva um elemento de um anel ao outro (uma cópia voa; o original fica) ----
  EclipseUI.portal = (coisa, de, para) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
    const r = coisa.getBoundingClientRect(), a = de.getBoundingClientRect(), b = para.getBoundingClientRect();
    const c = coisa.cloneNode(true); Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 999, pointerEvents: 'none' });
    document.body.appendChild(c);
    const ax = a.left + a.width / 2 - (r.left + r.width / 2), ay = a.top + a.height / 2 - (r.top + r.height / 2);
    const bx = b.left + b.width / 2 - (r.left + r.width / 2), by = b.top + b.height / 2 - (r.top + r.height / 2);
    de.classList.remove('e-engole'); void de.offsetWidth; de.classList.add('e-engole');
    const ida = c.animate([{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: `translate(${ax}px,${ay}px) scale(.08) rotate(220deg)`, opacity: .2, filter: 'blur(4px)' }], { duration: 620, easing: 'cubic-bezier(.55,0,.75,.2)', fill: 'forwards' });
    return ida.finished.then(() => {
      para.classList.remove('e-engole'); void para.offsetWidth; para.classList.add('e-engole');
      return c.animate([{ transform: `translate(${bx}px,${by}px) scale(.08) rotate(-200deg)`, opacity: .2, filter: 'blur(4px)' }, { transform: `translate(${bx}px,${by - r.height * .9}px) scale(1.06) rotate(-4deg)`, opacity: 1, filter: 'blur(0)', offset: .75 }, { transform: `translate(${bx}px,${by - r.height * .8}px) scale(1) rotate(0)`, opacity: 1, filter: 'blur(0)' }], { duration: 760, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' }).finished;
    }).then(() => c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 700, fill: 'forwards' }).finished).then(() => c.remove());
  };
  // ---- Alt+Tab: setas, Tab ou o mouse andam com o anel ----
  EclipseUI.alttab = el => {
    const bs = () => [...el.querySelectorAll(':scope > button')];
    const vai = b => { bs().forEach(x => x.classList.toggle('e-on', x === b)); el.dispatchEvent(new CustomEvent('mudou', { detail: b.textContent.trim() })); };
    el.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && b.parentElement === el) vai(b); });
    el.addEventListener('keydown', e => { const l = bs(), i = l.findIndex(x => x.classList.contains('e-on')); const d = e.key === 'ArrowRight' || (e.key === 'Tab' && !e.shiftKey) ? 1 : e.key === 'ArrowLeft' || (e.key === 'Tab' && e.shiftKey) ? -1 : 0; if (d) { e.preventDefault(); const n = l[(i + d + l.length) % l.length]; vai(n); n.focus(); } });
  };
  // ---- bolha do timer: clique começa e pausa; o anel esvazia ----
  EclipseUI.bolhaTempo = el => {
    const total = +(el.dataset.segundos || 60); let resta = total, t = null, ult = 0;
    const tx = el.querySelector('b') || el.appendChild(document.createElement('b'));
    const mostra = () => { const s = Math.ceil(resta); tx.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); el.style.setProperty('--e-p', (resta / total).toFixed(4)); };
    const passo = agora => { resta = Math.max(0, resta - (agora - ult) / 1000); ult = agora; mostra(); if (resta <= 0) { t = null; el.classList.add('e-fim'); el.dispatchEvent(new Event('acabou')); return; } t = requestAnimationFrame(passo); };
    el.addEventListener('click', () => { if (t) { cancelAnimationFrame(t); t = null; el.classList.add('e-pausa'); return; } if (resta <= 0) { resta = total; el.classList.remove('e-fim'); } el.classList.remove('e-pausa'); ult = performance.now(); t = requestAnimationFrame(passo); });
    mostra();
  };
  // ---- <eui-galaxia>: as notas como estrelas, ligadas; parada quando fora da tela ----
  class EuiGalaxia extends HTMLElement {
    connectedCallback() {
      if (this._c) return;
      const c = this._c = document.createElement('canvas'), dica = document.createElement('span'); this.append(c, dica);
      const nomes = (this.getAttribute('nomes') || 'Cálculo,Derivadas,Prova,Ilha,Ayla,Vela,Dock,Vidro,Site,KERN,Cliente,TCC,Ideias,Canal,Nico,Música,Notas,Cérebro').split(',');
      let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const n = +(this.getAttribute('quantas') || 46);
      const P = [...Array(n)].map((_, i) => ({ a: rnd() * 6.283, r: .12 + Math.pow(rnd(), .7) * .4, v: (.00008 + rnd() * .00018) * (rnd() < .5 ? -1 : 1), t: i < nomes.length ? 1.9 + rnd() * 1.4 : .8 + rnd() * .9, nome: nomes[i] || '', f: rnd() * 6.283 }));
      const L = []; P.forEach((p, i) => { for (let k = 0; k < 2; k++) { const j = Math.floor(rnd() * n); if (j !== i) L.push([i, j]); } });
      const ctx = c.getContext('2d'); let w = 0, h = 0, dpr = 1, mx = -1e3, my = -1e3, raf = 0, vivo = false, t0 = performance.now();
      const tam = () => { dpr = Math.min(2, devicePixelRatio || 1); w = this.clientWidth; h = this.clientHeight; c.width = w * dpr; c.height = h * dpr; };
      const cor = getComputedStyle(this).getPropertyValue('--eui-destaque').trim() || '#3DDC97';
      const quadro = agora => {
        raf = 0; const dt = agora - t0; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2;
        const pos = P.map(p => { const a = p.a + p.v * dt; return [cx + Math.cos(a) * p.r * w * .92, cy + Math.sin(a) * p.r * h * 1.55]; });
        let perto = -1, dmin = 26; pos.forEach((q, i) => { const d = Math.hypot(q[0] - mx, q[1] - my); if (d < dmin) { dmin = d; perto = i; } });
        L.forEach(([i, j]) => { const on = i === perto || j === perto; ctx.strokeStyle = on ? cor : 'rgba(255,255,255,.07)'; ctx.globalAlpha = on ? .8 : 1; ctx.lineWidth = on ? 1.2 : 1; ctx.beginPath(); ctx.moveTo(...pos[i]); ctx.lineTo(...pos[j]); ctx.stroke(); });
        ctx.globalAlpha = 1;
        pos.forEach((q, i) => { const p = P[i], on = i === perto, br = .65 + .35 * Math.sin(dt * .002 + p.f); const r = p.t * (on ? 1.8 : 1);
          const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * 5); g.addColorStop(0, on ? cor : `rgba(255,255,255,${.35 * br})`); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], r * 5, 0, 6.283); ctx.fill();
          ctx.fillStyle = on ? '#fff' : `rgba(245,245,247,${.55 + .45 * br})`; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 6.283); ctx.fill(); });
        if (perto >= 0 && P[perto].nome) { dica.textContent = P[perto].nome; dica.style.left = pos[perto][0] + 'px'; dica.style.top = pos[perto][1] + 'px'; dica.style.opacity = 1; } else dica.style.opacity = 0;
        if (vivo && !matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(quadro);
      };
      tam(); new ResizeObserver(() => { tam(); if (!raf) raf = requestAnimationFrame(quadro); }).observe(this);
      new IntersectionObserver(es => { vivo = es[0].isIntersecting && !this.closest('.e-dorme'); if (vivo && !raf) raf = requestAnimationFrame(quadro); }).observe(this);
      this.addEventListener('pointermove', e => { const r = this.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (!raf) raf = requestAnimationFrame(quadro); });
      this.addEventListener('pointerleave', () => { mx = my = -1e3; });
      raf = requestAnimationFrame(quadro);
    }
  }
  if (!customElements.get('eui-galaxia')) customElements.define('eui-galaxia', EuiGalaxia);

  // ======== 0.8: a lib vira produto ========
  // ---- a lua olha: <eui-lua olha> segue o mouse com os olhos ----
  (() => {
    let px = innerWidth / 2, py = innerHeight / 2, pend = false;
    const anda = () => {
      pend = false;
      document.querySelectorAll('eui-lua[olha]').forEach(l => {
        const r = l.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 420);
        l.style.setProperty('--e-ox', (dx / d * k).toFixed(3)); l.style.setProperty('--e-oy', (dy / d * k).toFixed(3));
      });
    };
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!pend) { pend = true; requestAnimationFrame(anda); } }, { passive: true });
  })();

  // ---- tema: troca claro/escuro abrindo em círculo de onde foi o clique ----
  // EclipseUI.tema(evento) ou EclipseUI.tema(null, 'claro')
  EclipseUI.tema = (ev, qual, o = {}) => {
    const r = document.documentElement, novo = qual || (r.dataset.eui === 'claro' ? 'escuro' : 'claro');
    const troca = () => { r.dataset.eui = novo; };
    // suave: as cores da página inteira mudam devagar (sem o corte em círculo); é o que o tema de vidro usa
    if (o.suave) { if (r.dataset.eui === novo) return novo; clearTimeout(r._eSuave); r.classList.add('e-tema-suave'); troca(); r._eSuave = setTimeout(() => r.classList.remove('e-tema-suave'), 700); return novo; }
    if (!document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { troca(); return novo; }
    const x = ev ? ev.clientX : innerWidth - 40, y = ev ? ev.clientY : 40, raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    r.classList.add('e-trocando-tema');
    const vt = document.startViewTransition(troca);
    vt.ready.then(() => r.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] }, { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' }));
    vt.finished.finally(() => r.classList.remove('e-trocando-tema'));
    return novo;
  };

  // ---- código colorido: EclipseUI.colore(texto) devolve as linhas para um <pre class="e-codigo"> ----
  EclipseUI.colore = texto => {
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const linha = l => {
      let o = '', i = 0;
      const re = /(<!--.*?-->|\/\/.*$)|(<\/?[a-zA-Z][\w-]*|\/?>)|("[^"]*"|'[^']*'|`[^`]*`)|(\b(?:const|let|var|new|return|await|async|function|if|else|for|of|import|from|=>)\b)|(\b\d+(?:\.\d+)?\b)|([\w-]+(?==))/g;
      let m;
      while ((m = re.exec(l))) {
        o += esc(l.slice(i, m.index));
        const [t] = m, c = m[1] ? 'c' : m[2] ? 't' : m[3] ? 's' : m[4] ? 'k' : m[5] ? 'n' : 'a';
        o += `<i class="${c}">${esc(t)}</i>`; i = m.index + t.length;
      }
      return `<span>${o + esc(l.slice(i))}</span>`;
    };
    return texto.split('\n').map(linha).join('');
  };

  // ---- comandos (⌘K): EclipseUI.comandos([{ nome, grupo, palavras, acao, cor, icone, dica }]) ----
  EclipseUI.comandos = (itens, { tecla = 'k', dica = 'Procurar' } = {}) => {
    const d = document.createElement('dialog'); d.className = 'e-comandos';
    d.innerHTML = `<div class="e-busca e-janela" data-e-sozinho><label><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input placeholder="${dica}" aria-label="${dica}"><kbd class="e-tecla">Esc</kbd></label><div class="e-resultados" role="listbox"></div><p class="e-comandos-nada">Nada com esse nome. Tente uma seção ou uma peça, como botão ou tabela.</p></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector('input'), res = d.querySelector('.e-resultados');
    const tira = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let grupo = null;
    itens.forEach((it, n) => {
      if (it.grupo && it.grupo !== grupo) { grupo = it.grupo; const p = document.createElement('p'); p.className = 'e-rotulo'; p.textContent = grupo; p.dataset.grupo = grupo; res.appendChild(p); }
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'option'); b.dataset.n = n; b.dataset.grupo = it.grupo || '';
      if (it.cor) b.style.setProperty('--e-cor', it.cor);
      b.innerHTML = `<span>${it.icone || ''}</span><span></span>${it.dica ? '<small></small>' : ''}`;
      b.children[1].textContent = it.nome; if (it.dica) b.querySelector('small').textContent = it.dica;
      b._chave = tira(it.nome + ' ' + (it.palavras || '') + ' ' + (it.grupo || ''));
      b.onclick = () => fecha(() => it.acao && it.acao(it));
      res.appendChild(b);
    });
    const bts = [...res.querySelectorAll('button')];
    let sel = 0;
    const visiveis = () => bts.filter(b => !b.hidden);
    const marca = i => { const v = visiveis(); v.forEach(b => b.classList.remove('e-on')); if (!v.length) return; sel = (i + v.length) % v.length; v[sel].classList.add('e-on'); v[sel].scrollIntoView({ block: 'nearest' }); };
    const filtra = () => {
      const q = tira(inp.value).trim().split(/\s+/).filter(Boolean);
      bts.forEach(b => b.hidden = !q.every(w => b._chave.includes(w)));
      res.querySelectorAll('p[data-grupo]').forEach(p => p.hidden = !bts.some(b => !b.hidden && b.dataset.grupo === p.dataset.grupo));
      d.classList.toggle('e-vazia', !visiveis().length);
      // o primeiro marcado é o que mais combina: o nome igual, depois o que começa assim, depois o que tem a palavra no nome
      const frase = q.join(' '), nota = b => { const n = tira(b.children[1].textContent); return n === frase ? 4 : n.startsWith(frase) ? 3 : q.every(w => n.includes(w)) ? 2 : 1; };
      const v = visiveis(); let melhor = 0; if (frase) v.forEach((b, i) => { if (nota(b) > nota(v[melhor])) melhor = i; });
      marca(melhor);
    };
    inp.addEventListener('input', filtra);
    inp.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); marca(sel + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); marca(sel - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); const b = visiveis()[sel]; b && b.click(); }
    });
    let antes = null;
    const abre = () => { if (d.open) return; antes = document.activeElement; inp.value = ''; filtra(); d.showModal(); requestAnimationFrame(() => d.classList.add('e-ve')); inp.focus(); };
    // fecha a paleta; a ação roda depois de fechar, para o foco ficar onde a ação o puser (e não voltar para trás de um modal)
    const fecha = depois => { d.classList.remove('e-ve'); setTimeout(() => { if (d.open) d.close(); if (depois) depois(); else if (antes && antes.isConnected && antes !== document.body) antes.focus({ preventScroll: true }); }, 220); };
    d.addEventListener('cancel', e => { e.preventDefault(); fecha(); });
    d.addEventListener('pointerdown', e => { if (e.target === d) fecha(); });
    document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === tecla) { e.preventDefault(); d.open ? fecha() : abre(); } });
    return { abrir: abre, fechar: fecha, el: d };
  };

  // ---- índice: <nav class="e-indice"><a href="#x">…</a></nav>, a marca segue a seção que está na tela ----
  EclipseUI.indice = nav => {
    const as = [...nav.querySelectorAll('a[href^="#"]')];
    let m = nav.querySelector('.e-marca-indice'); if (!m) { m = document.createElement('span'); m.className = 'e-marca-indice'; nav.prepend(m); }
    const liga = a => { as.forEach(x => x.classList.toggle('e-on', x === a)); if (!a) { m.style.opacity = 0; return; } m.style.opacity = 1; m.style.transform = `translateY(${a.offsetTop}px)`; m.style.height = a.offsetHeight + 'px'; };
    const alvos = as.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const olha = () => {
      const meio = innerHeight * .35; let atual = null;
      alvos.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= meio && r.bottom > meio) atual = as[i]; });
      liga(atual); nav.classList.toggle('e-ve', !!atual || scrollY > innerHeight * .6);
    };
    let pend = false;
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; olha(); }); } }, { passive: true });
    addEventListener('resize', olha); olha();
  };

  // ---- som: desligado até alguém ligar; tudo feito na hora pelo navegador (nada baixado) ----
  // EclipseUI.som.ligar(true) · EclipseUI.som.toca('clique' | 'certo' | 'erro' | 'tique' | 'pop' | 'sopro' | 'brilho')
  EclipseUI.som = (() => {
    let ctx = null, ligado = false;
    try { ligado = localStorage.getItem('eui-som') === '1'; } catch {}
    const ac = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
    const tom = (f, d, tipo = 'sine', g = .08, f2) => {
      const c = ac(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), v = c.createGain();
      o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .006); v.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(v).connect(c.destination); o.start(t); o.stop(t + d + .02);
    };
    const ruido = (d, g = .05, de = 600, ate = 3000) => {
      const c = ac(); if (!c) return; const t = c.currentTime, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = .8;
      f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + d); v.gain.value = g;
      s.connect(f).connect(v).connect(c.destination); s.start(t);
    };
    const sons = {
      clique: () => tom(2400, .035, 'triangle', .05),
      tique: () => tom(3200, .03, 'sine', .035),
      pop: () => tom(520, .14, 'sine', .09, 900),
      certo: () => { tom(988, .25, 'sine', .06); setTimeout(() => tom(1319, .32, 'sine', .05), 90); },
      erro: () => tom(220, .22, 'triangle', .07, 150),
      sopro: () => ruido(.35, .05),
      anoitece: () => ruido(.7, .04, 1500, 360),
      amanhece: () => ruido(.7, .04, 360, 1700),
      brilho: () => [1568, 2093, 2637].forEach((f, i) => setTimeout(() => tom(f, .5, 'sine', .03), i * 60))
    };
    const toca = nome => { if (ligado && sons[nome]) try { sons[nome](); } catch {} };
    // as peças falam sozinhas quando o som está ligado
    document.addEventListener('click', e => {
      if (!ligado || !e.target.closest) return;
      if (e.target.closest('.e-bt,.e-ic,.e-chip,.e-seletor>button,.e-abas button,.e-dock>button,.e-resultados>button')) toca('clique');
    }, true);
    document.addEventListener('change', e => { if (ligado && e.target.matches && e.target.matches('.e-interruptor input,.e-marca input')) toca('tique'); }, true);
    return {
      toca, get ligado() { return ligado; },
      ligar(v = true) { ligado = !!v; try { localStorage.setItem('eui-som', ligado ? '1' : '0'); } catch {} if (ligado) { ac(); toca('pop'); } document.dispatchEvent(new CustomEvent('eui-som', { detail: ligado })); return ligado; }
    };
  })();

  // ---- vidro líquido: uma lente que entorta o que está atrás (borda que refrata, brilho na quina) ----
  // EclipseUI.liquido(el, { borda: 0.22, forca: 1, desfoque: 0.6 }). No Chrome a refração é de verdade (SVG no backdrop-filter);
  // nos outros navegadores fica o vidro fosco com o brilho, sem a lente.
  const lenteReal = !!(window.chrome || (navigator.userAgentData && navigator.userAgentData.brands || []).some(b => /Chromium/.test(b.brand))) && CSS.supports('backdrop-filter', 'blur(1px)');
  let nLente = 0;
  const svgLentes = () => {
    let s = document.getElementById('e-lentes');
    if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.id = 'e-lentes'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; document.body.appendChild(s); }
    return s;
  };
  // o mapa: cada pixel diz para onde olhar. No miolo, reto; na borda, puxa para dentro (curva de uma lente de vidro)
  const mapaLente = (w, h, raio, borda) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), img = g.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // distância até a borda de um retângulo de cantos redondos, e a direção para fora
      const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - (w / 2 - raio), qy = Math.abs(py) - (h / 2 - raio);
      let nx, ny, dist;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l * Math.sign(px); ny = qy / l * Math.sign(py); dist = raio - l; }
      else if (qx > qy) { nx = Math.sign(px); ny = 0; dist = -qx + raio; } else { nx = 0; ny = Math.sign(py); dist = -qy + raio; }
      const t = Math.max(0, Math.min(1, dist / borda)), u = 1 - t, m = t >= 1 ? 0 : 1 - Math.sqrt(Math.max(0, 1 - u * u)); // perfil de um arco: reto no miolo, curva só na borda
      const i = (y * w + x) * 4; d[i] = 128 - nx * m * 127; d[i + 1] = 128 - ny * m * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); return c.toDataURL();
  };
  EclipseUI.liquido = (el, o = {}) => {
    const { borda = .22, forca = 1, desfoque = .6 } = el._eLiq = { ...el._eLiq, ...o };
    el.classList.add('e-liquido');
    if (!lenteReal) { el.classList.add('e-liquido-simples'); return el; }
    if (!el._eLente) {
      const id = 'e-lente-' + (++nLente), f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
      f.id = id; f.setAttribute('color-interpolation-filters', 'sRGB'); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse');
      f.innerHTML = '<feImage result="m" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="m" xChannelSelector="R" yChannelSelector="G"/>';
      svgLentes().appendChild(f); el._eLente = f;
      let tm; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(() => EclipseUI.liquido(el), 60); }).observe(el);
    }
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h) return el;
    const raio = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2), b = Math.max(4, Math.min(w, h) * borda);
    const f = el._eLente, im = f.firstElementChild, dm = im.nextElementSibling;
    if (el._eTam !== w + 'x' + h + 'x' + b) { el._eTam = w + 'x' + h + 'x' + b; im.setAttribute('href', mapaLente(w, h, raio, b)); }
    ['x', 'y'].forEach(k => { f.setAttribute(k, 0); im.setAttribute(k, 0); }); f.setAttribute('width', w); f.setAttribute('height', h); im.setAttribute('width', w); im.setAttribute('height', h);
    dm.setAttribute('scale', (b * 1.6 * forca).toFixed(1));
    el.style.setProperty('--e-lente', `url(#${f.id}) blur(${desfoque}px)`);
    return el;
  };
  // abas de vidro: a lente desliza até a aba escolhida, estica no caminho e aumenta o ícone que passa por baixo
  EclipseUI.abasVidro = el => {
    const bts = [...el.querySelectorAll(':scope > button')];
    let p = el.querySelector(':scope > .e-gota-vidro'); if (!p) { p = document.createElement('i'); p.className = 'e-gota-vidro'; p.setAttribute('aria-hidden', 'true'); el.appendChild(p); }
    el.setAttribute('role', 'tablist');
    const vai = (b, anima = true) => {
      const r = b.getBoundingClientRect(), r0 = el.getBoundingClientRect(), x = r.left - r0.left, larg = r.width;
      const antes = parseFloat(p.style.getPropertyValue('--x')) || x, dist = Math.abs(x - antes);
      p.style.width = larg + 'px'; p.style.setProperty('--x', x + 'px');
      if (anima && dist > 2 && !matchMedia('(prefers-reduced-motion: reduce)').matches) p.animate([{ scale: '1 1' }, { scale: `${1 + Math.min(.45, dist / 300)} .86` }, { scale: '1 1' }], { duration: 520, easing: 'cubic-bezier(.3,1.4,.45,1)' });
      bts.forEach(x => { const on = x === b; x.classList.toggle('e-on', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; x.setAttribute('role', 'tab'); });
    };
    bts.forEach(b => b.addEventListener('click', () => { vai(b); el.dispatchEvent(new CustomEvent('escolheu', { detail: b.textContent.trim() || b.getAttribute('aria-label') })); }));
    el.addEventListener('keydown', e => { const i = bts.indexOf(document.activeElement); const k = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key]; if (i < 0 || k === undefined) return; e.preventDefault(); const b = bts[(k + bts.length) % bts.length]; b.focus(); b.click(); });
    requestAnimationFrame(() => { vai(bts.find(b => b.classList.contains('e-on')) || bts[0], false); EclipseUI.liquido(p, { borda: .3, forca: .4, desfoque: .3 }); });
    new ResizeObserver(() => vai(bts.find(b => b.classList.contains('e-on')) || bts[0], false)).observe(el);
  };
  // lente que se arrasta: passa por cima de qualquer coisa e aumenta o que está embaixo
  EclipseUI.lente = el => {
    EclipseUI.liquido(el, { borda: .28, forca: 1.1, desfoque: .15 });
    el.style.touchAction = 'none'; el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', el.getAttribute('aria-label') || 'Lente: arraste ou use as setas');
    const pai = el.offsetParent || el.parentElement;
    const poe = (x, y) => { const mx = pai.clientWidth - el.offsetWidth, my = pai.clientHeight - el.offsetHeight; el.style.left = Math.max(0, Math.min(mx, x)) + 'px'; el.style.top = Math.max(0, Math.min(my, y)) + 'px'; };
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('e-pega');
      const x0 = e.clientX - el.offsetLeft, y0 = e.clientY - el.offsetTop;
      const anda = ev => poe(ev.clientX - x0, ev.clientY - y0);
      const solta = () => { el.classList.remove('e-pega'); el.removeEventListener('pointermove', anda); el.removeEventListener('pointerup', solta); el.removeEventListener('pointercancel', solta); };
      el.addEventListener('pointermove', anda); el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
    });
    el.addEventListener('keydown', e => { const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (!d) return; e.preventDefault(); poe(el.offsetLeft + d[0], el.offsetTop + d[1]); });
  };
  // deslizante de vidro: a bolinha é uma lente que aumenta o trilho embaixo dela
  EclipseUI.deslizanteVidro = rotulo => {
    const inp = rotulo.querySelector('input[type=range]'); let g = rotulo.querySelector(':scope > .e-gota-vidro');
    if (!g) { g = document.createElement('i'); g.className = 'e-gota-vidro'; g.setAttribute('aria-hidden', 'true'); rotulo.appendChild(g); }
    const pinta = () => { const v = (inp.value - (inp.min || 0)) / ((inp.max || 100) - (inp.min || 0)); rotulo.style.setProperty('--e-v', v); };
    inp.addEventListener('input', pinta); pinta();
    ['pointerdown', 'pointerup', 'pointercancel', 'blur'].forEach(t => inp.addEventListener(t, () => rotulo.classList.toggle('e-pega', t === 'pointerdown')));
    requestAnimationFrame(() => EclipseUI.liquido(g, { borda: .45, forca: 1, desfoque: .15 }));
  };
  // interruptor de vidro: a bolinha vira uma gota de vidro que estica enquanto aperta
  EclipseUI.interruptorVidro = rotulo => { const g = rotulo.querySelector(':scope > i'); if (g) requestAnimationFrame(() => EclipseUI.liquido(g, { borda: .45, forca: 1, desfoque: .15 })); };
  // tema de vidro: a lente desliza do sol para a lua; no meio os dois se cruzam num eclipse (a coroa acende e a estrela da Ayla brilha).
  // Com data-e-tema, o tema da página troca no instante do eclipse. Marcado = escuro (lua).
  EclipseUI.temaVidro = rotulo => {
    if (rotulo._eTv) return rotulo._eTv;
    const inp = rotulo.querySelector('input[type=checkbox]'); if (!inp) return;
    const ns = 'http://www.w3.org/2000/svg', idm = 'e-tv-m' + (++nLente);
    let b = rotulo.querySelector(':scope > b'), g = rotulo.querySelector(':scope > i');
    if (!b) { b = document.createElement('b'); rotulo.appendChild(b); }
    if (!g) { g = document.createElement('i'); rotulo.appendChild(g); }
    b.setAttribute('aria-hidden', 'true'); g.setAttribute('aria-hidden', 'true');
    const tr = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
    b.innerHTML = `<svg viewBox="0 0 24 24" ${tr}><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg><svg viewBox="0 0 24 24" ${tr}><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>`;
    g.innerHTML = `<svg viewBox="0 0 32 32"><defs><mask id="${idm}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="48" height="48"><rect x="-8" y="-8" width="48" height="48" fill="#fff"/><circle class="e-tv-sombra" cx="0" cy="16" r="7" fill="#000"/></mask></defs><g class="e-tv-raios" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"></g><radialGradient id="${idm}g"><stop offset=".45" stop-color="#fff" stop-opacity=".0"/><stop offset=".52" stop-color="#fff" stop-opacity=".75"/><stop offset=".62" stop-color="#BFD8FF" stop-opacity=".35"/><stop offset="1" stop-color="#BFD8FF" stop-opacity="0"/></radialGradient><circle class="e-tv-halo" cx="16" cy="16" r="14" fill="url(#${idm}g)" opacity="0"/><circle class="e-tv-nucleo" cx="16" cy="16" r="6.9" opacity="0"/><circle class="e-tv-coroa" cx="16" cy="16" r="7.6" opacity="0"/><circle class="e-tv-disco" cx="16" cy="16" r="6" fill="currentColor" mask="url(#${idm})"/><g class="e-tv-olhos" opacity="0"><rect x="-.72" y="-1.65" width="1.45" height="3.3" rx=".72" transform="translate(-1.76 0) rotate(8)"/><rect x="-.72" y="-1.65" width="1.45" height="3.3" rx=".72" transform="translate(1.55 -.48) rotate(8)"/></g><path class="e-tv-diamante" d="M1.000 -0.000 L0.975 -0.002 L0.901 -0.019 L0.789 -0.061 L0.650 -0.135 L0.499 -0.244 L0.354 -0.382 L0.226 -0.539 L0.125 -0.701 L0.056 -0.852 L0.017 -0.973 L0.002 -1.053 L0.000 -1.080 L-0.002 -1.053 L-0.017 -0.973 L-0.056 -0.852 L-0.125 -0.701 L-0.226 -0.539 L-0.354 -0.382 L-0.499 -0.244 L-0.650 -0.135 L-0.789 -0.061 L-0.901 -0.019 L-0.975 -0.002 L-1.000 -0.000 L-0.975 0.002 L-0.901 0.019 L-0.789 0.061 L-0.650 0.135 L-0.499 0.244 L-0.354 0.382 L-0.226 0.539 L-0.125 0.701 L-0.056 0.852 L-0.017 0.973 L-0.002 1.053 L-0.000 1.080 L0.002 1.053 L0.017 0.973 L0.056 0.852 L0.125 0.701 L0.226 0.539 L0.354 0.382 L0.499 0.244 L0.650 0.135 L0.789 0.061 L0.901 0.019 L0.975 0.002Z" opacity="0"/></svg>`;
    g.insertAdjacentHTML('beforeend', '<span class="e-tv-aro"></span>');
    const noite = rotulo.closest('.e-noite');
    let vista = null;
    if (noite) {
      vista = document.createElement('span'); vista.className = 'e-tv-vista'; vista.innerHTML = '<u></u><u></u><u></u>'; g.prepend(vista); rotulo.classList.add('e-com-vista');
      const estU = vista.children[1], est = getComputedStyle(noite, '::before');
      estU.style.backgroundImage = est.backgroundImage; estU.style.backgroundSize = est.backgroundSize;
    }
    const mira = () => { if (!vista) return; const n = noite.getBoundingClientRect(), r = g.getBoundingClientRect(), w = g.offsetWidth, cx = r.left + r.width / 2 - w / 2, cy = r.top + r.height / 2 - w / 2; vista.style.setProperty('--vw', n.width + 'px'); vista.style.setProperty('--vh', n.height + 'px'); vista.style.setProperty('--vx', (n.left - cx).toFixed(1) + 'px'); vista.style.setProperty('--vy', (n.top - cy).toFixed(1) + 'px'); };
    if (vista) { addEventListener('resize', mira); addEventListener('scroll', mira, { passive: true }); }
    const raios = g.querySelector('.e-tv-raios'), som = g.querySelector('.e-tv-sombra'), dis = g.querySelector('.e-tv-disco'), cor = g.querySelector('.e-tv-coroa'), dia = g.querySelector('.e-tv-diamante'), halo = g.querySelector('.e-tv-halo'), nuc = g.querySelector('.e-tv-nucleo'), olh = g.querySelector('.e-tv-olhos');
    for (let k = 0; k < 16; k++) { const l = document.createElementNS(ns, 'line'); l._a = k * Math.PI / 8; l._fio = k % 2; raios.appendChild(l); }
    const lerp = (a, z, t) => a + (z - a) * t, sino = (v, c, w) => Math.max(0, 1 - Math.abs(v - c) / w);
    // p: 0 = sol, .5 = eclipse, 1 = lua
    const desenha = p => {
      const r = p < .5 ? lerp(5.4, 6.6, p * 2) : lerp(6.6, 7.2, (p - .5) * 2);
      const ox = p < .5 ? lerp(-2.2, 16, Math.pow(p * 2, .8)) : lerp(16, 20.4, (p - .5) * 2), oy = p < .5 ? 16 : lerp(16, 12.6, (p - .5) * 2);
      dis.setAttribute('r', r.toFixed(2)); som.setAttribute('cx', ox.toFixed(2)); som.setAttribute('cy', oy.toFixed(2)); som.setAttribute('r', (p < .5 ? 7 : lerp(7, 6.2, (p - .5) * 2)).toFixed(2));
      const vr = Math.max(0, 1 - p / .42);
      const c = sino(p, .5, .2) * .9, d = sino(p, .5, .14) * .9;
      // os raios do sol viram os fios da coroa no eclipse e somem na lua
      [...raios.children].forEach(l => { const a = l._a + p * 1.4, f = l._fio, r0 = lerp(9.6, 8.6, c), r1 = Math.max(lerp(9.8, 12.6, f ? 0 : vr), r0 + c * (f ? 3.2 : 5.4)), o = Math.max(f ? 0 : vr, c * (f ? .4 : .7)); l.setAttribute('x1', (16 + Math.cos(a) * r0).toFixed(2)); l.setAttribute('y1', (16 + Math.sin(a) * r0).toFixed(2)); l.setAttribute('x2', (16 + Math.cos(a) * r1).toFixed(2)); l.setAttribute('y2', (16 + Math.sin(a) * r1).toFixed(2)); l.setAttribute('opacity', o.toFixed(2)); l.setAttribute('stroke-width', lerp(1.9, .55, Math.min(1, c * 1.4) * (vr < c ? 1 : 0)).toFixed(2)); });
      cor.setAttribute('opacity', c.toFixed(2)); cor.setAttribute('r', (7.2 + c * .9).toFixed(2)); cor.setAttribute('stroke-width', (.4 + c * .45).toFixed(2));
      dia.setAttribute('transform', `translate(${(16 + Math.cos(-.85) * 7.6).toFixed(2)} ${(16 + Math.sin(-.85) * 7.6).toFixed(2)}) scale(${(1 + d * 2).toFixed(2)})`); dia.setAttribute('opacity', d.toFixed(2));
      halo.setAttribute('opacity', c.toFixed(2)); halo.setAttribute('r', (11 + c * 4).toFixed(2)); nuc.setAttribute('opacity', Math.min(1, c * 1.6).toFixed(2)); nuc.setAttribute('cx', ox.toFixed(2)); nuc.setAttribute('cy', oy.toFixed(2)); olh.setAttribute('opacity', Math.pow(sino(p, .5, .12), 1.5).toFixed(2)); olh.setAttribute('transform', `translate(${ox.toFixed(2)} ${oy.toFixed(2)})`);
      rotulo.style.setProperty('--e-tv-brilho', c.toFixed(3)); rotulo.style.setProperty('--e-tv-zoom', (1 + c * .42).toFixed(3));
    };
    let x = inp.checked ? 1 : 0, p = x, anim = 0, ladoTema = x > .5;
    // o céu (e-noite) segue a lente: --e-ceu-mao no <html> vai de 0 (dia) a 1 (noite) junto com ela
    // o céu anda junto com a lente; com data-e-ceu="lento" ele tem a sua própria mola, mais mole, e leva ~2 s para se espalhar (arrastando, fica grudado na lente)
    let ceuT = 0, cs = -1, vcs = 0, ceuAlvo = 0, ceuRaf = 0, ceuUlt = 0, ladoCeu = null;
    const CEU_W = 3.3;
    const aplicaCeu = () => {
      const r = document.documentElement;
      if (vista) rotulo.style.setProperty('--e-tv-local', (noite && noite._eCeu ? noite._eCeu.local(cs) : cs).toFixed(3));
      if (!seguindo && !vt) { const q = g.getBoundingClientRect(); r.style.setProperty('--e-ceu-ox', (q.left + q.width / 2).toFixed(0)); r.style.setProperty('--e-ceu-oy', (q.top + q.height / 2).toFixed(0)); r.style.setProperty('--e-ceu-mao', cs.toFixed(3)); r.style.setProperty('--e-ceu-pico', sino(cs, .5, .22).toFixed(3)); }
      const lado = cs > .5; if (ladoCeu === null) ladoCeu = lado;
      // a página troca de tema quando o céu passa do meio
      if (lado !== ladoCeu) { ladoCeu = lado; if (!seguindo && !vt) EclipseUI.tema(null, lado ? 'escuro' : 'claro', { suave: true }); }
    };
    const solta_ceu = () => { if (auto) return; clearTimeout(ceuT); ceuT = setTimeout(() => { const r = document.documentElement; rotulo.style.removeProperty('--e-tv-c'); r.style.removeProperty('--e-ceu-mao'); r.style.removeProperty('--e-ceu-pico'); }, 700); };
    const passoCeu = agora => {
      const dt = Math.min(.05, Math.max(.001, (agora - ceuUlt) / 1000)); ceuUlt = agora;
      for (let k = 0; k < 3; k++) { const h = dt / 3, a = -CEU_W * CEU_W * (cs - ceuAlvo) - 2 * CEU_W * vcs; vcs += a * h; cs += vcs * h; }
      if (Math.abs(cs - ceuAlvo) < .002 && Math.abs(vcs) < .01) { cs = ceuAlvo; vcs = 0; aplicaCeu(); ceuRaf = 0; solta_ceu(); return; }
      aplicaCeu(); ceuRaf = requestAnimationFrame(passoCeu);
    };
    const ceu = v => {
      if (!rotulo.hasAttribute('data-e-tema')) return; const c = Math.min(1, Math.max(0, v)); clearTimeout(ceuT);
      rotulo.style.setProperty('--e-tv-c', c.toFixed(3)); ceuAlvo = c;
      // data-e-ceu="lento": o céu leva ~2 s para se espalhar; sem ele (o padrão) o céu anda junto com a lente
      if (cs < 0 || (pega && arrastou) || rotulo.dataset.eCeu !== 'lento' || matchMedia('(prefers-reduced-motion: reduce)').matches) { cancelAnimationFrame(ceuRaf); ceuRaf = 0; cs = c; vcs = 0; aplicaCeu(); if (!(pega && arrastou)) solta_ceu(); return; }
      if (!ceuRaf) { ceuUlt = performance.now(); ceuRaf = requestAnimationFrame(passoCeu); }
    };
    const olha = () => { if (!rotulo.hasAttribute('data-e-tema')) return; const r = g.getBoundingClientRect(), lx = r.left + r.width / 2, ly = r.top + r.height / 2; document.querySelectorAll('.e-ne-lua').forEach(l => { const q = l.getBoundingClientRect(); if (!q.width) return; const dx = lx - (q.left + q.width / 2), dy = ly - (q.top + q.height / 2), n = Math.hypot(dx, dy) || 1, m = q.width * .055; l.querySelectorAll(':scope > i').forEach(o => { o.style.translate = `${(dx / n * m).toFixed(1)}px ${(dy / n * m * .7).toFixed(1)}px`; }); }); };
    const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const diamante = () => { rotulo.classList.remove('e-tv-brilho-on'); void rotulo.offsetWidth; rotulo.classList.add('e-tv-brilho-on'); setTimeout(() => rotulo.classList.remove('e-tv-brilho-on'), 650); document.querySelectorAll('.e-ne-estrela').forEach(e => { e.classList.remove('e-ne-flash'); void e.offsetWidth; e.classList.add('e-ne-flash'); setTimeout(() => e.classList.remove('e-ne-flash'), 700); }); EclipseUI.som && EclipseUI.som.toca('brilho'); };
    const soltaEstrelas = () => { if (quieto()) return; const r = g.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; for (let k = 0; k < 9; k++) { const e = document.createElement('i'); e.className = 'e-tv-estrela'; e.setAttribute('aria-hidden', 'true'); e.style.left = cx + 'px'; e.style.top = cy + 'px'; document.body.appendChild(e); const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, d = 90 + Math.random() * 220, t = 1100 + Math.random() * 700, sz = .6 + Math.random() * .9; e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: `translate(calc(-50% + ${(Math.cos(a) * d * .35).toFixed(1)}px), calc(-50% + ${(Math.sin(a) * d * .35).toFixed(1)}px)) scale(${(sz * 1.6).toFixed(2)})`, opacity: 1, offset: .25 }, { transform: `translate(calc(-50% + ${(Math.cos(a) * d).toFixed(1)}px), calc(-50% + ${(Math.sin(a) * d).toFixed(1)}px)) scale(${sz.toFixed(2)})`, opacity: 0 }], { duration: t, easing: 'cubic-bezier(.16,1,.3,1)', delay: k * 28, fill: 'backwards' }).onfinish = () => e.remove(); } };
    const pisca = () => document.querySelectorAll('.e-ne-lua').forEach(l => { l.classList.add('e-ne-piscou'); setTimeout(() => l.classList.remove('e-ne-piscou'), 170); });
    const poe = (nx, np, sx = 1) => { x = nx; p = np; if (pronto) { ceu(nx); if (!seguindo) olha(); } if (vista) requestAnimationFrame(mira); rotulo.style.setProperty('--e-tv-x', nx.toFixed(4)); rotulo.style.setProperty('--e-tv-sx', sx.toFixed(3)); rotulo.style.setProperty('--e-tv-sy', (1 / Math.pow(sx, .7)).toFixed(3)); desenha(np); pintaVT(); };
    // o tema troca quando a lente cruza o meio (no eclipse), indo ou voltando, clicando ou arrastando
    const cruzou = ev => { const lado = x > .5; if (lado === ladoTema) return; ladoTema = lado; if (rotulo.hasAttribute('data-e-tema')) { pisca(); if (!seguindo) { diamante(); if (lado) soltaEstrelas(); } if (!auto) guarda(lado ? 'escuro' : 'claro'); if (!seguindo) document.dispatchEvent(new CustomEvent('e-tema-vidro', { detail: { de: rotulo, escuro: lado } })); } rotulo.dispatchEvent(new CustomEvent('eclipse', { detail: lado ? 'escuro' : 'claro' })); };
    // a troca a partir do botão (View Transitions): a página nova aparece num círculo em volta da lente, do tamanho que a posição pede.
    // Indo para a noite a noite nasce na lente; voltando, o dia. Sem suporte (ou com menos movimento), as cores trocam no meio como antes
    let vt = null, vtAnim = null, vtDir = 0, vtOrig = null, semVT = false;
    const podeVT = () => !semVT && document.startViewTransition && !quieto() && rotulo.hasAttribute('data-e-tema') && !seguindo && !auto && !document.hidden && rotulo.offsetWidth > 0;
    const abreVT = alvo => {
      if (vt || !podeVT()) return; const r = document.documentElement, novo = alvo > .5 ? 'escuro' : 'claro'; vtOrig = r.dataset.eui === 'claro' ? 'claro' : 'escuro'; if (vtOrig === novo) return;
      vtDir = alvo > .5 ? 1 : 0; rotulo.style.viewTransitionName = 'e-tv'; r.classList.add('e-tv-troca');
      const este = vt = document.startViewTransition(() => { r.dataset.eui = novo; r.style.setProperty('--e-ceu-mao', vtDir); r.style.removeProperty('--e-ceu-pico'); });
      este.ready.then(() => { if (vt !== este) return; try { vtAnim = r.animate({ clipPath: ['circle(0px at 0px 0px)', 'circle(0px at 0px 0px)'] }, { duration: 1e6, fill: 'both', pseudoElement: '::view-transition-new(root)' }); vtAnim.pause(); pintaVT(); } catch { semVT = true; r.dataset.eui = vtOrig; este.skipTransition(); } }).catch(() => {});
      este.finished.finally(() => { if (vt === este) { vt = null; vtAnim = null; } r.classList.remove('e-tv-troca'); rotulo.style.viewTransitionName = ''; });
    };
    const pintaVT = () => { if (!vtAnim) return; const q = vtDir ? x : 1 - x, s = g.getBoundingClientRect(), gx = s.left + s.width / 2, gy = s.top + s.height / 2, w = innerWidth, h = innerHeight,
      longe = Math.max(Math.hypot(gx, gy), Math.hypot(w - gx, gy), Math.hypot(gx, h - gy), Math.hypot(w - gx, h - gy)) + 30, rb = s.width / 2, sv = (a, z, v) => { const t = Math.min(1, Math.max(0, (v - a) / (z - a))); return t * t * (3 - 2 * t); },
      R = q <= 0 ? 0 : q >= 1 ? longe : rb * sv(0, .08, q) + (longe - rb) * Math.pow(sv(.02, 1, q), 1.35), cp = `circle(${R.toFixed(1)}px at ${gx.toFixed(1)}px ${gy.toFixed(1)}px)`;
      vtAnim.effect.setKeyframes([{ clipPath: cp }, { clipPath: cp }]); };
    const fechaVT = () => { if (!vt) return; const r = document.documentElement, chegou = Math.abs(x - vtDir) < .01; if (!chegou) { r.dataset.eui = vtOrig; r.style.setProperty('--e-ceu-mao', vtOrig === 'escuro' ? 1 : 0); } const este = vt; vt = null; vtAnim = null; este.skipTransition(); setTimeout(() => { if (!vt) r.style.removeProperty('--e-ceu-mao'); }, 50); };
    // a curva da troca: sai devagar, desliza, desacelera no meio (o eclipse fica à vista), acelera de leve e assenta devagar. Sem tranco: é uma tabela integrada
    const CURVA = (() => { const n = 400, a = [0]; let s = 0; for (let i = 1; i <= n; i++) { const t = (i - .5) / n; s += Math.sin(Math.PI * t) ** 2 * (1 - .68 * Math.exp(-((t - .5) ** 2) / .012)); a.push(s); } return a.map(q => q / s); })();
    const curvaEm = t => { const f = Math.max(0, Math.min(1, t)) * (CURVA.length - 1), i = Math.floor(f); return i >= CURVA.length - 1 ? 1 : CURVA[i] + (CURVA[i + 1] - CURVA[i]) * (f - i); };
    const DUR = 1700;
    const vai = escuro => vaiPara(escuro ? 1 : 0);
    const vaiPara = alvo => {
      cancelAnimationFrame(anim);
      if (Math.abs(alvo - x) > .3 && !seguindo && EclipseUI.som) EclipseUI.som.toca(alvo > x ? 'anoitece' : 'amanhece');
      if (quieto()) { fechaVT(); poe(alvo, alvo); cruzou(); return; }
      const x0 = Math.min(1, Math.max(0, x)), inteiro = alvo === 0 || alvo === 1;
      if (inteiro && Math.abs(x0 - (1 - alvo)) < .001) abreVT(alvo);
      if (Math.abs(alvo - x0) < .001) { poe(alvo, alvo, 1); fechaVT(); return; }
      // começa no ponto da curva onde a lente já está (soltar um arrasto no meio continua dali)
      let tIni = 0, dur = 900; if (inteiro) { const ini = alvo > x0 ? x0 : 1 - x0; let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; curvaEm(m) < ini ? lo = m : hi = m; } tIni = lo; dur = DUR * Math.max(.35, 1 - tIni); }
      const t0 = performance.now(), longe = Math.abs(alvo - x0) > .05; let xa = x0, ta = t0;
      const f = agora => {
        const u = Math.min(1, (agora - t0) / dur), nx = inteiro ? (alvo > x0 ? curvaEm(tIni + (1 - tIni) * u) : 1 - curvaEm(tIni + (1 - tIni) * u)) : x0 + (alvo - x0) * (u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
        const vx = Math.abs(nx - xa) / Math.max(.001, (agora - ta) / 1000); xa = nx; ta = agora;
        poe(nx, Math.min(1, Math.max(0, nx)), 1 + Math.min(.1, vx * .03)); cruzou();
        if (u >= 1) { poe(alvo, alvo, 1); fechaVT(); if (longe) { EclipseUI.som && EclipseUI.som.toca('tique'); if (toque && navigator.vibrate) try { navigator.vibrate(8); } catch {} } return; }
        anim = requestAnimationFrame(f);
      };
      anim = requestAnimationFrame(f);
    };
    let pronto = false, auto = false, relT = 0;
    const CHAVE = 'eui-tema', guarda = v => { try { localStorage.setItem(CHAVE, v); } catch {} }, lido = (() => { try { return localStorage.getItem(CHAVE); } catch { return null; } })();
    // automático: a lente e o céu seguem a hora (amanhece das 6h às 7h, anoitece das 18h às 19h)
    const hora = () => { const d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h < 6 ? 1 : h < 7 ? 7 - h : h < 18 ? 0 : h < 19 ? h - 18 : 1; };
    const relogio = () => { const c = hora(); inp.checked = c > .5; vaiPara(c); };
    const entraAuto = (quieto) => { if (!rotulo.hasAttribute('data-e-tema')) return; auto = true; rotulo.classList.add('e-auto'); inp.setAttribute('aria-label', 'Tema automático, segue a hora do dia'); guarda('auto'); clearInterval(relT); relT = setInterval(relogio, 60000); relogio(); if (!quieto && EclipseUI.aviso) EclipseUI.aviso('Automático: o tema segue a hora do dia'); };
    const saiAuto = () => { if (!auto) return; auto = false; clearInterval(relT); rotulo.classList.remove('e-auto'); inp.setAttribute('aria-label', rotulo._eRotulo); };
    rotulo._eRotulo = inp.getAttribute('aria-label') || 'Modo escuro';
    let seguindo = false;
    document.addEventListener('e-tema-vidro', e => { if (e.detail.de === rotulo || !rotulo.hasAttribute('data-e-tema') || inp.checked === e.detail.escuro) return; saiAuto(); seguindo = true; inp.checked = e.detail.escuro; vai(e.detail.escuro); setTimeout(() => { seguindo = false; }, 900); });
    if (rotulo.hasAttribute('data-e-tema') && (lido === 'claro' || lido === 'escuro')) document.documentElement.dataset.eui = lido;
    addEventListener('storage', e => { if (e.key !== CHAVE || !e.newValue || !rotulo.hasAttribute('data-e-tema')) return; if (e.newValue === 'auto') entraAuto(true); else { saiAuto(); inp.checked = e.newValue === 'escuro'; vai(inp.checked); } });
    if (rotulo.hasAttribute('data-e-tema')) { inp.checked = document.documentElement.dataset.eui !== 'claro'; x = p = inp.checked ? 1 : 0; ladoTema = x > .5; }
    poe(x, p); pronto = true;
    if (lido === 'auto') requestAnimationFrame(() => entraAuto(true));
    // arrastar: a lente segue o dedo e o desenho acompanha; ao soltar vai para o lado mais perto
    let pega = null, arrastou = false, toque = false, segura = 0;
    inp.addEventListener('pointerdown', e => { toque = e.pointerType === 'touch'; if (e.button) return; cancelAnimationFrame(anim); pega = { x0: e.clientX, xi: x, larg: rotulo.offsetWidth * (4 / 7.5), t: performance.now(), ult: e.clientX, vx: 0 }; arrastou = false; clearTimeout(segura); segura = setTimeout(() => { if (pega && !arrastou && rotulo.hasAttribute('data-e-tema')) { pega = null; arrastou = true; entraAuto(); } }, 650); try { inp.setPointerCapture(e.pointerId); } catch {} });
    inp.addEventListener('pointermove', e => {
      if (!pega) return; const dx = e.clientX - pega.x0; if (!arrastou && Math.abs(dx) < 4) return; if (!arrastou) { clearTimeout(segura); saiAuto(); if (x <= .001 || x >= .999) abreVT(x < .5 ? 1 : 0); } arrastou = true;
      const nx = Math.min(1.06, Math.max(-.06, pega.xi + dx / pega.larg)), dtm = Math.max(1, performance.now() - pega.t), v = Math.abs(e.clientX - pega.ult) / dtm; pega.vx = pega.vx * .6 + ((e.clientX - pega.ult) / pega.larg) / (dtm / 1000) * .4; pega.ult = e.clientX; pega.t = performance.now();
      poe(nx, Math.min(1, Math.max(0, nx)), 1 + Math.min(.22, v * .25)); cruzou(e);
    });
    const solta = () => { clearTimeout(segura); if (!pega) return; const pv = performance.now() - pega.t < 90 ? pega.vx : 0; pega = null; if (arrastou) { const escuro = x + Math.max(-6, Math.min(6, pv)) * .12 > .5; inp.checked = escuro; vai(escuro); } else if (x !== (inp.checked ? 1 : 0)) vai(inp.checked); };
    inp.addEventListener('pointerup', solta); inp.addEventListener('pointercancel', solta);
    inp.addEventListener('click', e => { if (arrastou) { e.preventDefault(); arrastou = false; } });
    inp.addEventListener('change', () => { saiAuto(); vai(inp.checked); });
    inp.addEventListener('pointermove', e => { if (pega || e.pointerType === 'touch') return; const r = g.getBoundingClientRect(); rotulo.style.setProperty('--e-tv-incl', Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width)).toFixed(3)); });
    inp.addEventListener('pointerleave', () => rotulo.style.setProperty('--e-tv-incl', 0));
    inp.addEventListener('keydown', e => { const k = { ArrowRight: true, ArrowLeft: false, End: true, Home: false }[e.key]; if (k === undefined) return; e.preventDefault(); saiAuto(); if (inp.checked !== k) { inp.checked = k; toque = false; vai(k); } });
    requestAnimationFrame(() => { EclipseUI.liquido(b, { borda: .3, forca: .5, desfoque: .4 }); EclipseUI.liquido(g, { borda: .42, forca: 1.25, desfoque: .1 }); });
    return rotulo._eTv = { vai: escuro => { saiAuto(); inp.checked = escuro; vai(escuro); }, automatico: () => entraAuto(true), get auto() { return auto; }, _quadro: (nx, np, sx) => { cancelAnimationFrame(anim); poe(nx, np, sx); }, get trocando() { return !!vt; } };
  };

  // ---- motor da gota: formas desenhadas num SVG com o filtro de líquido (o Safari só aplica esse filtro direito dentro do SVG).
  // const c = EclipseUI.camadaGota(el, 40); const f = c.forma('classe', {x,y,w,h,r}); c.anima(f, [[0,{x:0}],[.4,{x:16},'sai'],[1,{x:60}]], 780)
  const bz = (x1, y1, x2, y2) => t => { if (t <= 0 || t >= 1) return t; let u = t; for (let i = 0; i < 8; i++) { const cx = 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3 - t, d = 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u; if (Math.abs(cx) < 1e-4 || !d) break; u = Math.min(1, Math.max(0, u - cx / d)); } return 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3; };
  const CURVAS = { suave: bz(.4, 0, .2, 1), puxa: bz(.4, 0, .7, .4), solta: bz(.2, .8, .3, 1), mola: bz(.3, 1.35, .45, 1), entra: bz(.5, 0, .8, .45), linear: t => t, meio: bz(.45, 0, .55, 1) };
  EclipseUI.curvaGota = CURVAS;
  const filtroGota = () => {
    if (document.getElementById('e-goo-e')) return;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    const f = (id, op) => `<filter id="${id}" x="-40%" y="-60%" width="180%" height="240%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="g"/><feDropShadow in="g" dx="0" dy="8" stdDeviation="9" flood-color="#000" flood-opacity="${op}"/></filter>`;
    // vidro: o corpo é transparente (deixa ver o que está atrás), com a borda acesa, um brilho em cima e a sombra só do lado de fora
    const v = (id, corpo, borda, sombra) => `<filter id="${id}" x="-40%" y="-60%" width="180%" height="240%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 24 -10" result="m"/><feFlood flood-color="#fff" flood-opacity="${corpo}"/><feComposite in2="m" operator="in" result="corpo"/><feMorphology in="m" operator="erode" radius="1.4" result="e"/><feComposite in="m" in2="e" operator="out" result="aro"/><feFlood flood-color="#fff" flood-opacity="${borda}"/><feComposite in2="aro" operator="in" result="luz"/><feOffset in="m" dy="-4" result="mo"/><feMorphology in="mo" operator="erode" radius="5" result="me"/><feGaussianBlur in="me" stdDeviation="3" result="mb"/><feComposite in="mb" in2="mo" operator="out" result="t"/><feComposite in="t" in2="m" operator="in" result="topo"/><feFlood flood-color="#fff" flood-opacity=".22"/><feComposite in2="topo" operator="in" result="brilho"/><feGaussianBlur in="m" stdDeviation="8" result="sb"/><feOffset in="sb" dy="8" result="so"/><feFlood flood-color="#000" flood-opacity="${sombra}"/><feComposite in2="so" operator="in" result="sc"/><feComposite in="sc" in2="m" operator="out" result="sombra"/><feMerge><feMergeNode in="sombra"/><feMergeNode in="corpo"/><feMergeNode in="brilho"/><feMergeNode in="luz"/></feMerge></filter>`;
    s.innerHTML = f('e-goo-e', .38) + f('e-goo-c', .13) + v('e-goo-ve', .1, .6, .35) + v('e-goo-vc', .35, .95, .14); document.body.appendChild(s);
  };
  EclipseUI.camadaGota = (el, m = 40, o = {}) => {
    filtroGota();
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), g = document.createElementNS(ns, 'g');
    svg.setAttribute('class', 'e-gota-camada'); svg.setAttribute('aria-hidden', 'true'); svg.style.setProperty('--m', m + 'px'); g.setAttribute('class', o.vidro ? 'e-goo e-goo-vidro' : 'e-goo'); svg.appendChild(g); el.prepend(svg);
    const tam = () => { const w = el.offsetWidth + 2 * m, h = el.offsetHeight + 2 * m; svg.setAttribute('width', w); svg.setAttribute('height', h); svg.setAttribute('viewBox', `${-m} ${-m} ${w} ${h}`); };
    tam(); new ResizeObserver(tam).observe(el);
    const poe = (f, v) => { Object.assign(f._s, v); const s = f._s, r = s.r === undefined ? Math.min(s.w, s.h) / 2 : Math.min(s.r, s.w / 2, s.h / 2); f.setAttribute('x', s.x.toFixed(2)); f.setAttribute('y', s.y.toFixed(2)); f.setAttribute('width', Math.max(0, s.w).toFixed(2)); f.setAttribute('height', Math.max(0, s.h).toFixed(2)); f.setAttribute('rx', Math.max(0, r).toFixed(2)); };
    const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {
      svg,
      forma(cls, v) { const f = document.createElementNS(ns, 'rect'); f.setAttribute('class', cls); f._s = { x: 0, y: 0, w: 0, h: 0 }; poe(f, v); g.appendChild(f); return f; },
      poe(f, v) { cancelAnimationFrame(f._a); poe(f, v); },
      // tremor de gelatina: a forma balança no lugar e para (amp ~.12; as pequenas tremem mais rápido)
      treme(f, amp = .12, ms = 520) { const s0 = { ...f._s }, cx = s0.x + s0.w / 2, cy = s0.y + s0.h / 2, fr = 3.2 * Math.max(.6, Math.min(1.6, 60 / Math.max(10, s0.w))), t0 = performance.now(); cancelAnimationFrame(f._a); if (quieto()) return; const p = agora => { const t = Math.min(1, (agora - t0) / ms), k = amp * Math.sin(t * Math.PI * fr) * (1 - t) ** 2, w = s0.w * (1 + k), h = s0.h * (1 - k); poe(f, { x: cx - w / 2, y: cy - h / 2, w, h }); if (t < 1) f._a = requestAnimationFrame(p); else { poe(f, s0); f._a = 0; } }; f._a = requestAnimationFrame(p); },
      // quadros: [[t, {x,y,w,h,r}, curva do trecho que começa aqui], ...]; o primeiro pode ser [0, {}] para partir de onde está
      anima(f, quadros, ms, fim) {
        cancelAnimationFrame(f._a);
        const de = { ...f._s }, qs = quadros.map(([t, v, c]) => [t, v, CURVAS[c] || c || CURVAS.suave]);
        let acc = { ...de }; const abs = qs.map(([t, v, c]) => { acc = { ...acc, ...v }; return [t, { ...acc }, c]; });
        if (quieto() || ms < 20) { poe(f, abs[abs.length - 1][1]); fim && fim(); return; }
        const t0 = performance.now();
        const passo = agora => {
          const t = Math.min(1, (agora - t0) / ms); let i = 0; while (i < abs.length - 2 && t > abs[i + 1][0]) i++;
          const [ta, a, c] = abs[i], [tb, b] = abs[i + 1] || abs[i], k = tb > ta ? c((t - ta) / (tb - ta)) : 1, v = {};
          for (const p in b) if (typeof b[p] === 'number') v[p] = a[p] + (b[p] - a[p]) * k;
          poe(f, v);
          if (t < 1) f._a = requestAnimationFrame(passo); else fim && fim();
        };
        f._a = requestAnimationFrame(passo);
      }
    };
  };
  // ---- barra de gota: a ação de perigo (a última) se descola como uma gota vermelha e confirma num toque só (data-e-perguntar pede o segundo toque) ----
  EclipseUI.barraGota = el => {
    if (el._eBg) return el._eBg;
    const perigo = el.querySelector(':scope > button.e-perigo'); if (!perigo) return;
    el.setAttribute('role', el.getAttribute('role') || 'toolbar');
    const cam = EclipseUI.camadaGota(el, 40), corpo = cam.forma('e-bg-corpo', { x: 0, y: 0, w: 10, h: 56, r: 28 }), gota = cam.forma('e-bg-gota', { x: 0, y: 4, w: 48, h: 48 });
    const luz = document.createElement('span'); luz.className = 'e-bg-luz'; luz.setAttribute('aria-hidden', 'true');
    const nome = perigo.dataset.eDica || perigo.getAttribute('aria-label') || 'Apagar';
    const dica = document.createElement('span'); dica.className = 'e-bg-dica'; dica.setAttribute('aria-hidden', 'true'); dica.textContent = el.dataset.eConfirma || 'Toque de novo';
    el.insertBefore(luz, cam.svg.nextSibling); el.appendChild(dica);
    if (!perigo.getAttribute('aria-label')) perigo.setAttribute('aria-label', nome);
    let aberta = false, espera = 0, w = 0, pl = 0; const SALTO = 62;
    const mede = () => { w = el.offsetWidth; pl = perigo.offsetLeft; el.style.setProperty('--e-bg-x', pl + 'px'); el.style.setProperty('--e-bg-cheia', w + 'px'); el.style.setProperty('--e-bg-curta', (pl - 2) + 'px'); if (!corpo._a) { cam.poe(corpo, { w: aberta ? pl - 2 : w }); cam.poe(gota, { x: aberta ? pl + SALTO : pl }); } };
    const volta = () => { if (!aberta) return; aberta = false; clearTimeout(espera); el.classList.add('e-volta'); el.classList.remove('e-solta'); gota.classList.remove('e-vermelha'); perigo.setAttribute('aria-label', nome);
      cam.anima(gota, [[0, { x: pl + SALTO, y: 4, w: 48, h: 48 }, 'entra'], [.45, { x: pl + 20 }, 'solta'], [1, { x: pl }]], 700, () => { gota._a = 0; });
      cam.anima(corpo, [[0, { w: pl - 2 }, 'linear'], [.4, { w: pl - 2 }, 'suave'], [1, { w }]], 700, () => { corpo._a = 0; });
      setTimeout(() => el.classList.remove('e-volta'), 720); };
    const abre = () => { aberta = true; el.classList.remove('e-volta', 'e-foi'); el.classList.add('e-solta'); gota.classList.add('e-vermelha'); perigo.setAttribute('aria-label', 'Confirmar: ' + nome); clearTimeout(espera); espera = setTimeout(volta, 4000); EclipseUI.som && EclipseUI.som.toca('pop');
      cam.anima(gota, [[0, { x: pl }, 'puxa'], [.42, { x: pl + 16 }, 'solta'], [.74, { x: pl + SALTO + 6 }, 'meio'], [1, { x: pl + SALTO }]], 780, () => { gota._a = 0; });
      cam.anima(corpo, [[0, { w }, 'linear'], [.3, { w }, 'suave'], [1, { w: pl - 2 }]], 780, () => { corpo._a = 0; }); };
    const confirma = () => {
      clearTimeout(espera); el.classList.add('e-foi'); EclipseUI.som && EclipseUI.som.toca('sopro');
      el.dispatchEvent(new CustomEvent('confirmou', { detail: nome }));
      cam.anima(gota, [[0, {}, 'entra'], [1, { x: pl + SALTO + 24, y: 28, w: 0, h: 0 }]], 320, () => {
        aberta = false; el.classList.remove('e-solta', 'e-foi'); gota.classList.remove('e-vermelha'); perigo.setAttribute('aria-label', nome);
        cam.poe(gota, { x: pl + 24, y: 28, w: 0, h: 0 }); cam.anima(gota, [[0, {}, 'mola'], [1, { x: pl, y: 4, w: 48, h: 48 }]], 420, () => { gota._a = 0; });
        cam.anima(corpo, [[0, {}, 'suave'], [1, { w }]], 520, () => { corpo._a = 0; }); el.classList.add('e-volta'); setTimeout(() => el.classList.remove('e-volta'), 720);
      });
    };
    // padrão: um toque só (a gota se solta e já confirma; quem usa dá o Desfazer). data-e-perguntar: pede o segundo toque
    const pergunta = el.hasAttribute('data-e-perguntar');
    perigo.addEventListener('click', e => { e.stopPropagation(); if (!pergunta) { if (!aberta) { abre(); clearTimeout(espera); espera = setTimeout(confirma, 520); } return; } aberta ? confirma() : abre(); });
    document.addEventListener('pointerdown', e => { if (aberta && !el.contains(e.target)) volta(); });
    el.addEventListener('keydown', e => { if (e.key === 'Escape' && aberta) { e.stopPropagation(); volta(); } });
    new ResizeObserver(mede).observe(el); mede();
    return el._eBg = { abre, volta, confirma, camada: cam, get aberta() { return aberta; } };
  };

  // ---- revelar ao rolar: data-e-revela="sobe|palavras|cortina|inclina|filhos" (data-e-revela-sempre repete ao voltar) ----
  // e data-e-rola, que escreve --e-rola (0 quando entra embaixo, 1 quando sai em cima) para efeitos presos à rolagem
  let olhoRevela = null; const rolam = new Set(); let rolaPend = false;
  const quebraPalavras = el => {
    let n = 0;
    const anda = no => [...no.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return; if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement('span'); w.className = 'e-palavra'; const i = document.createElement('span'); i.textContent = p; i.style.setProperty('--i', n++); w.appendChild(i); f.appendChild(w);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && !c.classList.contains('e-palavra')) anda(c);
    });
    if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    anda(el);
  };
  const rola = () => { rolaPend = false; const h = innerHeight; rolam.forEach(el => { const r = el.getBoundingClientRect(); el.style.setProperty('--e-rola', Math.max(0, Math.min(1, (h - r.top) / (h + r.height))).toFixed(4)); }); };
  EclipseUI.revela = (raiz = document) => {
    document.documentElement.classList.add('e-revela-pronto');
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // a cortina fechada tem área zero (o observador conta o clip-path), então ela é vista pelo pai
    if (!olhoRevela) olhoRevela = new IntersectionObserver(es => es.forEach(e => {
      (e.target._eRevela || []).forEach(el => {
        if (e.isIntersecting) { el.classList.add('e-revelado'); if (!el.hasAttribute('data-e-revela-sempre')) { e.target._eRevela = e.target._eRevela.filter(x => x !== el); if (!e.target._eRevela.length) olhoRevela.unobserve(e.target); } }
        else if (el.hasAttribute('data-e-revela-sempre') && e.boundingClientRect.top > 0) el.classList.remove('e-revelado');
      });
    }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    const olha = el => { const alvo = el.dataset.eRevela === 'cortina' && el.parentElement ? el.parentElement : el; (alvo._eRevela = alvo._eRevela || []).push(el); olhoRevela.observe(alvo); };
    raiz.querySelectorAll('[data-e-revela]:not([data-e-revela-ligado])').forEach(el => {
      el.setAttribute('data-e-revela-ligado', ''); const modo = el.dataset.eRevela;
      if (modo === 'palavras') quebraPalavras(el);
      if (modo === 'filhos') [...el.children].forEach((c, i) => c.style.setProperty('--i', i));
      if (calmo) el.classList.add('e-revelado'); else olha(el);
    });
    raiz.querySelectorAll('[data-e-rola]').forEach(el => rolam.add(el));
    if (rolam.size && !EclipseUI.revela._ligado) { EclipseUI.revela._ligado = true; addEventListener('scroll', () => { if (!rolaPend) { rolaPend = true; requestAnimationFrame(rola); } }, { passive: true }); addEventListener('resize', rola); }
    rola();
  };

  window.EclipseUI = EclipseUI;
  // métrica: a linha ganha a área colorida embaixo e o ponto vivo no fim (o último valor)
  EclipseUI.metrica = el => {
    const svg = el.querySelector(':scope > svg'), linha = svg && svg.querySelector('path');
    if (!linha || el.dataset.eMetrica) return el; el.dataset.eMetrica = '1';
    const pts = (linha.getAttribute('d').match(/-?[\d.]+,-?[\d.]+/g) || []).map(p => p.split(',').map(Number));
    if (pts.length < 2) return el;
    const [vw, vh] = (svg.getAttribute('viewBox') || '0 0 100 30').split(/\s+/).slice(2).map(Number), id = 'e-m' + Math.random().toString(36).slice(2, 8), NS = 'http://www.w3.org/2000/svg';
    const defs = document.createElementNS(NS, 'defs'); defs.innerHTML = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--e-cor,currentColor)" stop-opacity=".34"/><stop offset="1" style="stop-color:var(--e-cor,currentColor)" stop-opacity="0"/></linearGradient>`;
    const area = document.createElementNS(NS, 'path'); area.setAttribute('class', 'e-metrica-area'); area.style.fill = `url(#${id})`;
    area.setAttribute('d', linha.getAttribute('d') + ` L${pts[pts.length - 1][0]},${vh} L${pts[0][0]},${vh} Z`);
    svg.prepend(defs); linha.before(area);
    const g = document.createElement('i'); g.className = 'e-metrica-grafico'; svg.replaceWith(g); g.append(svg);
    const [x, y] = pts[pts.length - 1], pt = document.createElement('i'); pt.className = 'e-metrica-ponto';
    pt.style.left = (x / vw * 100) + '%'; pt.style.top = (y / vh * 100) + '%'; g.append(pt);
    return el;
  };

  const comecar = () => {
    document.querySelectorAll('.e-metrica').forEach(EclipseUI.metrica);
    document.querySelectorAll('.e-cronograma').forEach(EclipseUI.cronograma);
    document.querySelectorAll('.e-tabela').forEach(EclipseUI.tabela);
    document.querySelectorAll('.e-verifica').forEach(EclipseUI.verifica);
    document.querySelectorAll('.e-boas-vindas').forEach(EclipseUI.boasVindas);
    document.querySelectorAll('.e-divisor').forEach(EclipseUI.divisor);
    document.querySelectorAll('.e-antes-depois').forEach(EclipseUI.antesDepois);
    document.querySelectorAll('input[data-e-forca]').forEach(i => { const b = document.querySelector(i.dataset.eForca); if (b) EclipseUI.forca(i, b); });
    document.querySelectorAll('.e-etiquetas[data-e-etiquetas]').forEach(el => EclipseUI.etiquetas(el, el.dataset.eEtiquetas.split(',').filter(Boolean)));
    document.querySelectorAll('.e-seletor').forEach(EclipseUI.seletor);
    document.querySelectorAll('.e-menu[popover][id]').forEach(EclipseUI.menu);
    document.querySelectorAll('.e-deslizante').forEach(EclipseUI.deslizante);
    document.querySelectorAll('.e-ilha').forEach(EclipseUI.ilha);
    document.querySelectorAll('.e-abas').forEach(EclipseUI.abas);
    document.querySelectorAll('.e-numero').forEach(EclipseUI.numero);
    document.querySelectorAll('.e-soltar:not(:has(>b))').forEach(el => EclipseUI.soltar(el));
    document.querySelectorAll('.e-busca:not([data-e-sozinho])').forEach(EclipseUI.busca);
    document.querySelectorAll('.e-pronto').forEach(EclipseUI.pronto);
    document.querySelectorAll('.e-segurar').forEach(b => EclipseUI.segurar(b));
    document.querySelectorAll('.e-kanban').forEach(EclipseUI.kanban);
    document.querySelectorAll('.e-pilha-avisos').forEach(EclipseUI.pilha);
    document.querySelectorAll('.e-noite').forEach(EclipseUI.noite);
    document.querySelectorAll('.e-gaveta[id]').forEach(EclipseUI.gaveta);
    document.querySelectorAll('.e-seletor2d').forEach(EclipseUI.seletor2d);
    document.querySelectorAll('.e-docs').forEach(EclipseUI.docs);
    document.querySelectorAll('.e-carrossel').forEach(c => EclipseUI.carrossel(c));
    document.querySelectorAll('.e-calc').forEach(EclipseUI.calculadora);
    document.querySelectorAll('[data-e-deslize], .e-menu, .e-resultados, .e-avisos-lista').forEach(el => EclipseUI.deslize(el));
    document.querySelectorAll('[data-e-estados]').forEach(EclipseUI.botao);
    document.querySelectorAll('.e-permissoes').forEach(EclipseUI.permissoes);
    document.querySelectorAll('.e-hora').forEach(EclipseUI.hora);
    document.querySelectorAll('.e-dias').forEach(EclipseUI.dias);
    document.querySelectorAll('.e-pergunta').forEach(EclipseUI.pergunta);
    document.querySelectorAll('.e-historico').forEach(EclipseUI.historico);
    document.querySelectorAll('.e-jeitos').forEach(EclipseUI.jeitos);
    document.querySelectorAll('.e-fila').forEach(EclipseUI.fila);
    document.querySelectorAll('.e-membros').forEach(el => EclipseUI.escolha(el, true));
    document.querySelectorAll('.e-cores').forEach(el => EclipseUI.escolha(el, false));
    document.querySelectorAll('.e-fala').forEach(EclipseUI.fala);
    document.querySelectorAll('.e-dock').forEach(el => EclipseUI.dock(el));
    document.querySelectorAll('.e-centro').forEach(EclipseUI.centro);
    document.querySelectorAll('.e-alttab').forEach(EclipseUI.alttab);
    document.querySelectorAll('.e-bolha-tempo').forEach(EclipseUI.bolhaTempo);
    document.querySelectorAll('.e-indice').forEach(EclipseUI.indice);
    document.querySelectorAll('[data-e-tema]:not(.e-tema-vidro)').forEach(b => b.addEventListener('click', e => EclipseUI.tema(e)));
    if (document.querySelector('[data-e-revela],[data-e-rola]')) EclipseUI.revela();
    // data-e-desfoque, data-e-borda e data-e-forca ajustam o vidro sem JS (desfoque em px: suba em barras com texto por baixo)
    const num = v => v == null || v === '' ? undefined : +v;
    document.querySelectorAll('.e-liquido:not(.e-gota-vidro)').forEach(el => EclipseUI.liquido(el, Object.fromEntries(Object.entries({ borda: num(el.dataset.eBorda), forca: num(el.dataset.eForca), desfoque: num(el.dataset.eDesfoque) }).filter(([, v]) => v !== undefined))));
    document.querySelectorAll('.e-abas-vidro').forEach(EclipseUI.abasVidro);
    document.querySelectorAll('.e-lente').forEach(EclipseUI.lente);
    document.querySelectorAll('.e-desliza-vidro').forEach(EclipseUI.deslizanteVidro);
    document.querySelectorAll('.e-interruptor-vidro').forEach(EclipseUI.interruptorVidro);
    document.querySelectorAll('.e-tema-vidro').forEach(EclipseUI.temaVidro);
    document.querySelectorAll('.e-barra-gota').forEach(EclipseUI.barraGota);
    // botão só de ícone com dica e sem nome: a dica vira o nome para o leitor de tela
    document.querySelectorAll('button[data-e-dica]:not([aria-label]):not([aria-labelledby])').forEach(b => { if (!b.textContent.trim()) b.setAttribute('aria-label', b.dataset.eDica); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', comecar); else comecar();
})();
