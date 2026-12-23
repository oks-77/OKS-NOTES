import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
import worker from '../dist/server/index.js';
import {handleAuth} from './local-auth/core.mjs';
import {loadAuthAssets} from './local-auth/assets.mjs';

const port=Number(process.env.PORT)||3000;
fs.mkdirSync('.local',{recursive:true,mode:0o700});
const db=new DatabaseSync('.local/notes.sqlite');
db.exec('CREATE TABLE IF NOT EXISTS migrations(name TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS pictures(key TEXT PRIMARY KEY,data BLOB)');
for(const file of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort()){
 if(db.prepare('SELECT 1 FROM migrations WHERE name=?').get(file))continue;
 db.exec('BEGIN');
 db.exec(fs.readFileSync('drizzle/'+file,'utf8'));
 db.prepare('INSERT INTO migrations VALUES(?)').run(file);
 db.exec('COMMIT');
}
const DB={prepare(sql){const s=db.prepare(sql);return{bind(...args){return{async run(){return {meta:s.run(...args)}},async first(){return s.get(...args)||null},async all(){return{results:s.all(...args)}}}}}},async batch(xs){for(const x of xs)await x.run()}};
const BUCKET={
 get:key=>db.prepare('SELECT data AS body FROM pictures WHERE key=?').get(key),
 put:(key,data)=>db.prepare('INSERT OR REPLACE INTO pictures VALUES(?,?)').run(key,new Uint8Array(data)),
 delete:key=>db.prepare('DELETE FROM pictures WHERE key=?').run(key)
};
const assets=loadAuthAssets();
createServer(async(req,res)=>{
 try{
 const host=req.headers.host;
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(host)){res.writeHead(403);return res.end()}
 const origin='http://'+host,url=new URL(req.url,origin);
 if(url.origin!==origin){res.writeHead(403);return res.end()}
 res.setHeader('Cache-Control','no-store');
 const parts=[];let size=0;
 for await(const c of req){size+=c.length;if(size>300000){res.writeHead(413);return res.end()}parts.push(c)}
 const request=new Request(url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(parts)})});
 const result=await handleAuth(request,{env:process.env,db:DB,assets,ip:req.socket.remoteAddress,
  app:r=>worker.fetch(r,{DB,BUCKET,GEMINI_API_KEY:process.env.GEMINI_API_KEY})});
 const headers=Object.fromEntries(result.headers),cookies=result.headers.getSetCookie();
 if(cookies.length)headers['set-cookie']=cookies;
 res.writeHead(result.status,headers);
 res.end(Buffer.from(await result.arrayBuffer()));
 }catch(error){console.error(error.message);res.writeHead(500);res.end('Local request failed')}
}).listen(port,'127.0.0.1',()=>console.log('OKS NOTES http://127.0.0.1:'+port));
