/* Maps existing informational labels to the canonical Tag API, preserving nodes,
   placement, dynamic content and the surrounding page's event handlers. */
(function(){
 const selector='.work-tag,.academy-tag,.hero-tag,.svc-tag,.tag,.batch-status,.batch-undefined,.ag-placeholder-tag,.project-drawer-tab-count,.course .pill,.course .facts span,.hud .badge';
 const roots=new WeakSet();
 function classify(el){
  if(el.matches('.gg-course-accordion .mod li .tag'))return null; // Module lesson types retain their canonical blue and dark yellow tones.
  if(el.closest('.admin-ui,.custom-cursor,.custom-view-cursor,.home-hero'))return null; // cursor hints are actions, not tags
  if(el.matches('.project-drawer-tab-count'))return ['counter','sm'];
  if(el.matches('.batch-status'))return [el.classList.contains('is-to-review')?'yellow':'navy-outline','sm'];
  if(el.matches('.batch-undefined'))return ['blue-soft','sm'];
  if(el.matches('.batch-bar-mock'))return ['muted-outline','sm'];
  if(el.matches('.industry-pricing-details>.tag'))return ['muted-outline','sm'];
  if(el.matches('.industry-fit-tags .hero-tag'))return ['blue-soft','sm'];
  if(el.matches('.academy-tag'))return ['yellow','md'];
  if(el.matches('.work-tag,.heroMedia .tag'))return ['navy-outline','md'];
  if(el.matches('.ag-placeholder-tag'))return ['light-glass','md'];
  if(el.matches('.hud .badge'))return ['adaptive-outline','sm'];
  if(el.matches('.course .facts span'))return ['white-outline','sm'];
  if(el.matches('.course .pill'))return [el.classList.contains('soon')?'white-outline':'yellow','sm'];
  if(el.matches('.svc-tag,.hero .media .tag,.hero-tag'))return ['glass','sm'];
  if(el.closest('.artisan-stage-region,.stage'))return ['white-outline','sm'];
  return ['navy-outline','sm'];
 }
 function tag(el){
  const config=classify(el);if(!config)return;
  const [variant,size]=config;
  const legacy=[...el.classList].filter(c=>c!=='gg-tag'&&!c.startsWith('gg-tag--'));
  const next=[...legacy,'gg-tag','gg-tag--'+variant,...(size==='sm'?['gg-tag--sm']:[]),...(el.matches('.batch-bar-mock')?['gg-tag--sentence']:[])].join(' ');
  if(el.className!==next)el.className=next;
 }
 function visit(node){
  if(node.nodeType!==1&&node.nodeType!==9&&node.nodeType!==11)return;
  if(node.matches?.(selector))tag(node);
  node.querySelectorAll?.(selector).forEach(tag);
  if(node.shadowRoot)watch(node.shadowRoot);
  node.querySelectorAll?.('*').forEach(el=>{if(el.shadowRoot)watch(el.shadowRoot)});
 }
 function watch(root){
  if(roots.has(root))return;roots.add(root);
  if(root.host){const style=document.createElement('style');style.dataset.ggTags='';style.textContent=globalThis.GGTagCSS;root.append(style);}
  visit(root);
  new MutationObserver(records=>{for(const record of records){
   if(record.type==='childList')record.addedNodes.forEach(visit);
   else if(record.target.matches(selector))tag(record.target);
  }}).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});
 }
 // Existing custom elements can create their shadow content on first connection.
 const attach=Element.prototype.attachShadow;
 Element.prototype.attachShadow=function(options){const root=attach.call(this,options);if(options.mode==='open')queueMicrotask(()=>watch(root));return root;};
 watch(document);
})();
