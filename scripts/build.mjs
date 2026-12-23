import fs from 'node:fs/promises';
const files={'/i18n.js':['src/i18n.js','text/javascript; charset=utf-8'],'/voice-model.js':['src/voice-model.js','text/javascript; charset=utf-8'],'/voice.js':['src/voice.js','text/javascript; charset=utf-8'],'/productivity.js':['src/productivity.js','text/javascript; charset=utf-8'],'/productivity.css':['src/productivity.css','text/css; charset=utf-8'],'/index.html':['src/index.html','text/html; charset=utf-8'],'/style.css':['src/style.css','text/css; charset=utf-8'],'/app.js':['src/app.js','text/javascript; charset=utf-8'],'/theme.js':['src/theme.js','text/javascript; charset=utf-8'],'/favicon.png':['src/favicon.png','image/png',true],'/sw.js':['src/sw.js','text/javascript; charset=utf-8'],'/manifest.webmanifest':['src/manifest.webmanifest','application/manifest+json'],'/icon-192.png':['src/icon-192.png','image/png',true],'/icon-512.png':['src/icon-512.png','image/png',true]};
for(const f of ['format.js','katex.min.js','katex.min.css','LICENSE',...(await fs.readdir('src/math/fonts')).map(n=>'fonts/'+n)]){
 const font=f.endsWith('.woff2');
 files['/math/'+f]=['src/math/'+f,font?'font/woff2':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/plain',font];
}
const assets={};for(const [path,[file,type,binary]] of Object.entries(files))assets[path]={body:await fs.readFile(file,binary?'base64':'utf8'),type,base64:!!binary};
await fs.rm('dist',{recursive:true,force:true});
await fs.mkdir('dist/server',{recursive:true});await fs.mkdir('dist/.openai',{recursive:true});
const worker=await fs.readFile('src/worker.mjs','utf8');
await fs.writeFile('dist/server/index.js',worker.replace("import { ASSETS } from './assets.mjs';",()=> 'const ASSETS='+JSON.stringify(assets)+';'));
await fs.copyFile('.openai/hosting.json','dist/.openai/hosting.json');
await fs.cp('drizzle','dist/drizzle',{recursive:true});
