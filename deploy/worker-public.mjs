// Public Worker entry. The generated app trusts identity headers, so it is only reachable through handleAuth.
import app from '../dist/server/index.js';
import assets from '../dist/auth-assets.mjs';
import {handleAuth} from '../scripts/local-auth/core.mjs';
export default {async fetch(request,env){
 try{
  return await handleAuth(request,{env,db:env.DB,assets,hosted:true,ip:request.headers.get('CF-Connecting-IP')||'',app:r=>app.fetch(r,env)});
 }catch(error){
  console.error(error.message);
  return new Response('Request failed',{status:500,headers:{'Cache-Control':'no-store'}});
 }
}};
