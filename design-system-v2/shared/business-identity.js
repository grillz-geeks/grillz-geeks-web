(() => {
 const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const t=text=>globalThis.GG_I18N?.t(text)||text;
 const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const motionToken=(el,name,fallback)=>parseFloat(getComputedStyle(el.closest?.('.business-identity')||el).getPropertyValue('--identity-'+name))||fallback;
 function fade(el,{exit=false,delay=0,duration=null,height=false}={}){
  if(!el)return Promise.resolve();
  const minimal=reduced(),from=exit?1:0,to=exit?0:1;
  const a={opacity:from},b={opacity:to};
  if(!minimal){a.transform=exit?'translateY(0)':'translateY(8px)';b.transform=exit?'translateY(8px)':'translateY(0)';if(height){a.height='0px';b.height=el.scrollHeight+'px';}}
  return el.animate([a,b],{duration:minimal?motionToken(el,'reduced',100):(duration??motionToken(el,'enter',240)),delay:minimal?0:delay,easing:getComputedStyle(el.closest?.('.business-identity')||el).getPropertyValue('--identity-ease').trim()||'cubic-bezier(.2,0,0,1)',fill:exit?'forwards':'backwards'}).finished.catch(()=>{});
 }
 function enter(host){
  if(host.matches('.bz-screen')||host.querySelector('.bz-screen')){
   if(reduced())return;
   [...host.querySelectorAll('[data-bz-motion]')].forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:700,delay:Math.min(i*80,480),easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));
   return;
  }
  const elements=[...host.querySelectorAll('[data-identity-motion],.custom-choice .eyebrow,.custom-choice h1,.custom-choice>p,.custom-choice .custom-path')];elements.forEach((el,i)=>fade(el,{delay:i*motionToken(host,'stagger',40)}));}
 function render(draft={}){
  const field=(key,label,autocomplete,type='text')=>`<div class="bz-field-wrap" data-bz-motion><div class="bz-field"><input id="identity-${key}" name="${key}" type="${type}" autocomplete="${autocomplete}" required maxlength="${key==='email'?254:160}" placeholder=" " value="${esc(draft[key])}" aria-describedby="identity-${key}-error${key==='email'?' identity-email-help identity-account':''}"><label for="identity-${key}">${label}</label><span class="bz-error" id="identity-${key}-error" aria-live="polite"></span></div>${key==='email'?`<p class="bz-help" id="identity-email-help">Use the email linked to your account or partner agreement.</p><div class="bz-account" id="identity-account" role="status" aria-live="polite" aria-atomic="true" aria-hidden="true"><div class="bz-account-clip"><div class="bz-account-content"><p>This email has partner terms with GG.</p><button type="button" class="bz-ghost bz-small" data-identity-inline-signin><span>Sign in to apply them</span><span aria-hidden="true">↗</span></button></div></div></div>`:''}</div>`;
  // Reuse the prototype's embedded silver image; no additional asset or request.
  const visual=document.createElement('template');visual.innerHTML=globalThis.GGClosingCTA?.()||'';
  const image=visual.content.querySelector('.closing-bg')?.getAttribute('src')||'';
  return `<section class="section business-identity bz-screen" aria-labelledby="business-identity-title">
   <gg-page-blueprint></gg-page-blueprint>
   <div class="bz-layout">
    <div class="bz-visual" aria-hidden="true" data-bz-motion>
     ${image?`<img src="${esc(image)}" alt="">`:''}
     <span class="bz-visual-caption">GRILLZ GEEKS® · CAD DESIGN STUDIO</span>
    </div>
    <form class="bz-form" id="gg-business-identity-form" novalidate>
     <div class="bz-intro">
      <h1 id="business-identity-title" tabindex="-1"><span class="bz-title-line" data-bz-motion>Let's get to know</span><span class="bz-title-line" data-bz-motion>your business.</span></h1>
      <p class="bz-lead" data-bz-motion>We use this to save your progress and send your proposal.</p>
     </div>
     <aside class="bz-partner" aria-label="Already a partner?" data-bz-motion>
      <div class="bz-partner-copy"><p>Already a partner?</p><p class="bz-partner-note">Your fixed price per piece only applies when you're signed in.</p></div>
      ${globalThis.ggButton({label:"Sign in",variant:"ghost",size:"sm",className:"bz-signin",attrs:"data-identity-card-signin"})}
     </aside>
     <div class="bz-fields">
      ${field('companyName','Company name','organization')}
      ${field('contactName','Contact name','name')}
      ${field('email','Work email','email','email')}
     </div>
     <footer class="bz-footer" data-bz-motion>
      <p class="bz-privacy"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg><span>We only use this to handle your order.</span></p>
      <div class="bz-submit-wrap">${globalThis.ggButton({label:"Continue",type:"submit",className:"bz-continue gg-cont-yellow"})}</div>
      ${globalThis.ggButton({label:"Not a partner yet? Apply for wholesale terms",variant:"ghost",className:"bz-apply",attrs:"data-identity-apply"}).replace('<button type="button"','<a href="#/wholesale/apply"').replace('</button>','</a>')}
     </footer>
    </form>
   </div>
  </section>`;
 }
 function mount(host,options){
  const form=host.querySelector('#gg-business-identity-form'),account=host.querySelector('#identity-account'),submit=form.querySelector('[type=submit]');
  const inputs=Object.fromEntries(['companyName','contactName','email'].map(key=>[key,form.elements.namedItem(key)]));let disposed=false,busy=false,lastFound='';
  const showAccount=found=>{account.classList.toggle('bz-is-visible',found);account.setAttribute('aria-hidden',String(!found));account.inert=!found;};
  showAccount(false);
  const values=()=>Object.fromEntries(Object.entries(inputs).map(([key,input])=>[key,input.value.trim()]));
  function validate(key){
   const input=inputs[key],value=input.value.trim(),message=!value?'REQUIRED':key==='email'&&input.validity.typeMismatch?'INVALID EMAIL':'';
   const error=host.querySelector('#identity-'+key+'-error'),field=input.closest('.bz-field');
   error.textContent=t(message);field.classList.toggle('bz-invalid',!!message);
   if(message){input.setAttribute('aria-invalid','true');if(!reduced())field.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],{duration:400,easing:'cubic-bezier(.16,1,.3,1)'});options.track('gg-identity-validation-error',{field:key});}else input.removeAttribute('aria-invalid');
   return !message;
  }
  function checkEmail(){
   // Visual demo only: recognition never changes account status, price or navigation.
   const email=inputs.email.value.trim().toLowerCase(),domain=email.split('@')[1];
   const found=!!email&&!inputs.email.validity.typeMismatch&&['aurora.example.com','northside.example.com','atelier018.example.com','maison.example.com'].includes(domain);
   showAccount(found);if(found&&lastFound!==email){lastFound=email;options.track('gg-identity-account-found',{});}
  }
  Object.entries(inputs).forEach(([key,input])=>{
   input.addEventListener('input',()=>{options.onChange(values());if(key==='email')showAccount(false);});
   // Do not move Continue under the pointer while its click is being completed.
   if(key==='email')input.addEventListener('blur',event=>{if(event.relatedTarget!==submit)checkEmail();});
  });
  async function continueOrder(){
   if(busy)return;const invalid=Object.keys(inputs).filter(key=>!validate(key));
   if(invalid.length){inputs[invalid[0]].focus();checkEmail();return;}
   busy=true;submit.setAttribute('aria-busy','true');
   options.onChange(values());options.track('gg-identity-continue',{});
   if(!reduced())await fade(host,{exit:true});if(!disposed)options.onContinue(values());
  }
  form.addEventListener('submit',event=>{event.preventDefault();event.stopPropagation();continueOrder();});
  submit.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();continueOrder();});
  host.querySelector('[data-identity-card-signin]').onclick=()=>{options.track('gg-identity-sign-in-card',{});options.onSignIn(values().email);};
  host.querySelector('[data-identity-inline-signin]').onclick=()=>{options.track('gg-identity-sign-in-inline',{});options.onSignIn(values().email);};
  host.querySelector('[data-identity-apply]').onclick=event=>{event.preventDefault();event.stopPropagation();options.track('gg-identity-wholesale-apply',{});options.onApply();};
  // Identity buttons own their handling; keep the shell's generic form bridge out of this form.
  host.addEventListener('click',event=>event.stopPropagation());
  enter(host);options.track('gg-identity-view',{});requestAnimationFrame(()=>{if(!disposed)host.querySelector('h1').focus({preventScroll:true});});
  return ()=>{disposed=true;};
 }
 globalThis.GGBusinessIdentity={render,mount,enter};
})();
