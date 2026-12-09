(function(global){
 const variants=['navy-outline','yellow','blue-soft','white-outline','muted-outline','glass','light-glass','adaptive-outline','counter'];
 const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render({label='',variant='navy-outline',size='md',description=''}={}){
  if(!variants.includes(variant))throw new Error('Unknown Tag variant: '+variant);
  return `<span class="gg-tag gg-tag--${variant}${size==='sm'?' gg-tag--sm':''}"${description?` aria-label="${escape(description)}"`:''}>${escape(label)}</span>`;
 }
 global.GGTag={render,variants};
})(globalThis);
