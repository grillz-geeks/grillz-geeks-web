/* Shared non-blocking notifications. Persistent by default; never move focus on open. */
(()=>{
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const symbols={info:'<path d="M12 11v6M12 7h.01"/>',success:'<path d="m7 12 3 3 7-7"/>',warning:'<path d="M12 7v6M12 17h.01"/>',error:'<path d="m8 8 8 8m0-8-8 8"/>'};
 function render(c={}){const tone=symbols[c.tone]?c.tone:'info';return `<div class="gg-notice" data-toast-tone="${tone}" data-toast-surface="${c.surface==='dark'?'dark':'light'}"><span class="gg-notice__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/>${symbols[tone]}</svg></span><div class="gg-notice__copy">${c.title?`<strong>${esc(c.title)}</strong>`:''}<p>${esc(c.message)}</p>${c.action?`<button type="button" class="gg-notice__action" data-toast-action>${esc(c.action)}</button>`:''}</div><button type="button" class="gg-notice__close" data-toast-close aria-label="${esc(c.closeLabel||'Fechar notificação')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>`;}
 const mounted=new WeakMap();
 function mount(host,c={}){mounted.get(host)?.close();host.hidden=false;host.innerHTML=render(c);host.setAttribute('role',c.urgent?'alert':'status');host.setAttribute('aria-live',c.urgent?'assertive':'polite');host.setAttribute('aria-atomic','true');let timer,start,remaining=c.action?0:Math.max(0,Number(c.duration)||0);const dismiss=host.querySelector('[data-toast-close]');
  function close(){clearTimeout(timer);const focused=host.contains(document.activeElement);host.hidden=true;host.replaceChildren();host.removeEventListener('click',click);host.removeEventListener('pointerenter',pause);host.removeEventListener('pointerleave',resume);host.removeEventListener('focusin',pause);host.removeEventListener('focusout',resume);mounted.delete(host);if(focused)c.returnFocus?.focus();c.onClose?.();}
  function pause(){if(timer){clearTimeout(timer);timer=null;remaining=Math.max(0,remaining-(Date.now()-start));}}
  function resume(){if(remaining&&!host.matches(':hover')&&!host.contains(document.activeElement)){start=Date.now();timer=setTimeout(close,remaining);}}
  function click(e){if(e.target.closest('[data-toast-close]'))close();if(e.target.closest('[data-toast-action]'))c.onAction?.();}
  host.addEventListener('click',click);host.addEventListener('pointerenter',pause);host.addEventListener('pointerleave',resume);host.addEventListener('focusin',pause);host.addEventListener('focusout',resume);const controller={close};mounted.set(host,controller);resume();return controller;
 }
 let floating;function show(c={}){if(!floating){floating=document.createElement('div');floating.className='gg-notice-floating';document.body.append(floating);}return mount(floating,c);}
 globalThis.GGToast={render,mount,show};
})();
