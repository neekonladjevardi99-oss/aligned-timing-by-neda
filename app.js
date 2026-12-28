const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
function closeMenu(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');}
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
const service=document.querySelector('#service');
document.querySelectorAll('.choose').forEach(a=>a.addEventListener('click',()=>{service.value=a.dataset.service;}));
document.querySelector('#year').textContent=new Date().getFullYear();
const form=document.querySelector('#inquiry-form'),result=document.querySelector('#inquiry-result'),draft=document.querySelector('#draft'),status=document.querySelector('#copy-status');
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);draft.value='Hello Neda,\n\nI would like to inquire about '+data.get('service')+'.\n\nName: '+data.get('name')+'\nEmail: '+data.get('email')+(data.get('question').trim()?'\n\nMy question: '+data.get('question').trim():'')+'\n\nThank you!';status.textContent='This has not been sent.';result.hidden=false;draft.focus();});
document.querySelector('#copy-draft').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(draft.value);status.textContent='Inquiry copied. It has not been sent.';}catch{draft.focus();draft.select();status.textContent='Select and copy the inquiry manually.';}});
document.querySelector('#close-draft').addEventListener('click',()=>{result.hidden=true;form.querySelector('button[type=submit]').focus();});
