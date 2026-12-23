import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {generateKeyPairSync,createSign,createVerify,createHash} from 'node:crypto';
import app from '../dist/server/index.js';
import {handleAuth,safeNext} from './local-auth/core.mjs';

const db=new DatabaseSync(':memory:');
for(const f of fs.readdirSync('drizzle').sort())db.exec(fs.readFileSync('drizzle/'+f,'utf8'));
const DB={prepare:sql=>{const s=db.prepare(sql);return{bind:(...a)=>({run:async()=>({meta:s.run(...a)}),first:async()=>s.get(...a)||null,all:async()=>({results:s.all(...a)})})}}};
const rsa=generateKeyPairSync('rsa',{modulusLength:2048}),ec=generateKeyPairSync('ec',{namedCurve:'P-256'});
const jwk={...rsa.publicKey.export({format:'jwk'}),kid:'k1'};
const origin='https://notes.test';
const env={PUBLIC_ORIGIN:origin,SESSION_SECRET:'x'.repeat(40),GOOGLE_CLIENT_ID:'gid',GOOGLE_CLIENT_SECRET:'gs',APPLE_CLIENT_ID:'aid',APPLE_TEAM_ID:'team',APPLE_KEY_ID:'akid',
 APPLE_PRIVATE_KEY:ec.privateKey.export({type:'pkcs8',format:'pem'}).replaceAll('\n','\\n'),FACEBOOK_APP_ID:'fid',FACEBOOK_APP_SECRET:'fs'};
let ip=0;
const call=(path,{method='GET',headers={},body,cookie,use=env,from}={})=>handleAuth(new Request(origin+path,{method,headers:{...(method==='POST'?{origin,'content-type':'application/x-www-form-urlencoded'}:{}),...(cookie?{cookie}:{}),...headers},body}),
 {env:use,db:DB,assets:{css:'',js:'',brand:{}},hosted:true,ip:from||'ip'+ip++,app:r=>app.fetch(r,{DB})});
const cookies=res=>res.headers.getSetCookie().filter(c=>!/Max-Age=0/.test(c)).map(c=>c.split(';')[0]).join('; ');
const me=async cookie=>{const r=await call('/api/me',{cookie});return {status:r.status,...await r.json()}};
const users=()=>db.prepare('SELECT COUNT(*) n FROM users').get().n;
const form=o=>new URLSearchParams(o).toString();
const post=(o,extra)=>call('/auth/session',{method:'POST',body:form(o),...extra});

// signup / login / logout
let res=await post({mode:'create',name:'Walid',password:'password-123',confirm:'password-123'});
assert.equal(res.status,303);assert.match(res.headers.get('set-cookie'),/HttpOnly; SameSite=Lax; Max-Age=28800; Secure/);
let session=cookies(res);assert.equal((await me(session)).email,'walid@local.invalid');
assert.equal((await post({mode:'create',name:'walid',password:'another-pass'})).headers.get('set-cookie'),null);
assert.equal((await post({mode:'login',name:'walid',password:'wrong-password'})).headers.get('set-cookie'),null);
await call('/logout',{cookie:session});assert.equal((await me(session)).status,401,'logout revokes server side');
session=cookies(await post({mode:'login',name:'walid',password:'password-123'}));assert.equal((await me(session)).status,200);
db.prepare('UPDATE sessions SET expires=?').run(Date.now()-1);assert.equal((await me(session)).status,401,'expired sessions rejected');
assert.equal((await call('/api/me',{headers:{'oai-authenticated-user-id':'forged'}})).status,401);
assert.equal((await post({mode:'login',name:'walid',password:'password-123'},{headers:{origin:'https://evil.test'}})).status,403);
for(let i=0;i<10;i++)await post({mode:'login',name:'nobody'+i,password:'wrong-password'},{from:'flood'});
assert.equal((await post({mode:'login',name:'walid',password:'password-123'},{from:'flood'})).status,429);
for(const bad of ['//evil.test','https://evil.test','/\\evil.test','/\t/evil.test'])assert.equal(safeNext(bad),'/');
assert.equal((await post({mode:'login',name:'walid',password:'password-123',next:'//evil.test'})).headers.get('location'),'/');
console.log('PASS: signup, login, logout, expiry, CSRF origin, rate limit, redirect validation');

// only configured providers are shown
const html=async use=>(await call('/login',{use})).text();
const bare={PUBLIC_ORIGIN:origin,SESSION_SECRET:env.SESSION_SECRET};
let page=await html(bare);assert.ok(!page.includes('class="social"')&&!page.includes('class="divider"'));
assert.equal((await call('/auth/google',{use:bare})).status,404);
page=await html({...bare,GOOGLE_CLIENT_ID:'a',GOOGLE_CLIENT_SECRET:'b',APPLE_CLIENT_ID:'partial'});
assert.ok(page.includes('href="/auth/google"')&&!page.includes('/auth/apple')&&!page.includes('/auth/facebook'));
assert.equal((await call('/local/login?tab=create')).headers.get('location'),'/login?tab=create');
assert.equal((await handleAuth(new Request(origin+'/login'),{env:{},db:DB,hosted:true})).status,500,'refuses to run unconfigured');
console.log('PASS: unconfigured providers hidden, legacy route redirects, misconfiguration refused');

