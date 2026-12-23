(()=>{
 const math=/\\\[[\s\S]+?\\\]|\$\$[\s\S]+?\$\$|\\\(.+?\\\)|\$[^\n$]+\$/g;
 const plain=/^(?=.*[=^_÷×√±<>≤≥])[\dA-Za-zسصعπθαβΩµΔ٠-٩۰-۹\s.,{}()\[\]+\-−=^_÷×√±<>≤≥*/²³%°]+$/u;
 function formula(parent,source,block){
  const el=document.createElement('span');
  el.dir='ltr';el.className='formula'+(block?' block':'');
  const tex=source.trim().replace(/×/g,'\\times ').replace(/÷/g,'\\div ').replace(/−/g,'-').replace(/²/g,'^{2}').replace(/³/g,'^{3}').replace(/√\(([^()]*)\)/g,'\\sqrt{$1}').replace(/√/g,'\\sqrt ').replace(/([سصع])/g,'\\text{$1}');
  try{
   if(tex.length>2500||/\\(?:href|url|includegraphics|html\w+|def|gdef|newcommand|renewcommand)\b/.test(tex))throw Error();
   katex.render(tex,el,{displayMode:block,trust:false,strict:'ignore',maxExpand:200,maxSize:12,throwOnError:true});
  }catch{el.textContent=source;}
  parent.append(el);
 }
 function inline(parent,line,strong=true){
  const bare=line.replace(/^\*\*([^*]+)\*\*$/,'$1').trim();
  if(plain.test(bare)||/^\\(?:frac|sqrt|dfrac)\b/.test(bare)){formula(parent,bare,true);return;}
  const pattern=new RegExp(math.source+(strong?'|\\*\\*[^\\n]+?\\*\\*':''),'g');
  let end=0;
  for(const m of line.matchAll(pattern)){
   parent.append(line.slice(end,m.index));
   const v=m[0];
   if(v.startsWith('**')){
    const b=document.createElement('strong');inline(b,v.slice(2,-2),false);parent.append(b);
   }else{
    const n=v.startsWith('$')&&!v.startsWith('$$')?1:2;
    formula(parent,v.slice(n,-n),v.startsWith('\\[')||v.startsWith('$$')||line.trim()===v);
   }
   end=m.index+v.length;
  }
  parent.append(line.slice(end));
 }
 function render(parent,text){
  let list;
  for(let line of text.replace(math,m=>m.replace(/\r?\n/g,' ')).split(/\r?\n/)){
   line=line.trim();if(!line)continue;
   const match=line.match(/^(?:(\d+)[.)]|[-*•])\s+(.+)/);
   if(match){
    const tag=match[1]?'ol':'ul';
    if(list?.localName!==tag){list=document.createElement(tag);if(match[1])list.start=Number(match[1]);parent.append(list);}
    const item=document.createElement('li');list.append(item);inline(item,match[2]);continue;
   }
   list=null;
   const row=document.createElement('div');row.dir='auto';
   row.className='answer-line'+(/^(?:#|[*]{2})/.test(line)?' answer-step':'');
   inline(row,line.replace(/^#{1,6}\s+(.+)$/,'**$1**'));parent.append(row);
  }
 }
 function spoken(text){
  const ar=/[ء-ي]/.test(text),fr=!ar&&document.documentElement.lang.startsWith('fr');
  const word=(a,f,e)=>' '+(ar?a:fr?f:e)+' ';
  return text.replace(/\*\*|^#+\s*|\\[\[\]()]|\$/gm,'')
  .replace(/\\(?:d?frac|tfrac)\{([^{}]+)\}\{([^{}]+)\}/g,'$1'+word('على','sur','over')+'$2')
  .replace(/\\sqrt/g,word('الجذر التربيعي','racine de','square root of'))
  .replace(/\\times|\\cdot/g,word('ضرب','fois','times')).replace(/\^/g,word('أس','puissance','to the power of'))
  .replace(/\\(?:mathrm|text|left|right|begin|end)|[{}_\\]/g,' ');
 }
 window.OKSMath={render,spoken};
})();
