(() => {
  const css = `__CASES_CSS__`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mod = (n,total) => ((n % total) + total) % total;
  // The build embeds the exact work-form.svg asset used by the Home card.
  const placeholder = '__CASE_PLACEHOLDER__';
  class CasesCarousel extends HTMLElement {
    constructor() { super(); this.attachShadow({mode:'open'}); this.cursor=0; this.slides=new Map(); }
    connectedCallback() {
      this.items = this.items || globalThis.GG_CASES;
      this.shadowRoot.innerHTML = `<style>${css}h1,h2,h3,h4,h5,h6{font-family:var(--gg-font-family-display,inherit)}</style><p class="intro">Galeria estrutural · cases autorizados a inserir.</p><div class="carousel" role="region" aria-roledescription="carrossel" aria-label="Cases da Grillz Geeks" tabindex="0"><div class="viewport"></div><button class="control prev" aria-label="Case anterior"><svg class="control-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></button><button class="control next" aria-label="Próximo case"><svg class="control-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></button><p class="position" aria-live="polite" aria-atomic="true"></p></div><p class="empty" hidden>Nenhum case disponível.</p>`;
      this.viewport=this.shadowRoot.querySelector('.viewport');
      this.region=this.shadowRoot.querySelector('.carousel');
      this.mediaCursor=document.createElement('div');this.mediaCursor.className='gg-media-cursor';this.mediaCursor.setAttribute('aria-hidden','true');this.mediaCursor.textContent='Drag';this.region.append(this.mediaCursor);
      const fine=matchMedia('(pointer:fine)');
      const updateCursor=e=>{
        if(!fine.matches||e.pointerType==='touch')return;
        const rect=this.region.getBoundingClientRect(),slide=e.target.closest('.slide');
        const blocked=!!e.target.closest('button,.case-cta,.gg-ds-cta,.work-copy,.work-tag');
        const view=!!slide?.classList.contains('active')&&!this.ignoreClick;
        this.mediaCursor.style.transform=`translate(${e.clientX-rect.left}px,${e.clientY-rect.top}px)`;
        this.mediaCursor.textContent=view?'View':'Drag';this.mediaCursor.classList.toggle('img',view);this.mediaCursor.classList.toggle('btn-h',blocked);this.mediaCursor.classList.add('on');
      };
      this.region.addEventListener('pointermove',updateCursor);this.region.addEventListener('pointerenter',updateCursor);
      this.region.addEventListener('pointerleave',()=>this.mediaCursor.classList.remove('on'));

      this.shadowRoot.querySelector('.prev').addEventListener('click',()=>this.move(-1));
      this.shadowRoot.querySelector('.next').addEventListener('click',()=>this.move(1));
      this.region.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.move(e.key==='ArrowLeft'?-1:1);}});
      this.viewport.addEventListener('click',e=>{
        const slide=e.target.closest('.slide'); if(!slide)return;
        if(this.ignoreClick){ e.preventDefault(); return; }
        const v=Number(slide.dataset.virtual);
        if(v!==this.cursor){e.preventDefault();this.move(v-this.cursor);return;}
        const item=this.filtered[mod(v,this.filtered.length)];
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        const event=new CustomEvent('cases:navigate',{detail:{item,card:slide.querySelector("a")},bubbles:true,composed:true,cancelable:true});
        if(!this.dispatchEvent(event))e.preventDefault();
      });
      this.viewport.addEventListener('pointerdown',e=>{if(e.button===0){this.start={x:e.clientX,y:e.clientY,id:e.pointerId};this.ignoreClick=false;}});
      this.viewport.addEventListener('pointermove',e=>{
        if(!this.start||this.start.id!==e.pointerId)return;
        if(Math.abs(e.clientX-this.start.x)>10&&Math.abs(e.clientX-this.start.x)>Math.abs(e.clientY-this.start.y)){
          this.ignoreClick=true; this.viewport.setPointerCapture(e.pointerId);
        }
      });
      this.viewport.addEventListener('pointerup',e=>{if(!this.start)return;const dx=e.clientX-this.start.x,dy=e.clientY-this.start.y;this.start=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){this.move(dx<0?1:-1);this.ignoreClick=true;setTimeout(()=>this.ignoreClick=false,0);}});
      this.viewport.addEventListener('pointercancel',()=>{this.start=null;});
      this.viewport.addEventListener('dragstart',e=>e.preventDefault());
      this.reset();
    }
    disconnectedCallback(){clearTimeout(this.cleanup);cancelAnimationFrame(this.frame);}
    reset() {
      clearTimeout(this.cleanup);cancelAnimationFrame(this.frame);
      this.filtered=[...this.items];
      this.cursor=0;this.slides.clear();this.viewport.replaceChildren();this.update(false);
    }
    create(v) {
      const item=this.filtered[mod(v,this.filtered.length)];
      // Same card renderer as Selected work. CSS below is injected from the same source.
      const renderer=customElements.get('gg-selected-work').prototype.card;
      const node=document.createElement('div');node.className='slide seed';node.dataset.virtual=v;
      node.innerHTML=renderer.call(null,{...item,id:`${item.id}-${v}`,featured:true,description:item.summary,image:item.image||placeholder,imageAlt:item.imageAlt||(!item.image?'Placeholder cinza com grade reservado ao render do case.':'')},'case');
      const link=node.querySelector('a');
      link.querySelector('.work-circle').outerHTML='<span class="case-cta">Ver case <span class="work-circle" aria-hidden="true"><svg class="work-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></span></span>';
      node.insertAdjacentHTML('beforeend','<span class="shade" aria-hidden="true"></span>');
      this.viewport.append(node);this.slides.set(v,node);return node;
    }
    layout(node,v) {
      const offset=v-this.cursor, distance=Math.abs(offset),active=distance===0;
      const scaleAt=d=>d===0?1:d===1?.85:d===2?.72:.6;
      let center=distance?(.5+scaleAt(distance)/2):0;
      for(let d=1;d<distance;d++)center+=scaleAt(d);
      node.style.setProperty('--slide-center',Math.sign(offset)*center);
      node.style.setProperty('--offset',offset);node.style.setProperty('--scale',scaleAt(distance));
      node.style.setProperty('--opacity',active?1:distance===1?.8:distance===2?.5:0);
      node.style.setProperty('--shade',active?0:distance===1?.22:.4);
      node.style.setProperty('--layer',active?10:Math.max(1,8-distance));
      node.classList.toggle('active',active);node.dataset.away=distance>=3;
      const link=node.querySelector('a');link.classList.toggle('is-active',active);link.tabIndex=active?0:-1;
      link.setAttribute('aria-label',`${this.filtered[mod(v,this.filtered.length)].title}${active?' — Ver case':' — Trazer para o centro'}`);
      node.inert=distance>=3;
      if(active)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
    }
    update(animate=true) {
      const count=this.filtered.length;
      this.region.hidden=!count;this.shadowRoot.querySelector('.empty').hidden=!!count;
      this.shadowRoot.querySelectorAll('.control').forEach(button=>button.hidden=count<=1);
      if(!count)return;
      // Unbounded virtual indices: cards travel linearly; offscreen copies are recycled.
      // Two items use one neighbour on either side, never a second level.
      const radius=count===1?0:count===2?1:3;
      for(let v=this.cursor-radius;v<=this.cursor+radius;v++){
        if(!this.slides.has(v))this.layout(this.create(v),v);
      }
      this.viewport.getBoundingClientRect();
      this.slides.forEach((node,v)=>{if(animate)node.classList.remove('seed');this.layout(node,v);});
      this.shadowRoot.querySelector('.position').textContent=`${String(mod(this.cursor,count)+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;
      clearTimeout(this.cleanup);
      this.cleanup=setTimeout(()=>{this.slides.forEach((node,v)=>{if(Math.abs(v-this.cursor)>radius){node.remove();this.slides.delete(v);}else node.classList.remove('seed');});},animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?540:0);
    }
    move(delta) {
      if(this.filtered.length<2)return;
      const focusWasCard=this.shadowRoot.activeElement?.classList.contains('work-card');
      // Seed incoming copies at their old positions before the shared translation.
      const radius=this.filtered.length===2?1:3;
      for(let v=this.cursor+delta-radius;v<=this.cursor+delta+radius;v++)if(!this.slides.has(v))this.layout(this.create(v),v);
      this.viewport.getBoundingClientRect();
      this.cursor+=delta;this.update();
      if(focusWasCard)this.slides.get(this.cursor).querySelector('a').focus({preventScroll:true});
    }
  }
  customElements.define('gg-cases-carousel',CasesCarousel);
})();
