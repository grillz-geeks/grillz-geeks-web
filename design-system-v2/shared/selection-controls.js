/* Adopt DS visuals while keeping existing nodes, handlers and form values. */
(()=>{
 const root=document.getElementById('gg2');if(!root)return;
 const box='<span class="gg-checkbox__box" aria-hidden="true"><svg class="gg-checkbox__check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8 3 3 7-7"/></svg><svg class="gg-checkbox__dash" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 8h10"/></svg></span>';
 const track='<span class="gg-switch__track" aria-hidden="true"><span class="gg-switch__thumb"></span></span>';
 function scan(){
  root.querySelectorAll('input[type="checkbox"]:not([data-gg-selection])').forEach(input=>{
   if(input.closest('.header,.gg-sound-control'))return;
   const label=input.parentElement;if(label.tagName!=='LABEL')return;
   input.dataset.ggSelection='checkbox';label.classList.add('gg-checkbox','gg-layout-selection');input.insertAdjacentHTML('afterend',box);
  });
  root.querySelectorAll('input[type="radio"]:not([data-gg-selection])').forEach(input=>{input.dataset.ggSelection='radio';input.classList.add('gg-radio__control');input.parentElement.classList.add('gg-radio','gg-layout-selection');});
  root.querySelectorAll('[role="radio"]:not([data-gg-selection])').forEach(button=>{
   // Material map hotspots remain positioned on the dental map.
   if(button.classList.contains('artisan-field-hit'))return;
   button.dataset.ggSelection='radio';button.classList.add('gg-layout-selection');
   if(button.matches(".artisan-radio[data-choice=metal],.artisan-style-radio,[data-choice=styleMode]"))return; // Swatches, style previews and mode buttons carry their own selected state.
   const indicator=button.querySelector('.ct-ck,.ct-volume-check,.artisan-radio-dot');
   if(indicator){indicator.classList.add('gg-radio-indicator');indicator.innerHTML='';}
   else button.insertAdjacentHTML('afterbegin','<span class="gg-radio-indicator" aria-hidden="true"></span>');
  });
  root.querySelectorAll('[role="switch"]:not([data-gg-selection])').forEach(button=>{
   button.dataset.ggSelection='switch';button.classList.add('gg-switch','gg-switch--sm','gg-layout-selection');
   const old=button.querySelector('.artisan-fang-switch,.artisan-switch-track');
   if(old)old.outerHTML=track;else button.insertAdjacentHTML('beforeend',track);
   button.addEventListener('pointerdown',()=>{if(!button.disabled)button.setAttribute('data-pressed','');});
  });
 }
 const release=()=>root.querySelectorAll('.gg-switch[data-pressed]').forEach(b=>b.removeAttribute('data-pressed'));
 addEventListener('pointerup',release);addEventListener('pointercancel',release);
 let queued=false;new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;scan();});}}).observe(root,{childList:true,subtree:true});scan();
})();
