/* Shared directional tab indicator; renderers and selection remain owned by the layout. */
(()=>{
 const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 function capture(list){const tab=list?.querySelector('[role="tab"][aria-selected="true"]');if(!tab)return null;const r=list.getBoundingClientRect(),t=tab.getBoundingClientRect();return {left:t.left-r.left+list.scrollLeft,width:t.width,id:tab.id};}
 function play(list,from){const to=capture(list);if(!list||!from||!to||from.id===to.id||reduced())return;
 list._ggTabMotion?.cancel();list.querySelectorAll('.gg-tabs-motion-indicator').forEach(e=>e.remove());list.classList.add('gg-tabs-in-motion');
 const indicator=document.createElement('span');indicator.className='gg-tabs-motion-indicator';indicator.setAttribute('aria-hidden','true');Object.assign(indicator.style,{position:'absolute',pointerEvents:'none',height:'2px',bottom:'0',background:'var(--ink,#0c2266)',borderRadius:'2px 2px 0 0',left:to.left+'px',width:to.width+'px'});list.append(indicator);
 const stretch={left:Math.min(from.left,to.left)+'px',width:(Math.max(from.left+from.width,to.left+to.width)-Math.min(from.left,to.left))+'px',offset:.48};
 const animation=indicator.animate([{left:from.left+'px',width:from.width+'px'},stretch,{left:to.left+'px',width:to.width+'px'}],{duration:440,easing:'cubic-bezier(.22,1,.36,1)'});list._ggTabMotion=animation;
 const cleanup=()=>{indicator.remove();if(list._ggTabMotion===animation){list.classList.remove('gg-tabs-in-motion');list._ggTabMotion=null;}};animation.finished.then(cleanup,cleanup);
 }
 globalThis.GGTabMotion={capture,play};
 const style=document.createElement('style');style.textContent='.batch-tabs,.project-drawer-tabs{position:relative}.batch-tabs [role=tab],.project-drawer-tabs [role=tab]{position:relative}.batch-tabs [role=tab][aria-selected=true],.project-drawer-tabs [role=tab][aria-selected=true]{border-bottom-color:transparent!important;box-shadow:none!important;font-weight:700!important}.batch-tabs [role=tab][aria-selected=true]::after,.project-drawer-tabs [role=tab][aria-selected=true]::after{content:"";position:absolute;pointer-events:none;left:0;right:0;bottom:0;height:2px;background:var(--ink,#0c2266);border-radius:2px 2px 0 0;}.batch-tabs [role=tab][aria-selected=true]::after{bottom:-2px}.gg-tabs-in-motion [role=tab][aria-selected=true]::after{opacity:0}';document.head.append(style);
})();
