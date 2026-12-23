import {strings} from './strings.mjs';
import {providers} from './oauth.mjs';

const csp="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
const escape=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const svg=body=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+body+'</svg>';
const icons={
 user:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),
 lock:svg('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>'),
 eye:svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M4 4l16 16"/>'),
 back:svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
 system:svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
 light:svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>'),
 dark:svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>'),
 check:svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>')
};
// Official provider artwork is used when brand/<id>.svg exists; otherwise a neutral letter badge is shown.
const badge=(id,brand)=>brand?.[id]||'<span class="monogram" aria-hidden="true">'+providers[id].label[0]+'</span>';

export function renderPage({lang,mode,error='',name='',next='/',status=200,hosted=false,providers:enabled=[],brand}){
 const create=mode==='create',t=key=>escape(strings[lang][key]);
 const where=key=>hosted?key+'Hosted':key;
 const text=(key,tag='span',attrs='')=>`<${tag} data-i18n="${key}"${attrs}>${t(key)}</${tag}>`;
 const errorKey=error?'err'+error[0].toUpperCase()+error.slice(1):'';

 const field=(form,key,label,input,extra='')=>`
  <div class="field">
   <label for="${form}-${key}">${text(label)}</label>
   <div class="control${extra?' has-toggle':''}"><span class="lead">${key==='name'?icons.user:icons.lock}</span>${input}${extra}</div>
   <p class="field-error" id="${form}-${key}-error" data-error-for="${key}" aria-live="polite"></p>
  </div>`;
 const username=form=>field(form,'name','username',
  `<input id="${form}-name" name="name" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="2" maxlength="40" value="${escape(name)}" aria-describedby="${form}-name-error${form==='create'?' name-hint':''}">`);
 const password=(form,key,label,autocomplete)=>field(form,key,label,
  `<input id="${form}-${key}" name="${key}" type="password" dir="ltr" autocomplete="${autocomplete}" required minlength="8" maxlength="128" aria-describedby="${form}-${key}-error">`,
  `<button type="button" class="eye" aria-controls="${form}-${key}" aria-pressed="false" aria-label="${t('show')}">${icons.eye}</button>`);
 const form=(id,body,submit)=>`
  <form id="form-${id}" role="tabpanel" aria-labelledby="tab-${id}" method="post" action="/auth/session"${create!==(id==='create')?' hidden':''}>
   <input type="hidden" name="mode" value="${id}"><input type="hidden" name="lang" value="${lang}"><input type="hidden" name="next" value="${escape(next)}">
   ${body}
   <button type="submit" class="submit"><span class="spinner" aria-hidden="true"></span>${text(submit,'span',' class="submit-label"')}</button>
  </form>`;
 const tab=(id,label)=>`<button type="button" role="tab" id="tab-${id}" data-tab="${id}" aria-controls="form-${id}" aria-selected="${create===(id==='create')}" tabindex="${create===(id==='create')?0:-1}" data-i18n="${label}">${t(label)}</button>`;

 return new Response(`<!doctype html>
<html lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#4b286d">
<title data-title="${where('title')}">OKS NOTES · ${t(where('title'))}</title>
<link rel="icon" href="/favicon.png">
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/auth/login.css">
<script src="/theme.js"></script><script src="/auth/strings.js" defer></script><script src="/auth/login.js" defer></script>
</head>
<body class="auth-page">
<main class="auth-card">
 <aside class="auth-aside">
  ${text(where('tagline'),'p',' class="tagline"')}
  <ul>${[where('pointLocal'),'pointHash','pointSession'].map(k=>`<li>${icons.check}${text(k)}</li>`).join('')}</ul>
 </aside>
 <section class="auth-main">
  <div class="topline">
   <a class="back" href="/">${icons.back}${text('back')}</a>
   <div class="prefs">
    <div class="segment" role="group" aria-label="${t('language')}" data-i18n-label="language">${Object.keys(strings).map(l=>`<button type="button" data-lang="${l}" lang="${l}" aria-pressed="${l===lang}">${l.toUpperCase()}</button>`).join('')}</div>
    <div class="segment" role="group" aria-label="${t('theme')}" data-i18n-label="theme">${['light','dark','system'].map(m=>`<button type="button" data-theme-choice="${m}" aria-pressed="${m==='system'}" aria-label="${t(m)}" title="${t(m)}" data-i18n-label="${m}">${icons[m]}</button>`).join('')}</div>
   </div>
  </div>
  <header class="brand"><img src="/icon-192.png" alt="" width="48" height="48"><span dir="ltr">OKS NOTES</span></header>
  ${text(where('title'),'h1')}
  ${text(where('subtitle'),'p',' class="subtitle"')}
  <noscript>${text('noscript','p',' class="banner error"')}</noscript>
  <p class="banner error" id="server-error" role="alert"${error?` data-i18n="${errorKey}"`:' hidden'}>${error?t(errorKey):''}</p>
  <div class="tabs" role="tablist" aria-label="${t('tabs')}" data-i18n-label="tabs">${tab('login','tabLogin')}${tab('create','tabCreate')}</div>
  ${form('login',`${username('login')}
   ${password('login','password','password','current-password')}
   <label class="remember"><input type="checkbox" id="remember">${text('remember')}</label>`,'submitLogin')}
  ${form('create',`${username('create')}
   ${text('usernameHint','p',' class="hint" id="name-hint"')}
   ${password('create','password','password','new-password')}
   <div class="tools">
    <button type="button" class="ghost" id="generate">${text('generate')}</button>
    <button type="button" class="ghost" id="copy" disabled>${text('copy')}</button>
    <span class="badge" id="copied" hidden>${icons.check}${text('copied')}</span>
   </div>
   <p class="hint" id="password-status" role="status"></p>
   <div class="strength" data-level="0">
    <div class="strength-line">${text('strength')}<strong id="strength-text" aria-live="polite"></strong></div>
    <div class="bars" aria-hidden="true"><i></i><i></i><i></i></div>
    <ul class="chips">${[['length','chipLength'],['case','chipCase'],['number','chipNumber'],['symbol','chipSymbol']].map(([rule,k])=>`<li data-rule="${rule}">${icons.check}${text(k)}<span class="sr-only"></span></li>`).join('')}</ul>
    ${text('chipsNote','p',' class="hint"')}
   </div>
   ${password('create','confirm','confirm','new-password')}`,'submitCreate')}
  ${enabled.length?`<div class="divider">${text('or')}</div>
  <div class="social">${enabled.map(id=>`<a href="/auth/${id}${next==='/'?'':'?next='+encodeURIComponent(next)}">${badge(id,brand)}${text(id)}</a>`).join('')}</div>`:''}
 </section>
</main>
</body>
</html>`,{status,headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
  // Must stay same-origin: with no-referrer the browser sends "Origin: null" and the POST check rejects it.
  'Referrer-Policy':'same-origin','Cache-Control':'no-store',...(hosted?{'Strict-Transport-Security':'max-age=31536000'}:{})}});

}