// OAuth callbacks with mocked providers
let claims={},tokenRequest,failToken=false;
const sign=payload=>{const data=[{alg:'RS256',kid:'k1'},payload].map(v=>Buffer.from(JSON.stringify(v)).toString('base64url')).join('.');return data+'.'+createSign('RSA-SHA256').update(data).sign(rsa.privateKey,'base64url')};
globalThis.fetch=async(url,options={})=>{
 const u=new URL(url);
 if(/certs|auth\/keys/.test(u.pathname))return Response.json({keys:[jwk]});
 if(/token/.test(u.pathname)){tokenRequest=new URLSearchParams(options.body);return failToken?new Response('no',{status:400}):Response.json({access_token:'at',id_token:sign(claims)})}
 if(u.pathname.endsWith('/me')){assert.ok(u.searchParams.get('appsecret_proof'));return Response.json({id:'fb-1',name:'Fatima',email:'g@example.test'})}
 throw Error('unexpected '+url);
};
async function flow(provider,extra={},{state,claim={},dropCookie}={}){
 const start=await call('/auth/'+provider);assert.equal(start.status,303);
 const to=new URL(start.headers.get('location'));assert.equal(to.searchParams.get('redirect_uri'),origin+'/auth/'+provider+'/callback');
 const now=Math.floor(Date.now()/1000);
 claims={iss:provider==='apple'?'https://appleid.apple.com':'https://accounts.google.com',aud:provider==='apple'?'aid':'gid',sub:provider+'-1',email:provider+'@example.test',email_verified:'true',name:'Test Person',nonce:to.searchParams.get('nonce'),iat:now,exp:now+300,...claim};
 const params={state:state??to.searchParams.get('state'),code:'c',...extra};
 const cookie=dropCookie?'':cookies(start);
 const out=provider==='apple'?await call('/auth/apple/callback',{method:'POST',headers:{origin:'https://appleid.apple.com','sec-fetch-site':'cross-site'},body:form(params),cookie}):await call(`/auth/${provider}/callback?${form(params)}`,{headers:{'sec-fetch-site':'cross-site','sec-fetch-mode':'navigate'},cookie});
 return {out,start,to};
}
const location=r=>r.out.headers.get('location');
let before=users();
assert.equal(location(await flow('google',{}, {state:'forged'})),'/login?error=failed');
assert.equal(location(await flow('google',{}, {dropCookie:true})),'/login?error=failed');
assert.equal(location(await flow('apple',{}, {state:'forged'})),'/login?error=failed');
for(const claim of [{nonce:'other'},{aud:'other'},{iss:'https://evil.test'},{exp:1}])assert.equal(location(await flow('google',{},{claim})),'/login?error=failed');
assert.equal(location(await flow('google',{error:'access_denied'})),'/login?error=canceled');
assert.equal(location(await flow('apple',{error:'user_cancelled_authorize'})),'/login?error=canceled');
failToken=true;assert.equal(location(await flow('google')),'/login?error=failed');failToken=false;
assert.equal(users(),before,'no user created by any rejected callback');
console.log('PASS: state mismatch, bad ID token, cancel and provider failure are rejected');

let g=await flow('google');assert.equal(location(g),'/');assert.equal(users(),before+1);
assert.equal(createHash('sha256').update(tokenRequest.get('code_verifier')).digest('base64url'),g.to.searchParams.get('code_challenge'),'PKCE');
let identity=await me(cookies(g.out));assert.equal(identity.email,'google@example.test');
assert.equal(db.prepare('SELECT display_name d FROM profiles WHERE owner_id=?').get(identity.id).d,'Test Person');
assert.equal((await me(cookies((await flow('google')).out))).id,identity.id,'returning user reuses account');assert.equal(users(),before+1);
const a=await flow('apple',{user:JSON.stringify({name:{firstName:'Sam',lastName:'A'}})});
assert.match(a.start.headers.get('set-cookie'),/SameSite=None; Max-Age=600; Secure/);assert.equal(a.to.searchParams.get('response_mode'),'form_post');
assert.equal((await me(cookies(a.out))).email,'apple@example.test');
const [h,p,sig]=tokenRequest.get('client_secret').split('.');
assert.ok(createVerify('SHA256').update(h+'.'+p).verify({key:ec.publicKey,dsaEncoding:'ieee-p1363'},sig,'base64url'),'Apple ES256 client secret');
const f=await flow('facebook');assert.equal(location(f),'/');assert.match((await me(cookies(f.out))).email,/^facebook_[0-9a-f]+@local\.invalid$/,'unverified email not used as identity');
before=users();
assert.equal(location(await flow('apple',{},{claim:{sub:'apple-2',email:'google@example.test'}})),'/login?error=exists');assert.equal(users(),before,'no silent merge or duplicate');
assert.equal((await post({mode:'login',name:db.prepare("SELECT name FROM users WHERE hash IS NULL").get().name,password:'password-123'})).headers.get('set-cookie'),null,'social-only account has no password');
console.log('PASS: mocked Google, Apple and Facebook callbacks create users and sessions');
