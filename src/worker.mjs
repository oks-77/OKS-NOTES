import { ASSETS } from './assets.mjs';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(error,status=400)=>json({error},status);
const allowedPriority=new Set(['normal','high','low']);
const allowedFields=['title','note','priority','due_date','is_done','kind','category','repeat_rule','reminder_at','subtasks','pinned','position'];
function validate(field,value){
 if(field==='title')return typeof value==='string'&&value.trim().length>0&&value.trim().length<=250;
 if(field==='note')return typeof value==='string'&&value.length<=12000;
 if(field==='priority')return allowedPriority.has(value);
 if(field==='due_date')return typeof value==='string'&&(value===''||(/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value));
 if(field==='is_done'||field==='pinned')return value===0||value===1;
 if(field==='kind')return ['task','note'].includes(value);
 if(field==='category')return typeof value==='string'&&value.length<=60;
 if(field==='repeat_rule')return ['none','daily','weekly','monthly'].includes(value);
 if(field==='reminder_at')return typeof value==='string'&&(value===''||(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)&&Number.isFinite(Date.parse(value))));
 if(field==='subtasks'){try{const list=JSON.parse(value);return typeof value==='string'&&value.length<=12000&&Array.isArray(list)&&list.length<=30&&list.every(t=>t&&typeof t.title==='string'&&t.title.trim()&&t.title.length<=250&&typeof t.done==='boolean');}catch{return false;}}
 if(field==='position')return Number.isSafeInteger(value)&&value>=0&&value<=10000000;
 return false;
}
const taskFields='id,title,note,priority,due_date,is_done,created_at,updated_at,kind,category,repeat_rule,reminder_at,subtasks,pinned,position,deleted_at,completed_at';
const profileFields='display_name,age,has_avatar,updated_at,theme,language';
const getProfile=async(db,owner)=>(await db.prepare('SELECT '+profileFields+' FROM profiles WHERE owner_id=?').bind(owner).first())||{display_name:'',age:null,has_avatar:0,updated_at:'',theme:'system',language:'en'};
const avatarKey=owner=>'profile-images/'+encodeURIComponent(owner)+'.jpg';
const getTask=(db,owner,id)=>db.prepare('SELECT '+taskFields+' FROM tasks WHERE owner_id=? AND id=?').bind(owner,id).first();
function newTask(body){
 const now=new Date().toISOString();
 const task={id:crypto.randomUUID(),title:typeof body.title==='string'?body.title.trim():body.title,note:body.note??'',priority:body.priority??'normal',due_date:body.due_date??'',is_done:body.is_done??0,created_at:now,updated_at:now,kind:body.kind??'task',category:body.category??'',repeat_rule:body.repeat_rule??'none',reminder_at:body.reminder_at??'',subtasks:body.subtasks??'[]',pinned:body.pinned??0,position:body.position??0,deleted_at:'',completed_at:body.is_done===1?now:''};
 if(!allowedFields.every(field=>validate(field,task[field]))||!validCombined(task))return null;
 return task;
}
function validCombined(t){return (t.repeat_rule==='none'||(t.kind==='task'&&!!t.due_date))&&(t.kind==='task'||(!t.is_done&&t.repeat_rule==='none'&&!t.due_date&&!t.reminder_at));}
function insert(db,owner,t,ignore=false){const keys=taskFields.split(',');return db.prepare('INSERT '+(ignore?'OR IGNORE ':'')+'INTO tasks (owner_id,'+taskFields+') VALUES ('+Array(keys.length+1).fill('?').join(',')+')').bind(owner,...keys.map(k=>t[k]));}
function nextDate(date,rule){const d=new Date(date+'T12:00:00Z');if(rule==='monthly'){const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+1);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));}else d.setUTCDate(d.getUTCDate()+(rule==='weekly'?7:1));return d.toISOString().slice(0,10);}
async function nextOccurrence(t){const due=nextDate(t.due_date,t.repeat_rule);const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t.id+':'+due));const id=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');const reminder=t.reminder_at?new Date(Date.parse(t.reminder_at)+(Date.parse(due)-Date.parse(t.due_date))).toISOString():'';return {...t,id,due_date:due,reminder_at:reminder,is_done:0,completed_at:'',subtasks:JSON.stringify(JSON.parse(t.subtasks).map(x=>({...x,done:false}))),created_at:new Date().toISOString(),updated_at:new Date().toISOString(),deleted_at:''};}
export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname;
 if(!path.startsWith('/api/')){
  const asset=ASSETS[path==='/'?'/index.html':path];
  if(!asset)return new Response('Not found',{status:404});
  return new Response(asset.base64?Uint8Array.from(atob(asset.body),c=>c.charCodeAt(0)):asset.body,{headers:{'Content-Type':asset.type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), geolocation=(), microphone=(self)','Content-Security-Policy':"default-src 'self'; object-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://geocoding-api.open-meteo.com https://api.open-meteo.com; base-uri 'self'; form-action 'self'; frame-src https://www.youtube-nocookie.com; media-src 'self' blob:"}});
 }
 // Hosted Sites supplies these trusted identity headers at its dispatch boundary.
 const owner=request.headers.get('oai-authenticated-user-id');
 if(!owner)return fail('Sign in to access your tasks.',401);
 try{
 if(request.method==='GET'){
  if(path==='/api/productivity'){const r=await env.DB.prepare('SELECT section,payload FROM productivity WHERE owner_id=?').bind(owner).all();return json({sections:Object.fromEntries(r.results.map(x=>[x.section,JSON.parse(x.payload)]))});}
  if(path==='/api/shares'){const email=(request.headers.get('oai-authenticated-user-email')||'').trim().toLowerCase();const own=(await env.DB.prepare('SELECT task_id,recipient,created_at FROM shared_items WHERE owner_id=?').bind(owner).all()).results;const incoming=email?(await env.DB.prepare("SELECT t.id,t.title,t.note,t.kind,t.due_date,t.category,s.created_at FROM shared_items s JOIN tasks t ON s.owner_id=t.owner_id AND s.task_id=t.id WHERE s.recipient=? AND t.deleted_at=''").bind(email).all()).results:[];return json({own,incoming});}
  if(path==='/api/profile')return json(await getProfile(env.DB,owner));
  if(path==='/api/avatar'){
   const image=await env.BUCKET.get(avatarKey(owner));
   return image?new Response(image.body,{headers:{'Content-Type':'image/jpeg','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}}):fail('No picture',404);
  }
  if(path==='/api/me')return json({id:owner,email:request.headers.get('oai-authenticated-user-email')||''});
  if(path==='/api/tasks'||path==='/api/trash'||path==='/api/backup'){
   const condition=path==='/api/tasks'?" AND deleted_at=''":path==='/api/trash'?" AND deleted_at<>''":'';
   const result=await env.DB.prepare('SELECT '+taskFields+' FROM tasks WHERE owner_id=?'+condition+' ORDER BY created_at DESC, id DESC').bind(owner).all();
   return json({tasks:result.results});
  }
  return fail('Not found',404);
 }
 if(request.method!=='POST')return fail('Method not allowed',405);
 const origin=request.headers.get('origin');
 if(request.headers.get('sec-fetch-site')==='cross-site'||(origin&&origin!==url.origin))return fail('Invalid origin',403);
 if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return fail('JSON required',415);
 if(Number(request.headers.get('content-length')||0)>300000)return fail('Request too large',413);
 const content=await request.text();if(content.length>300000)return fail('Request too large',413);
 let body;try{body=JSON.parse(content)}catch{return fail('Invalid JSON');}
 if(!body||typeof body!=='object'||Array.isArray(body))return fail('Invalid request');

 if(path==='/api/learn'){
 const lang=['ar','fr','en'].includes(body.lang)?body.lang:'en';
 const query=String(body.query||'').trim();
 if(!query||query.length>120)return fail('query');
 const root='https://'+lang+'.wikipedia.org';
 const url=new URL(root+'/w/api.php');
 url.search=new URLSearchParams({action:'query',generator:'search',gsrsearch:query,gsrlimit:'3',prop:'extracts',exintro:'1',explaintext:'1',exlimit:'3',format:'json',formatversion:'2'});
 try{
 const res=await fetch(url.href.replaceAll('+','%20'),{headers:{'User-Agent':'OKSNotes/1.1 (https://oks-notes-test-preview.hamada-rugby.chatgpt.site)'},signal:AbortSignal.timeout(10000)});
 if(!res.ok)return fail('reference',502);
 const data=await res.json();
 const pages=(data.query?.pages||[]).filter(x=>x.extract&&Number.isInteger(x.pageid)).sort((a,b)=>a.index-b.index).map(x=>({title:x.title,url:root+'/?curid='+x.pageid,excerpt:x.extract.slice(0,1300)}));
 return json({pages});
 }catch{return fail('reference',502);}
 }
 if(path==='/api/football'){
 const {date,club}=body;
 if(!date||!validate('due_date',date)||Math.abs(Date.parse(date)-Date.now())>730*86400000)return fail('date');
 const league=Object.entries({'esp.1':['real madrid','barcelona','villarreal','atletico madrid'],'eng.1':['liverpool','arsenal','manchester city','manchester united','chelsea'],'ita.1':['juventus','ac milan','internazionale'],'ger.1':['bayern munich','borussia dortmund'],'fra.1':['paris saint-germain']}).find(([,clubs])=>clubs.includes(club))?.[0];
 if(!league)return fail('club');
 let reached=false;
 for(const slug of [league,'uefa.champions',league==='esp.1'?'esp.copa_del_rey':'eng.fa','all']){
 try{
 const feed=await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/'+slug+'/scoreboard?dates='+date.replaceAll('-',''),{signal:AbortSignal.timeout(12000)});
 if(!feed.ok)continue;
 const data=await feed.json();if(!Array.isArray(data.events))continue;
 reached=true;
 for(const e of data.events){
 const c=e.competitions?.[0],teams=(c?.competitors||[]).map(x=>({name:x.team?.displayName,score:x.score?.displayValue??x.score}));
 if(teams.length!==2||!teams.some(t=>[club,'fc '+club,club+' cf'].includes(t.name?.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())))continue;
 const goals=(c.details||[]).filter(g=>g.scoringPlay&&!g.shootout).map(g=>({name:g.athletesInvolved?.[0]?.displayName,minute:g.clock?.displayValue,own:!!g.ownGoal})).filter(g=>g.name);
 return json({events:[{date:e.date,finished:!!(c.status||e.status)?.type?.completed,teams,goals}]});
 }
 }catch{}
 }
 return reached?json({events:[]}):fail('scores',502);
 }
 if(path==='/api/ask'||path==='/api/ask-personal'){
 if('file' in body||'study' in body)return fail('text-only',400);
 const personal=path==='/api/ask-personal';
 if(!personal&&'personalKey' in body)return fail('mode',400);
 const key=personal?body.personalKey:env.GEMINI_API_KEY;
 if(personal&&(typeof key!=='string'||!/^[a-zA-Z0-9._-]{16,256}$/.test(key)))return fail('key',400);
 if(!key)return fail('configuration',503);
 const message=String(body.message||'').trim();if(!message||message.length>500)return fail('message');
 const limit=await env.DB.prepare(`INSERT INTO voice_limits(owner_id,minute,calls) VALUES(?,?,1)
 ON CONFLICT(owner_id) DO UPDATE SET minute=excluded.minute,
 calls=CASE WHEN voice_limits.minute=excluded.minute THEN voice_limits.calls+1 ELSE 1 END
 WHERE voice_limits.minute<>excluded.minute OR voice_limits.calls<12 RETURNING calls`).bind(owner,Math.floor(Date.now()/60000)).first();
 if(!limit)return fail('quota',429);
 const turns=(Array.isArray(body.turns)?body.turns:[]).filter(t=>typeof t?.text==='string').slice(-6).map(t=>({role:t.role==='model'?'model':'user',parts:[{text:String(t.text).slice(0,1000)}]}));
 let response;
 for(const model of ['gemini-3.5-flash-lite','gemini-3.8-flash']){
 response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},redirect:'error',body:JSON.stringify({systemInstruction:{parts:[{text:'You are OKS Voice. Answer open-ended questions. For students, explain the concept step by step with a concrete example. If unclear, ask one short clarifying question. For mathematics and science use numbered steps with short bold labels, show the formula, substitution, units and final result. ALWAYS use LaTeX inside \\( ... \\) inline or \\[ ... \\] on separate lines for display. Use Latin variables even in Arabic, \\frac{a}{b}, x^{2}, \\sqrt{x}, \\times 10^{-3}, H_{2}O and \\mathrm{V}. Keep prose outside equations. No code fences around math. Answer briefly for speech in the language of the user, including Moroccan Darija. Never claim to change app data or invent live results. If current information is missing, say so.'}]},contents:[...turns,{role:'user',parts:[{text:message}]}],generationConfig:{maxOutputTokens:1024}}),signal:AbortSignal.timeout(18000)});
 if(![404,503].includes(response.status))break;
 }
 if(!response.ok)return fail('provider',response.status);
 const result=await response.json();const reply=result.candidates?.[0]?.content?.parts?.filter(x=>!x.thought).map(x=>x.text).join('').trim();
 return reply?json({reply:reply.slice(0,1800)}):fail('empty',502);
 }
 if(path==='/api/productivity'){
  const {section,value}=body;if(!['habits','goals','cards','music','vault','appearance','focuslog'].includes(section)||!Array.isArray(value)||value.length>200||JSON.stringify(value).length>150000)return fail('Invalid productivity data');
  await env.DB.prepare('INSERT INTO productivity(owner_id,section,payload,updated_at) VALUES(?,?,?,?) ON CONFLICT(owner_id,section) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at').bind(owner,section,JSON.stringify(value),new Date().toISOString()).run();return json({ok:true});
 }
 if(path==='/api/share'||path==='/api/unshare'){
  const email=typeof body.email==='string'?body.email.trim().toLowerCase():'';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof body.id!=='string')return fail('Invalid email or item');
  const t=await getTask(env.DB,owner,body.id);if(!t)return fail('Item not found',404);
  if(path==='/api/share'){if(t.deleted_at)return fail('Cannot share a deleted item');await env.DB.prepare('INSERT OR IGNORE INTO shared_items(owner_id,task_id,recipient,created_at) VALUES(?,?,?,?)').bind(owner,t.id,email,new Date().toISOString()).run();}
  else await env.DB.prepare('DELETE FROM shared_items WHERE owner_id=? AND task_id=? AND recipient=?').bind(owner,t.id,email).run();return json({ok:true});
 }
 if(path==='/api/history'){
  if(typeof body.id!=='string'||!(await getTask(env.DB,owner,body.id)))return fail('Item not found',404);
  return json({versions:(await env.DB.prepare('SELECT revision_id,snapshot,saved_at FROM task_history WHERE owner_id=? AND task_id=? ORDER BY revision_id DESC LIMIT 20').bind(owner,body.id).all()).results.map(x=>({...x,snapshot:JSON.parse(x.snapshot)}))});
 }
 if(path==='/api/profile'){
  const {display_name:name,age,avatar,theme,language}=body;
  if(language!==undefined&&!['en','fr','ar'].includes(language))return fail('Invalid language');
  if(theme!==undefined&&!['system','light','dark'].includes(theme))return fail('Invalid theme');
  if(typeof name!=='string'||!name.trim()||name.trim().length>60||!(age===null||(Number.isInteger(age)&&age>=0&&age<=120)))return fail('Invalid profile');
  if(avatar!==null&&avatar!==undefined&&avatar!=='remove'&&(typeof avatar!=='string'||!avatar.startsWith('data:image/jpeg;base64,')||avatar.length>200000))return fail('Invalid image');
  const old=await getProfile(env.DB,owner);let hasAvatar=old.has_avatar;
  if(avatar==='remove'){await env.BUCKET.delete(avatarKey(owner));hasAvatar=0;}
  else if(typeof avatar==='string'){
   let bytes;try{bytes=Uint8Array.from(atob(avatar.slice(23)),c=>c.charCodeAt(0));}catch{return fail('Invalid image');}
   if(bytes.length<4||bytes.length>150000||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217)return fail('Invalid JPEG image');
   await env.BUCKET.put(avatarKey(owner),bytes,{httpMetadata:{contentType:'image/jpeg'}});hasAvatar=1;
  }
  await env.DB.prepare('INSERT INTO profiles (owner_id,display_name,age,has_avatar,updated_at,theme,language) VALUES (?,?,?,?,?,?,?) ON CONFLICT(owner_id) DO UPDATE SET display_name=excluded.display_name,age=excluded.age,has_avatar=excluded.has_avatar,updated_at=excluded.updated_at,theme=excluded.theme,language=excluded.language').bind(owner,name.trim(),age,hasAvatar,new Date().toISOString(),theme??old.theme??'system',language??old.language??'en').run();
  return json(await getProfile(env.DB,owner));
 }
 if(path==='/api/create'){
  const task=newTask(body);if(!task)return fail('Invalid task details');
  await insert(env.DB,owner,task).run();return json({task},201);
 }
 if(path==='/api/import'){
  if(!Array.isArray(body.tasks)||body.tasks.length<1||body.tasks.length>100)return fail('Import between 1 and 100 tasks.');
  const tasks=body.tasks.map(t=>t&&typeof t==='object'?newTask(t):null);
  if(tasks.some(t=>!t))return fail('Invalid task in import');
  await env.DB.batch(tasks.map(t=>insert(env.DB,owner,t)));return json({tasks},201);
 }
 if(path==='/api/reorder'){
  if(!Array.isArray(body.ids)||body.ids.length<1||body.ids.length>500||new Set(body.ids).size!==body.ids.length||body.ids.some(id=>typeof id!=='string'||id.length>80))return fail('Invalid order');
  const owned=await env.DB.prepare("SELECT id FROM tasks WHERE owner_id=? AND deleted_at=''").bind(owner).all();
  const valid=new Set(owned.results.map(t=>t.id));if(body.ids.some(id=>!valid.has(id)))return fail('Task not found',404);
  await env.DB.batch(body.ids.map((id,i)=>env.DB.prepare("UPDATE tasks SET position=? WHERE owner_id=? AND id=? AND deleted_at=''").bind(i+1,owner,id)));return json({ok:true});
 }
 if(['/api/update','/api/delete','/api/restore','/api/purge'].includes(path)){
  if(typeof body.id!=='string'||body.id.length>80)return fail('Invalid task ID');
  const old=await getTask(env.DB,owner,body.id);if(!old)return fail('Task not found',404);
  if(path==='/api/purge'){
   if(!old.deleted_at)return fail('Move the task to Trash first');
   await env.DB.batch([env.DB.prepare('DELETE FROM task_history WHERE owner_id=? AND task_id=?').bind(owner,body.id),env.DB.prepare('DELETE FROM shared_items WHERE owner_id=? AND task_id=?').bind(owner,body.id)]);
   await env.DB.prepare("DELETE FROM tasks WHERE owner_id=? AND id=? AND deleted_at<>''").bind(owner,body.id).run();return json({ok:true});
  }
  if(path==='/api/delete'||path==='/api/restore'){
   const deleted=path==='/api/delete';if(deleted===!!old.deleted_at)return fail('Task is already in that state',409);
   await env.DB.prepare('UPDATE tasks SET deleted_at=?,updated_at=? WHERE owner_id=? AND id=?').bind(deleted?new Date().toISOString():'',new Date().toISOString(),owner,body.id).run();return json({task:await getTask(env.DB,owner,body.id),ok:true});
  }
  if(old.deleted_at)return fail('Restore the task before editing',409);
  const fields=allowedFields.filter(f=>Object.hasOwn(body,f));
  if(!fields.length||!fields.every(f=>validate(f,body[f]))||!validCombined({...old,...Object.fromEntries(fields.map(f=>[f,body[f]]))}))return fail('Invalid task details');
  const now=new Date().toISOString(),completed=Object.hasOwn(body,'is_done')?(body.is_done===1?(old.completed_at||now):''):old.completed_at;
  const history=env.DB.prepare('INSERT INTO task_history(owner_id,task_id,snapshot,saved_at) VALUES(?,?,?,?)').bind(owner,old.id,JSON.stringify(old),now);
  const update=env.DB.prepare('UPDATE tasks SET '+fields.map(f=>f+'=?').join(',')+',updated_at=?,completed_at=? WHERE owner_id=? AND id=? AND deleted_at=\'\'').bind(...fields.map(f=>typeof body[f]==='string'?body[f].trim():body[f]),now,completed,owner,body.id);
  let spawned=null;
  if(!old.is_done&&body.is_done===1&&old.repeat_rule!=='none'){
   const merged={...old,...Object.fromEntries(fields.map(f=>[f,body[f]]))};if(merged.repeat_rule!=='none'){const next=await nextOccurrence(merged);await env.DB.batch([history,update,insert(env.DB,owner,next,true)]);spawned=await getTask(env.DB,owner,next.id);}else await env.DB.batch([history,update]);
  }else await env.DB.batch([history,update]);
  await env.DB.prepare('DELETE FROM task_history WHERE owner_id=? AND task_id=? AND revision_id NOT IN (SELECT revision_id FROM task_history WHERE owner_id=? AND task_id=? ORDER BY revision_id DESC LIMIT 20)').bind(owner,old.id,owner,old.id).run();
  const task=await getTask(env.DB,owner,body.id);return json({task,spawned});
 }
 return fail('Not found',404);
 }catch(error){if(path==='/api/ask-personal'||path==='/api/ask')return ['AbortError','TimeoutError'].includes(error?.name)?fail('timeout',504):fail('connection',502);return fail('Unable to save or load tasks. Please try again.',500);}
}};
