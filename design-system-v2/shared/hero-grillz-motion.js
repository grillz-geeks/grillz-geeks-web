/* The PNG stays still. Only a second copy of the vector ASCII is illuminated.
   Element lifecycle cleans up listeners/RAF when the local router replaces Home. */
customElements.define('gg-ascii-light', class extends HTMLElement {
  connectedCallback() {
    const hero = this.closest('.home-hero');
    if (!hero) return;
    const media = matchMedia('(min-width:701px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    const controller = new AbortController();
    const options = { passive:true, signal:controller.signal };
    let frame = 0, last = 0, active = false;
    let x = 0, y = 0, clientX = 0, clientY = 0;
    const enabled = () => media.matches && this.closest('#gg2')?.dataset.backgroundVariant === 'blueprint-continuum';
    const paint = () => {
      this.style.setProperty('--light-x', `${x.toFixed(2)}px`);
      this.style.setProperty('--light-y', `${y.toFixed(2)}px`);
    };
    const stop = () => {
      active = false;
      this.classList.remove('is-tracking');
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };
    const animate = now => {
      frame = 0;
      if (!active || !enabled() || !this.isConnected) { stop(); return; }
      const rect = this.getBoundingClientRect();
      const tx = clientX - rect.left, ty = clientY - rect.top;
      // Time-based easing keeps the same ~90ms response at 60Hz and 120Hz.
      const alpha = 1 - Math.exp(-Math.min(last ? now - last : 16.7, 50) / 90);
      last = now;
      x += (tx - x) * alpha;
      y += (ty - y) * alpha;
      paint();
      if (Math.hypot(tx - x, ty - y) > .1) frame = requestAnimationFrame(animate);
      else last = 0;
    };
    const move = event => {
      if (!enabled() || event.pointerType === 'touch') { stop(); return; }
      clientX = event.clientX;
      clientY = event.clientY;
      if (!active) {
        const rect = this.getBoundingClientRect();
        x = clientX - rect.left;
        y = clientY - rect.top;
        paint();
        active = true;
        this.classList.add('is-tracking');
      }
      if (!frame) frame = requestAnimationFrame(animate);
    };
    hero.addEventListener('pointerenter', move, options);
    hero.addEventListener('pointermove', move, options);
    hero.addEventListener('pointerleave', stop, options);
    hero.addEventListener('pointercancel', stop, options);
    window.addEventListener('blur', stop, options);
    window.addEventListener('resize', stop, options);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, options);
    // The shell scrolls the document around its sandboxed iframe.
    let visibleTop = 0;
    window.addEventListener('message', event => {
      if (event.source !== parent || event.data?.type !== 'gg-viewport') return;
      const next = event.data.visibleTop;
      if (!Number.isFinite(next)) return;
      if (Math.abs(next - visibleTop) > .5) stop();
      visibleTop = next;
    }, options);
    media.addEventListener('change', stop, {signal:controller.signal});
    this.cleanup = () => { stop(); controller.abort(); };
  }
  disconnectedCallback() { this.cleanup?.(); }
});
