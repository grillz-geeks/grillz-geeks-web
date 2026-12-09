// Button do design system (design-system-v2) no protótipo de layout.
// ggButton() gera a marcação do componente; o runtime abaixo liga a interação CAD
// (cantos, decode em Doto, pressed, cota W × H) em qualquer botão inserido depois, via MutationObserver.
(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ARROW = '<svg class="gg-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>';
  const LOADER = '<svg class="gg-cad-loader" viewBox="0 0 15 15" width="24" height="24" fill="currentColor" aria-hidden="true">' +
    [[12,6],[10,10],[6,12],[2,10],[0,6],[2,2],[6,0],[10,2]].map((p,i)=>`<path class="gg-cad-loader__dot" style="--gg-cad-step:${i}" d="M0 0h1v1H0zM2 0h1v1H2zM0 2h1v1H0zM2 2h1v1H2z" transform="translate(${p[0]} ${p[1]})"/>`).join('') + '</svg>';
  const label = text => `<span class="gg-cad-label" data-cad-label data-cad-label-text="${esc(text)}"><span class="gg-cad-label__real">${esc(text)}</span><span class="gg-cad-label__visual" aria-hidden="true">${esc(text)}</span></span>`;
  // ggButton({ label, variant: 'primary' | 'ghost' | 'ghost-text', arrow: true | false, size: 'sm' | 'md' | 'lg', attrs: 'data-go="custom"', type: 'button' })
  globalThis.ggButton = ({ label: text = '', variant = 'primary', size = 'md', attrs = '', type = 'button', className = '', continuum = '', continuumWorks = '', arrow = true } = {}) => {
    if (variant === 'ghost-text') { variant = 'ghost'; arrow = false; }
    if (variant === 'ghost' && !arrow) className += ' gg-button--text-only';
    const extra = variant === 'ghost' && arrow ? `<span class="gg-button__arrow" aria-hidden="true">${ARROW}</span>` : '';
    const circle = ['primary','inverse','brand','accent'].includes(variant) ? `<span class="gg-button__circle" aria-hidden="true"><span class="gg-button__circle-arrow">${ARROW}</span>${LOADER}</span>` : '';
    return `<button type="${type}" class="gg-button gg-button--${variant} gg-button--${size}${className ? ' ' + className : ''}" data-cad-control data-cad-dimension=""${continuum ? ` data-gg-continuum="${esc(continuum)}"` : ''}${continuumWorks ? ` data-gg-continuum-works="${esc(continuumWorks)}"` : ''} ${attrs}>${label(text)}${extra}${circle}</button>`;
  };
  // Troca o texto de um botão já renderizado, mantendo a estrutura do componente.
  globalThis.ggButtonSetLabel = (button, text) => {
    const l = button && button.querySelector('[data-cad-label]'); if (!l) return;
    l.dataset.cadLabelText = text; l.querySelector('.gg-cad-label__real').textContent = text; l.querySelector('.gg-cad-label__visual').textContent = text; measure(button);
  };

  // O tradutor do protótipo troca o texto dos nós: o rótulo real é a fonte da verdade.
  const sync = l => { const t = l.querySelector('.gg-cad-label__real').textContent; if (l.dataset.cadLabelText !== t) l.dataset.cadLabelText = t; return t; };
  const POOL = '#%&*+=<>/\\01ABCDEFGHJKMNPQRSTUVWXYZ';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let doto = false, fontPromise;
  const loadFont = () => fontPromise ||= (async () => {
    try { if (!document.fonts) return false; await document.fonts.load('800 1em Doto'); await document.fonts.ready; doto = document.fonts.check('800 16px Doto'); } catch { doto = false; }
    document.documentElement.classList.toggle('gg-has-doto', doto); measureAll(); return doto;
  })();
  // Espaçamento da Doto pode ser negativo: o rótulo visual nunca fica mais largo que o real.
  function measure(control) {
    const l = control.querySelector('[data-cad-label]');
    if (l && control.hasAttribute('data-cad-nav') && !(control.closest('.header .nav') && matchMedia('(max-width:899px)').matches)) {
      // Link do header: o rótulo ocupa a maior largura entre o texto real e o visual (Doto).
      const real = l.querySelector('.gg-cad-label__real'), visual = l.querySelector('.gg-cad-label__visual'); sync(l);
      l.style.width = ''; visual.style.letterSpacing = '';
      const w = Math.max(real.getBoundingClientRect().width, visual.getBoundingClientRect().width); if (w) l.style.width = Math.ceil(w) + 'px';
      return;
    }
    if (l) {
      const real = l.querySelector('.gg-cad-label__real'), visual = l.querySelector('.gg-cad-label__visual'), text = sync(l);
      l.style.width = ''; visual.style.letterSpacing = '0px';
      const rw = real.getBoundingClientRect().width;
      if (doto && text && text.length > 1) { const s = (rw - visual.getBoundingClientRect().width) / (text.length - 1); visual.style.letterSpacing = Number.isFinite(s) ? s.toFixed(3) + 'px' : '0px'; }
      if (rw) l.style.width = Math.ceil(rw) + 'px';
    }
    control.style.removeProperty('--gg-cad-fixed-width');
    const r = control.getBoundingClientRect(); if (!r.width) return;
    control.style.setProperty('--gg-cad-fixed-width', Math.round(r.width) + 'px');
    control.dataset.cadDimension = control.dataset.cadProgress ? `RENDER ${String(control.dataset.cadProgress).padStart(2, '0')}%` : "";
  }
  const CAD = '[data-cad-control],[data-cad-nav]';
  // Hidden DS sections and embedded previews gain their real geometry when revealed.
  const geometryObserver = new ResizeObserver(entries => {
    for (const {target} of entries) if (target.getBoundingClientRect().width) measure(target);
  });
  const measureAll = () => document.querySelectorAll(CAD).forEach(measure);
  function decode(control) {
    const l = control.querySelector('[data-cad-label]'), visual = l && l.querySelector('.gg-cad-label__visual'), text = l && sync(l);
    if (!visual || !text) return;
    cancelAnimationFrame(control._ggRaf); visual.textContent = text;
    if (!doto) return;
    if (reduced.matches || control.matches(':focus-visible,.is-pressed,.is-cad-pointerpress,.is-cad-keypress')) { control.style.setProperty('--gg-cad-rx', '.06em'); return; }
    const start = performance.now(), length = text.length;
    const frame = now => {
      const p = Math.min(1, (now - start) / 420), shown = Math.floor(p * length * 1.15); let v = '';
      for (let i = 0; i < length; i++) { const c = text[i]; v += (c === ' ' || i < shown) ? c : POOL[(Math.random() * POOL.length) | 0]; }
      visual.textContent = v;
      if (p < 1) { control.style.setProperty('--gg-cad-rx', (.06 + Math.random() * .14).toFixed(3) + 'em'); control._ggRaf = requestAnimationFrame(frame); }
      else { visual.textContent = text; control.style.setProperty('--gg-cad-rx', '.06em'); }
    };
    control._ggRaf = requestAnimationFrame(frame);
  }
  const blocked = c => c.matches(':disabled,[aria-disabled="true"],[aria-busy="true"]');
  function wire(control) {
    if (control.dataset.cadReady) return; control.dataset.cadReady = 'true'; let pressedAt = 0;
    control.addEventListener('pointerenter', () => { if (!blocked(control)) decode(control); });
    if (control.hasAttribute('data-cad-nav')) control.addEventListener('pointermove', e => { const r = control.getBoundingClientRect(), x = Math.round((e.clientX - r.left) / 6) * 6; control.style.setProperty('--gg-cad-snap-x', Math.max(0, Math.min(r.width, x)) + 'px'); });
    control.addEventListener('pointerleave', () => { const v = control.querySelector('.gg-cad-label__visual'), l = control.querySelector('[data-cad-label]'); if (v && l) v.textContent = sync(l); control.style.removeProperty('--gg-cad-snap-x'); cancelAnimationFrame(control._ggRaf); });
    control.addEventListener('pointerdown', () => { if (blocked(control)) return; pressedAt = performance.now(); control.classList.add('is-cad-pointerpress'); });
    const release = () => { if (!control.classList.contains('is-cad-pointerpress')) return; setTimeout(() => control.classList.remove('is-cad-pointerpress'), Math.max(0, 90 - (performance.now() - pressedAt))); };
    control.addEventListener('pointerup', release); control.addEventListener('pointercancel', release); control.addEventListener('pointerleave', release);
    control.addEventListener('keydown', e => { if (!['Enter', ' '].includes(e.key) || e.repeat || blocked(control)) return; control.classList.add('is-cad-keypress'); setTimeout(() => control.classList.remove('is-cad-keypress'), 120); });
    measure(control);
    geometryObserver.observe(control);
  }
  globalThis.ggButtonMount = scope => {scope.querySelectorAll(CAD).forEach(wire);loadFont().then(()=>scope.querySelectorAll(CAD).forEach(measure));};
  let queued = false;
  const relabel = new Set();
  const scan = () => { queued = false; document.querySelectorAll('[data-cad-control]:not([data-cad-ready]),[data-cad-nav]:not([data-cad-ready])').forEach(wire); relabel.forEach(measure); relabel.clear(); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(scan); } };
  const start = () => {
    // Novos componentes e troca de idioma (o tradutor reescreve o texto do rótulo real): mede de novo.
    new MutationObserver(records => { let hit = false; for (const r of records) { const t = r.target.nodeType === 1 ? r.target : r.target.parentElement; const real = t && t.closest && t.closest('.gg-cad-label__real'); if (real) { const c = real.closest(CAD); if (c && c.dataset.cadReady) { relabel.add(c); hit = true; } } for (const n of r.addedNodes) if (n.nodeType === 1 && (n.matches(CAD) || n.querySelector(CAD))) hit = true; } if (hit) queue(); })
      .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    scan(); loadFont();
    addEventListener('resize', () => requestAnimationFrame(measureAll));
    if (document.fonts) document.fonts.ready.then(measureAll);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  // Versões de fundo: na Blueprint Continuum os botões marcados usam as variantes do design system
  // (ex.: data-gg-continuum="inverse ring"; data-gg-continuum-works="accent ring" vale só na página Works).
  // .gg-cont-yellow equivale a "accent ring". Fora da Continuum o botão volta a ser gg-button--primary.
  const CONTINUUM = 'blueprint-continuum';
  const continuumFor = (b, root) => {
    const page = ['works', 'home', 'about', 'academy'].find(p => root.classList.contains('is-' + p));
    const key = page ? 'ggContinuum' + page[0].toUpperCase() + page.slice(1) : '';
    return (key && b.dataset[key]) || b.dataset.ggContinuum || (b.classList.contains('gg-cont-yellow') ? 'accent ring' : '');
  };
  const syncVariant = (b, root) => {
    const want = root.dataset.backgroundVariant === CONTINUUM ? continuumFor(b, root) : '';
    const prev = b.dataset.ggApplied || '';
    if (prev === want) return;
    prev.split(' ').filter(Boolean).forEach(v => b.classList.remove('gg-button--' + v));
    want.split(' ').filter(Boolean).forEach(v => b.classList.add('gg-button--' + v));
    b.classList.toggle('gg-button--primary', !want);
    if (want) b.dataset.ggApplied = want; else delete b.dataset.ggApplied;
  };
  // Botões só de ícone (data-gg-continuum-icon="brand ring"): na Continuum viram gg-button do design system
  // (troca as classes locais button/primary e liga o hover CAD); fora dela voltam às classes originais.
  const syncIcon = (b, root) => {
    const on = root.dataset.backgroundVariant === CONTINUUM, applied = 'ggIconApplied' in b.dataset;
    if (on === applied) return;
    if (on) {
      b.dataset.ggIconOrig = b.className;
      const keep = [...b.classList].filter(c => c !== 'button' && c !== 'primary');
      b.className = ['gg-button', ...b.dataset.ggContinuumIcon.split(' ').filter(Boolean).map(v => 'gg-button--' + v), ...keep].join(' ');
      b.setAttribute('data-cad-control', ''); b.setAttribute('data-cad-dimension', ''); b.dataset.ggIconApplied = '';
      if (globalThis.ggButtonMount && b.parentElement) globalThis.ggButtonMount(b.parentElement);
    } else {
      b.className = b.dataset.ggIconOrig || b.className; delete b.dataset.ggIconApplied; delete b.dataset.ggIconOrig; b.removeAttribute('data-cad-control');
    }
  };
  const syncVariants = () => { const root = document.getElementById('gg2'); if (!root) return; root.querySelectorAll('.gg-button[data-gg-continuum],.gg-button.gg-cont-yellow').forEach(b => syncVariant(b, root)); root.querySelectorAll('[data-gg-continuum-icon]').forEach(b => syncIcon(b, root)); };
  globalThis.ggButtonSyncVariants = syncVariants;
  const startVariants = () => {
    syncVariants();
    const root = document.getElementById('gg2'); if (!root) return;
    new MutationObserver(syncVariants).observe(root, { attributes: true, attributeFilter: ['data-background-variant', 'class'], childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startVariants); else startVariants();
})();
