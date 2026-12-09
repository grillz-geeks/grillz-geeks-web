(() => {
 const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pending = x => !x || /^\[.*\]$/.test(x);
 function link(item, body=esc(item.label), classes='') {
   const unavailable=pending(item.href), external=!unavailable&&(item.external||/^https:\/\//.test(item.href));
   const enroll=external&&!classes.split(' ').includes('footer-social')&&/grillzgeeks\.podia\.com/.test(item.href);
   const href=unavailable?'#':item.href;
   const className=[classes,enroll?'footer-enroll-link':''].filter(Boolean).join(' ');
   if(classes.split(' ').includes('footer-social'))return globalThis.ggIconButton({label:(item.ariaLabel||item.label)+(external?' (abre em nova aba)':''),variant:'social',icon:item.icon,size:'sm',href:unavailable?'':href,external,className:classes,state:unavailable?'disabled':'default'});
   if(!classes.split(' ').includes('footer-wordmark'))return globalThis.ggLink({label:item.label,href:unavailable?'':href,variant:'cad',align:'left',surface:'dark',external,externalClass:enroll?'footer-enroll-arrow':'footer-external',className:[className,'footer-cad-link'].filter(Boolean).join(' '),state:unavailable?'disabled':'default',attrs:[item.route?`data-footer-route="${esc(item.route)}"`:'',unavailable?'data-pending title="Endereço a definir"':''].filter(Boolean).join(' ')});
   return `<a class="${className}" href="${esc(href)}" ${item.route?`data-footer-route="${esc(item.route)}"`:''}>${body}</a>`;
 }
 class GrillzFooter extends HTMLElement {
   connectedCallback() {
     const c=this.config||globalThis.GG_FOOTER;
     this.innerHTML=`<footer class="gg-footer"><nav class="footer-columns" aria-label="Rodapé"><div class="footer-brand">${link({label:c.brand,route:'home',href:'/home'},'GRILLZ<br>GEEKS®','footer-wordmark')}<p>${esc(c.tagline)}</p></div>${c.columns.map(col=>`<div class="footer-column"><h3>${esc(col.title)}</h3><ul>${col.links.map(item=>`<li>${link(item)}</li>`).join('')}</ul></div>`).join('')}<div class="footer-column footer-contact"><h3>Support</h3><div class="footer-contact-item">${link(c.contactLink)}</div>${c.contacts.map(item=>`<div class="footer-contact-item"><span>${esc(item.label)}</span>${link({label:item.email,href:pending(item.email)?item.email:'mailto:'+item.email})}</div>`).join('')}</div></nav><div class="footer-bottom"><p>${esc(c.copyright)}</p>${c.credit?`<div class="footer-credit" data-i18n-skip><span>Made by</span>${globalThis.ggLink({label:c.credit.label,href:c.credit.href,variant:'cad',surface:'dark',external:true,className:'footer-credit__link footer-cad-link',externalClass:'footer-external',attrs:'data-i18n-skip'})}</div>`:''}<div class="footer-socials">${c.socials.map(item=>link({...item,ariaLabel:item.label},'','footer-social')).join('')}</div></div></footer>`;
     this.updateCredit();
     this.onCreditLanguage=()=>this.updateCredit();
     document.addEventListener('gg-language-change',this.onCreditLanguage);
     this.addEventListener('click',this.handleClick);
   }
   updateCredit() {
     const locale=globalThis.GG_I18N?.language||'en';
     const words={en:['Made by',' (opens in a new tab)'],pt:['Feito por',' (abre em nova aba)'],es:['Hecho por',' (abre en una pestaña nueva)']}[locale]||['Made by',' (opens in a new tab)'];
     const credit=this.querySelector('.footer-credit');
     if(!credit)return;
     credit.querySelector(':scope > span').textContent=words[0];
     const hint=credit.querySelector('.gg-sr');if(hint)hint.textContent=words[1];
   }
   handleClick(e) {
     const a=e.target.closest('a');if(!a)return;
     if(a.hasAttribute('data-pending')){e.preventDefault();return;}
     if(a.dataset.footerRoute){e.preventDefault();this.dispatchEvent(new CustomEvent('footer:navigate',{bubbles:true,detail:{route:a.dataset.footerRoute}}));}
   }
   disconnectedCallback(){document.removeEventListener('gg-language-change',this.onCreditLanguage);this.removeEventListener('click',this.handleClick);}
 }
 customElements.define('gg-footer',GrillzFooter);
})();
