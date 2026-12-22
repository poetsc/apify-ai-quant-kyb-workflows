const el=id=>document.querySelector('#'+id),kind=document.body.dataset.tool;
const value=id=>el(id).value.trim();
function update(){
 const values=[...new Set(value('targets').split(/[,\n]/).map(s=>s.trim()).filter(Boolean))];
 const maxItems=Number(value('limit')),watch=el('watch').checked;
 const store=value('store');
 el('storebox').style.display=watch?'block':'none';
 let ok=Number.isInteger(maxItems)&&maxItems>0&&maxItems<=200&&values.length&&values.length<=5&&values.every(x=>x.length<=160)&&(!watch||/^[a-z0-9]+(-[a-z0-9]+)*$/.test(store));
 let payload;
 if(kind==='play-reviews'){
  ok=ok&&values.every(x=>/^[a-zA-Z][\w]*(\.[\w]+)+$/.test(x));
  payload={mode:'reviews',appIds:values,countries:['us'],maxRating:+value('rating'),replyFilter:value('reply'),...(value('version')?{versionFilter:value('version')}:{})};
 }else if(kind==='company-news'){
  payload={mode:'google_news_search',queries:values,balanceQueries:el('balance').checked,uniqueHeadlines:el('dedup').checked,decodeUrls:false,extractFullText:false,timeRange:value('days')};
 }else payload={mode:'multi_engine',seeds:values,minEngines:+value('minimum'),intentFilter:value('intent')};
 if(watch)Object.assign(payload,{onlyNewItems:true,stateStoreName:store});
 payload.maxItems=maxItems;
 const amount=maxItems*Number(document.body.dataset.price)+0.00005;
 el('json').value=ok?JSON.stringify(payload,null,2):'';
 el('copy').disabled=!ok;
 el('cost').textContent=ok?'$'+amount.toFixed(5)+' / run':'—';
 el('msg').textContent=ok?(amount>0.05?'A $0.05 cap can stop this export early. Reduce the rows for a small trial.':watch?'Use one active run per named store. The first run exports a sample.':'Paste in Apify and set a $0.05 run budget.'):'Use 1–5 valid targets, 1–200 rows and a lower-case store name with letters, numbers or hyphens.';
}
document.addEventListener('input',update);
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('json').value);el('msg').textContent='Copied.'}catch{el('json').select();el('msg').textContent='Press Ctrl+C or ⌘C to copy.'}};
update();
