const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
function closeMenu(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');}
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    toggle.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!nav.contains(e.target) && e.target !== toggle) closeMenu();
});
const mobileMenu = window.matchMedia && window.matchMedia('(max-width:820px)');
if (mobileMenu && mobileMenu.addEventListener) mobileMenu.addEventListener('change', closeMenu);
else if (mobileMenu && mobileMenu.addListener) mobileMenu.addListener(closeMenu);
document.querySelector('#year').textContent=new Date().getFullYear();
document.querySelectorAll('a[data-session]').forEach(link => {
  link.href = 'request.html?session=' + encodeURIComponent(link.dataset.session);
});
const form = document.querySelector('#inquiry-form');
if (form) {
  const service = form.querySelector('#service');
  const sessionId = new URLSearchParams(location.search).get('session');
  const options = Array.from(service.options);
  const selected = options.find(option => option.dataset.session === sessionId);
  if (selected) service.value = selected.value;

  const details = form.querySelector('#session-details');
  function showDetails() {
    const option = service.selectedOptions[0];
    details.value = option.dataset.details ? option.textContent + ' · ' + option.dataset.details : '';
  }
  service.addEventListener('change', showDetails);
  window.addEventListener('pageshow', showDetails);
  showDetails();

  form.addEventListener('submit', event => {
    event.preventDefault();
    location.assign(service.value);
  });
}
if ('IntersectionObserver' in window && !document.documentElement.classList.contains('still')) {
  const seen=new IntersectionObserver(list=>list.forEach(x=>{if(x.isIntersecting){x.target.classList.remove('wait');seen.unobserve(x.target);}}),{threshold:0});
  document.addEventListener('motionchange', () => {
    seen.disconnect();
    document.querySelectorAll('.wait').forEach(el => el.classList.remove('wait'));
  }, {once:true});
  document.querySelectorAll('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.9){el.classList.add('wait');seen.observe(el);}});
}
// The chat widget starts with its consent box ticked and shows a stock photo: untick the box and show the emblem.
// Chat messages keep their picture in nested shadow roots, so each one is watched too.
const chatRoots=new WeakSet();
function emblem(root){
  root.querySelectorAll('img[src*="defaultAvatar"]').forEach(i=>{i.src=new URL('assets/emblem.webp',document.querySelector('link[rel=stylesheet]').href).href;});
  root.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)watchChat(e.shadowRoot);});
}
function watchChat(root){
  if(chatRoots.has(root))return;
  chatRoots.add(root);
  emblem(root);
  new MutationObserver(()=>emblem(root)).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
}
// Keep the launcher accessible without a greeting floating over the booking buttons.
function styleChat(root){
  const style=document.createElement('style');
  style.textContent=`
    .lc_text-widget--prompt:has(.lc_text-widget_prompt--msg-bubble){display:none!important}
    .lc_text-widget--bubble[aria-label*="open" i] {
      top:17px!important;right:max(28px,calc((100% - 1300px)/2 + 32px))!important;
      bottom:auto!important;transition:none!important;
      width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;
    }
    @media(max-width:1020px) {
      .lc_text-widget--bubble[aria-label*="open" i] {top:12px!important;right:12px!important}
    }`;
  // Shorten animations instead of removing them: the chat form starts at size 0 and only its opening animation makes it visible.
  const quiet = document.createElement('style');
  const syncMotion = () => {
    quiet.textContent = document.documentElement.classList.contains('still')
      ? '*,*::before,*::after{animation-duration:.001ms!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:.001ms!important;transition-delay:0s!important;scroll-behavior:auto!important}' : '';
  };
  syncMotion();
  document.addEventListener('motionchange', syncMotion);
  root.append(style, quiet);
}
let tries=0;const wait=setInterval(()=>{const root=document.querySelector('chat-widget')?.shadowRoot;if(root){clearInterval(wait);root.host.defaultConsentCheck=false;styleChat(root);watchChat(root);}else if(++tries>60)clearInterval(wait);},250);
