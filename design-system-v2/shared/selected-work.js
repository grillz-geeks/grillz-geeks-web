// Reutilização: <gg-selected-work heading="..." description="..." all-href="/works">.
// Atribua element.items = [...], com exatamente 3 itens e apenas um featured: true.
// Evento cancelável selected-work:navigate permite integração com um router.
(() => {
  const style = `__SELECTED_WORK_CSS__`;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  const safeHref = value => {
    if (/^\/(?!\/)/.test(value) || /^https?:\/\//.test(value)) return value;
    throw new TypeError('Cada href deve ser um caminho absoluto ou URL HTTP(S).');
  };
  class SelectedWork extends HTMLElement {
    static observedAttributes = ['heading', 'description', 'all-href'];
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.addEventListener('pointermove',event=>{
        const cursor=this.viewCursor;if(!cursor)return;
        const card=event.target.closest('.work-card');
        if(!card||event.pointerType==='touch'||!matchMedia('(pointer:fine)').matches){cursor.classList.remove('on');return;}
        const box=cursor.parentElement.getBoundingClientRect();
        cursor.style.transform=`translate(${event.clientX-box.left}px,${event.clientY-box.top}px)`;cursor.classList.add('on');
      });
      this.addEventListener('pointerleave',()=>this.viewCursor?.classList.remove('on'));

      this.shadowRoot.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
        const navigation = new CustomEvent('selected-work:navigate', {
          detail: { href: link.getAttribute('href') }, bubbles: true, composed: true, cancelable: true,
        });
        if (!this.dispatchEvent(navigation)) event.preventDefault();
      });
    }
    set items(value) {
      if (!Array.isArray(value) || value.length !== 3 || value.filter(item => item.featured).length !== 1) {
        throw new TypeError('SelectedWork requer 3 itens e exatamente um featured: true.');
      }
      this._items = value.map(item => ({ ...item }));
      if (this.isConnected) this.render();
    }
    get items() { return this._items; }
    connectedCallback() {
      if (!this._items) this.items = globalThis.GG_SELECTED_WORK_ITEMS;
      else this.render();
    }
    attributeChangedCallback() { if (this.isConnected && this._items) this.render(); }
    card(item, position) {
      return `<a class="work-card ${item.featured ? 'featured' : ''}" data-position="${position}"
        href="${escape(safeHref(item.href))}" aria-labelledby="title-${escape(item.id)}"
        aria-describedby="desc-${escape(item.id)}">
        <img src="${escape(item.image)}" alt="${escape(item.imageAlt)}" loading="lazy" decoding="async">
        <span class="work-overlay" aria-hidden="true"></span>
        <span class="work-tag">${escape(item.tag)}</span>
        <div class="work-copy">
          <div class="work-text"><h3 id="title-${escape(item.id)}">${escape(item.title)}</h3>
          <p id="desc-${escape(item.id)}">${escape(item.description)}</p></div>
          ${item.featured ? '<span class="work-circle" aria-hidden="true"><svg class="work-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></span>' : ''}
        </div>
      </a>`;
    }
    render() {
      const featured = this._items.find(item => item.featured);
      const sides = this._items.filter(item => !item.featured);
      const heading = this.getAttribute('heading') || 'A look at some of our recent work.';
      const description = this.getAttribute('description') || 'Da forma ao acabamento, explore diferentes caminhos para criar um design de grillz.';
      const allHref = this.getAttribute('all-href') || '/works';
      this.shadowRoot.innerHTML = `<style>${document.getElementById('gg-design-system-button')?.textContent||''}${style}h1,h2,h3,h4,h5,h6{font-family:var(--gg-font-family-display,inherit)}</style>
        <section class="selected-work" aria-labelledby="selected-work-heading">
          <header class="work-header"><h2 id="selected-work-heading">${escape(heading)}</h2></header>
          <div class="work-layout">
            <div class="section-description"><span class="asterisk" aria-hidden="true">✳</span><p>${escape(description)}</p></div>
            <div class="work-track" role="region" aria-label="Trabalhos selecionados">
              ${this.card(featured, 'center')}${this.card(sides[0], 'left')}${this.card(sides[1], 'right')}
            </div>
            ${globalThis.ggButton({label:'View all work',variant:'ghost',className:'all-work-button'}).replace(/^<button type="button"/,`<a href="${escape(safeHref(allHref))}"`).replace(/<\/button>$/,'</a>')}
          </div>
        </section>`;
      if(this.closest('#gg2')?.classList.contains('is-home')){
        this.setAttribute('data-view-cursor','');this.viewCursor=document.createElement('div');this.viewCursor.className='gg-media-cursor img';this.viewCursor.textContent='View';this.viewCursor.setAttribute('aria-hidden','true');this.shadowRoot.querySelector('.selected-work').append(this.viewCursor);
      }
      globalThis.ggButtonMount?.(this.shadowRoot);
    }
  }
  if (!customElements.get('gg-selected-work')) customElements.define('gg-selected-work', SelectedWork);
})();
