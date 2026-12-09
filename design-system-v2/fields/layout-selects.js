/* Adapt existing site selects without replacing their nodes, options or listeners. */
(() => {
 const root=document.getElementById('gg2');if(!root)return;
 const targets='select[data-scope],select[data-batch-page-size],select[data-project-filter],select[aria-label="Tipo do pedido"],#gg2-contact select';
 const arrow='<svg class="gg-select__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
 function connect(){
  root.querySelectorAll(targets).forEach(select=>{
   if(select.closest('.admin-ui,.gg-pagination')||select.hidden)return;
   let wrapper=select.closest('.gg-select--layout');
   if(!wrapper){
    wrapper=document.createElement('span');wrapper.className='gg-select gg-select--layout';
    if(select.hasAttribute('data-batch-page-size'))wrapper.classList.add('gg-select--layout-compact');
    const box=document.createElement('span');box.className='gg-select__box';
    select.before(wrapper);wrapper.append(box);box.append(select);box.insertAdjacentHTML('beforeend',arrow);
    select.classList.add('gg-field__input');
   }
   const surface=root.dataset.backgroundVariant==='blueprint-continuum'?'light':'dark';
   if(wrapper.dataset.fieldSurface!==surface)wrapper.dataset.fieldSurface=surface;
  });
 }
 connect();
 let pending=false;
 new MutationObserver(()=>{if(pending)return;pending=true;queueMicrotask(()=>{pending=false;connect();});}).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-background-variant']});
})();
