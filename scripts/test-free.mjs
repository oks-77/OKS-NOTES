import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const model=createRequire(import.meta.url)('../src/voice-model.js');
const elements={},node=()=>({value:'',open:true,children:[],append(...args){this.children.push(...args)},classList:{contains:()=>false},replaceChildren(){this.children=[]},addEventListener(){}}),get=id=>elements[id]??=node();
const urls=[],now=model.dayKey(new Date());
const ctx={language:'ar',tasks:[],profile:null,identity:null,document:{getElementById:get,createElement:node},window:{OKSVoiceModel:model,OKSI18n:{t:x=>x},addEventListener(){}},URL,URLSearchParams,AbortSignal,clearTimeout,setTimeout,fetch:async u=>{
 urls.push(u.href);return {ok:true,json:async()=>u.hostname.startsWith('geocoding')?{results:[1,2].map(i=>({name:'Springfield',latitude:i,longitude:3,admin1:'Region '+i,country_code:'US'}))}:{daily:{time:[now],weather_code:[0],temperature_2m_min:[10],temperature_2m_max:[21],precipitation_probability_max:[5]}}}
}};
vm.runInNewContext(fs.readFileSync('src/voice.js','utf8').replace('function process(text)','function process(text)').replace(/\}\)\(\);\s*$/,'window.ask=process;})();'),ctx);
await ctx.window.ask('weather in Springfield, United States');
assert.equal(get('voice-confirm').children.length,2);
await ctx.window.ask('جوج');assert.match(urls[1],/latitude=2/);
assert.match(get('voice-chat').children.at(-1).textContent,/21/);
assert.ok(urls.every(x=>new URL(x).hostname.endsWith('.open-meteo.com')));
assert.ok(!fs.readFileSync('src/voice.js','utf8').includes('GEMINI_API_KEY'));
console.log('PASS: voice city disambiguation, Moroccan number selection, forecast rendering with simulated data, no key dependency');
let query;
ctx.fetch=async url=>{
 if(url.hostname.includes('geocoding')){query=url.searchParams;return {ok:true,json:async()=>({results:[]})}}
 assert.equal(url.searchParams.get('latitude'),'32.29939');
 return {ok:true,json:async()=>({daily:{time:[now],weather_code:[0],temperature_2m_min:[10],temperature_2m_max:[21],precipitation_probability_max:[5]}})}
};
await ctx.window.ask('نسولك اسميته احوال الطقس في المدينه ديالي اسفي في المغرب');
assert.equal(query.get('countryCode'),'MA');assert.match(get('voice-chat').children.at(-1).textContent,/آسفي/);
await ctx.window.ask('اعطيتك اسم المدينه اسفي في دوله المغرب');
assert.match(get('voice-chat').children.at(-1).textContent,/آسفي/);
ctx.api=async (path,b)=>path==='football'?{events:[{date:b.date+'T12:00:00',finished:true,teams:[{name:'Real Madrid',score:'2'},{name:'Test club',score:'1'}]}]}:{reply:'test'};
await ctx.window.ask('شحال ربحات الريال البارح');assert.match(get('voice-chat').children.at(-1).textContent,/Real Madrid 2/);
await ctx.window.ask('ضد من لعبات');assert.match(get('voice-chat').children.at(-1).textContent,/Test club/);
get('cloud-answer').checked=true;await ctx.window.ask('علاش البحر مالح');assert.equal(get('voice-chat').children.at(-1).textContent,'test');
console.log('PASS: both screenshot phrases, fallback, sports follow-up and cloud route with mock data');
get('cloud-answer').checked=false;get('reference-search').checked=true;
let saved;
ctx.loaded=true;ctx.offline=false;ctx.mutate=async(action,b)=>{saved=b;return true};
await ctx.window.ask('بغيت تزيد مهمه يوميه ديالي اني غدا نفيق مع الصباح ونتفرج في شي فيلم');
await ctx.window.ask('نعم');assert.equal(saved.repeat_rule,'daily');assert.equal(saved.title,'نفيق مع الصباح ونتفرج في شي فيلم');
await ctx.window.ask('شنو تاريخ اليوم؟');assert.ok(get('voice-chat').children.at(-1).textContent.includes(String(new Date().getFullYear())));
console.log('PASS: daily recurrence, title cleanup and calendar date');
if(process.env.OKS_CHECK_FEEDS){
 get('voice-clear').onclick();
 const {default:worker}=await import('../dist/server/index.js');
 const {execFileSync}=await import('node:child_process');
 globalThis.fetch=async(url,options)=>{console.log(String(url));return new Response(execFileSync('curl',['--compressed','-fsSL','--max-time','15',String(url)],{maxBuffer:8000000}));};
 ctx.api=async(path,body)=>{const r=await worker.fetch(new Request('https://test.example/api/'+path,{method:'POST',headers:{'content-type':'application/json','oai-authenticated-user-id':'test'},body:JSON.stringify(body)}),{});assert.equal(r.status,200);return r.json()};
 const check=async(q,re)=>{await ctx.window.ask(q);const a=get('voice-chat').children.at(-1).textContent;console.log(q,a.slice(0,200));assert.match(a,re)};
 await check('نهار 20/12/2026 كان ماتش ديال ريال مدريد مع فياريال شحال ربح وشكون ماركا',/Bellingham/);
 await check('وشكون سجل؟',/Mbappé/);
 await check('شحال ربح الريال مع فياريال 10/10/2026',/Diomande/);
 await check('شرح ليا البناء الضوئي',/الضوئي/);
}
{
 const calls=[];
 ctx.identity={id:'tester'};
 get('cloud-answer').checked=true;get('gemini-mode').value='personal';get('gemini-mode').onchange();
 ctx.api=async(path,b)=>{calls.push(path);assert.equal(b.personalKey,'test-key-personal-123');throw Object.assign(Error(),{status:429})};
 const ask=()=>ctx.window.ask('علاش البحر مالح');
 await ask();assert.equal(calls.length,0);
 get('personal-key').value='test-key-personal-123';get('key-form').onsubmit({preventDefault(){}});
 assert.equal(get('personal-key').value,'');
 await ask();assert.match(get('key-status').textContent,/quota/);
 get('forget-key').onclick();await ask();
 assert.deepEqual(calls,['ask-personal']);
 console.log('PASS: no site quota when personal key missing, exhausted or removed');
}
