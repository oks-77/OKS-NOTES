function urlForContact(req){return new URL(req.url).origin}
let keySet;
async function keysFor(issuer){
 if(keySet?.issuer===issuer && keySet.until>Date.now())return keySet.keys;
 const res=await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'error',signal:AbortSignal.timeout(5000)});
 if(!res.ok)throw Error('Access keys unavailable');
 const {keys}=await res.json();
 keySet={keys,issuer,until:Date.now()+60000};
 return keys;
}
function decodePart(value){
 const input=value.replaceAll('-','+').replaceAll('_','/');
 return Uint8Array.from(atob(input),c=>c.charCodeAt(0));
}
function parsePart(v){return JSON.parse(new TextDecoder().decode(decodePart(v)))}
async function identify(req,env){
 const issuer=env.ACCESS_ISSUER;
 if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||!env.ACCESS_AUD)throw Error();
 const parts=req.headers.get('Cf-Access-Jwt-Assertion')?.split('.');
 if(parts?.length!==3)throw Error();
 const [head,body,sig]=parts, header=parsePart(head);
 if(header.alg!=='RS256'||!header.kid)throw Error();
 const jwk=(await keysFor(issuer)).find(k=>k.kid===header.kid&&k.kty==='RSA');
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decodePart(sig),new TextEncoder().encode(head+'.'+body)))throw Error();
 const claims=parsePart(body),now=Date.now()/1000;
 if(claims.iss!==issuer||![].concat(claims.aud).includes(env.ACCESS_AUD)||
    !Number.isFinite(claims.exp)||claims.exp<=now||
    (claims.nbf!=null&&(!Number.isFinite(claims.nbf)||claims.nbf>now))||
    typeof claims.sub!=='string'||!claims.sub||typeof claims.email!=='string'||!claims.email.includes('@'))throw Error();
 return claims;
}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(!['GET','HEAD'].includes(request.method)&&request.headers.get('Origin')!==url.origin)
  return new Response('Invalid origin',{status:403});
 let claims;
 try{claims=await identify(request,env)}catch{
  return new Response('Sign in through Cloudflare Access.',{status:401,headers:{'Cache-Control':'no-store'}});
 }
 const trusted=new Request(request);
 for(const name of [...trusted.headers.keys()])if(name.startsWith('oai-authenticated-'))trusted.headers.delete(name);
 trusted.headers.set('oai-authenticated-user-id',claims.sub);
 trusted.headers.set('oai-authenticated-user-email',claims.email);
 return originalWorker.fetch(trusted,env);
}};
