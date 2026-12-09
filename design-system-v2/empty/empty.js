/* Canonical empty-state renderer, used by documentation and site integrations. */
(()=>{
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const check='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>';
 function icon(kind='auto',tone='empty'){
  const marks={empty:'<path d="M14 22h12" fill="none" stroke="var(--gg-feedback-mark,#fff)" stroke-width="3" stroke-linecap="round"/>',warning:'<path d="M20 13v10" stroke="var(--gg-feedback-mark,#fff)" stroke-width="3.5" stroke-linecap="round"/><circle cx="20" cy="30" r="2" fill="var(--gg-feedback-mark,#fff)"/>',critical:'<path d="m14 16 12 12m0-12L14 28" stroke="var(--gg-feedback-mark,#fff)" stroke-width="3" stroke-linecap="round"/>',success:'<path d="m12 22 6 6 11-12" fill="none" stroke="var(--gg-feedback-mark,#fff)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',neutral:'<circle cx="20" cy="14" r="2" fill="var(--gg-feedback-mark,#fff)"/><path d="M20 21v10" stroke="var(--gg-feedback-mark,#fff)" stroke-width="3" stroke-linecap="round"/>'};
  let shape=kind==='bell'?'bell':tone==='empty'?'empty':tone==='warning'?'shield':'circle';
  let graphic;
  if(shape==='bell')graphic='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4M12 1v1"/></svg>';
  else if(shape==='empty')graphic='<svg viewBox="0 0 40 44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 13 14 7-14 7-14-7 14-7Z M6 20v13l14 7 14-7V20 M20 27v13 M6 20l-4-6 14-7 4 6 4-6 14 7-4 6"/><path d="M20 2v2M8 4l2 3M32 4l-2 3"/></svg>';
  else {const background=shape==='shield'?'<path d="M20 2c5 0 12 3 16 5 1 .5 2 2 2 3v13c0 10-8 17-18 20C10 40 2 33 2 23V10c0-1 1-2.5 2-3 4-2 11-5 16-5Z" fill="currentColor"/>':'<circle cx="20" cy="22" r="18" fill="currentColor"/>';graphic='<svg viewBox="0 0 40 44" aria-hidden="true">'+background+(marks[tone]||marks.neutral)+'</svg>';}
  return `<span class="gg-empty__icon gg-empty__icon--${shape}" aria-hidden="true">${graphic}</span>`;
 }
 function render({variant='no-data',title='',description='',meta='',actionsMarkup='',footerMarkup='',items=[],icon:kind='auto',tone=variant==='error'?'critical':variant==='benefits'?'neutral':'empty',appearance='panel',dismissible=false,closeLabel='Close message',surface='light',role='',className='',attrs=''}={}){
  const close=dismissible?`<div class="gg-empty__close">${globalThis.ggIconButton({label:closeLabel,icon:'close',size:'sm',attrs:'data-empty-close'})}</div>`:'';
  return `<section class="gg-empty gg-empty--${esc(variant)} ${esc(className)}" data-empty-surface="${esc(surface)}" data-feedback-tone="${esc(tone)}" data-feedback-appearance="${esc(appearance)}" ${role?`role="${esc(role)}"`:''} ${attrs}>${close}${icon(kind,tone)}<h3 class="gg-empty__title">${esc(title)}</h3>${description?`<p class="gg-empty__description">${esc(description)}</p>`:''}${items.length?`<ul class="gg-empty__items">${items.map(item=>`<li><span class="gg-empty__check">${check}</span><span>${esc(item)}</span></li>`).join('')}</ul>`:''}${meta?`<span class="gg-empty__meta">${esc(meta)}</span>`:''}${actionsMarkup?`<div class="gg-empty__actions">${actionsMarkup}</div>`:''}${footerMarkup?`<div class="gg-empty__footer">${footerMarkup}</div>`:''}</section>`;
 }
 globalThis.GGFeedbackResult={render,icon};
 globalThis.GGEmptyState=globalThis.GGFeedbackResult; // Compatibility for existing page integrations.
 document.addEventListener('click',event=>{const close=event.target.closest('[data-empty-close]');if(!close)return;const root=close.closest('.gg-empty');if(root&&root.dispatchEvent(new CustomEvent('gg-empty-dismiss',{bubbles:true,cancelable:true}))){root.hidden=true;const demo=root.closest('[data-empty-example]');if(demo){const reopen=demo.querySelector('[data-empty-reopen]');if(reopen){reopen.hidden=false;reopen.focus();}}}});
})();
