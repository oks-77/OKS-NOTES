'use strict';
(()=>{
const table=window.OKS_AUTH_STRINGS,root=document.documentElement,$=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
const USERNAME='oks.local.username',NAME_RULE=/^[\p{L}\p{N}._-]{2,40}$/u;
let lang=root.lang,revealTimer,copiedTimer;
const t=key=>table[lang][key];
const forms={login:$('form-login'),create:$('form-create')},password=$('create-password'),confirmField=$('create-confirm');

// Language
function translate(next){
 lang=next;root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
 document.cookie='oks_lang='+lang+'; Path=/; Max-Age=31536000; SameSite=Lax';
 all('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
 all('[data-i18n-label]').forEach(e=>{const v=t(e.dataset.i18nLabel);e.setAttribute('aria-label',v);if(e.title)e.title=v});
 all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
 all('input[name=lang]').forEach(i=>i.value=lang);
 all('.eye').forEach(b=>b.setAttribute('aria-label',t(b.getAttribute('aria-pressed')==='true'?'hide':'show')));
 all('.field-error[data-key]').forEach(p=>p.textContent=t(p.dataset.key));
 const status=$('password-status');if(status.dataset.key)status.textContent=t(status.dataset.key);
 document.title='OKS NOTES · '+t(document.querySelector('title').dataset.title);
 strength();
}
all('[data-lang]').forEach(b=>b.addEventListener('click',()=>translate(b.dataset.lang)));

// Appearance: same storage key and logic as the app (theme.js)
function markTheme(mode){all('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===mode)))}
markTheme(['light','dark','system'].includes(store.get('oks.appearance'))?store.get('oks.appearance'):'system');
all('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>{OKSTheme.set(b.dataset.themeChoice);markTheme(b.dataset.themeChoice)}));

// Tabs
const tabs=all('[role=tab]');
function select(tab,focus){
 tabs.forEach(x=>{const on=x===tab;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;forms[x.dataset.tab].hidden=!on});
 $('server-error').hidden=true;
 const from=forms[tab.dataset.tab==='login'?'create':'login'].elements.name,to=forms[tab.dataset.tab].elements.name;
 if(!to.value)to.value=from.value;
 if(focus)tab.focus();
}
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',()=>select(tab));
 tab.addEventListener('keydown',e=>{
  const step=root.dir==='rtl'?-1:1;
  const next={ArrowRight:i+step,ArrowLeft:i-step,Home:0,End:tabs.length-1}[e.key];
  if(next===undefined)return;
  e.preventDefault();select(tabs[(next+tabs.length)%tabs.length],true);
 });
});

// Show / hide password
function reveal(button,on){
 $(button.getAttribute('aria-controls')).type=on?'text':'password';
 button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',t(on?'hide':'show'));
}
all('.eye').forEach(b=>b.addEventListener('click',()=>{clearTimeout(revealTimer);reveal(b,b.getAttribute('aria-pressed')!=='true')}));

// Generator
function random(max){ // unbiased integer in [0,max)
 const limit=Math.floor(0x100000000/max)*max,buf=new Uint32Array(1);
 do crypto.getRandomValues(buf);while(buf[0]>=limit);
 return buf[0]%max;
}
function generate(){
 const sets=['ABCDEFGHJKLMNPQRSTUVWXYZ','abcdefghijkmnopqrstuvwxyz','23456789','!@#$%^&*()-_=+[]{};:,.?'],pool=sets.join('');
 const out=sets.map(s=>s[random(s.length)]);
 while(out.length<16)out.push(pool[random(pool.length)]);
 for(let i=out.length-1;i>0;i--){const j=random(i+1);[out[i],out[j]]=[out[j],out[i]]}
 return out.join('');
}
const createEyes=()=>[...forms.create.querySelectorAll('.eye')];
function note(key){const s=$('password-status');s.dataset.key=key||'';s.textContent=key?t(key):''}
$('generate').addEventListener('click',()=>{
 password.value=confirmField.value=generate();
 $('copy').disabled=false;$('copied').hidden=true;
 clearError(password);clearError(confirmField);strength();note('generated');
 createEyes().forEach(b=>reveal(b,true));
 clearTimeout(revealTimer);revealTimer=setTimeout(()=>createEyes().forEach(b=>reveal(b,false)),8000);
});
$('copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(password.value)}catch{note('copyFail');return}
 $('copied').hidden=false;clearTimeout(copiedTimer);copiedTimer=setTimeout(()=>$('copied').hidden=true,2500);
});

// Strength meter and requirement chips
function strength(){
 const v=password.value;
 const rules={length:v.length>=8,case:/\p{Ll}/u.test(v)&&/\p{Lu}/u.test(v),number:/\p{N}/u.test(v),symbol:/[^\p{L}\p{N}\s]/u.test(v)};
 const classes=[/\p{Ll}/u,/\p{Lu}/u,/\p{N}/u,/[^\p{Ll}\p{Lu}\p{N}]/u].filter(r=>r.test(v)).length;
 let level=0;
 if(v){
  const score=(v.length>=8)+(v.length>=12)+(v.length>=16)+classes-1;
  level=!rules.length||score<=2||new Set(v).size<5?1:(v.length>=12&&score>=4?3:2);
 }
 document.querySelector('.strength').dataset.level=level;
 $('strength-text').textContent=level?t(['weak','medium','strong'][level-1]):'';
 all('[data-rule]').forEach(li=>{const ok=rules[li.dataset.rule];li.classList.toggle('met',ok);li.querySelector('.sr-only').textContent=' — '+t(ok?'met':'unmet')});
}

// Validation
const errorFor=input=>$(input.id+'-error');
function setError(input,key){const p=errorFor(input);p.dataset.key=key;p.textContent=t(key);input.setAttribute('aria-invalid','true')}
function clearError(input){const p=errorFor(input);delete p.dataset.key;p.textContent='';input.removeAttribute('aria-invalid')}
function check(input){
 const value=input.name==='name'?input.value.trim().normalize('NFC').toLowerCase():input.value;
 let key='';
 if(input.name==='name'){if(!NAME_RULE.test(value))key='errName'}
 else if(input.name==='password'){if(value.length<8||value.length>128)key='errPassword'}
 else if(value!==password.value)key='errMismatch';
 key?setError(input,key):clearError(input);
 return !key;
}
const fields=form=>[...form.querySelectorAll('.control input')];
Object.values(forms).forEach(form=>{
 form.noValidate=true;
 fields(form).forEach(input=>{
  input.addEventListener('input',()=>{
   $('server-error').hidden=true;
   if(input===password){$('copy').disabled=!password.value;$('copied').hidden=true;note('');strength()}
   if(input===confirmField){input.value?check(input):clearError(input)}
   else if(input.hasAttribute('aria-invalid'))check(input);
   if(input===password&&confirmField.value)check(confirmField);
  });
  input.addEventListener('blur',()=>{if(input.value)check(input)});
 });
 form.addEventListener('submit',e=>{
  if(form.dataset.busy){e.preventDefault();return}
  const bad=fields(form).filter(input=>!check(input));
  if(bad.length){e.preventDefault();bad[0].focus();return}
  if(form===forms.login)store.set(USERNAME,$('remember').checked?form.elements.name.value.trim():null);
  form.dataset.busy='1';
  const button=form.querySelector('.submit'),label=button.querySelector('.submit-label');
  button.disabled=true;button.setAttribute('aria-busy','true');label.textContent=t('loading');
 });
});
addEventListener('pageshow',()=>Object.values(forms).forEach(form=>{
 delete form.dataset.busy;
 const button=form.querySelector('.submit'),label=button.querySelector('.submit-label');
 button.disabled=false;button.removeAttribute('aria-busy');label.textContent=t(label.dataset.i18n);
}));

// Remember username only
const saved=store.get(USERNAME);
if(saved){$('remember').checked=true;if(!$('login-name').value)$('login-name').value=saved}
$('remember').addEventListener('change',()=>{if(!$('remember').checked)store.set(USERNAME,null)});

strength();
})();
