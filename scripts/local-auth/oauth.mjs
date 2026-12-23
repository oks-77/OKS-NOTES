// OAuth 2.0 / OpenID Connect for Google, Apple and Facebook. Web APIs only: runs in Node and Workers.
const enc=new TextEncoder();
export const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
export const unb64=text=>Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
export const randomToken=(n=32)=>b64(crypto.getRandomValues(new Uint8Array(n)));
export async function hmac(secret,value){
 const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(value)));
}
const fbVersion=env=>/^v\d+\.\d+$/.test(env.FACEBOOK_API_VERSION||'')?env.FACEBOOK_API_VERSION:'v26.0';

export const providers={
 google:{label:'Google',env:['GOOGLE_CLIENT_ID','GOOGLE_CLIENT_SECRET'],clientId:'GOOGLE_CLIENT_ID'},
 apple:{label:'Apple',env:['APPLE_CLIENT_ID','APPLE_TEAM_ID','APPLE_KEY_ID','APPLE_PRIVATE_KEY'],clientId:'APPLE_CLIENT_ID',httpsOnly:true},
 facebook:{label:'Facebook',env:['FACEBOOK_APP_ID','FACEBOOK_APP_SECRET'],clientId:'FACEBOOK_APP_ID'}
};
export const configuredProviders=(env,origin)=>Object.keys(providers).filter(id=>providers[id].env.every(n=>env[n])&&(!providers[id].httpsOnly||origin.startsWith('https:')));

export async function authorizationUrl(id,env,{redirectUri,state,nonce,verifier}){
 const p={client_id:env[providers[id].clientId],redirect_uri:redirectUri,response_type:'code',state};
 if(id==='google')Object.assign(p,{scope:'openid email profile',nonce,code_challenge:b64(await crypto.subtle.digest('SHA-256',enc.encode(verifier))),code_challenge_method:'S256',prompt:'select_account'});
 if(id==='apple')Object.assign(p,{scope:'name email',nonce,response_mode:'form_post'});
 if(id==='facebook')p.scope='public_profile,email';
 const base={google:'https://accounts.google.com/o/oauth2/v2/auth',apple:'https://appleid.apple.com/auth/authorize',facebook:`https://www.facebook.com/${fbVersion(env)}/dialog/oauth`}[id];
 return base+'?'+new URLSearchParams(p).toString().replaceAll('+','%20');
}

export async function appleClientSecret(env,now=Math.floor(Date.now()/1000)){
 const part=v=>b64(enc.encode(JSON.stringify(v)));
 const data=part({alg:'ES256',kid:env.APPLE_KEY_ID})+'.'+part({iss:env.APPLE_TEAM_ID,iat:now,exp:now+300,aud:'https://appleid.apple.com',sub:env.APPLE_CLIENT_ID});
 const pem=env.APPLE_PRIVATE_KEY.replaceAll('\\n','\n').replace(/-----[^-]+-----|\s/g,'');
 const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(pem),c=>c.charCodeAt(0)),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 return data+'.'+b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,enc.encode(data)));
}

async function json(url,options={}){
 const res=await fetch(url,{...options,signal:AbortSignal.timeout(8000),headers:{Accept:'application/json',...options.headers}});
 if(!res.ok)throw Error('Provider request failed: '+res.status+' '+new URL(url).hostname);
 return res.json();
}
const jwks=new Map();
async function publicKey(url,kid){
 let cached=jwks.get(url);
 if(!cached||cached.until<Date.now()||!cached.keys.some(k=>k.kid===kid)){
  cached={keys:(await json(url)).keys,until:Date.now()+3600000};jwks.set(url,cached);
 }
 const jwk=cached.keys.find(k=>k.kid===kid&&k.kty==='RSA');
 if(!jwk)throw Error('Unknown signing key');
 return crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
}
export async function verifyIdToken(token,{keysUrl,issuers,audience,nonce}){
 const parts=String(token).split('.');
 if(parts.length!==3)throw Error('Malformed ID token');
 const read=v=>JSON.parse(new TextDecoder().decode(unb64(v)));
 const header=read(parts[0]);
 if(header.alg!=='RS256'||!header.kid)throw Error('Unexpected ID token algorithm');
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',await publicKey(keysUrl,header.kid),unb64(parts[2]),enc.encode(parts[0]+'.'+parts[1])))throw Error('Bad ID token signature');
 const c=read(parts[1]),now=Date.now()/1000;
 if(!issuers.includes(c.iss)||![].concat(c.aud).includes(audience)||(c.azp&&c.azp!==audience)||!(c.exp>now-30)||!(c.iat<now+300)||c.nonce!==nonce||typeof c.sub!=='string'||!c.sub)throw Error('Invalid ID token claims');
 return c;
}

// Exchanges the code and returns {id,email,emailVerified,name}. Throws on any failure.
export async function fetchIdentity(id,env,{code,redirectUri,nonce,verifier,appleUser}){
 const form=body=>({method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body).toString()});
 const common={client_id:env[providers[id].clientId],code,redirect_uri:redirectUri};
 const verified=v=>v===true||v==='true';
 if(id==='google'){
  const t=await json('https://oauth2.googleapis.com/token',form({...common,client_secret:env.GOOGLE_CLIENT_SECRET,grant_type:'authorization_code',code_verifier:verifier}));
  const c=await verifyIdToken(t.id_token,{keysUrl:'https://www.googleapis.com/oauth2/v3/certs',issuers:['https://accounts.google.com','accounts.google.com'],audience:env.GOOGLE_CLIENT_ID,nonce});
  return {id:c.sub,email:c.email||'',emailVerified:verified(c.email_verified),name:c.name||''};
 }
 if(id==='apple'){
  const t=await json('https://appleid.apple.com/auth/token',form({...common,client_secret:await appleClientSecret(env),grant_type:'authorization_code'}));
  const c=await verifyIdToken(t.id_token,{keysUrl:'https://appleid.apple.com/auth/keys',issuers:['https://appleid.apple.com'],audience:env.APPLE_CLIENT_ID,nonce});
  let name='';try{const n=JSON.parse(appleUser).name;name=[n.firstName,n.lastName].filter(Boolean).join(' ')}catch{}
  return {id:c.sub,email:c.email||'',emailVerified:verified(c.email_verified),name};
 }
 const base='https://graph.facebook.com/'+fbVersion(env);
 const t=await json(base+'/oauth/access_token',form({...common,client_secret:env.FACEBOOK_APP_SECRET}));
 if(!t.access_token)throw Error('No access token');
 const proof=[...await hmac(env.FACEBOOK_APP_SECRET,t.access_token)].map(b=>b.toString(16).padStart(2,'0')).join('');
 const me=await json(base+'/me?'+new URLSearchParams({fields:'id,name,email',appsecret_proof:proof}),{headers:{Authorization:'Bearer '+t.access_token}});
 if(typeof me.id!=='string'||!me.id)throw Error('No Facebook profile');
 // Facebook does not attest that the address is verified, so it is never used for matching or identity.
 return {id:me.id,email:me.email||'',emailVerified:false,name:me.name||''};
}
