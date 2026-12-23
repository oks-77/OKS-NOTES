'use strict';
const OKSTheme=(()=>{
 const allowed=['system','light','dark'],media=window.matchMedia('(prefers-color-scheme: dark)');
 let mode='system';
 try{const stored=localStorage.getItem('oks.appearance');if(allowed.includes(stored))mode=stored;}catch{}
 function apply(){const actual=mode==='system'?(media.matches?'dark':'light'):mode;document.documentElement.dataset.theme=actual;document.documentElement.style.colorScheme=actual;const color=document.querySelector('meta[name=theme-color]');if(color)color.content=actual==='dark'?'#21192e':'#4b286d';}
 function choose(value,persist){mode=allowed.includes(value)?value:'system';if(persist){try{localStorage.setItem('oks.appearance',mode);}catch{}}apply();}
 if(media.addEventListener)media.addEventListener('change',()=>{if(mode==='system')apply();});else if(media.addListener)media.addListener(()=>{if(mode==='system')apply();});
 apply();
 return {set:value=>choose(value,true),preview:value=>choose(value,false)};
})();
