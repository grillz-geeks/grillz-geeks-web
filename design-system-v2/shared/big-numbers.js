(()=>{
const observers=new WeakMap();
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;');
function render(){const stats=[['01','BRANDS',100,'Client brands','72%'],['02','REACH',20,'Countries served','45%'],['03','LIBRARY',500,'Custom styles','90%']];return `<ul class="gg-stats-continuum" aria-label="Grillz Geeks in numbers">${stats.map(([index,category,value,label,fill])=>`<li class="gg-stat-continuum" style="--fill:${fill}" aria-label="${value} or more ${escapeText(label)}"><p class="gg-stat-ref"><span>${index}</span><span>${category}</span></p><div class="gg-stat-number" aria-hidden="true"><span data-continuum-count="${value}">${value}</span><sup>+</sup></div><p class="gg-stat-description">${escapeText(label)}</p><span class="gg-stat-ruler" aria-hidden="true"></span></li>`).join('')}</ul>`;}
function init(root,{immediate=false}={}){
 const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
 const band=root.querySelector('.gg-stats-continuum');if(!band)return;
 observers.get(band)?.disconnect();
 const items=Array.from(band.querySelectorAll('.gg-stat-continuum'));
 const finish=()=>items.forEach(item=>{item.querySelector('[data-continuum-count]').textContent=item.querySelector('[data-continuum-count]').dataset.continuumCount;item.style.setProperty('--p',item.style.getPropertyValue('--fill'));});
 if(reducedMotion.matches){finish();return;}
 items.forEach(item=>{item.querySelector('[data-continuum-count]').textContent='0';item.style.setProperty('--p','0%');});
 const run=()=>items.forEach((item,index)=>{
  const number=item.querySelector('[data-continuum-count]'),target=Number(number.dataset.continuumCount),delay=index*140,duration=1400;
  setTimeout(()=>{if(item.isConnected)item.style.setProperty('--p',item.style.getPropertyValue('--fill'));},delay);
  const start=performance.now()+delay;
  const tick=now=>{if(!item.isConnected)return;const progress=Math.max(0,Math.min(1,(now-start)/duration));const eased=1-Math.pow(1-progress,4);number.textContent=String(Math.round(target*eased));if(progress<1)requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
 });
 if(immediate||!('IntersectionObserver' in window)){run();return;}
 const observer=new IntersectionObserver((entries,current)=>{if(entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.5)){run();current.disconnect();}},{threshold:[.5]});
 observers.set(band,observer);observer.observe(band);
}

globalThis.GG_BIG_NUMBERS={render,init};
})();
