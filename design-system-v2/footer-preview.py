"""Preview the actual built layout at its footer; never recreate footer markup or CSS."""
from pathlib import Path
import re, html, subprocess
ROOT=Path(__file__).resolve().parent.parent
OUT=Path(__file__).resolve().parent
# Always compile the latest layout and shared DS assets before taking specimens.
subprocess.run(['node',str(ROOT/'scripts/build.mjs')],cwd=ROOT,check=True)
shell=(ROOT/'dist/index.html').read_text()
match=re.search(r'\bsrcdoc="([\s\S]*?)"',shell)
if not match: raise RuntimeError('Built layout srcdoc not found')
frame=html.unescape(match[1])
layout_frame=frame
# A specimen-only bridge sets local demo state inside the original closure.
# It is inserted into the generated preview, never into src/frame.html or dist.
_buybar_hook="""
if(document.querySelector('[data-buybar-preview]'))root.addEventListener('cta-bar:preview',event=>{
 if(event.detail.scenario==='industry'){
 s.page='industry';s.industryStep=1;s.industryPath='idea';s.industryDescribeMode='list';
 s.batch={items:[],number:1,nextItemNumber:1};addBatchItem({clientName:'Demo project',status:'needs-review'});
 if(new URLSearchParams(location.search).get('view')==='cards')addBatchItem({clientName:'Reviewed project',status:'reviewed'});
 s.industryPriceCollapsed=!event.detail.expanded;render();
 }else{resetArtisanBuild();s.page='artisan';s.step=1;s.customerName='Demo project';s.configStep='review';render();}
});
if(document.querySelector('[data-buybar-preview]'))root.addEventListener('layout-card:preview',()=>{s.page='industry';s.industryStep=0;render();});
if(document.querySelector('[data-buybar-preview]'))root.addEventListener('feedback-result:preview',()=>{s.page='industry';s.industryStep=1;s.industryPath='idea';s.industryDescribeMode='list';s.batch={items:[],number:1,nextItemNumber:1};addBatchItem({clientName:'Reviewed project',status:'reviewed'});s.batchTab='A revisar';render();});
"""
frame=frame.replace("try{localStorage.setItem('gg_batch_sequence',String(industryBatchSequence));}","try{if(!document.querySelector('[data-buybar-preview]'))localStorage.setItem('gg_batch_sequence',String(industryBatchSequence));}")
frame=frame.replace("root.addEventListener('footer:navigate'",_buybar_hook+"root.addEventListener('footer:navigate'",1)

