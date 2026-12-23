'use strict';
const $=id=>document.getElementById(id);
let tasks=[],editing=null,busy=false,loaded=false,view='all',profile=null,identity=null,avatarChange=null,installPrompt=null,refreshing=false;
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const status=msg=>$('status').textContent=msg;
async function api(path,body,signal){
 const options={cache:'no-store',signal};
 if(body!==undefined){options.method='POST';options.headers={'Content-Type':'application/json'};options.body=JSON.stringify(body);}
 const response=await fetch('/api/'+path,options);
 if(response.status===401||response.status===403||response.redirected||response.headers.get('content-type')?.includes('text/html')){
  signedOut();
  throw Object.assign(new Error(loginMessage()),{status:401});
 }
 if(!response.ok){let msg='Could not connect. Try again.';try{msg=(await response.json()).error||msg}catch{}const error=new Error(msg);error.status=response.status;throw error;}
 return response.json();
}
function button(label,css,fn,aria){const b=document.createElement('button');b.type='button';b.className=css;b.textContent=label;if(aria)b.setAttribute('aria-label',aria);b.onclick=fn;return b;}
let trash=[],offline=false,month=new Date(),selectedDate='',dragId='',dismissed=new Set(),language='en';
const tr=(en,fr,ar)=>({en,fr,ar}[language]||en);
const labels=()=>({all:tr('All tasks','Toutes les tâches','كل المهام'),today:tr('Today','Aujourd’hui','اليوم'),upcoming:tr('Upcoming','À venir','القادمة'),done:tr('Completed','Terminées','المكتملة'),notes:tr('Notes','Notes','الملاحظات'),calendar:tr('Calendar','Calendrier','التقويم'),stats:tr('Statistics','Statistiques','الإحصائيات'),trash:tr('Trash','Corbeille','سلة المهملات')});
const checklist=t=>{try{return JSON.parse(t.subtasks||'[]')}catch{return []}};
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const el=(tag,txt,cls)=>{const n=document.createElement(tag);n.textContent=txt;if(cls)n.className=cls;return n};
function translate(){
 document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';
 const map=labels();document.querySelectorAll('[data-view]').forEach(n=>{const text=[...n.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(text)text.textContent=' '+map[n.dataset.view]+' ';});
 const words={'heading':tr('Your list','Votre liste','قائمتك'),'refresh':tr('Refresh','Actualiser','تحديث'),'export':tr('Export backup','Exporter','تصدير نسخة'),'restore-backup':tr('Import backup','Importer','استيراد نسخة'),'focus-open':tr('Focus','Concentration','التركيز')};
 for(const [id,v] of Object.entries(words)){if(id==='focus-open'){const n=$(id);n.replaceChildren(el('span','◉'),document.createTextNode(' '+v));}else $(id).textContent=v;}
 $('search').placeholder=tr('Search your items','Rechercher','بحث');
 $('today-date').textContent=new Date().toLocaleDateString(language,{weekday:'long',month:'long',day:'numeric'});
 document.querySelectorAll('.summary-cell span').forEach((n,i)=>n.textContent=[tr('Total','Total','المجموع'),tr('Remaining','Restantes','المتبقية'),tr('Completed','Terminées','المكتملة')][i]);
 document.querySelector('.progress-label span').textContent=tr('Task progress','Progression','تقدم المهام');
 const options={filter:[[tr('Any status','Tous les statuts','كل الحالات')],[tr('Pending','En attente','قيد الانتظار')],[tr('Completed','Terminées','مكتملة')]],sort:[[tr('Newest first','Plus récentes','الأحدث')],[tr('Due date','Échéance','الموعد')],[tr('Priority','Priorité','الأولوية')],[tr('Manual order','Ordre manuel','ترتيب يدوي')]],kind:[[tr('Task','Tâche','مهمة')],[tr('Note','Note','ملاحظة')]],repeat:[[tr('Never','Jamais','أبداً')],[tr('Daily','Quotidien','يومي')],[tr('Weekly','Hebdomadaire','أسبوعي')],[tr('Monthly','Mensuel','شهري')]]};
 for(const [id,values] of Object.entries(options))Array.from($(id).options).forEach((o,i)=>o.textContent=values[i][0]);
 $('cancel').textContent=tr('Cancel','Annuler','إلغاء');document.querySelector('#task-form .save').textContent=tr('Save','Enregistrer','حفظ');
 const staticLabels={title:tr('Title','Titre','العنوان'),kind:tr('Type','Type','النوع'),note:tr('Note','Note','ملاحظة'),category:tr('Category / folder','Catégorie / dossier','الفئة / المجلد'),due:tr('Due date','Échéance','تاريخ الاستحقاق'),priority:tr('Priority','Priorité','الأولوية'),repeat:tr('Repeat','Répéter','التكرار'),reminder:tr('Reminder','Rappel','التذكير'),checklist:tr('Checklist / subtasks (one per line)','Sous-tâches (une par ligne)','المهام الفرعية (واحدة في كل سطر)')};
 for(const [id,v] of Object.entries(staticLabels)){const label=document.querySelector('label[for="'+id+'"]');if(label)label.textContent=v;}
 window.OKSI18n?.apply(language);if(['Saved to your account','Enregistré sur votre compte','محفوظ في حسابك'].includes($('status').textContent))status(tr('Saved to your account','Enregistré sur votre compte','محفوظ في حسابك'));
 render();
}
function render(){
 const active=tasks.filter(t=>t.kind!=='note'),done=active.filter(t=>t.is_done).length,total=active.length,percent=total?Math.round(100*done/total):0;
 $('totalTasks').textContent=total;$('doneTasks').textContent=done;$('remainingTasks').textContent=total-done;$('progressText').textContent=percent+'%';$('progressBar').style.width=percent+'%';document.querySelector('[role=progressbar]').setAttribute('aria-valuenow',percent);
 $('nav-all').textContent=total;$('nav-done').textContent=done;$('nav-today').textContent=active.filter(t=>!t.is_done&&t.due_date===today()).length;
 $('page-heading').textContent=labels()[view];$('add-task').textContent=view==='notes'?tr('+ New note','+ Nouvelle note','+ ملاحظة جديدة'):tr('+ New task','+ Nouvelle tâche','+ مهمة جديدة');
 $('add-task').hidden=['trash','stats'].includes(view);$('add-task').disabled=!loaded||offline;
 $('list-panel').hidden=view==='stats';$('calendar').hidden=view!=='calendar';$('stats').hidden=view!=='stats';
 const cats=[...new Set(tasks.map(t=>t.category).filter(Boolean))].sort(),cat=$('category-filter').value;
 $('category-filter').replaceChildren(new Option(tr('All categories','Toutes les catégories','كل الفئات'),''),...cats.map(c=>new Option(c,c)));$('category-filter').value=cats.includes(cat)?cat:'';
 $('categories').replaceChildren(...cats.map(c=>new Option(c,c)));
 const query=$('search').value.trim().toLowerCase(),filter=$('filter').value,category=$('category-filter').value,order=$('sort').value;
 $('filter').hidden=['notes','trash'].includes(view);
 let result=(view==='trash'?trash:view==='notes'?tasks.filter(t=>t.kind==='note'):active).filter(t=>(['all','notes','trash','stats'].includes(view)||(view==='done'&&t.is_done)||(view==='today'&&!t.is_done&&t.due_date===today())||(view==='upcoming'&&!t.is_done&&t.due_date>today())||(view==='calendar'&&(selectedDate?t.due_date===selectedDate:t.due_date?.startsWith(dateKey(month).slice(0,7)))))&&(['notes','trash'].includes(view)||filter==='all'||!!t.is_done===(filter==='done'))&&(!category||t.category===category)&&[t.title,t.note,t.category,...checklist(t).map(x=>x.title)].join(' ').toLowerCase().includes(query));
 const priority={high:0,normal:1,low:2};result.sort((a,b)=>order==='manual'?((a.position||1e8)-(b.position||1e8)||b.created_at.localeCompare(a.created_at)):(b.pinned||0)-(a.pinned||0)||(order==='due'?(a.due_date||'9999').localeCompare(b.due_date||'9999'):order==='priority'?priority[a.priority]-priority[b.priority]:b.created_at.localeCompare(a.created_at)));
 $('visible-count').textContent=result.length+' '+tr('items','éléments','عناصر');$('tasks').replaceChildren();$('empty').hidden=result.length>0;$('empty').textContent=!loaded?tr('Loading…','Chargement…','جار التحميل…'):tr('No items here.','Aucun élément.','لا توجد عناصر.');
 const manual=order==='manual'&&view==='all'&&!query&&!category&&filter==='all'&&!offline;
 const reorder=(from,to)=>{const ids=result.map(t=>t.id),idx=ids.indexOf(from),dest=ids.indexOf(to);if(idx<0||dest<0||idx===dest)return;ids.splice(idx,1);ids.splice(dest,0,from);mutate('reorder',{ids});};
 for(const t of result){
 const row=el('article','','task'+(t.is_done?' done':'')),info=el('div','','task-info'),actions=el('div','','task-actions');
 if(view!=='trash'&&t.kind!=='note'){const toggle=button('✓','toggle',()=>mutate('update',{id:t.id,is_done:t.is_done?0:1}),t.is_done?'Reopen task':'Complete task');toggle.setAttribute('aria-pressed',!!t.is_done);toggle.disabled=offline;row.append(toggle);}else row.append(el('span',t.kind==='note'?'▧':'▤','note-icon'));
 const title=el('h3',t.title);title.dir='auto';info.append(title);
 if(t.note){const p=el('p',t.note,'note');p.dir='auto';info.append(p);}
 const meta=el('div','','meta');meta.append(el('span',new Date(t.created_at).toLocaleDateString(language)));
 if(t.category)meta.append(el('span','▰ '+t.category));if(t.due_date)meta.append(el('span',tr('Due','Échéance','موعد')+' '+t.due_date));if(t.repeat_rule&&t.repeat_rule!=='none')meta.append(el('span','↻ '+tr(({daily:'Daily',weekly:'Weekly',monthly:'Monthly'})[t.repeat_rule],({daily:'Quotidien',weekly:'Hebdomadaire',monthly:'Mensuel'})[t.repeat_rule],({daily:'يومي',weekly:'أسبوعي',monthly:'شهري'})[t.repeat_rule])));if(t.reminder_at)meta.append(el('span','◷ '+new Date(t.reminder_at).toLocaleString(language)));if(t.priority!=='normal')meta.append(el('span',t.priority,t.priority));if(t.pinned)meta.append(el('span','★ '+tr('Pinned','Épinglé','مثبت')));info.append(meta);
 const list=checklist(t);list.forEach((x,i)=>{const l=el('label','','check-row'+(x.done?' checked':'')),c=document.createElement('input');c.type='checkbox';c.checked=x.done;c.disabled=offline||view==='trash';c.onchange=()=>mutate('update',{id:t.id,subtasks:JSON.stringify(list.map((v,j)=>j===i?{...v,done:c.checked}:v))});l.append(c,document.createTextNode(x.title));info.append(l);});
 if(view==='trash'){actions.append(button(tr('Restore','Restaurer','استعادة'),'edit',()=>mutate('restore',{id:t.id})),button(tr('Delete forever','Supprimer','حذف نهائي'),'delete',()=>{if(confirm(tr('Permanently delete this item?','Supprimer définitivement ?','حذف نهائياً؟')))mutate('purge',{id:t.id});}));}
 else{actions.append(button(t.pinned?'★':'☆',t.pinned?'pin-active':'edit',()=>mutate('update',{id:t.id,pinned:t.pinned?0:1}),tr('Toggle pin','Épingler','تثبيت')),button(tr('Edit','Modifier','تعديل'),'edit',()=>openEditor(t)),button(tr('Trash','Corbeille','حذف'),'delete',()=>mutate('delete',{id:t.id})));if(manual){row.draggable=true;row.ondragstart=e=>{dragId=t.id;e.dataTransfer.setData('text/plain',t.id);row.classList.add('dragging')};row.ondragend=()=>{dragId='';row.classList.remove('dragging','drop-target')};row.ondragover=e=>{e.preventDefault();row.classList.add('drop-target')};row.ondragleave=()=>row.classList.remove('drop-target');row.ondrop=e=>{e.preventDefault();row.classList.remove('drop-target');reorder(dragId,t.id)};const i=result.indexOf(t);if(i>0)actions.append(button('↑','edit',()=>reorder(t.id,result[i-1].id),'Move up'));if(i<result.length-1)actions.append(button('↓','edit',()=>reorder(t.id,result[i+1].id),'Move down'));}}
 if(offline)actions.querySelectorAll('button').forEach(b=>b.disabled=true);row.append(info,actions);$('tasks').append(row);
 }
 if(view==='calendar')renderCalendar(active);if(view==='stats')renderStats(active);checkReminders();
}
function renderCalendar(active){const panel=$('calendar');panel.replaceChildren();const h=el('div','','calendar-head'),title=el('strong',month.toLocaleDateString(language,{month:'long',year:'numeric'}));h.append(button('‹','',()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);selectedDate='';render()},'Previous month'),title,button('›','',()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);selectedDate='';render()},'Next month'));panel.append(h);const grid=el('div','','calendar-days');for(let i=0;i<7;i++)grid.append(el('span',new Date(2024,0,1+i).toLocaleDateString(language,{weekday:'short'})));const first=new Date(month.getFullYear(),month.getMonth(),1),offset=(first.getDay()+6)%7,last=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();for(let i=0;i<offset;i++)grid.append(el('span',''));for(let d=1;d<=last;d++){const key=dateKey(new Date(month.getFullYear(),month.getMonth(),d)),count=active.filter(t=>t.due_date===key).length,b=button(String(d),'day'+(key===selectedDate?' selected':'')+(key===today()?' today':''),()=>{selectedDate=selectedDate===key?'':key;render()},key);if(count)b.append(el('small',count+' •'));grid.append(b);}panel.append(grid);if(selectedDate)panel.append(button(tr('Show whole month','Afficher le mois','عرض الشهر'),'text-btn',()=>{selectedDate='';render()}));}
function renderStats(active){const panel=$('stats');panel.replaceChildren();const done=active.filter(t=>t.is_done),overdue=active.filter(t=>!t.is_done&&t.due_date&&t.due_date<today()),grid=el('div','','stats-grid');for(const [label,n] of [[tr('Completed','Terminées','مكتملة'),done.length],[tr('Overdue','En retard','متأخرة'),overdue.length],[tr('Completion rate','Taux de réussite','نسبة الإنجاز'),active.length?Math.round(done.length/active.length*100)+'%':'0%']]){const item=el('div','','stats-cell');item.append(el('small',label),el('strong',n));grid.append(item);}panel.append(grid,el('h3',tr('Completed over the last 7 days','Terminées ces 7 derniers jours','الإنجاز خلال آخر 7 أيام')));const bars=el('div','','stat-bars'),days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const key=dateKey(d),n=done.filter(t=>t.completed_at&&dateKey(new Date(t.completed_at))===key).length;days.push({d,n});}const max=Math.max(1,...days.map(x=>x.n));for(const {d,n} of days){const r=el('div','','stat-row'),track=el('div','','stat-track'),bar=el('i','');bar.style.width=n/max*100+'%';track.append(bar);r.append(el('span',d.toLocaleDateString(language,{weekday:'short',day:'numeric'})),track,el('span',n));bars.append(r);}panel.append(bars);}
function checkReminders(){const box=$('reminders'),due=tasks.filter(t=>t.kind!=='note'&&!t.is_done&&t.reminder_at&&Date.parse(t.reminder_at)<=Date.now()&&!dismissed.has(t.id));box.hidden=!due.length;box.replaceChildren();if(!due.length)return;box.append(el('strong',tr('Reminders','Rappels','التذكيرات')));for(const t of due){const line=el('div',t.title+' ');line.append(button(tr('Dismiss','Ignorer','تجاهل'),'text-btn',()=>{dismissed.add(t.id);checkReminders()}));box.append(line);}}
function setOffline(value){offline=value;$('offline').hidden=!value;}
async function refresh(){if(busy||refreshing)return;refreshing=true;try{const [a,b]=await Promise.all([api('tasks'),api('trash')]);tasks=a.tasks;trash=b.tasks;loaded=true;setOffline(false);render();status(tr('Saved to your account','Enregistré sur votre compte','محفوظ في حسابك'));}catch(e){setOffline(!navigator.onLine||e instanceof TypeError);render();status(e.message);}finally{refreshing=false;}}
async function mutate(action,body){if(busy||refreshing||offline){status('Please reconnect or wait for the current request.');return false;}busy=true;status('Saving…');let ok=false;try{await api(action,body);ok=true;}catch(e){status(e.message);if(!navigator.onLine||e instanceof TypeError){setOffline(true);render();}}finally{busy=false;}if(ok)await refresh();return ok;}
function kindChange(){$('task-options').hidden=$('kind').value==='note';}
function openEditor(task){if(!loaded||busy||offline)return;editing=task?.id||null;$('editor-title').textContent=task?tr('Edit item','Modifier','تعديل'):tr('Add item','Ajouter','إضافة');$('kind').value=task?.kind||(view==='notes'?'note':'task');$('kind').disabled=!!task;$('title').value=task?.title||'';$('note').value=task?.note||'';$('due').value=task?.due_date||(view==='calendar'?selectedDate:'');$('priority').value=task?.priority||'normal';$('category').value=task?.category||$('category-filter').value||'';$('repeat').value=task?.repeat_rule||'none';const r=task?.reminder_at?new Date(task.reminder_at):null;$('reminder').value=r?dateKey(r)+'T'+String(r.getHours()).padStart(2,'0')+':'+String(r.getMinutes()).padStart(2,'0'):'';$('checklist').value=checklist(task||{}).map(x=>x.title).join('\n');$('error').textContent='';kindChange();$('editor').showModal();$('title').focus();}
$('kind').onchange=kindChange;$('add-task').onclick=()=>openEditor();$('cancel').onclick=()=>$('editor').close();$('search').oninput=render;['filter','sort','category-filter'].forEach(id=>$(id).onchange=render);$('refresh').onclick=refresh;
document.querySelectorAll('[data-view]').forEach(n=>n.onclick=()=>{view=n.dataset.view;$('filter').value='all';$('search').value='';$('category-filter').value='';document.querySelectorAll('[data-view]').forEach(i=>{i.classList.toggle('active',i===n);i.setAttribute('aria-pressed',String(i===n))});render()});
$('task-form').onsubmit=async e=>{e.preventDefault();const title=$('title').value.trim(),kind=$('kind').value,old=tasks.find(t=>t.id===editing),items=$('checklist').value.split('\n').map(x=>x.trim()).filter(Boolean);if(!title||items.length>30||items.some(x=>x.length>250)){ $('error').textContent='Enter a title and at most 30 subtasks (250 characters each).';return;}const body={title,kind,note:$('note').value.trim(),category:$('category').value.trim(),due_date:kind==='note'?'':$('due').value,priority:$('priority').value,repeat_rule:kind==='note'?'none':$('repeat').value,reminder_at:kind==='note'||!$('reminder').value?'':new Date($('reminder').value).toISOString(),subtasks:JSON.stringify(items.map(title=>({title,done:checklist(old||{}).find(x=>x.title===title)?.done||false})))};if(body.repeat_rule!=='none'&&!body.due_date){$('error').textContent='Choose a due date for recurring tasks.';return;}if(editing)body.id=editing;const submit=e.currentTarget.querySelector('[type=submit]');submit.disabled=true;if(await mutate(editing?'update':'create',body))$('editor').close();else $('error').textContent=$('status').textContent;submit.disabled=false;};
window.addEventListener('offline',()=>{setOffline(true);render()});window.addEventListener('online',refresh);setInterval(checkReminders,30000);
$('export').onclick=async()=>{try{const data=await api('backup');const blob=new Blob([JSON.stringify({format:'OKS NOTES v1',exported:new Date().toISOString(),tasks:data.tasks},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='oks-notes-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}catch(e){status(e.message);}};
$('restore-backup').onclick=()=>$('backup-file').click();$('backup-file').onchange=async()=>{const f=$('backup-file').files[0];$('backup-file').value='';if(!f)return;try{if(f.size>5e6)throw Error('Backup too large');const data=JSON.parse(await f.text()),items=data.tasks;if(data.format!=='OKS NOTES v1'||!Array.isArray(items)||!items.length||items.length>100||JSON.stringify(items).length>280000)throw Error('Choose a valid OKS backup containing 1–100 items, under 280 KB.');if(confirm('Import '+items.length+' items as new copies? Trashed items will be restored as active items.'))await mutate('import',{tasks:items});}catch(e){status(e.message);}};
function loginMessage(){return tr('Log in to open your workspace.','Connectez-vous pour ouvrir votre espace.','سجّل الدخول لفتح مساحة عملك.')}
function accountLinks(){
 $('login-link').hidden=!!identity;
 $('logout-link').hidden=!identity;
 $('access-logout').hidden=!identity;
 $('access-login').hidden=!!identity;
}
function signedOut(){
 const hadAccount=!!identity||loaded;
 tasks=[];trash=[];loaded=false;profile=null;identity=null;avatarChange=null;
 if(hadAccount){
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  window.dispatchEvent(new Event('oks-signed-out'));
  render();
 }
 $('profile-name').textContent=tr('My account','Mon compte','حسابي');
 $('avatar-letter').hidden=false;$('avatar-letter').textContent='O';
 $('avatar-image').hidden=true;$('avatar-image').removeAttribute('src');
 $('account').textContent='';$('import').hidden=true;
 accountLinks();$('access-message').textContent=loginMessage();
}
$('access-close').onclick=()=>$('access-dialog').close();
$('access-retry').onclick=()=>location.reload();
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
(async()=>{try{const account=await api('me');if(account.email?.endsWith('@local.invalid'))account.email=decodeURIComponent(account.email);identity=account;accountLinks();profile=await api('profile');updateProfile();
 if($('access-dialog').open){$('access-dialog').close();$('profile-open').click()}await refresh();const old=typeof window.legacy==="function"?window.legacy():[];const key='oks.cloud.imported.'+account.id;if(old.length&&!localStorage.getItem(key)){$('import').hidden=false;$('import').onclick=async()=>{if(confirm('Copy your old browser tasks to this online account?')&&await mutate('import',{tasks:old.slice(0,100).map(t=>({title:t.title,is_done:t.isDone?1:0}))})){try{localStorage.setItem(key,'1')}catch{}$('import').hidden=true;}};}}catch(e){$('access-message').textContent=e.status===401?loginMessage():tr('Account unavailable. Try reconnecting.','Compte indisponible. Réessayez.','تعذّر تحميل الحساب. عاود المحاولة.');status($('access-message').textContent);}})();
window.addEventListener('focus',()=>{if(loaded)refresh();});

function updateProfile(){
 OKSTheme.set(profile?.theme||'system');
 language=profile?.language||'en';translate();
 const name=profile?.display_name||identity?.email?.split('@')[0]||'My account';
 $('profile-name').textContent=name;$('avatar-letter').textContent=name[0].toUpperCase();$('account').textContent=identity?.email||'Signed-in account';
 $('avatar-image').hidden=!profile?.has_avatar;$('avatar-letter').hidden=!!profile?.has_avatar;
 if(profile?.has_avatar)$('avatar-image').src='/api/avatar?v='+encodeURIComponent(profile.updated_at||'1');
}
$('profile-open').onclick=()=>{
 if(!profile||!identity){
 accountLinks();
 if(!$('access-message').textContent)$('access-message').textContent=loginMessage();
 $('access-dialog').showModal();return;
 }
 avatarChange=null;$('profile-error').textContent='';$('photo').value='';$('theme-choice').value=profile.theme||'system';$('language').value=profile.language||'en';
 $('display-name').value=profile.display_name||identity.email?.split('@')[0];$('age').value=profile.age??'';
 $('preview-photo').hidden=!profile.has_avatar;$('photo-placeholder').hidden=!!profile.has_avatar;$('photo-placeholder').textContent=$('display-name').value[0]?.toUpperCase()||'O';
 if(profile.has_avatar)$('preview-photo').src=$('avatar-image').src;
 $('profile-dialog').showModal();
};
$('theme-choice').onchange=()=>OKSTheme.preview($('theme-choice').value);
$('profile-dialog').addEventListener('close',()=>OKSTheme.set(profile?.theme||'system'));
$('profile-cancel').onclick=()=>$('profile-dialog').close();
$('remove-photo').onclick=()=>{avatarChange='remove';$('photo').value='';$('preview-photo').hidden=true;$('photo-placeholder').hidden=false;};
$('photo').onchange=async()=>{
 const file=$('photo').files[0];if(!file)return;
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024){$('profile-error').textContent='Choose a JPG, PNG or WebP smaller than 10 MB.';return;}
 try{const image=await createImageBitmap(file);const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');const side=Math.min(image.width,image.height);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,256,256);ctx.drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,256,256);image.close();avatarChange=canvas.toDataURL('image/jpeg',.83);$('preview-photo').src=avatarChange;$('preview-photo').hidden=false;$('photo-placeholder').hidden=true;$('profile-error').textContent='';}catch{$('profile-error').textContent='Could not open that image.';}
};
$('profile-form').onsubmit=async e=>{
 e.preventDefault();const name=$('display-name').value.trim(),age=$('age').value===''?null:Number($('age').value);
 if(!name){$('profile-error').textContent='Enter a display name.';return;}
 const submit=e.currentTarget.querySelector('[type=submit]');submit.disabled=true;
 try{profile=await api('profile',{display_name:name,age,avatar:avatarChange,theme:$('theme-choice').value,language:$('language').value});updateProfile();$('profile-dialog').close();}catch(error){$('profile-error').textContent=error.message;}finally{submit.disabled=false;}
};
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;}else $('install-dialog').showModal();};
$('install-close').onclick=()=>$('install-dialog').close();
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
