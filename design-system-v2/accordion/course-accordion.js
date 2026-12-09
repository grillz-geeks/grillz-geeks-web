/* Canonical module renderer and expansion controller for DS and Academy. */
(()=>{
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(modules,{id='mods',prefix='module',open=[1],reveal=false}={}){
  return `<div id="${esc(id)}" class="mods gg-course-accordion">${modules.map((module,i)=>{const expanded=open.includes(i),panel=prefix+'-'+i,trigger=panel+'-trigger';return `<div class="mod ${reveal?'fd ':''}${expanded?'open':''}" style="transition-delay:${i*.05}s"><button type="button" id="${esc(trigger)}" aria-expanded="${expanded}" aria-controls="${esc(panel)}"><span class="lbl">${String(i+1).padStart(2,'0')}</span><h3>${esc(module.titulo)}</h3><span class="lbl">${module.aulas.length} ${module.aulas.length===1?'lesson':'lessons'}</span><span class="plus" aria-hidden="true">+</span></button><div class="panel" id="${esc(panel)}" role="region" aria-labelledby="${esc(trigger)}" aria-hidden="${!expanded}" ${expanded?'':'inert'}><div><ol>${module.aulas.map((lesson,j)=>`<li style="transition-delay:${.05+j*.05}s"><span class="lbl">${esc(lesson.rotulo)}</span><span>${esc(lesson.titulo)}</span><span class="tag ${String(lesson.tag).toLowerCase()==='update'?'is-update':''}">${esc(lesson.tag)}</span></li>`).join('')}</ol></div></div></div>`}).join('')}</div>`;
 }
 function mount(root,{onChange=()=>{}}={}){
  if(!root||root.dataset.courseAccordionReady)return;root.dataset.courseAccordionReady='true';
  root.addEventListener('click',event=>{const button=event.target.closest('.mod>button');if(!button||button.disabled||!root.contains(button))return;const item=button.closest('.mod'),expanded=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(expanded));item.classList.toggle('open',expanded);const panel=item.querySelector('.panel');panel.setAttribute('aria-hidden',String(!expanded));panel.inert=!expanded;onChange({item,expanded});});
 }
 globalThis.GGCourseAccordion={render,mount};
})();
