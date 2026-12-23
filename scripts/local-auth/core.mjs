// The one authentication layer, used by scripts/dev.mjs (SQLite) and deploy/worker-public.mjs (D1).
import {scrypt,timingSafeEqual} from 'node:crypto';
import {providers,configuredProviders,authorizationUrl,fetchIdentity,hmac,b64,unb64,randomToken} from './oauth.mjs';
import {strings} from './strings.mjs';
import {renderPage} from './page.mjs';

const SESSION_SECONDS=28800,NAME_RULE=/^[\p{L}\p{N}._-]{2,40}$/u;
const derive=(pw,salt)=>new Promise((ok,no)=>scrypt(pw,salt,64,(e,key)=>e?no(e):ok(key)));
const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join('');
let devSecret;

export const safeNext=value=>typeof value==='string'&&/^\/(?![/\\])[^\\\u0000-\u001f\u007f]*$/.test(value)&&value.length<=200?value:'/';
const cookie=(request,name)=>request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1)||'';
function setCookie(name,value,{maxAge,secure,path='/',sameSite='Lax'}){
 return `${name}=${value}; Path=${path}; HttpOnly; SameSite=${sameSite}; Max-Age=${maxAge}${secure?'; Secure':''}`;
}
function redirect(location,cookies=[],status=303){
 const headers=new Headers({Location:location,'Cache-Control':'no-store','Referrer-Policy':'same-origin'});
 for(const c of cookies)headers.append('Set-Cookie',c);
 return new Response(null,{status,headers});
}
const text=(message,status)=>new Response(message,{status,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});

