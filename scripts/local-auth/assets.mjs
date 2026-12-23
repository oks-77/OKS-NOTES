// Node only: reads the login page files. deploy/build-public.mjs embeds the result for Workers.
import fs from 'node:fs';
const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
export function loadAuthAssets(){
 const brand={};
 for(const id of ['google','apple','facebook'])try{brand[id]=read('brand/'+id+'.svg').replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[\s\S]*?>/gi,'')}catch{}
 return {css:read('login.css'),js:read('login.js'),brand};
}