# Keep every original stylesheet, component, locale controller and page background.
# The only addition chooses the specimen route and positions the viewport at the footer.
helper=r'''
<script data-footer-specimen>
(()=>{
 const route=new URLSearchParams(location.search).get('route')||'home';
 const root=document.getElementById('gg2');
 if(route==='case')root.dispatchEvent(new CustomEvent('case-study:navigate',{bubbles:true,detail:{id:'case-1'}}));
 else if(route==='course'||route==='ipad')root.dispatchEvent(new CustomEvent('academy:navigate',{bubbles:true,detail:{slug:route==='ipad'?'ipad-course':'ultimate-cad-grillz-course'}}));
 else if(!(new URLSearchParams(location.search).get('view')==='buybar'&&['artisan','industry'].includes(route)))root.dispatchEvent(new CustomEvent('footer:navigate',{bubbles:true,detail:{route}}));
 globalThis.GG_I18N?.setLanguage('en',false);



 // Fixed CTA bar: use the original renderer, styles, data and expansion handler.
 if(new URLSearchParams(location.search).get('view')==='buybar'){
  const params=new URLSearchParams(location.search),course=route==='course',configExpanded=route==='artisan'&&params.get('expanded')==='1';
  if(!course)root.dispatchEvent(new CustomEvent('cta-bar:preview',{detail:{expanded:params.get('expanded')==='1',scenario:route}}));
  const style=document.createElement('style');style.dataset.buybarCrop='';
  style.textContent='#gg2 *{visibility:hidden!important}#gg2 [data-cta-bar-preview],#gg2 [data-cta-bar-preview] *{visibility:visible!important}.gg-cad-cursor{display:none!important}#gg2#gg2#gg2#gg2 [data-cta-bar-ancestor]{transform:none!important;translate:none!important;filter:none!important;perspective:none!important;contain:none!important;will-change:auto!important;clip-path:none!important;transition:none!important;animation:none!important}#gg2 .artisan-dock .artisan-chip{position:fixed!important;top:24px!important;left:50%!important;transform:translateX(-50%)!important;width:min(420px,calc(100% - 32px))!important;box-sizing:border-box!important;z-index:999!important}#gg2 .artisan-price-panel.order-summary-pill{position:fixed!important;top:24px!important;bottom:auto!important;z-index:999!important}';
  if(configExpanded)style.textContent+='#gg2#gg2#gg2#gg2 .artisan-dock .artisan-step-panel{position:fixed!important;top:24px!important;bottom:auto!important;left:50%!important;transform:translateX(-50%)!important;width:min(420px,calc(100% - 32px))!important;max-height:calc(100svh - 48px)!important;box-sizing:border-box!important;z-index:999!important;overflow:auto!important}#gg2#gg2#gg2#gg2 .artisan-dock .artisan-chip{position:static!important;top:auto!important;left:auto!important;transform:none!important;width:100%!important}';
  document.head.append(style);
  let raf=0,lastHeight=0,target=null;
  const sync=()=>{raf=0;const host=course?root.querySelector('gg-course-page'):root;
   const bar=course?host?.shadowRoot?.querySelector('#buybar'):root.querySelector(route==='industry'?'.order-summary-pill':configExpanded?'.artisan-dock .artisan-step-panel':'.artisan-dock .artisan-chip');if(!bar)return;
   if(target!==bar){target=bar;bar.setAttribute('data-cta-bar-preview','');if(!course){let ancestor=bar.parentElement;while(ancestor&&ancestor!==root){ancestor.setAttribute('data-cta-bar-ancestor','');ancestor=ancestor.parentElement;}}
    if(course){const local=document.createElement('style');local.textContent=':host *{visibility:hidden!important}#buybar,#buybar *{visibility:visible!important}#buybar{position:fixed!important;top:24px!important;bottom:auto!important;transform:translateX(-50%)!important;visibility:visible!important;pointer-events:auto!important}';host.shadowRoot.append(local);}
    new ResizeObserver(schedule).observe(bar);
   }
   if(course){const hero=host.shadowRoot.querySelector('#hero');const top=Math.max(0,hero.getBoundingClientRect().bottom+scrollY+100);if(Math.abs(scrollY-top)>1)scrollTo(0,top);dispatchEvent(new MessageEvent('message',{source:parent,data:{type:'gg-viewport',height:innerHeight,visibleTop:top,visibleBottom:top+innerHeight}}));bar.classList.add('on');bar.inert=false;bar.setAttribute('aria-hidden','false');}
   else scrollTo(0,0);
   const expanded=configExpanded||(route==='industry'&&!bar.classList.contains('is-collapsed'));const height=expanded?640:Math.ceil(bar.getBoundingClientRect().height+48);
   if(height!==lastHeight){lastHeight=height;parent.postMessage({type:'gg-buybar-size',height:Math.max(150,height)},'*');}
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};
  new ResizeObserver(schedule).observe(root);addEventListener('resize',schedule);addEventListener('load',schedule);document.fonts.ready.then(schedule);
  root.addEventListener('click',event=>{if(event.target.closest('[data-price-toggle],[data-industry-price-toggle]'))schedule();});schedule();return;
 }

 // FAQ preview uses the original layout controller and reports expanded height.
 if(new URLSearchParams(location.search).get('view')==='accordion'){
  let raf=0,lastHeight=0,observed=null;
  const sync=()=>{raf=0;const faq=(route==='course'||route==='ipad')?root.querySelector('gg-course-page')?.shadowRoot?.querySelector('#mods'):root.querySelector('.svc-faq .gg-accordion');if(!faq)return;
   if(route==='course'||route==='ipad'){
    const course=root.querySelector('gg-course-page');
    if(!course.dataset.accordionSpecimen){
     course.dataset.accordionSpecimen='';const style=document.createElement('style');style.dataset.accordionSpecimen='';
     style.textContent='#buybar{display:none!important}.plan>aside{display:none!important}.plan{grid-template-columns:minmax(0,1fr)!important;max-width:900px!important;margin-inline:auto!important;padding-block:24px!important}.mod.fd{opacity:1!important;transform:none!important;transition-delay:0ms!important}';
     course.shadowRoot.append(style);
    }
    faq.querySelectorAll('.fd,.ln,.clip').forEach(el=>el.classList.add('in'));
   }
   if(observed!==faq){observed=faq;new ResizeObserver(schedule).observe(faq);}
   const top=Math.max(0,faq.getBoundingClientRect().top+scrollY-16);if(Math.abs(scrollY-top)>1)scrollTo(0,top);
   dispatchEvent(new MessageEvent('message',{source:parent,data:{type:'gg-viewport',height:innerHeight,visibleTop:top,visibleBottom:top+innerHeight}}));
   const height=Math.ceil(faq.getBoundingClientRect().height+32);
   if(height!==lastHeight){lastHeight=height;parent.postMessage({type:'gg-accordion-size',height},'*');}
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};new ResizeObserver(schedule).observe(root);addEventListener('load',schedule);document.fonts.ready.then(schedule);schedule();return;
 }
 // Card documentation crops original page content without duplicating its renderer.
 if(new URLSearchParams(location.search).get('view')==='cards'){
  const kind=new URLSearchParams(location.search).get('kind');
  if(kind==='feedback')root.dispatchEvent(new CustomEvent('feedback-result:preview'));
  if(kind==='choice')root.dispatchEvent(new CustomEvent('layout-card:preview'));
  if(kind==='project')root.dispatchEvent(new CustomEvent('cta-bar:preview',{detail:{scenario:'industry',expanded:false}}));
  const hide=document.createElement('style');hide.textContent='.header,.industry-pricebar,.order-summary-pill,.artisan-dock,.gg-cad-cursor{visibility:hidden!important}';document.head.append(hide);
  let raf=0,lastHeight=0;
  const sync=()=>{raf=0;const host=kind==='course'?root.querySelector('gg-academy-page'):root;
   const scope=host?.shadowRoot||host;
   const target=scope?.querySelector(kind==='course'?'#courseGrid':kind==='project'?'.batch-card-grid':kind==='feedback'?'.batch-empty':'.custom-paths');if(!target)return;
   if(!target.dataset.cardDocObserved){target.dataset.cardDocObserved='';new ResizeObserver(schedule).observe(target);}
   target.querySelectorAll('.fd,.ln,.clip').forEach(el=>el.classList.add('in'));
   const top=Math.max(0,target.getBoundingClientRect().top+scrollY-20);if(Math.abs(scrollY-top)>1)scrollTo(0,top);
   dispatchEvent(new MessageEvent('message',{source:parent,data:{type:'gg-viewport',height:innerHeight,visibleTop:top,visibleBottom:top+innerHeight}}));
   const height=Math.ceil(target.getBoundingClientRect().height+40);if(height!==lastHeight){lastHeight=height;parent.postMessage({type:'gg-layout-card-size',height},location.origin);}
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};
  new ResizeObserver(schedule).observe(root);addEventListener('load',schedule);addEventListener('resize',schedule);document.fonts.ready.then(schedule);schedule();return;
 }

 // Work card specimens retain real components, assets, hover and navigation.
 if(new URLSearchParams(location.search).get('view')==='work-card'){
  let raf=0,lastHeight=0;
  const sync=()=>{raf=0;const host=route==='works'?root.querySelector('gg-cases-carousel'):route==='about'?root.querySelector('gg-about-gallery'):root.querySelector('gg-selected-work');if(!host)return;
   const target=route==='works'?host.shadowRoot?.querySelector('.carousel'):route==='about'?host.querySelector('.ag-view'):host.shadowRoot?.querySelector('.work-card');
   if(!target)return;const top=Math.max(0,target.getBoundingClientRect().top+scrollY-20);if(Math.abs(scrollY-top)>1)scrollTo(0,top);
   if(route!=='about'){
    const elements=route==='works'?[target]:[...host.shadowRoot.querySelectorAll('.work-card,.section-description,.all-work-button')];
    const bottom=Math.max(...elements.map(el=>el.getBoundingClientRect().bottom+scrollY));
    const height=Math.ceil(bottom-top+20);
    if(height>0&&height!==lastHeight){lastHeight=height;parent.postMessage({type:'gg-work-card-size',height},'*');}
   }
   dispatchEvent(new MessageEvent('message',{data:{type:'gg-viewport',height:innerHeight,visibleTop:top,visibleBottom:top+innerHeight}}));
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};new ResizeObserver(schedule).observe(root);addEventListener('load',schedule);document.fonts.ready.then(schedule);schedule();return;
 }
 // Navigation specimens keep the real header and its own current-page controller.
 if(new URLSearchParams(location.search).get('view')==='header'){
  const position=()=>{const header=root.querySelector('.header');if(header)scrollTo(0,header.getBoundingClientRect().top+scrollY);};
  new ResizeObserver(position).observe(root);addEventListener('resize',position);addEventListener('load',position);document.fonts.ready.then(position);position();return;
 }
 // Background specimens expose the existing painted layer, without copying its styles.
 if(new URLSearchParams(location.search).get('view')==='background'){
  const kind=new URLSearchParams(location.search).get('kind')||'blueprint';
  const style=document.createElement('style');style.dataset.backgroundSpecimen='';
  style.textContent='html{overflow:hidden!important}#gg2 *{visibility:hidden!important}#gg2 [data-background-sample],#gg2 [data-background-ancestor],#gg2 [data-background-reveal] *{visibility:visible!important}.gg-cad-cursor{display:none!important}';
  document.head.append(style);
  let host=null,raf=0;
  const sync=()=>{raf=0;
   const next=kind==='blueprint'?root.querySelector('.blueprint-continuum-background'):kind==='mesh'?root.querySelector('#gg2-main > .section:not(.closing-banner)'):kind==='navy'?root.querySelector('.gg-footer'):root.querySelector('.paper');
   if(!next)return;
   if(next!==host){host=next;host.setAttribute('data-background-sample','');if(kind==='blueprint')host.setAttribute('data-background-reveal','');let n=host.parentElement;while(n&&n!==root){n.setAttribute('data-background-ancestor','');n=n.parentElement;}}
   let top=host.getBoundingClientRect().top+scrollY;
   if(kind==='navy')top+=root.querySelector('.gg-footer-band')?.offsetHeight||0;
   if(kind==='blueprint')top=0;
   scrollTo(0,Math.max(0,top));document.documentElement.dataset.backgroundSpecimen=kind;
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};
  new ResizeObserver(schedule).observe(root);addEventListener('resize',schedule);addEventListener('load',schedule);document.fonts.ready.then(schedule);schedule();return;
 }
 let raf=0,ready=false,lastHeight=0;
 const sync=()=>{raf=0;const footer=root.querySelector('.gg-footer');if(!footer)return;
  const band=footer.querySelector('.gg-footer-band');if(!band)return;
  const top=Math.max(0,band.getBoundingClientRect().top+scrollY-64),h=Math.ceil(footer.getBoundingClientRect().bottom+scrollY-top);
  if(!h)return;scrollTo(0,top);
  if(h!==lastHeight){lastHeight=h;parent.postMessage({type:'gg-footer-specimen-size',route,height:h},'*');}
  // Original animation visibility contract used by srcdoc previews.
  dispatchEvent(new MessageEvent('message',{data:{type:'gg-viewport',height:innerHeight,visibleTop:top,visibleBottom:top+innerHeight}}));
  ready=true;document.documentElement.dataset.footerSpecimen=route;
 };
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};
 new ResizeObserver(schedule).observe(root);
 addEventListener('resize',schedule);
 document.fonts.ready.then(schedule);addEventListener('load',schedule);
 // The original shell uses these messages for page scrolling; the specimen stays at the footer.
 addEventListener('message',e=>{if(e.data?.type==='gg-footer-specimen-refresh')schedule()});
 schedule();
})();
</script>
'''
frame=frame.replace('</head>','<style data-footer-crop>html{overflow:hidden!important}</style><script>if(new URLSearchParams(location.search).get("view")==="buybar"||new URLSearchParams(location.search).get("view")==="cards")document.currentScript.setAttribute("data-buybar-preview","");</script></head>').replace('</body>',helper+'</body>')
(OUT/'previews').mkdir(exist_ok=True)
(OUT/'previews/footer-layout.html').write_text(frame)
# Previous specimen URLs now resolve to the same original renderer.
for route in ['home','works','about','contact','academy','course','ipad','case','b2b']:
 (OUT/'previews'/f'footer-{route}.html').write_text(f'<!doctype html><meta charset="utf-8"><script>location.replace("footer-layout.html?route={route}")</script>')

# Big Numbers uses the same complete layout to preserve its actual blueprint backdrop.
stats_helper=r"""<script>
(()=>{const root=document.getElementById('gg2');let raf=0,last=0;
 const sync=()=>{raf=0;const band=root.querySelector('.gg-stats-continuum');if(!band)return;const r=band.getBoundingClientRect(),top=Math.max(0,r.top+scrollY-12),h=Math.ceil(r.height+24);scrollTo(0,top);if(h!==last){last=h;parent.postMessage({type:'gg-big-numbers-size',height:h},'*');}};
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};new ResizeObserver(schedule).observe(root);addEventListener('resize',schedule);addEventListener('load',schedule);document.fonts.ready.then(()=>{schedule();globalThis.GG_BIG_NUMBERS.init(root,{immediate:true});});schedule();})();
</script>"""
(OUT/'previews/big-numbers.html').write_text(layout_frame.replace('</head>','<style>html{overflow:hidden!important}</style></head>').replace('</body>',stats_helper+'</body>'))

# Keep isolated spacing crops aligned with the latest layout preview.
subprocess.run(["node",str(ROOT/"scripts/build-spacing-preview.mjs")],cwd=ROOT,check=True)
