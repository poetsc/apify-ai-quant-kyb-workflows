'use strict';
const el=id=>document.getElementById(id);
const dates=()=>new Date().toISOString().slice(0,10);
const doubles=['atp-double','wta-double'];
const events={both:doubles,men:doubles.slice(0,1),women:doubles.slice(1),all:[...doubles,'atp-single','wta-single']};
function update(){
  const preset=el('mode').value, schedule=['fixture','future'].includes(preset);
  const dated=['past','future'].includes(preset);
  const tours=events[el('events').value], maxMatches=Number(el('cap').value);
  const input={mode:schedule?'schedule':'results',tours,maxMatches};
  if(!schedule && tours.length===4) input.singlesSource='board';
  if(el('quoted').checked) input.oddsFilter='any';
  if(preset==='trial') input.startDate='2026-09-24';
  el('range').hidden=!dated;
  el('note').textContent=dated?'Select up to seven consecutive days.':preset==='trial'?'Fixed example date. Choose a rolling date for a daily task.':
    'Each run selects '+(schedule?'today':'yesterday')+' by the UTC clock. Reuse this input for a daily task.';
  let ok=true;
  if(dated){
    const start=el('start').value, end=el('end').value;
    const span=(Date.parse(end)-Date.parse(start))/86400000;
    ok=start>='2021-01-01' && span>=0 && span<7 && (schedule || end<=dates()) && end.length===10;
    input.startDate=start;input.endDate=end;
  }
  el('input').value=ok?JSON.stringify(input,null,2):'';
  el('copy').disabled=!ok;
  el('launch').hidden=!ok;
  el('launch').style.display=ok?'inline-block':'none';
  el('launch').search='?utm_source=github_pages&utm_medium=tool&utm_campaign=doubles_'+preset+'&utm_content='+maxMatches;
  el('cost').textContent=ok?'$'+(maxMatches*.002+.00005).toFixed(5):'Check dates';
  el('hint').textContent=ok?'Paste this JSON into the input editor on Apify. Opening the page does not start a run.':
    'Select 1–7 days in order from 2021 onward. Results cannot end in the future.';
}
el('builder').addEventListener('input',update);
el('builder').addEventListener('submit',e=>e.preventDefault());
el('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(el('input').value);el('hint').textContent='Copied. Open Apify and paste in the JSON editor.'}
  catch{el('input').select();el('hint').textContent='Press Ctrl+C or ⌘C to copy.'}
};
update();

const fields='matchId date time dateBasis startUtc tour tournament status finished player1 team1A team1B player2 team2A team2B winner score scoreStatus retired walkover defaulted oddsPlayer1 oddsPlayer2 openingOddsPlayer1 openingOddsPlayer2 quoteOddsPlayer1 quoteOddsPlayer2 availableOddsType oddsSource quoteSource source sourceUrl license modifications'.split(' ');
function cell(value){
  const text=String(value??'');
  const safe=/^\s*[=+@-]/.test(text)?"'"+text:text;
  return '"'+safe.replaceAll('"','""')+'"';
}
function convert(rows){
  if(!Array.isArray(rows)||!rows.length)throw Error('Choose a nonempty JSON array of tennis matches.');
  let split=0,pairs=0;
  const lines=[fields.join(',')];
  for(const row of rows){
    if(!row?.matchId || !events.all.includes(row.tour) || ![row.player1,row.player2].every(v=>typeof v==='string'&&v.trim()))
      throw Error('Expected tennis data with matchId, tour, player1 and player2 on each row.');
    const record={...row,team1A:'',team1B:'',team2A:'',team2B:''};
    if(row.tour.endsWith('-double')){
      pairs++;
      const teams=[row.player1,row.player2].map(s=>s.split('/').map(v=>v.trim()));
      if(teams.every(t=>t.length===2 && t.every(Boolean))){
        [record.team1A,record.team1B]=teams[0];
        [record.team2A,record.team2B]=teams[1];
        split++;
      }
    }
    lines.push(fields.map(k=>cell(record[k])).join(','));
  }
  return {csv:lines.join('\r\n')+'\r\n',message:rows.length+' matches · '+split+' doubles rows split · '+(pairs-split)+' doubles rows need review.'};
}
let csv='',revision=0;
el('file').onchange=async()=>{
  const n=++revision,file=el('file').files[0];
  csv='';el('download').disabled=true;el('filemsg').textContent='';
  if(!file)return;
  try{
    if(file.size>10000000)throw Error('Choose a JSON file of 10 MB or less.');
    const text=await file.text();
    if(n!==revision)return;
    const result=convert(JSON.parse(text.replace(/^\uFEFF/,'')));
    csv=result.csv;el('filemsg').textContent=result.message;el('download').disabled=false;
  }catch(e){if(n===revision)el('filemsg').textContent=e instanceof SyntaxError?'Please export the dataset as a JSON array.':e.message}
};
el('download').onclick=()=>{
  if(!csv)return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
  link.download='tennis-matches.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
};
