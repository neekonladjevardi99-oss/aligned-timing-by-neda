const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
function closeMenu(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');}
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
document.querySelector('#year').textContent=new Date().getFullYear();
const form=document.querySelector('#inquiry-form'),service=document.querySelector('#service');
if(form)form.addEventListener('submit',e=>{e.preventDefault();if(form.reportValidity())window.open(service.value,'_blank','noopener,noreferrer');});
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const seen=new IntersectionObserver(list=>list.forEach(x=>{if(x.isIntersecting){x.target.classList.remove('wait');seen.unobserve(x.target);}}),{threshold:.15});
  document.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.9){el.classList.add('wait');seen.observe(el);}});
}
// The chat widget starts with its consent box ticked and shows a stock photo: untick the box and show the emblem.
function emblem(root){root.querySelectorAll('img[src*="defaultAvatar"]').forEach(i=>{i.src=new URL('assets/emblem.webp',document.querySelector('link[rel=stylesheet]').href).href;});}
// Keep the launcher accessible without a greeting floating over the booking buttons.
function styleChat(root){
  const style=document.createElement('style');
  style.textContent='.lc_text-widget--prompt:has(.lc_text-widget_prompt--msg-bubble){display:none!important}';
  root.append(style);
}
let tries=0;const wait=setInterval(()=>{const root=document.querySelector('chat-widget')?.shadowRoot;if(root){clearInterval(wait);root.host.defaultConsentCheck=false;styleChat(root);emblem(root);new MutationObserver(()=>emblem(root)).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});}else if(++tries>60)clearInterval(wait);},250);
