/* Logo drawing / ink / slap / FLIP, adapted from proposals/home-loader-logo.
   No network simulation: progress only advances when real hero resources settle. */
(()=>{
 const root=document.getElementById('gg2');if(!root)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let active=null,lastHero=null,sessionSeen=false,sessionResolved=false,sessionResolve;
 const sessionReady=new Promise(r=>sessionResolve=r);
 try{sessionSeen=sessionStorage.getItem('gg:home-seen')==='1';sessionResolved=true;sessionResolve();}catch{}
 const eligible=()=>root.classList.contains('is-home')&&root.dataset.backgroundVariant==='blueprint-continuum';
 const cssEase=key=>getComputedStyle(root).getPropertyValue('--gg-ease-'+key).trim()||({soft:'cubic-bezier(.16,1,.3,1)',pop:'cubic-bezier(.22,1.28,.36,1)',route:'cubic-bezier(.65,0,.35,1)',out:'cubic-bezier(.55,0,.75,.2)'})[key];
 const frame=()=>new Promise(r=>requestAnimationFrame(r));
 const imageReady=async img=>{if(!img)throw Error('Hero resource missing');if(!img.complete)await new Promise((resolve,reject)=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',reject,{once:true});});if(!img.naturalWidth)throw Error('Hero resource failed');if(img.decode)await img.decode();};
 function start(hero){
  const header=root.querySelector('.header'),main=root.querySelector('#gg2-main'),slot=header?.querySelector('.logo svg.gg-logo');if(!slot||!main)return;
  const state={hero,animations:[],timers:new Set(),cancelled:false,handing:false,target:0,shown:0,phase:'opening',started:performance.now(),weights:{fonts:0,ascii:0,scene:0},errors:[]};active=state;
  const overlay=document.createElement('div');overlay.className='gg-home-loader';
  overlay.innerHTML='<span class="gg-sr" role="status" aria-live="polite">Loading</span><div class="gg-home-loader__mark"><div class="gg-home-loader__cad ann"><i></i><i></i><i></i><i></i></div><div class="gg-home-loader__dim ann" aria-hidden="true">W 1238 × H 852</div></div><div class="gg-home-loader__status ann" aria-hidden="true"><b>[ LOADING —</b><span>000</span><b>% ]</b></div><div class="gg-home-loader__bar ann"></div><button type="button" class="gg-home-loader__skip ann">PULAR ⏎</button>';
  const mark=overlay.querySelector('.gg-home-loader__mark'),svg=slot.cloneNode(true);svg.classList.remove('gg-logo');svg.setAttribute('aria-hidden','true');mark.append(svg);
  const originalViewBox=svg.getAttribute('viewBox');svg.setAttribute('viewBox','-595 -449 1238 852');
  const paths=[...svg.querySelectorAll('path')];if(paths.length!==6)return;
  const names=['body','ring','rillz','gs','eeks','dot'],parts={};paths.forEach((p,i)=>{p.removeAttribute('style');p.setAttribute('fill',i===0?'#0c2266':'#fff');p.classList.add('fx',names[i]);parts[names[i]]=p;});
  const ns='http://www.w3.org/2000/svg',art=document.createElementNS(ns,'g');art.setAttribute('transform','rotate(17) translate(-640,-516)');paths.forEach(p=>art.append(p));svg.append(art);const defs=document.createElementNS(ns,'defs');svg.prepend(defs);
  const unique='gg-home-'+Math.random().toString(36).slice(2),wipes=[];
  for(const name of ['rillz','eeks']){const clip=document.createElementNS(ns,'clipPath'),rect=document.createElementNS(ns,'rect');clip.id=unique+'-'+name;clip.setAttribute('clipPathUnits','userSpaceOnUse');clip.append(rect);defs.append(clip);parts[name].setAttribute('clip-path',`url(#${clip.id})`);wipes.push({part:parts[name],rect});}
  const trace=paths[0].cloneNode();trace.removeAttribute('fill');trace.setAttribute('class','gg-home-loader__trace');trace.setAttribute('pathLength','1');art.append(trace);
  const glint=document.createElementNS(ns,'path');glint.setAttribute('d','M0-46C4-10 10-4 46 0 10 4 4 10 0 46-4 10-10 4-46 0-10-4-4-10 0-46Z');glint.setAttribute('fill','#EFB941');glint.classList.add('fx');const glintGroup=document.createElementNS(ns,'g');glintGroup.append(glint);art.append(glintGroup);
  root.querySelector('.paper').append(overlay);state.overlay=overlay;
  const locked=[header,main,root.querySelector('gg-footer')].filter(Boolean).map(el=>({el,inert:el.inert}));locked.forEach(({el})=>el.inert=true);const busy=main.getAttribute('aria-busy');main.setAttribute('aria-busy','true');root.classList.add('gg-home-loading');
  const position=()=>{const v=globalThis.GG_UPLOAD_VIEWPORT,top=v?.top??scrollY,H=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hero-viewport'))||innerHeight;const paper=root.querySelector('.paper').getBoundingClientRect();overlay.style.setProperty('--gg-home-loader-top',(top-paper.top-scrollY)+'px');overlay.style.setProperty('--gg-home-loader-height',H+'px');};position();addEventListener('resize',position,{passive:true});state.position=position;
  const grid=root.querySelector('.blueprint-continuum-lines');
  const gridPaths=grid?[...grid.children]:[],gridSaved=gridPaths.map(p=>p.getAttribute('d'));
  const gridLines=[];
  // Split rectangles into edges as well, so distant rings do not draw before the center.
  gridSaved.forEach((d,i)=>{const tokens=(d||'').match(/[MLHVZ]|-?\d+(?:\.\d+)?/g)||[];let x=0,y=0,sx=0,sy=0;for(let j=0;j<tokens.length;){const command=tokens[j++];if(command==='M'){x=sx=+tokens[j++];y=sy=+tokens[j++];continue;}let nx=x,ny=y;if(command==='L'){nx=+tokens[j++];ny=+tokens[j++];}else if(command==='H')nx=+tokens[j++];else if(command==='V')ny=+tokens[j++];else if(command==='Z'){nx=sx;ny=sy;}else continue;const path=document.createElementNS(ns,'path');let a=[x,y],b=[nx,ny];if(Math.hypot(...[b[0]-innerWidth/2,b[1]-innerHeight/2])<Math.hypot(...[a[0]-innerWidth/2,a[1]-innerHeight/2]))[a,b]=[b,a];path.setAttribute('d',`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`);path.setAttribute('class',gridPaths[i].getAttribute('class')||'');path.setAttribute('pathLength','1');path.style.strokeDasharray='1';path.style.strokeDashoffset='1';grid.append(path);gridLines.push(path);x=nx;y=ny;}});

  gridPaths.forEach(p=>p.style.visibility='hidden');
  const restoreGrid=()=>{gridLines.forEach(p=>p.remove());gridPaths.forEach(p=>p.style.removeProperty('visibility'));};
  const announce=phase=>{state.phase=phase;overlay.dataset.phase=phase;};
  const sleep=ms=>new Promise(resolve=>{const id=setTimeout(()=>{state.timers.delete(id);resolve();},ms);state.timers.add(id);});
  const animate=(el,keyframes,duration,easing='soft',delay=0)=>{const a=el.animate(keyframes,{duration,delay,easing:easing==='linear'?'linear':cssEase(easing),fill:'both'});state.animations.push(a);return a.finished.catch(()=>{});};
  const unlock=()=>{locked.forEach(({el,inert})=>el.inert=inert);if(busy===null)main.removeAttribute('aria-busy');else main.setAttribute('aria-busy',busy);};
  const cleanup=()=>{state.cancelled=true;cancelAnimationFrame(state.raf);removeEventListener('resize',position);state.timers.forEach(clearTimeout);state.animations.forEach(a=>a.cancel());restoreGrid();if(state.title&&state.titleHTML)state.title.innerHTML=state.titleHTML;document.removeEventListener('keydown',key,true);motion.removeEventListener('change',skip);root.classList.remove('gg-home-loading','gg-home-flying');unlock();overlay.remove();if(active===state)active=null;};state.cleanup=cleanup;
  const remember=()=>{sessionSeen=true;try{sessionStorage.setItem('gg:home-seen','1');}catch{}if(parent!==window)parent.postMessage({type:'gg-home-loader-seen'},'*');};
  const revealReady=()=>{for(const p of paths)p.style.opacity=1;trace.style.opacity=0;wipes.forEach(w=>{const box=w.box||w.part.getBBox();w.rect.setAttribute('x',box.x-20);w.rect.setAttribute('y',box.y-60);w.rect.setAttribute('height',box.height+120);w.rect.setAttribute('width',box.width+40);});glint.style.opacity=0;};
  function heroIn(reduced){
   root.classList.remove('gg-home-loading');root.classList.add('gg-home-flying');unlock();
   const title=hero.querySelector('#gg-hero-title');state.title=title;state.titleHTML=title.innerHTML;const words=[...title.querySelectorAll('.hero-word')];
   // Group by rendered line, so responsive wrapping uses the same stagger as the reference.
   const rows=[];words.forEach(word=>{const top=Math.round(word.getBoundingClientRect().top);let row=rows.at(-1);if(!row||Math.abs(row.top-top)>3)rows.push(row={top,words:[]});row.words.push(word);});
   title.querySelectorAll('br').forEach(br=>br.remove());
   rows.forEach(({words,top},i)=>{const mask=document.createElement('span'),inner=document.createElement('span');mask.className='gg-home-loader-line';mask.style.height=((rows[i+1]?.top-top)||parseFloat(getComputedStyle(title).lineHeight))+'px';words[0].before(mask);words.forEach((word,j)=>{if(j)inner.append(' ');inner.append(word);});mask.append(inner);animate(inner,reduced?[{opacity:0},{opacity:1}]:[{transform:'translateY(110%) rotate(4deg)'},{transform:'none'}],reduced?400:1150,reduced?'linear':'soft',reduced?0:i*80).then(()=>{if(mask.isConnected)mask.replaceWith(...inner.childNodes);});});
   const others=[...header.children].filter(el=>!el.contains(slot)).concat([hero.querySelector('.hero-tag'),hero.querySelector('.hero-actions'),...[...hero.children].filter(el=>!el.matches('.hero-content,.hero-product'))]).filter(Boolean);
   others.forEach((el,i)=>animate(el,reduced?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],reduced?400:800,reduced?'linear':'soft',reduced?0:120+i*80));
  }

  async function handoff(reduced=false,short=false){if(state.handing||state.cancelled)return;state.handing=true;overlay.style.pointerEvents='none';cancelAnimationFrame(state.raf);revealReady();announce('handoff');overlay.querySelectorAll('.ann').forEach(el=>el.style.visibility='hidden');remember();
   if(reduced){heroIn(true);await animate(mark,[{opacity:1},{opacity:0}],400,'linear');}
   else{const a=mark.getBoundingClientRect(),b=slot.getBoundingClientRect();root.classList.add('gg-home-flying');animate(svg,[{filter:'drop-shadow(0 6px 10px rgba(0,0,0,.25))'},{filter:'none'}],650,'linear');mark.style.height=a.height+'px';svg.style.height='100%';svg.setAttribute('preserveAspectRatio','none');const flightStart=performance.now(),vb=originalViewBox.split(/\s+/).map(Number),from=[-595,-449,1238,852];const orient=()=>{if(state.cancelled)return;const x=Math.min(1,(performance.now()-flightStart)/650);let lo=0,hi=1,u=x;for(let i=0;i<12;i++){u=(lo+hi)/2;const px=3*(1-u)*(1-u)*u*.65+3*(1-u)*u*u*.35+u*u*u;if(px<x)lo=u;else hi=u;}const k=3*(1-u)*u*u+u*u*u;art.setAttribute('transform',`rotate(${17*(1-k)}) translate(${-640*(1-k)},${-516*(1-k)})`);svg.setAttribute('viewBox',from.map((v,i)=>v+(vb[i]-v)*k).join(' '));if(x<1)requestAnimationFrame(orient);};orient();const flight=animate(mark,[{transform:'translate(-50%,-50%)'},{transform:`translate(-50%,-50%) translate(${b.left-a.left}px,${b.top-a.top}px) scale(${b.width/a.width},${b.height/a.height})`}],650,'route');await sleep(560);if(state.cancelled)return;heroIn(false);await flight;}
   if(state.cancelled)return;mark.style.visibility='hidden';root.classList.remove('gg-home-flying');announce('complete');await sleep(reduced?0:1450);if(!state.cancelled)cleanup();
  }
  const skip=()=>{if(!state.handing){[...paths,trace,glint].forEach(el=>el.getAnimations().forEach(a=>a.cancel()));handoff(motion.matches);}};const key=e=>{if(['Escape',' ','Enter'].includes(e.key)&&!state.handing){e.preventDefault();e.stopPropagation();skip();}};document.addEventListener('keydown',key,true);overlay.addEventListener('click',skip);motion.addEventListener('change',skip,{once:true});
  // Font metrics and the two actual hero assets, weighted 20 / 50 / 30.
  const track=(promise,name,weight)=>Promise.resolve(promise).then(()=>{state.weights[name]=weight;state.target+=weight;},()=>{state.errors.push(name);});
  track(document.fonts?.ready||Promise.resolve(),'fonts',.2);track(imageReady(hero.querySelector('.hero-grillz__ascii')),'ascii',.5);
  // Home currently presents a pre-rendered 3D piece: decode plus a painted frame is its first-frame signal.
  track(imageReady(hero.querySelector('.hero-grillz__piece')).then(frame).then(frame),'scene',.3);
  async function ink(duration){const k=duration/760;announce('ink');animate(parts.body,[{opacity:0},{opacity:1}],220*k,'linear');animate(trace,[{stroke:'#EFB941',opacity:1},{stroke:'#fff',opacity:0}],300*k,'linear',80*k);animate(parts.ring,[{opacity:0},{opacity:1}],260*k,'linear',100*k);animate(parts.gs,[{opacity:0,transform:'scale(.55) rotate(-8deg)'},{opacity:1,transform:'none'}],320*k,'pop',160*k);
   wipes.forEach(({part,rect,box},i)=>{part.style.opacity=1;const t=performance.now(),delay=(240+i*80)*k,du=380*k;const paint=()=>{if(state.cancelled||state.handing)return;const f=Math.max(0,Math.min(1,(performance.now()-t-delay)/du));rect.setAttribute('width',(box.width+40)*(1-Math.pow(1-f,3)));if(f<1)requestAnimationFrame(paint);};paint();});
   animate(parts.dot,[{opacity:0,transform:'translateY(-220px)'},{opacity:1,transform:'translateY(0)',offset:.6},{transform:'translateY(-26px)',offset:.8},{opacity:1,transform:'none'}],360*k,'out',560*k);animate(glint,[{opacity:0,transform:'scale(0) rotate(0)'},{opacity:1,transform:'scale(1) rotate(45deg)',offset:.4},{opacity:0,transform:'scale(.2) rotate(90deg)'}],420*k,'soft',820*k);await sleep(duration);
  }
  function decode(){const el=overlay.querySelector('.gg-home-loader__status span'),glyphs='0123456789#%/\\';let n=0;const tick=()=>{if(state.cancelled||state.handing)return;el.textContent=++n>8?'100':Array.from({length:3},()=>glyphs[Math.random()*glyphs.length|0]).join('');if(n<=8)sleep(42).then(tick);};sleep(42).then(tick);}
  async function play(){await frame();if(state.cancelled||state.handing)return;wipes.forEach(w=>{w.box=w.part.getBBox();w.rect.setAttribute('x',w.box.x-20);w.rect.setAttribute('y',w.box.y-60);w.rect.setAttribute('height',w.box.height+120);w.rect.setAttribute('width','0');});const dot=parts.dot.getBBox();glintGroup.setAttribute('transform',`translate(${dot.x+dot.width*.75},${dot.y+dot.height*.15}) scale(2)`);
   await Promise.race([sessionReady,sleep(150)]);if(state.cancelled||state.handing)return;state.short=sessionSeen;overlay.dataset.visit=sessionSeen?'return':'first';
   if(motion.matches){restoreGrid();revealReady();return handoff(true);}
   if(sessionSeen)restoreGrid();else gridLines.forEach(path=>{const b=path.getBBox(),W=innerWidth,H=innerHeight,d=Math.hypot(b.x+b.width/2-W/2,b.y+b.height/2-H/2)/Math.hypot(W/2,H/2);animate(path,[{strokeDashoffset:1},{strokeDashoffset:0}],700,'soft',Math.round(d*380));});
   if(!sessionSeen){animate(overlay.querySelector('.gg-home-loader__cad'),[{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],450);animate(overlay.querySelector('.gg-home-loader__dim'),[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],450,'soft',120);await sleep(300);if(state.cancelled||state.handing)return;announce('trace');
    await new Promise(resolve=>{const start=performance.now();let last=start;const tick=now=>{if(state.cancelled||state.handing)return resolve();const elapsed=now-start,dt=now-last;last=now;const capped=Math.min(state.target,elapsed/1100);state.shown=Math.max(state.shown,state.shown+(capped-state.shown)*(1-Math.exp(-dt/100)));trace.style.strokeDashoffset=1-state.shown;overlay.querySelector('.gg-home-loader__status span').textContent=String(Math.round(state.shown*100)).padStart(3,'0');overlay.querySelector('.gg-home-loader__bar').style.width=state.shown*100+'%';if((elapsed>=1100&&state.shown>=.999)||elapsed>=4000){if(state.target>=.999){trace.style.strokeDashoffset=0;overlay.querySelector('.gg-home-loader__status span').textContent='100';}return resolve();}state.raf=requestAnimationFrame(tick);};state.raf=requestAnimationFrame(tick);});
   }else overlay.querySelectorAll('.ann').forEach(el=>el.style.visibility='hidden');
   if(!sessionSeen)decode();
   if(state.cancelled||state.handing)return;await ink(sessionSeen?150:760);if(state.cancelled||state.handing)return;announce('slap');overlay.querySelectorAll('.ann').forEach(el=>animate(el,[{opacity:1},{opacity:0}],sessionSeen?100:220,'linear'));animate(svg,[{transform:'scale(1.06) rotate(-3deg)',filter:'drop-shadow(0 18px 24px rgba(0,0,0,.45))'},{transform:'none',filter:'drop-shadow(0 6px 10px rgba(0,0,0,.25))'}],sessionSeen?100:260,'pop');await sleep(sessionSeen?100:300);if(!state.cancelled&&!state.handing)await handoff(false,sessionSeen);
  }
  play().catch(()=>{if(!state.cancelled)handoff(true);});
 }
 addEventListener('message',e=>{if(e.source!==parent)return;if(e.data?.type==='gg-viewport')active?.position();if(e.data?.type==='gg-home-loader-session'){sessionSeen=!!e.data.seen;sessionResolved=true;sessionResolve();}});
 if(!sessionResolved&&parent!==window)parent.postMessage({type:'gg-home-loader-session-request'},'*');
 function sync(){const hero=eligible()?root.querySelector('.home-hero'):null;if(active&&(!hero||active.hero!==hero))active.cleanup();if(hero&&hero!==lastHero){lastHero=hero;start(hero);}if(!hero)lastHero=null;}
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class','data-background-variant'],childList:true,subtree:true});sync();
})();
