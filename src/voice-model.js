'use strict';
(()=> {
const digit=s=>String(s).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=1776?1776:1632)));
const normalize=s=>digit(s).toLowerCase().normalize('NFD').replace(/[\u064b-\u065f\u0300-\u036f]/g,'').replace(/[أإآ]/g,'ا').trim();
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const days=[['sunday','dimanche','الاحد'],['monday','lundi','الاثنين','التنين'],['tuesday','mardi','الثلاثاء','الثلات','الثلاث'],['wednesday','mercredi','الاربعاء','الاربع'],['thursday','jeudi','الخميس'],['friday','vendredi','الجمعة'],['saturday','samedi','السبت']];
const months=[['january','janvier','يناير','جانفي'],['february','fevrier','فبراير','فيفري'],['march','mars','مارس'],['april','avril','ابريل'],['may','mai','ماي','مايو'],['june','juin','يونيو','جوان'],['july','juillet','يوليو','يوليوز'],['august','aout','غشت','اغسطس'],['september','septembre','شتنبر','سبتمبر'],['october','octobre','اكتوبر'],['november','novembre','نونبر','نوفمبر'],['december','decembre','دجنبر','ديسمبر']];
function valid(y,m,d){const n=new Date(y,m-1,d,12);return n.getFullYear()===y&&n.getMonth()===m-1&&n.getDate()===d?dayKey(n):null;}
function datePart(raw,now=new Date()){
const s=normalize(raw);let m=s.match(/\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/);if(m)return {date:valid(+m[1],+m[2],+m[3]),match:m[0]};
m=s.match(/\b(\d{1,2})[/.](\d{1,2})(?:[/.](20\d\d))?\b/);if(m){let y=m[3]?+m[3]:now.getFullYear(),date=valid(y,+m[2],+m[1]);if(date&&!m[3]&&date<dayKey(now))date=valid(y+1,+m[2],+m[1]);return {date,match:m[0]};}
for(let i=0;i<months.length;i++){for(const name of months[i]){const pattern=new RegExp('(?:^|\\s)(\\d{1,2})\\s+'+name+'(?:\\s+(20\\d\\d))?(?=$|\\s|[,.!?،؟])','i');m=s.match(pattern);if(m){let y=m[2]?+m[2]:now.getFullYear(),date=valid(y,i+1,+m[1]);if(date&&!m[2]&&date<dayKey(now))date=valid(y+1,i+1,+m[1]);return {date,match:m[0].trim()};}const reverse=new RegExp('(?:^|\\s)'+name+'\\s+(\\d{1,2})(?:,?\\s+(20\\d\\d))?(?=$|\\s|[,.!?،؟])','i');m=s.match(reverse);if(m){let y=m[2]?+m[2]:now.getFullYear(),date=valid(y,i+1,+m[1]);if(date&&!m[2]&&date<dayKey(now))date=valid(y+1,i+1,+m[1]);return {date,match:m[0].trim()};}}}
for(const [offset,re] of [[2,/day after tomorrow|apres[- ]demain|بعد غد|بعد غدا|من بعد غدا/],[1,/\btomorrow\b|\bdemain\b|غدا|غدوا|بكرة/],[0,/\btoday\b|aujourd.hui|اليوم/]]){m=s.match(re);if(m){let d=new Date(now);d.setDate(d.getDate()+offset);return {date:dayKey(d),match:m[0]};}}
for(let i=0;i<days.length;i++){for(const name of days[i]){m=s.match(new RegExp('(?:^|\\s)'+name+'(?=$|\\s|[,.!?،؟])'));if(m){let d=new Date(now),delta=(i-d.getDay()+7)%7;if(!delta)delta=7;d.setDate(d.getDate()+delta);return {date:dayKey(d),match:name};}}}
return {date:null,match:''};
}
function timePart(raw){const s=normalize(raw);let m=s.match(/(?:\bat\s+|\ba\s+|مع\s+|الساعة\s+|على\s+)(\d{1,2})(?::(\d{2})|h(\d{2})?)?\s*(am|pm|صباحا|مساء|صباح|العشية|بالليل)?/);if(!m)m=s.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)?\b/);if(!m)return {time:null,match:''};let hour=+m[1],minute=+(m[2]||(/^[0-9]+$/.test(m[3]||'')?m[3]:0)),mer=m[4]||(/^(am|pm)$/.test(m[3]||'')?m[3]:'');if(/pm|مساء|العشية|بالليل/.test(mer)&&hour<12)hour+=12;if(/am|صباح/.test(mer)&&hour===12)hour=0;if(hour>23||minute>59)return {time:null,match:m[0]};return {time:String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0'),match:m[0].trim()};}
function titlePart(raw,dp,tp){let s=String(raw).trim();const words=[dp.match,tp.match].filter(Boolean);for(const phrase of words){const normalized=normalize(s);const index=normalized.indexOf(phrase);if(index>=0&&normalized.length===s.length)s=s.slice(0,index)+' '+s.slice(index+phrase.length);else if(index>=0&&digit(s).length===normalized.length)s=s.slice(0,index)+' '+s.slice(index+phrase.length);}
s=s.replace(/^(?:please\s+|مكنك\s+|ممكن\s+|عفاك\s+|بغيت\s+|واش\s+|can you\s+|could you\s+|peux-tu\s+|s'il te plait\s+)*/i,'')
.replace(/^(?:add|create|schedule|remind me(?: to)?|ajoute|ajouter|creer|créer|rappelle-moi|زيد|ضف|أضف|دير|ذكرني|فكرني|سجل|سجّل|كتب|اكتب)\s*(?:ليّا|ليا|لِي|لنا|لي|me|moi)?\s*/i,'')
.replace(/^(?:a\s+|une\s+|واحد\s+|la\s+|the\s+|ديال\s+)*(?:task|tache|tâche|مهمة|مهمه|تاسك|الطاسك|note|ملاحظة)\s*[:：]?\s*/i,'')
.replace(/(?:^|\s)(?:on|for|le|pour|نهار|يوم|بتاريخ|فيش التاريخ|في التاريخ|في|فنهار)(?=\s*$)/i,'')
.replace(/^(?:نهار|يوم|بتاريخ|on|for|le|pour|to)\s+/i,'')
.replace(/^(?:اسمها|اسميتها|عنوانها|سمية|called|named|intitulee|intitulée|titre)\s*[:：]?\s*/i,'')
.replace(/\s{2,}/g,' ').replace(/^[:،,\s]+|[:،,\s]+$/g,'');
return s.trim().slice(0,250);}
function parse(raw,now=new Date()){const s=normalize(raw),dp=datePart(raw,now),tp=timePart(raw);
const weather=s.match(/(?:weather|meteo|temps fait|احوال الطقس|الطقس|طقس|الجو|درجة الحرارة|الشتى|شتا)/i);
if(weather){const suffix=s.slice(weather.index+weather[0].length);const m=suffix.match(/(?:^|\s)(?:in\s+|at\s+|a\s+|في\s+|بمدينة\s+|ف\s*)(.+)/i);let city=m?.[1]?.replace(/(?:\b(today|tomorrow|demain|aujourd.hui)\b|اليوم|غدا|غدوا|بكرة)/gi,'').replace(/^(?:مدينة|مدينه|المدينة|المدينه)\s+/,'').replace(/[?؟!،,]+$/g,'').trim()||'';const aliases={'كازا':'Casablanca','الدار البيضاء':'Casablanca','مراكش':'Marrakech','الرباط':'Rabat','طنجة':'Tangier','فاس':'Fes','اكادير':'Agadir','اغادير':'Agadir','وجدة':'Oujda','اسفي':'Safi','اسفي في المغرب':'Safi, Morocco','اسفي المغرب':'Safi, Morocco','مدينة اسفي':'Safi'};city=aliases[city]||city;if(!city&&suffix.trim()&&!/^(?:today|tomorrow|demain|اليوم|غدا|دابا|الان|الآن|النهارده|[?؟!])+[?؟!]*$/i.test(suffix.trim()))city=suffix.trim().replace(/^(?:ديال|مدينة|مدينه)\s+/,'');if(city.length>100)city='';return {kind:'weather',city,date:dp.date||dayKey(now)};}
if(/(?:focus|concentration|تركيز)/i.test(s)){const m=s.match(/(\d+)\s*(hours?|h|heures?|ساعات?|ساعة|minutes?|min|دقائق?|دقيقة)/);if(m)return {kind:'focus',seconds:Number(m[1])*(/^(h|hour|heure|ساع)/.test(m[2])?3600:60)};}
if(/(?:add|create|schedule|remind|ajout|rappelle|زيد|ضف|دير|ذكرني|فكرني|سجل|مهمة|مهمه|تاسك|note|ملاحظة)/i.test(s)&&!(/^(?:what|show|list|quelles|quoi|montre|شنو|اش|واش عندي|مهامي|المهام|برنامج)/i.test(s)&&!/(?:add|create|ajout|زيد|ضف|دير|ذكرني|فكرني)/i.test(s))){return {kind:/^(?:note|ملاحظة|كتب ملاحظة)/i.test(s)?'note':'task',title:titlePart(raw,dp,tp),date:dp.date,time:tp.time,invalidDate:!!dp.match&&!dp.date};}
if(/(?:what|show|list|quelles|quoi|montre|شنو|اش|واش|مهامي|المهام|عندي|برنامج)/i.test(s)&&/(?:task|today|tomorrow|tache|journee|demain|اليوم|غدا|مهام|مهمة|عندي)/i.test(s)||/^(today|aujourd.hui|اليوم|غدا|demain|tomorrow)$/.test(s))return{kind:'agenda',date:dp.date||dayKey(now)};
if(/(?:hello|hi\b|bonjour|salut|سلام|مرحبا|هلا|صباح الخير|مساء الخير)/i.test(s))return{kind:'hello'};
if(/(?:what time|quelle heure|شحال الساعة|كم الساعة|الوقت دابا)/i.test(s))return{kind:'clock'};
return {kind:'unknown',date:dp.date,time:tp.time};
}
let countryNames;
function countryCode(name){
 const norm=normalize(name||'').replace(/^[,،\s]+|[,،.?!؟\s]+$/g,'');
 if(!countryNames){countryNames=new Map();const langs=['en','fr','ar','es','de','pt','it'];const displays=langs.map(l=>new Intl.DisplayNames([l],{type:'region',fallback:'none'}));for(const code of 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ')){for(const f of displays){try{const label=f.of(code);if(label&&label!==code&&!countryNames.has(normalize(label)))countryNames.set(normalize(label),code);}catch{}}}for(const [n,c] of Object.entries({'uk':'GB','usa':'US','united states of america':'US','امريكا':'US','انجلترا':'GB','بريطانيا':'GB','المغرب':'MA','maroc':'MA','morocco':'MA','مصر':'EG','تركيا':'TR'}))countryNames.set(n,c);}
 if(/^[a-z]{2}$/.test(norm)){const target=norm.toUpperCase();if([...countryNames.values()].includes(target))return target;}
 return countryNames.get(norm)||'';
}
function locationQuery(raw,country=''){
 let city=String(raw||'').replace(/[؟?!.,،\s]+$/g,'').replace(/\s+/g,' ').trim(),code=countryCode(country);
 city=city.replace(/^.*?(?:^|\s)(?:ب?المدين[هة]|مدين[هة]|مدينتي|القري[هة]|قري[هة]|الدوار|دوار|بلد[هة]|city of|ville de|my city is|ma ville est)\s+/i,'')
 .replace(/^(?:(?:ديالي|ديالنا|ديال|هي|سميتها|اسمها|اللي سميتها|اللي اسمها|راه|اسم|سمية|في|ف)\s+)+/,'')
 .replace(/\s+(?:عفاك|من فضلك|please|دابا|اليوم|غدا)$/i,'').trim();
 const pieces=city.split(/\s*[,،]\s*|\s+(?:في|ف|in|en|au|aux|à|بدول[هة]|دول[هة]|بلد)\s+/i);
 if(pieces.length>1){
  const last=pieces.at(-1).replace(/^(?:(?:ال)?دول[هة]|البلد|بلد|country of|le pays)\s+/i,'');
  const found=countryCode(last);if(found){code=code||found;city=pieces[0];}
 }
 if(!code){const tokens=city.split(' ');for(let i=1;i<tokens.length;i++){const suffix=tokens.slice(i).join(' ').replace(/^ب(?=ال)/,'');if(suffix.length<3)continue;const found=countryCode(suffix);if(found){code=found;city=tokens.slice(0,i).join(' ');break;}}}
 city=city.replace(/^(?:المدين[هة]|مدين[هة]|ديالي|ديالنا)\s+/,'').trim();
 const aliases={'اسفي':'Safi','سافي':'Safi','مراكش':'Marrakech','كازا':'Casablanca','الدار البيضاء':'Casablanca','الرباط':'Rabat','طنجة':'Tangier','فاس':'Fes','اكادير':'Agadir','اغادير':'Agadir','وجدة':'Oujda'};
 city=aliases[normalize(city)]||city;return {city,countryCode:code};
}
const api={parse,datePart,timePart,dayKey,normalize,locationQuery,countryCode};if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.OKSVoiceModel=api;
})();
