import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import worker from '../dist/server/index.js';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const db=new DatabaseSync(':memory:');for(const f of fs.readdirSync('drizzle').sort())db.exec(fs.readFileSync('drizzle/'+f,'utf8'));
const DB={prepare(sql){const s=db.prepare(sql);return{bind(...args){return{async run(){return s.run(...args)},async first(){return s.get(...args)||null},async all(){return{results:s.all(...args)}}}}}},async batch(xs){for(const x of xs)await x.run()}};
const server=createServer(async(req,res)=>{try{const buf=[];for await(const c of req)buf.push(c);const r=await worker.fetch(new Request('http://'+req.headers.host+req.url,{method:req.method,headers:{...req.headers,'oai-authenticated-user-id':'test','oai-authenticated-user-email':'test@example.test'},...(req.method==='POST'?{body:Buffer.concat(buf)}:{})}),{DB,BUCKET:{get:async()=>null}});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));}catch(e){res.writeHead(500);res.end(String(e));}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),args:['--no-sandbox']});
try{
const p=await browser.newPage({viewport:{width:375,height:800}});
await p.goto('http://127.0.0.1:'+server.address().port);
await p.evaluate(text=>{
document.documentElement.dir='rtl';
document.body.innerHTML='<div class="voice-chat" style="max-height:none"><div class="voice-bubble voice-assistant"></div></div>';
window.OKSMath.render(document.querySelector('.voice-assistant'),text)
},String.raw`**حل المعادلة**
**2س + 3 = 9**
1. **نطرح 3 من الطرفين**
2س = 6
2. **نقسم على 2**
\[x=\frac{6}{2}=3\]
إذن الحل هو **س = 3**
\[I_{1} = \sqrt{x^{2}} \times 10^{-3}\,\mathrm{A}\]
الماء \(H_2O\)`);
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:'/tmp/oks12.png'});
assert.equal(await p.locator('.katex').count(),6);
assert.equal(await p.locator('ol li').count(),2);
assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
}finally{await browser.close();server.close()}
