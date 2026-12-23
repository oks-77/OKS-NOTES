import '../scripts/build.mjs';
import fs from 'node:fs';
const file='dist/server/index.js';
let bundle=fs.readFileSync(file,'utf8');
if(!bundle.includes('export default {async fetch(request,env){'))throw Error('Worker entry changed');
bundle=bundle.replace('export default {async fetch(request,env){','const originalWorker={async fetch(request,env){')
 .replaceAll('/signin-with-chatgpt?return_to=%2F','/')
 .replaceAll('/signout-with-chatgpt?return_to=%2F','/cdn-cgi/access/logout')
 .replaceAll('ChatGPT','Cloudflare Access')
 .replace('https://oks-notes-test-preview.hamada-rugby.chatgpt.site', "'+urlForContact(request)+'");
fs.writeFileSync(file,bundle+'\n'+fs.readFileSync('deploy/access.mjs','utf8'));
