/* Shared text/CAD link renderer; header selection remains owned by navigation. */
(()=>{
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 globalThis.ggLink=({label='',href='',variant='cad',surface='inherit',tone='default',align='left',element='a',arrow=false,size='sm',state='default',external=false,externalClass='',className='',attrs=''}={})=>{
  const cad=variant==='cad',disabled=state==='disabled',loading=state==='loading',available=!disabled&&!loading&&!!href;
  const classes=['gg-link','gg-link--align-'+(['left','center','right'].includes(align)?align:'left'),'gg-link--'+(cad?'cad':'text'),tone==='secondary'?'gg-link--secondary':'',cad?'gg-header__link':'gg-button gg-button--link gg-button--'+size,['light','dark'].includes(surface)?'gg-link--'+surface:'',state!=='default'?'is-'+state:'',className].filter(Boolean).join(' ');
  const tag=element==='button'?'button':'a';
  const text=esc(label),destination=tag==='button'?`type="button" ${disabled?'disabled':''}`:available?`href="${esc(href)}"`:'role="link" tabindex="-1"';
  const arrowMarkup=external?`<span class="gg-link__external ${esc(externalClass)}" aria-hidden="true"><svg class="gg-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></span><span class="gg-sr"> (abre em nova aba)</span>`:arrow?`<span class="gg-link__arrow" aria-hidden="true"><svg class="gg-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></span>`:'';
  return `<${tag} class="${classes}" ${destination} ${external&&available?'target="_blank" rel="noopener"':''} ${disabled?'aria-disabled="true"':''} ${loading?'aria-busy="true"':''} ${cad?'data-cad-nav':'data-cad-control data-cad-dimension=""'} ${attrs}><span class="gg-cad-label" data-cad-label data-cad-label-text="${text}"><span class="gg-cad-label__real">${text}</span><span class="gg-cad-label__visual" aria-hidden="true">${text}</span></span>${arrowMarkup}${cad?'<span class="gg-cad-corners" aria-hidden="true"></span>':''}</${tag}>`;
 };
})();