export async function handleAuth(request,ctx){
 const {env,db,app,assets,ip='',hosted=false}=ctx;
 const url=new URL(request.url),path=url.pathname,method=request.method;
 let origin=url.origin,secret=env.SESSION_SECRET;
 let publicOrigin='';try{publicOrigin=env.PUBLIC_ORIGIN?new URL(env.PUBLIC_ORIGIN).origin:''}catch{}
 if(hosted){
  if(!publicOrigin.startsWith('https:')||!secret||secret.length<32){console.error('Set PUBLIC_ORIGIN (https) and SESSION_SECRET (32+ characters)');return text('Server is not configured',500)}
  if(origin!==publicOrigin)return method==='GET'?redirect(publicOrigin+path+url.search,[],308):text('Invalid origin',403);
 }
 secret||=(devSecret||=randomToken());
 const secure=origin.startsWith('https:'),read=method==='GET'||method==='HEAD';

 // CSRF: state-changing requests must be same-origin. Apple's form_post callback is the one exception (protected by state).
 const appleCallback=method==='POST'&&path==='/auth/apple/callback';
 if(!read&&!appleCallback&&request.headers.get('origin')!==origin)return text('Invalid origin',403);
 const navigation=read&&request.headers.get('sec-fetch-mode')==='navigate'&&(['/','/index.html','/login','/local/login'].includes(path)||path.startsWith('/auth/'));
 if(request.headers.get('sec-fetch-site')==='cross-site'&&!navigation&&!appleCallback)return text('Cross-site request refused',403);

 const tokenHash=async token=>b64(await hmac(secret,'session:'+token));
 async function limited(scope,who,max,seconds){
  const key=b64(await hmac(secret,'rate:'+scope+':'+who)),slot=Math.floor(Date.now()/1000/seconds);
  const row=await db.prepare('INSERT INTO rate_limits(key,slot,count) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN rate_limits.slot=excluded.slot THEN rate_limits.count+1 ELSE 1 END,slot=excluded.slot RETURNING count').bind(key,slot).first();
  return row.count>max;
 }
 async function endSession(){
  const token=cookie(request,'oksid');
  if(token)await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await tokenHash(token)).run();
 }
 async function startSession(userId,next,extra=[]){
  await endSession();
  await db.prepare('DELETE FROM sessions WHERE expires<?').bind(Date.now()).run();
  const token=randomToken();
  await db.prepare('INSERT INTO sessions(token_hash,user_id,expires) VALUES(?,?,?)').bind(await tokenHash(token),userId,Date.now()+SESSION_SECONDS*1000).run();
  return redirect(safeNext(next),[setCookie('oksid',token,{maxAge:SESSION_SECONDS,secure}),...extra]);
 }
 const language=preferred=>[preferred,url.searchParams.get('lang'),cookie(request,'oks_lang'),'ar'].find(v=>Object.hasOwn(strings,v||''));
 const page=(options={})=>renderPage({providers:configuredProviders(env,origin),brand:assets.brand,hosted,
  next:safeNext(url.searchParams.get('next')),mode:url.searchParams.get('tab')==='create'?'create':'login',...options,lang:language(options.lang)});

 if(path==='/local/login')return redirect('/login'+url.search,[],302);
 if(path==='/login'&&read){
  const error=url.searchParams.get('error');
  return page({error:['canceled','failed','exists','rate'].includes(error)?error:''});
 }
 if(path==='/logout'||path==='/local/logout'){await endSession();return redirect('/',[setCookie('oksid','',{maxAge:0,secure})])}
 const file={'/auth/login.css':['css','text/css'],'/auth/login.js':['js','text/javascript']}[path];
 if(file)return new Response(assets[file[0]],{headers:{'Content-Type':file[1]+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 if(path==='/auth/strings.js')return new Response('window.OKS_AUTH_STRINGS='+JSON.stringify(strings)+';',{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

 if((path==='/auth/session'||path==='/local/session')&&method==='POST'){
  const body=await request.text();if(body.length>10000)return text('Too large',413);
  const f=new URLSearchParams(body),raw=f.get('name')||'',name=raw.trim().normalize('NFC').toLowerCase(),pw=f.get('password')||'';
  const mode=f.get('mode')==='create'?'create':'login',next=f.get('next');
  const fail=(error,status=200)=>page({error,status,mode,name:raw.slice(0,40),lang:f.get('lang'),next:safeNext(next)});
  if(await limited(mode,ip,mode==='create'?5:10,mode==='create'?600:60))return fail('rate',429);
  if(!NAME_RULE.test(name)||pw.length<8||pw.length>128)return fail('invalid');
  if(mode==='create'&&f.has('confirm')&&f.get('confirm')!==pw)return fail('mismatch');
  if(mode==='login'&&await limited('account',name,30,900))return fail('rate',429);
  const row=await db.prepare('SELECT id,salt,hash FROM users WHERE name=?').bind(name).first();
  if(mode==='create'){
   const salt=hex(32),id=hex(32);
   const result=await db.prepare('INSERT OR IGNORE INTO users(id,name,salt,hash) VALUES(?,?,?,?)').bind(id,name,salt,new Uint8Array(await derive(pw,salt))).run();
   return result.meta.changes?startSession(id,next):fail('taken');
  }
  // Always derive, so unknown names and social-only accounts take as long as a wrong password.
  const hash=await derive(pw,row?.salt||hex(32));
  if(!row?.hash||!timingSafeEqual(hash,Buffer.from(row.hash)))return fail('credentials');
  return startSession(row.id,next);
 }

 const route=path.match(/^\/auth\/(google|apple|facebook)(\/callback)?$/);
 if(route){
  const [,provider,callback]=route;
  if(!configuredProviders(env,origin).includes(provider))return text('Not found',404);
  const canonical=publicOrigin||origin,redirectUri=canonical+'/auth/'+provider+'/callback',name='oks_oauth_'+provider;
  const flags={secure,path:'/auth',sameSite:provider==='apple'?'None':'Lax'}; // None: Apple posts back cross-site
  if(!callback){
   if(method!=='GET')return text('Method not allowed',405);
   if(origin!==canonical)return redirect(canonical+path+url.search); // the state cookie must be on the callback's host
   if(await limited('oauth',ip,20,60))return redirect('/login?error=rate');
   const flow={provider,state:randomToken(),nonce:randomToken(),verifier:randomToken(48),next:safeNext(url.searchParams.get('next')),expires:Date.now()+600000};
   const payload=b64(new TextEncoder().encode(JSON.stringify(flow)));
   return redirect(await authorizationUrl(provider,env,{redirectUri,...flow}),[setCookie(name,payload+'.'+b64(await hmac(secret,'oauth:'+payload)),{...flags,maxAge:600})]);
  }
  const done=[setCookie(name,'',{...flags,maxAge:0})],back=error=>redirect('/login?error='+error,done);
  if(method!==(provider==='apple'?'POST':'GET'))return text('Method not allowed',405);
  if(await limited('callback',ip,20,60))return back('rate');
  const params=provider==='apple'?new URLSearchParams((await request.text()).slice(0,20000)):url.searchParams;
  let flow;
  try{
   const [payload,signature]=cookie(request,name).split('.');
   if(!timingSafeEqual(Buffer.from(unb64(signature)),Buffer.from(await hmac(secret,'oauth:'+payload))))throw Error();
   flow=JSON.parse(new TextDecoder().decode(unb64(payload)));
   if(flow.provider!==provider||flow.expires<Date.now()||!params.get('state')||params.get('state')!==flow.state)throw Error();
  }catch{return back('failed')}
  if(params.get('error'))return back(['access_denied','user_cancelled_authorize'].includes(params.get('error'))?'canceled':'failed');
  try{
   if(!params.get('code'))throw Error('No code');
   const identity=await fetchIdentity(provider,env,{code:params.get('code'),redirectUri,nonce:flow.nonce,verifier:flow.verifier,appleUser:params.get('user')});
   const userId=await findOrCreate(db,provider,identity,language());
   return userId?startSession(userId,flow.next,done):back('exists');
  }catch(error){console.error('OAuth '+provider+': '+error.message);return back('failed')}
 }

 // Everything else is the app. Identity headers come only from a live server-side session.
 const headers=new Headers(request.headers);
 for(const key of [...headers.keys()])if(key.startsWith('oai-authenticated-'))headers.delete(key);
 const token=cookie(request,'oksid');
 if(token){
  const user=await db.prepare("SELECT u.id,u.name,(SELECT email FROM oauth_accounts o WHERE o.user_id=u.id AND o.email_verified=1 LIMIT 1) AS email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires>?").bind(await tokenHash(token),Date.now()).first();
  if(user){
   headers.set('oai-authenticated-user-id',user.id);
   headers.set('oai-authenticated-user-email',/^[\x21-\x7e]+$/.test(user.email||'')?user.email:encodeURIComponent(user.name)+'@local.invalid');
  }
 }
 const result=await app(new Request(request,{headers}));
 const out=new Headers(result.headers);
 if(secure)out.set('Strict-Transport-Security','max-age=31536000');
 let body=result.body;
 if(path==='/'||path==='/index.html'){
  body=(await result.text()).replaceAll('/signin-with-chatgpt?return_to=%2F','/login').replaceAll('/signout-with-chatgpt?return_to=%2F','/logout');
  body=hosted?body.replaceAll('ChatGPT','OKS NOTES').replace('Account email','Account'):body.replace('Your account sign-in is managed by ChatGPT. Your profile is private.','Local account · حساب محلي').replace('Account email','Local ID · معرّف محلي');
 }else if(path==='/i18n.js'&&hosted)body=(await result.text()).replaceAll('ChatGPT','OKS NOTES');
 return new Response(body,{status:result.status,headers:out});
}

// Returns a user id, or null when the verified email already belongs to another sign-in method.
// Accounts are never merged automatically and existing users are never modified.
async function findOrCreate(db,provider,identity,language){
 const find=()=>db.prepare('SELECT user_id FROM oauth_accounts WHERE provider=? AND provider_user_id=?').bind(provider,identity.id).first();
 const known=await find();
 if(known)return known.user_id;
 const email=String(identity.email).trim().toLowerCase().slice(0,254);
 if(identity.emailVerified&&email&&await db.prepare('SELECT 1 AS x FROM oauth_accounts WHERE email=? AND email_verified=1').bind(email).first())return null;
 const id=hex(32);
 const created=await db.prepare('INSERT OR IGNORE INTO users(id,name,salt,hash) VALUES(?,?,NULL,NULL)').bind(id,provider+'_'+hex(8)).run();
 if(!created.meta.changes)throw Error('Could not create user');
 const linked=await db.prepare('INSERT OR IGNORE INTO oauth_accounts(provider,provider_user_id,user_id,email,email_verified,created_at) VALUES(?,?,?,?,?,?)').bind(provider,identity.id,id,email,identity.emailVerified?1:0,new Date().toISOString()).run();
 if(!linked.meta.changes){ // a parallel callback won the race
  await db.prepare('DELETE FROM users WHERE id=?').bind(id).run();
  return (await find())?.user_id||null;
 }
 const display=String(identity.name).trim().slice(0,60);
 if(display)await db.prepare("INSERT OR IGNORE INTO profiles(owner_id,display_name,age,has_avatar,updated_at,theme,language) VALUES(?,?,NULL,0,?,'system',?)").bind(id,display,new Date().toISOString(),language).run();
 return id;
}
