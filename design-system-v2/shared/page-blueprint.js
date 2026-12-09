/* White Continuum grid for Works and About only. Each instance follows its own
   section, including About's pinned gallery and the sandbox's forwarded viewport. */
(() => {
  class GGPageBlueprint extends HTMLElement {
    connectedCallback() {
      this.setAttribute('aria-hidden', 'true');
      this.innerHTML = '<svg class="page-blueprint-lines"><path class="l"></path><path class="s"></path></svg><svg class="page-blueprint-focus"><path></path></svg>';
      this.root = this.closest('#gg2');
      this.lines = this.querySelector('.l');
      this.strong = this.querySelector('.s');
      this.focus = this.querySelector('.page-blueprint-focus');
      this.svgs = [...this.querySelectorAll('svg')];
      this.pointer = {x:0, y:0, tx:0, ty:0};
      this.viewport = {top:scrollY, height:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hero-viewport')) || innerHeight};
      this.reduced = matchMedia('(prefers-reduced-motion:reduce)');
      this.fine = matchMedia('(hover:hover) and (pointer:fine) and (min-width:701px)');
      this.abort = new AbortController();
      const options = {signal:this.abort.signal, passive:true};
      this.request = this.request.bind(this);
      this.resize = new ResizeObserver(this.request);
      this.resize.observe(this.parentElement);
      this.theme = new MutationObserver(() => { this.reset(); this.request(); });
      this.theme.observe(this.root, {attributes:true, attributeFilter:['data-background-variant']});
      addEventListener('message', event => {
        const data = event.data;
        if (event.source !== parent || data?.type !== 'gg-viewport') return;
        if (!Number.isFinite(data.height) || data.height <= 0 || data.height >= 10000 || !Number.isFinite(data.visibleTop)) return;
        this.viewport = {top:Math.max(0,data.visibleTop), height:data.height};
        this.request();
      }, options);
      addEventListener('scroll', this.request, options);
      addEventListener('resize', this.request, options);
      this.parentElement.addEventListener('pointermove', event => {
        if (!this.interactive() || event.pointerType === 'touch') return;
        const rect = this.svgs[0].getBoundingClientRect();
        const x = event.clientX - rect.left, y = event.clientY - rect.top;
        this.pointer.tx = (Math.max(0,Math.min(1,x/this.width))*2-1)*48;
        this.pointer.ty = (Math.max(0,Math.min(1,y/this.height))*2-1)*32;
        this.focus.style.setProperty('--pointer-x',x+'px');
        this.focus.style.setProperty('--pointer-y',y+'px');
        this.focus.classList.add('is-tracking');
        this.request();
      }, options);
      this.parentElement.addEventListener('pointerleave', () => this.reset(), options);
      addEventListener('blur', () => this.reset(), options);
      this.reduced.addEventListener('change', () => {this.reset();this.request();}, options);
      this.fine.addEventListener('change', () => {this.reset();this.request();}, options);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {cancelAnimationFrame(this.raf);this.raf=0;this.reset();}
        else this.request();
      }, options);
      this.request();
    }
    enabled() { return this.root.dataset.backgroundVariant === 'blueprint-continuum'; }
    interactive() { return this.enabled() && this.fine.matches && !this.reduced.matches && !document.hidden; }
    reset() {
      this.pointer.tx=0;this.pointer.ty=0;
      this.focus.classList.remove('is-tracking');
      if (!this.interactive()) {this.pointer.x=0;this.pointer.y=0;}
      this.request();
    }
    request() {
      if (!this.raf && this.isConnected && !document.hidden) this.raf=requestAnimationFrame(now => {this.raf=0;this.draw(now);});
    }
    draw(now) {
      if (!this.enabled()) return;
      this.width=this.clientWidth;
      this.height=Math.min(this.clientHeight, this.viewport.height);
      if (this.width<=0 || this.height<=0) return;
      const rect=this.getBoundingClientRect();
      const top=(parent===window?scrollY:this.viewport.top)-(rect.top+scrollY);
      const offset=Math.max(0,Math.min(this.clientHeight-this.height,top));
      this.svgs.forEach(svg => {
        svg.setAttribute('viewBox',`0 0 ${this.width} ${this.height}`);
        svg.style.height=this.height+'px';
        svg.style.transform=`translateY(${offset}px)`;
      });
      const k=1-Math.exp(-Math.min(now-(this.last||now-16.7),64)/110);this.last=now;
      this.pointer.x+=(this.pointer.tx-this.pointer.x)*k;
      this.pointer.y+=(this.pointer.ty-this.pointer.y)*k;
      const active=this.interactive(), w=this.width,h=this.height,cw=w/(w<700?6:12);
      const vx=w*.5+(active?this.pointer.x:0),vy=h*.5+(active?this.pointer.y:0);
      // Same back wall, perspective rings and CAD crosses as the home Continuum.
      const scale=this.reduced.matches?1:.5;
      const point=(x,y,s)=>[vx+(x-vx)*s,vy+(y-vy)*s];
      const n=v=>v.toFixed(1);
      let lines='',strong='';
      const line=(a,b,bold=false)=>{
        const d=`M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
        if(bold)strong+=d;else lines+=d;
      };
      const xs=[],ys=[];
      for(let x=vx%cw;x<=w+.5;x+=cw)xs.push(x);
      for(let y=vy%cw;y<=h+.5;y+=cw)ys.push(y);
      xs.forEach(x=>line(point(x,0,scale),point(x,h,scale),Math.abs(x-vx)<1));
      ys.forEach(y=>line(point(0,y,scale),point(w,y,scale)));
      xs.forEach(x=>ys.forEach(y=>{
        if(Math.round((x-vx)/cw)%2 || Math.round((y-vy)/cw)%2)return;
        const [px,py]=point(x,y,scale);
        strong+=`M${n(px-5)} ${n(py)}H${n(px+5)}M${n(px)} ${n(py-5)}V${n(py+5)}`;
      }));
      if(scale<1){
        for(let ring=0;ring<=6;ring++){
          const s=scale*(1+ring*.16),a=point(0,0,s),b=point(w,h,s);
          lines+=`M${n(a[0])} ${n(a[1])}H${n(b[0])}V${n(b[1])}H${n(a[0])}Z`;
        }
        xs.forEach(x=>{line(point(x,0,scale),point(x,0,6));line(point(x,h,scale),point(x,h,6));});
        ys.forEach(y=>{line(point(0,y,scale),point(0,y,6));line(point(w,y,scale),point(w,y,6));});
        [[0,0],[w,0],[0,h],[w,h]].forEach(([x,y])=>line(point(x,y,scale),point(x,y,6),true));
      }
      this.lines.setAttribute('d',lines);
      this.strong.setAttribute('d',strong);
      this.focus.firstElementChild.setAttribute('d',lines+strong);
      if(active && Math.abs(this.pointer.tx-this.pointer.x)+Math.abs(this.pointer.ty-this.pointer.y)>.05)this.request();
    }
    disconnectedCallback() {
      this.abort.abort();this.resize.disconnect();this.theme.disconnect();
      cancelAnimationFrame(this.raf);this.raf=0;
    }
  }
  customElements.define('gg-page-blueprint',GGPageBlueprint);
})();
