'use strict';
(()=>{
const $=id=>document.getElementById(id), M=window.OKSVoiceModel,T=s=>window.OKSI18n.t(s,language), say=(en,fr,ar)=>({en,fr,ar}[replyLanguage||language]||en);
let turns=[],matchContext=null,lastPlace=null,pending=null,recognition=null,listening=false,working=false,weatherCity='',weatherDate='',conversationOwner='',generation=0,replyLanguage='',speechBase='',handsFree=false,sendTimer=null,restartTimer=null;
const preferred=()=> $('voice-language').value==='auto'?language:$('voice-language').value;
const detect=text=>/[\u0600-\u06ff]/.test(text)?'ar':/\b(bonjour|merci|je|vous|météo|quel|ajoute|demain|salut|français)\b/i.test(text)?'fr':preferred();
const speechLang=(l=preferred())=>({en:'en-US',fr:'fr-FR',ar:'ar-MA'}[l]||'en-US');
const name=()=>profile?.display_name||identity?.email?.split('@')[0]||'';
const locDate=d=>new Date(d+'T12:00:00').toLocaleDateString(language,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function resumeMic(){if(!handsFree||!$('voice-dialog').open)return;clearTimeout(restartTimer);restartTimer=setTimeout(()=>{if(!handsFree||!$('voice-dialog').open)return;if(working){resumeMic();return;}if(!listening&&!window.speechSynthesis?.speaking)startMic();},500);}
function speak(text){if(!$('voice-speak').checked||!('speechSynthesis'in window)){resumeMic();return;}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(window.OKSMath?.spoken(text)||text),l=detect(text);u.lang=speechLang(l);const voices=speechSynthesis.getVoices();const v=voices.find(v=>v.lang.toLowerCase()===u.lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(l));if(!v&&voices.length){$('voice-status').textContent=say('No matching speech voice installed.','Aucune voix correspondante installée.','ما كاينش صوت عربي مناسب فالجهاز.');resumeMic();return;}u.voice=v||null;u.rate=.93;u.onend=resumeMic;u.onerror=resumeMic;speechSynthesis.speak(u);}catch{resumeMic();}}
function bubble(text,mine=false,voice=true){const c=$('voice-chat'),r=document.createElement('div');r.className='voice-bubble '+(mine?'voice-user':'voice-assistant');if(!mine&&window.OKSMath)window.OKSMath.render(r,text);else r.textContent=text;c.append(r);while(c.children.length>60)c.firstElementChild.remove();c.scrollTop=r.offsetHeight>c.clientHeight?r.offsetTop:c.scrollHeight;if(!mine&&voice)speak(text);}
function greet(voice=false){bubble(say('Hi '+name()+'! I can help you plan your day, check the weather, and schedule tasks. What would you like to do?','Bonjour '+name()+' ! Je peux organiser votre journée, consulter la météo ou planifier une tâche.','سلام '+name()+'! نقدر نعاونك تنظم نهارك، تعرف الطقس، أو تزيد مهمة بموعد. شنو بغيتي ندير؟'),false,voice);}
function reset(){working=false;matchContext=null;turns=[];stopVoice();$('voice-text').value='';$('local-status').textContent='';generation++;replyLanguage='';pending=null;lastPlace=null;weatherCity='';weatherDate='';$('voice-chat').replaceChildren();$('voice-confirm').replaceChildren();$('voice-status').textContent='';greet();}
function textButton(label,fn,cls=''){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=fn;return b;}
function describe(p){return p.title+(p.repeat==='daily'?say(' · Daily',' · Chaque jour',' · كل نهار'):'')+(p.date?' — '+locDate(p.date):'')+(p.time?' · '+p.time:'');}
function confirmation(p){pending={...p,step:'confirm'};const box=$('voice-confirm');box.replaceChildren();const card=document.createElement('div');card.className='voice-task-preview';
const h=document.createElement('strong');h.textContent=say('Ready to save','Prêt à enregistrer','جاهزة للحفظ');const detail=document.createElement('p');detail.textContent=describe(p);card.append(h,detail,textButton(T('Confirm task'),saveTask,'save'),textButton(T('Edit before saving'),editTask),textButton(T('Cancel'),()=>{pending=null;box.replaceChildren();bubble(say('Cancelled.','Annulé.','لغيت العملية.'));}));box.append(card);bubble(say('I can add '+describe(p)+'. Shall I save it?','Je peux ajouter '+describe(p)+'. Je confirme ?','غادي نزيد ليك: '+describe(p)+'. واش نأكد الحفظ؟'));}
async function saveTask(){if(!pending||pending.step!=='confirm'||working)return;const p=pending;if(!loaded||offline){bubble(say('Connect to the internet to save.','Reconnectez-vous pour enregistrer.','تاصل بالإنترنت باش نحفظ المهمة.'));return;}working=true;const old=pending;try{const body={title:p.title,kind:p.kind==='note'?'note':'task',note:'',due_date:p.kind==='note'?'':p.date||'',priority:'normal',category:'',repeat_rule:p.repeat||'none',reminder_at:p.kind!=='note'&&p.date&&p.time?new Date(p.date+'T'+p.time+':00').toISOString():'',subtasks:'[]'};const ok=await mutate('create',body);if(ok){pending=null;$('voice-confirm').replaceChildren();bubble(say('Done, '+name()+'. I saved '+describe(p)+'.','C’est enregistré, '+name()+' : '+describe(p)+'.','صافي '+name()+'، حفظت ليك '+describe(p)+'.'));}else{pending=old;bubble(say('I could not save the task. Try again.','Impossible d’enregistrer. Réessayez.','ما قدرتش نحفظ المهمة. عاود حاول.'));}}finally{working=false;}}
function editTask(){const p=pending;if(!p||!loaded||offline)return;pending=null;$('voice-confirm').replaceChildren();$('voice-dialog').close();openEditor();$('kind').value=p.kind==='note'?'note':'task';kindChange();$('repeat').value=p.repeat||'none';$('title').value=p.title;$('due').value=p.date||'';if(p.date&&p.time)$('reminder').value=p.date+'T'+p.time;}
function askTask(p){if(!p.title||/^(?:task|tache|مهمة|تاسك|note|ملاحظة)$/i.test(M.normalize(p.title))){pending={...p,step:'title'};bubble(say('What should I call the task?','Quel est le titre de la tâche ?','شنو سميت المهمة؟'));return;}if(p.kind!=='note'&&!p.date){pending={...p,step:'date'};bubble(say('What date should I schedule it for? You can say tomorrow, Friday, or 25 December.','Pour quelle date ? Par exemple demain, vendredi ou le 25 décembre.','فاش بغيتيها؟ مثلاً غدا، الجمعة، أو 25 دجنبر.'));return;}confirmation(p);}
async function getWeather(city,date,country='',chosen=null,recover=true){if(!city){pending={kind:'weather',step:'city',date};bubble(say('Which city should I check?','Dans quelle ville ?','فأي مدينة بغيتي تعرف الطقس؟'));return;}if(city.length>100){bubble(say('Please enter just the city name.','Indiquez seulement le nom de la ville.','كتب غير سميت المدينة.'));return;}if(/^(?:ديالي|مدينتي|في|المغرب|[=<>\s]+)$/.test(M.normalize(city))||/[=<>]/.test(city)){pending={step:'city',date};bubble(say('What city are you in?','Dans quelle ville êtes-vous ?','شنو سميت المدينة ديالك؟'));return;}const run=++generation;working=true;weatherCity=city;weatherDate=date;$('voice-status').textContent=say('Checking live weather…','Consultation de la météo…','كنقلب على الطقس دابا…');try{
let cityInfo=chosen;
if(!cityInfo){lastPlace=null;const location=M.locationQuery(city,country);if(!location.city){pending={step:'city',date};bubble(say('Which city?','Quelle ville ?','شنو سميت المدينة؟'));return;}
const geo=new URL('https://geocoding-api.open-meteo.com/v1/search');geo.search=new URLSearchParams({name:location.city,count:'15',language:replyLanguage||language,format:'json'});if(location.countryCode)geo.searchParams.set('countryCode',location.countryCode);const candidates=[];
const queries=[location.city];
if(location.city==='Safi'&&location.countryCode==='MA')queries.push('آسفي','Asfi');
for(const term of queries){
 geo.searchParams.set('name',term);
 const res=await fetch(geo,{signal:AbortSignal.timeout(9000)});if(!res.ok)throw Error('geocode');
 const data=await res.json();if(run!==generation)return;
 candidates.push(...(data.results||[]).filter(x=>Number.isFinite(x.latitude)&&Number.isFinite(x.longitude)&&(!location.countryCode||x.country_code===location.countryCode)));
 if(candidates.length)break;
}
// GeoNames 2537881. Only use this coordinate for an explicit Moroccan city match.
if(location.city.toLowerCase()==='safi'&&location.countryCode==='MA'&&!candidates.some(x=>x.id===2537881))candidates.unshift({name:say('Safi','Safi','آسفي'),country:say('Morocco','Maroc','المغرب'),country_code:'MA',id:2537881,latitude:32.29939,longitude:-9.23718});
if(!candidates.length){pending={kind:'weather',step:'city',date};bubble(say('I could not find that place. Give me its city and country, or a nearby town.','Je ne trouve pas ce lieu. Donnez la ville et le pays, ou une ville voisine.','فهمت «'+location.city+'» ولكن ما لقيتهاش. عاود غير الاسم بتهجئة أخرى، أو قول أقرب مدينة.'));return;}
const exact=candidates.filter(x=>M.normalize(M.locationQuery(x.name).city)===M.normalize(location.city));const plausible=exact.length?exact:candidates;const choices=plausible.slice(0,5);
if(choices.length>1){pending={kind:'weather',step:'location',date,city,choices};const box=$('voice-confirm');box.replaceChildren();for(const [i,c] of choices.entries())box.append(textButton((i+1)+'. '+[c.name,c.admin1,c.country].filter(Boolean).join(', '),()=>{pending=null;box.replaceChildren();getWeather(city,date,country,c);},'edit'));const spoken=choices.map((c,i)=>(i+1)+'. '+[c.name,c.admin1,c.country].filter(Boolean).join(', ')).join(say('; ','; ','؛ '));bubble(say('I found several places: ','J’ai trouvé plusieurs lieux : ','لقيت هاد البلايص: ')+spoken+say('. Tell me the number or the country.','. Dites le numéro ou le pays.','، قول لي الرقم ولا الدولة اللي قصدتي.'));return;}
cityInfo=choices[0];}
lastPlace=cityInfo;const url=new URL('https://api.open-meteo.com/v1/forecast');url.search=new URLSearchParams({latitude:String(cityInfo.latitude),longitude:String(cityInfo.longitude),current:'temperature_2m,weather_code',daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',timezone:'auto',forecast_days:'16'});const w=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!w.ok)throw Error('weather');const result=await w.json();if(run!==generation)return;const days=result.daily,idx=days?.time.indexOf(date);if(idx==null||idx<0){bubble(say('Weather forecasts are only available for the next 16 days.','Les prévisions couvrent seulement les 16 prochains jours.','نقدر نعطيك التوقعات غير للأيام 16 الجاية.'));return;}const code=days.weather_code[idx];const cond=code===0?say('clear sky','ciel dégagé','الجو صافي'):code<=3?say('partly cloudy','partiellement nuageux','السحاب قليل'):code<=48?say('fog','brouillard','الضباب'):code<=67?say('rain','pluie','الشتا'):code<=77?say('snow','neige','الثلج'):code<=82?say('showers','averses','زخات مطر'):code<=86?say('snow showers','averses de neige','زخات ثلج'):say('thunderstorms','orages','عواصف رعدية');const place=cityInfo.name+(cityInfo.country?', '+cityInfo.country:'');const low=days.temperature_2m_min[idx],high=days.temperature_2m_max[idx],chance=days.precipitation_probability_max[idx];const current=date===days.time[0]&&Number.isFinite(result.current?.temperature_2m)?say(' Right now '+Math.round(result.current.temperature_2m)+'°C.',' En ce moment '+Math.round(result.current.temperature_2m)+' °C.',' دابا '+Math.round(result.current.temperature_2m)+' درجة.'):'';bubble(say('In '+place+', '+locDate(date)+': '+cond+'. '+Math.round(low)+' to '+Math.round(high)+'°C. Rain chance '+(chance??'—')+'%.'+current,'À '+place+', '+locDate(date)+' : '+cond+'. De '+Math.round(low)+' à '+Math.round(high)+' °C. Risque de pluie '+(chance??'—')+'%.'+current,'ف'+place+'، '+locDate(date)+'، '+cond+'. الحرارة بين '+Math.round(low)+' و'+Math.round(high)+' درجة. احتمال الشتا '+(chance??'—')+'%.'+current));pending=null;
}catch{if(run===generation)bubble(say('I cannot reach the weather service right now. Try again later.','Le service météo est indisponible. Réessayez plus tard.','ما قدرتش نتاصل بخدمة الطقس دابا. عاود جرب من بعد.'));}finally{working=false;$('voice-status').textContent='';}}
async function process(text){text=text.trim().slice(0,500);if(!text||working)return;$('voice-status').textContent='';$('local-status').textContent='';clearTimeout(sendTimer);if(listening){const old=recognition;recognition=null;listening=false;old.abort();$('voice-listen').textContent=T(handsFree?'Stop microphone':'Start microphone');}replyLanguage=detect(text);const history=[...$('voice-chat').children].slice(-10).map(x=>({role:x.classList.contains('voice-user')?'user':'assistant',text:x.textContent}));bubble(text,true,false);$('voice-text').value='';const norm=M.normalize(text);
if(/^(?:stop listening|stop microphone|arrete le micro|وقف الميكروفون|حبس الميكرو|وقف الاستماع)[.!؟]*$/.test(norm)){stopVoice();bubble(say('Microphone off.','Micro coupé.','طفيت الميكروفون.'));return;}
if(/^(?:help|aide|شنو كتقدر دير|شنو تقدر دير|مساعدة)[?؟.]*$/.test(norm)){bubble(say('Ask me about the weather or your schedule, dictate a note, or add a task.','Demandez la météo, votre agenda, une note ou une tâche.','سولني على الجو ولا على برنامجك، أو قول لي كتب ملاحظة، ولا زيد ليا مهمة.'));return;}
if(!pending&&/^(?:قرا ليا الملاحظات|قرا الملاحظات|read my notes|lis mes notes)[.!؟]*$/.test(norm)){const notes=tasks.filter(t=>t.kind==='note').slice(0,5);bubble(notes.map(t=>t.title).join('، ')||say('No notes yet.','Aucune note.','ما عندك حتى ملاحظة.'));return;}
if(!pending&&/^(?:شنو باقي ليا|شنو بقى ليا|remaining tasks|mes taches restantes)[?؟.]*$/.test(norm)){const list=tasks.filter(t=>t.kind==='task'&&!t.is_done);bubble(list.length?list.slice(0,8).map(t=>t.title).join('، '):say('Nothing pending.','Rien en attente.','ما بقات حتى مهمة.'));return;}

const team=[['manchester city',/مانشستر سيتي|manchester city/],['manchester united',/مانشستر يونايتد|manchester united/],['paris saint-germain',/باريس سان جيرمان|psg|paris saint/],['atletico madrid',/اتلتيكو|atletico madrid/],['bayern munich',/بايرن|bayern/],['borussia dortmund',/دورتموند|dortmund/],['chelsea',/تشيلسي|chelsea/],['juventus',/يوفنتوس|juventus/],['internazionale',/انتر ميلان|inter milan/],['ac milan',/ميلان|ac milan/]].find(([,r])=>r.test(norm))?.[0]||(/الريال|ريال مدريد|real madrid/.test(norm)?'real madrid':/برشلون|البارصا|barcelona/.test(norm)?'barcelona':/ليفربول|liverpool/.test(norm)?'liverpool':/ارسنال|arsenal/.test(norm)?'arsenal':/فياريال|villarreal/.test(norm)?'villarreal':'');
const scorers=/مارك|سجل|هداف|الاهداف|البيوت|هدف|butteur|buteur|marque|scor(?:er|ed)|goals?|دقيق[هة]/.test(norm);
const scoreAsk=scorers||/ربح|خسر|ماتش|نتيج|لعب|score|win|won|match|result|ضد/.test(norm)||(team&&/شحال/.test(norm));
if(scoreAsk&&(team||matchContext&&/مارك|ضد|ربح|سجل|هدف|دقيق[هة]|scor|but|لعب|شكون|ماتش/.test(norm))&&!/(مهم[هة]|زيد|ذكرني|ملاحظ|تاسك|task|note|طقس|الجو|الساعة)/.test(norm)){
 pending=null;$('voice-confirm').replaceChildren();const club=team||matchContext.club;
 const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
 const date=/البارح|امس|لبارح|yesterday|hier/.test(norm)?M.dayKey(yesterday):M.datePart(text).date||(matchContext?.club===club?matchContext.date:M.dayKey(new Date()));
 const cached=matchContext?.club===club&&matchContext.date===date?matchContext.game:null;matchContext={club,date};const run=++generation;working=true;$('local-status').textContent='ESPN';
 try{const {events}=cached?{events:[cached]}:await api('football',{date,club});if(run!==generation)return;
 const game=events.find(e=>M.dayKey(new Date(e.date))===date&&e.teams.some(t=>M.normalize(t.name).includes(club)));
 if(!game||!game.finished||!game.teams.every(t=>/^\d+$/.test(String(t.score))))bubble(say('No confirmed final score for ','Aucun résultat final confirmé le ','ما لقيتش نتيجة نهائية مؤكدة فـ ')+locDate(date));
 else{
 matchContext.game=game;
 const [x,y]=game.teams;
 const result=+x.score===+y.score?say('Draw','Match nul','تعادل'):(+x.score>+y.score?x.name:y.name)+say(' won',' a gagné',' ربح');
 const mismatch=/فياريال|فياريال|فالفارير|فيارريال|فيا ريال|villarreal/.test(norm)&&!game.teams.some(t=>/villarreal/i.test(t.name));
 let answer=(mismatch?say('The opponent on that date was not Villarreal. ','Ce jour-là, ce n’était pas Villarreal. ','فهاد التاريخ الخصم ما كانش فياريال. '):'')+result+'. '+x.name+' '+x.score+'، '+y.name+' '+y.score+'. '+locDate(date);
 const count=Number(x.score)+Number(y.score),goals=game.goals||[];
 if(goals.length&&goals.length===count)answer+=say('. Scorers: ','. Buteurs : ','. اللي ماركاو: ')+goals.map(g=>g.name+(g.minute?' '+say('minute ','minute ','فالدقيقة ')+g.minute.replace(/['’]/g,''):'')+(g.own?say(' (own goal)',' (contre son camp)',' (ضد مرماه)'):'')).join('، ');
 else if(scorers)answer+=count?say('. Scorers not confirmed.','. Buteurs non confirmés.','. ما تأكدتش من أسماء المسجلين.'):say('. No goals.','. Aucun but.','. ما تسجل حتى هدف.');
 bubble(answer);
 }
 }catch{if(run===generation)bubble(say('Scores unavailable.','Résultats indisponibles.','تعذر الاتصال بمصدر النتائج.'));}finally{working=false;}return;}
if(weatherCity&&/(?:اسم|سمي[ةه])\s+(?:ال)?مدين[ةه]/.test(norm)&&!pending){await getWeather(text,weatherDate||today());return;}
if(pending&&/^(cancel|annule|الغاء|لغي|وقف)([.!،؟\s]|$)/i.test(norm)){pending=null;$('voice-confirm').replaceChildren();bubble(say('Cancelled.','Annulé.','لغيت العملية.'));return;}
if(pending?.step==='confirm'){if(/^(yes|confirm|save|oui|confirme|enregistre|اه|نعم|ايه|واخا|صافي|اكد|حفظ|سجل)([.!،؟\s]|$)/i.test(norm)){await saveTask();return;}if(/^(no|cancel|non|annule|لا|الغاء|لغي)/i.test(norm)){pending=null;$('voice-confirm').replaceChildren();bubble(say('Cancelled.','Annulé.','لغيت.'));return;}pending=null;$('voice-confirm').replaceChildren();}
if(pending?.step==='location'){const q=pending;const nums={'واحد':1,'الاول':1,'الاولى':1,'one':1,'first':1,'un':1,'premier':1,'جوج':2,'زوج':2,'اثنين':2,'الثاني':2,'الثانيه':2,'two':2,'second':2,'deux':2,'ثلاثة':3,'ثلاثه':3,'الثالث':3,'three':3,'trois':3,'اربعة':4,'اربعه':4,'الرابع':4,'four':4,'quatre':4,'خمسة':5,'خمسه':5,'الخامس':5,'five':5,'cinq':5};const stripped=norm.replace(/^(?:رقم|number|numero|الاختيار|اختار)\s+/,'').replace(/[.?!؟]+$/,'');const i=(Number(stripped)||nums[stripped]||0)-1;const selected=q.choices[i]||q.choices.find(x=>[x.name,x.country,x.admin1].some(n=>n&&M.normalize(n)===norm));pending=null;$('voice-confirm').replaceChildren();if(selected){await getWeather(q.city,q.date,'',selected);return;}await getWeather(q.city+', '+text,q.date);return;}
if(pending?.step==='city'){const d=pending.date;pending=null;const next=M.parse(text);if(next.kind==='weather'||next.kind==='unknown'){await getWeather(next.city||text,next.kind==='weather'?next.date:d);return;}}
if(pending?.step==='title'){const p=pending;pending=null;const dp=M.datePart(text),tp=M.timePart(text);askTask({...p,title:text,date:dp.date||p.date,time:tp.time||p.time});return;}
if(pending?.step==='date'){const p=pending;const dp=M.datePart(text),tp=M.timePart(text);if(/^(no date|sans date|بلا تاريخ|بدون تاريخ)$/i.test(norm)){confirmation({...p,date:''});return;}if(!dp.date){bubble(say('I need a valid date, such as 2027-01-25.','Indiquez une date valide, par exemple 25/01/2027.','عطيني تاريخ واضح، مثلاً 25/01/2027.'));return;}confirmation({...p,date:dp.date,time:tp.time||p.time});return;}
const clockMatch=norm.match(/(?:الساعة|الساعه|الوقت|التاريخ|time|date|heure)(?:\s+(?:دابا|الان|اليوم|is it))?\s+(?:في\s+|ف\s*|in\s+|a\s+)(.+)/);
if(clockMatch&&!/مهم[ةه]|زيد|ذكرني|task|تاريخ (?:الحرب|المغرب)/.test(norm)){
 const location=M.locationQuery(clockMatch[1]);const geo=new URL('https://geocoding-api.open-meteo.com/v1/search');
 geo.search=new URLSearchParams({name:location.city,count:'5',language:replyLanguage||language,...(location.countryCode?{countryCode:location.countryCode}:{})});
 const run=++generation;working=true;
 try{const data=await (await fetch(geo,{signal:AbortSignal.timeout(9000)})).json();if(run!==generation)return;
 const candidates=(data.results||[]).filter(x=>x.timezone);const c=candidates[0];
 if(!c||candidates.some(x=>x.timezone!==c.timezone)){bubble(say('Which city and country?','Quelle ville et quel pays ?','عاود السؤال باسم المدينة والدولة باش نحدد التوقيت.'));return;}
 bubble([c.name,c.country,new Date().toLocaleString(replyLanguage||language,{timeZone:c.timezone,dateStyle:'full',timeStyle:'short'})].join('، '));
 }catch{if(run===generation)bubble(say('Time zone unavailable.','Fuseau introuvable.','ما تأكدتش من المنطقة الزمنية.'));}finally{working=false;}return;}
if(/^(?:اشنو|شنو|اش|ما هو|ماهو|عطيني|شحال)[\s]+(?:هو\s+)?(?:تاريخ اليوم|التاريخ اليوم|نهار اليوم|التاريخ ديال اليوم)[؟?!.]*$/.test(norm)){bubble(locDate(M.dayKey(new Date())));return;}
let p=M.parse(text);if(p.kind==='task'&&/يومي[ةه]|كل نهار|كل يوم|daily|every day|chaque jour|quotidienne/.test(norm)){p.repeat='daily';p.date=p.date||M.dayKey(new Date());p.title=p.title.replace(/^(?:بغيتك?\s+)?(?:ت?زيد|دير)\s*(?:ليا|لي)?\s*(?:واحد\s+)?(?:مهم[ةه])?\s*/,'').replace(/يومي[ةه]|كل نهار|كل يوم|daily|every day|chaque jour|quotidienne/ig,'').replace(/^(?:\s*(?:ديالي|اني|أني|انني|أنني|باش|task|tâche)\s+)+/i,'').trim();}if(weatherCity&&/^(today|tomorrow|demain|aujourd.hui|اليوم|غدا)$/.test(norm)){await getWeather(weatherCity,p.date,'',lastPlace);return;}
if(p.kind==='unknown'||p.kind==='hello'&&text.length>22){
 const run=++generation;working=true;$('local-status').textContent=say('Searching…','Recherche…','كنقلب…');
 const lang=replyLanguage||language;
 const topic=text.replace(/^(?:(?:عفاك|ممكن|بغيتك|واش|تقدر|شرح|اشرح|شرحلي|تشرح|فسر|عرف|لي|ليا|شنو|شكون|اشنو|هو|هي|ما هو|ما هي|من هو|عطيني|معلومات على|what is|who is|explain|tell me about|explique|qui est|c'est quoi|qu’est-ce que)\s+)+/i,'').replace(/[؟?!.,،]+$/,'').trim();
 const research=/^(عفاك |ممكن |بغيتك |واش |تقدر )*(شرح|اشرح|فسر|عرف|تشرح|اشنو|شنو|شكون|ما هو|ما هي|من هو|عطيني معلومات|what is|who is|tell me about|explain|explique|qui est|c'est quoi|qu’est-ce que)/i.test(norm);
 try{
 if($('cloud-answer').checked){
 const own=personalMode();
 if(own&&(!personalKey||keyOwner!==identity?.id)){clearKey();bubble(T('Check your personal API key.'));return;}
 const selectedKey=personalKey;
 try{const {reply}=await (own?api('ask-personal',{message:text,turns,personalKey}):api('ask',{message:text,turns}));
 if(run!==generation||own!==personalMode()||selectedKey!==personalKey||!$('cloud-answer').checked)return;
 if(own)$('key-status').textContent='✓ '+T('My API key');turns=[...turns,{role:'user',text},{role:'model',text:reply}].slice(-6);$('local-status').textContent='Gemini';bubble(reply);return;}
 catch(e){if(run!==generation||own!==personalMode()||selectedKey!==personalKey||!$('cloud-answer').checked)return;
 if(own){
 const invalid=[400,401,403].includes(e.status);
 if(invalid)clearKey();
 const msg=T(invalid?'Check your personal API key.':e.status===429?'Personal quota limit reached.':'Personal Gemini unavailable. Try again later.');
 $('key-status').textContent=msg;bubble(msg);return;
 }
 $('local-status').textContent='Gemini · '+(e.status||'offline');}}
 else $('local-status').textContent='';
 if($('reference-search').checked&&topic&&topic.length<=120&&(research||topic.split(/\s+/).length<=4)&&!/@|\d{6}|ديالي|حسابي|عنواني|كلمة السر|password|my |مهامي|البارح|امس|yesterday|today|الان|اليوم|دابا/.test(norm)){
 const {pages}=await api('learn',{query:topic,lang});if(run!==generation)return;
 if(pages?.length){const article=pages[0];const summary=article.excerpt.split(/(?<=[.!؟])\s+/).slice(0,3).join(' ').trim();bubble(summary.length>700?summary.slice(0,690)+'…':summary);
 const link=document.createElement('a');link.href=article.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Wikipedia · '+article.title+' · CC BY-SA';$('local-status').replaceChildren(link);return;}}
 bubble(say('Which topic should I look up? Say its name or enable Gemini for conversation.','Quel sujet voulez-vous explorer ? Dites son nom ou activez Gemini.','شنو بالضبط بغيتي نشرح ليك؟ قول ليا اسم الموضوع، أو فعّل Gemini للحوار المفتوح.'));
 }catch{if(run===generation)bubble(say('Reference unavailable. Try another topic.','Source indisponible. Essayez un autre sujet.','ما وصلتش للموسوعة دابا. تقدر تعاود من بعد.'));}finally{working=false;}return;}
if(p.kind==='weather'){await getWeather(p.city||weatherCity,p.date,p.country||'',p.city?null:lastPlace);return;}if(weatherCity&&p.date&&(p.kind==='unknown'||/^(today|tomorrow|demain|aujourd.hui|اليوم|غدا)$/.test(norm))){await getWeather(weatherCity,p.date,'',lastPlace);return;}if(p.kind==='task'||p.kind==='note'){askTask(p);return;}if(p.kind==='focus'){if(!p.seconds||p.seconds>35999999){bubble(say('Choose a duration between 1 minute and 9999 hours.','Choisissez une durée valide.','اختار مدة صالحة.'));return;}bubble(say('I set your focus duration. Press Start when ready.','La durée est prête. Appuyez sur Démarrer.','وجدت ليك مدة التركيز. ضغط على بدء ملي تكون واجد.'));$('voice-dialog').close();window.OKSFocus.open(p.seconds);return;}if(p.kind==='agenda'){const list=tasks.filter(t=>!t.is_done&&t.kind==='task'&&t.due_date===p.date);bubble(list.length?say('For '+locDate(p.date)+', you have: ','Pour le '+locDate(p.date)+' : ','ف'+locDate(p.date)+' عندك: ')+list.map(t=>t.title).join('، '):say('No pending tasks for '+locDate(p.date)+'.','Aucune tâche pour le '+locDate(p.date)+'.','ما عندك حتى مهمة معلقة ف'+locDate(p.date)+'.'));return;}if(p.kind==='hello'){greet(true);return;}if(p.kind==='clock'){bubble(say('It is ','Il est ','دابا الساعة ')+new Date().toLocaleTimeString(language,{hour:'2-digit',minute:'2-digit'}));return;}bubble(say('I can help with tasks, notes, your agenda, time, and weather. For example: Add a task on Friday to review electronics.','Je peux gérer les tâches, notes, l’agenda, l’heure et la météo. Exemple : ajoute une tâche vendredi pour réviser.','نقدر نعاونك فالمهام والملاحظات والبرنامج والساعة والطقس. مثلاً: زيد لي مهمة نهار الجمعة نراجع الكهرباء.'));}
let personalKey='',keyOwner='';
const personalMode=()=>$('gemini-mode').value==='personal';
function clearKey(){
 personalKey='';keyOwner='';turns=[];
 $('personal-key').value='';$('key-status').textContent='';
 $('key-form').hidden=false;$('forget-key').hidden=true;
}
function updateMode(){
 clearKey();
 $('gemini-panel').hidden=!$('cloud-answer').checked;
 $('site-notice').hidden=personalMode();$('personal-panel').hidden=!personalMode();
}
$('gemini-mode').onchange=$('cloud-answer').onchange=updateMode;
$('key-form').onsubmit=e=>{
 e.preventDefault();
 const key=$('personal-key').value.trim();clearKey();
 if(!identity?.id||!/^[a-zA-Z0-9._-]{16,256}$/.test(key)){
  $('key-status').textContent=T('Check your personal API key.');return;
 }
 personalKey=key;keyOwner=identity.id;
 $('key-form').hidden=true;$('forget-key').hidden=false;
 $('key-status').textContent=T('Key ready for the next question.');
};
$('forget-key').onclick=clearKey;
window.addEventListener('pagehide',clearKey);
window.addEventListener('oks-signed-out',clearKey);
$('voice-dialog').addEventListener('close',()=>{$('personal-key').value='';});
$('personal-key').addEventListener('focus',stopVoice);
updateMode();
$('voice-form').onsubmit=e=>{e.preventDefault();process($('voice-text').value);};
$('voice-open').onclick=()=>{if(conversationOwner!==identity?.id||!$('voice-chat').children.length){conversationOwner=identity?.id;reset();}$('voice-dialog').showModal();$('voice-text').focus();};
$('voice-clear').onclick=()=>{if('speechSynthesis'in window)speechSynthesis.cancel();reset();};
$('voice-close').onclick=()=>$('voice-dialog').close();$('voice-dialog').addEventListener('close',()=>{generation++;working=false;stopVoice();if('speechSynthesis'in window)speechSynthesis.cancel();});
function stopVoice(){handsFree=false;clearTimeout(sendTimer);clearTimeout(restartTimer);const old=recognition;recognition=null;listening=false;old?.abort();$('voice-status').textContent='';$('voice-listen').textContent=T('Start microphone');}
function scheduleSend(){clearTimeout(sendTimer);if(!handsFree||!$('voice-text').value.trim())return;sendTimer=setTimeout(()=>{if(handsFree&&!working&&$('voice-text').value.trim())process($('voice-text').value);},4200);}
function startMic(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){stopVoice();$('voice-status').textContent=say('Voice input is not supported by this browser. You can type instead.','La dictée est indisponible dans ce navigateur. Vous pouvez écrire.','الميكروفون غير مدعوم فهاد المتصفح. تقدر تكتب الرسالة.');return;}try{if('speechSynthesis'in window)speechSynthesis.cancel();recognition=new SR();const active=recognition;recognition.lang=speechLang();recognition.interimResults=true;recognition.continuous=true;speechBase=$('voice-text').value.trim();recognition.onresult=e=>{if(!listening||recognition!==active)return;const transcript=Array.from(e.results).map(r=>r[0].transcript).join(' ');$('voice-text').value=(speechBase+' '+transcript).trim().slice(0,500);scheduleSend();};recognition.onspeechstart=()=>clearTimeout(sendTimer);recognition.onspeechend=scheduleSend;recognition.onerror=e=>{if(recognition!==active)return;if(!['no-speech','aborted'].includes(e.error)){stopVoice();$('voice-status').textContent=say('Microphone unavailable: ','Micro indisponible : ','الميكروفون غير متاح: ')+e.error;}};recognition.onend=()=>{if(recognition!==active)return;listening=false;if(handsFree){if($('voice-text').value.trim())scheduleSend();else resumeMic();}else{$('voice-listen').textContent=T('Start microphone');$('voice-status').textContent=say('Review your message, then press Send.','Vérifiez votre message, puis envoyez.','راجع الهضرة ديالك ومن بعد ضغط إرسال.');}};recognition.start();listening=true;$('voice-listen').textContent=T('Stop microphone');$('voice-status').textContent=say('Listening…','À l’écoute…','كنسمع ليك…');}catch{stopVoice();$('voice-status').textContent=say('Could not start microphone.','Impossible d’activer le micro.','ما قدرتش نشعل الميكروفون.');}}
$('voice-listen').onclick=()=>{if(listening||handsFree){stopVoice();return;}handsFree=$('voice-auto').checked;startMic();};
$('voice-auto').onchange=()=>{if(!$('voice-auto').checked)stopVoice();};
$('voice-dialog').addEventListener('close',stopVoice);
window.addEventListener('oks-language',()=>{if(listening)recognition?.stop();if('speechSynthesis'in window)speechSynthesis.cancel();if($('voice-dialog').open)reset();});
})();
