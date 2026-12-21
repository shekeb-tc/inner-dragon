'use strict';
const $=id=>document.getElementById(id);
const menu=$('menu'), nav=$('navlinks');
menu.addEventListener('click',()=>{const on=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(on));nav.classList.toggle('open',on)});
nav.addEventListener('click',e=>{if(e.target.closest('a')){menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}});
document.querySelectorAll('.portrait img').forEach(img=>{const fallback=()=>{img.hidden=true};img.addEventListener('error',fallback);if(img.complete&&!img.naturalWidth)fallback()});
const cards=[
['Inside','What is asking for your attention that you have been putting off?'],
['Inside','Where in your body do you feel most alive today?'],
['Inside','What would you do if you trusted yourself more?'],
['Inside','Which old story about yourself is ready to be set down?'],
['Inside','What gives you energy, and what quietly drains it?'],
['Inside','Who are you when you no longer need to prove anything?'],
['Inside','What might become clear if you stopped searching for answers?'],
['Outside','What change in the world around you have you noticed lately?'],
['Outside','Who showed up for you recently, and have you told them?'],
['Outside','Where do you see kindness in ordinary life?'],
['Outside','What coincidence has caught your attention this month?'],
['Outside','Which place makes you feel most like yourself?'],
['Outside','What is one small thing you could give to someone this week?'],
['Outside','What would listening with more curiosity change in a relationship?']
];
let current=0,filter='All';
function draw(){const pool=cards.map((_,i)=>i).filter(i=>(filter==='All'||cards[i][0]===filter)&&i!==current);current=pool[Math.floor(Math.random()*pool.length)];$('cardtype').textContent=cards[current][0].toUpperCase();$('cardq').textContent=cards[current][1]}
$('draw').addEventListener('click',()=>{if($('journal').value.trim()){alert('Save or clear your current reflection before drawing another card.');return}draw()});
$('deck-filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if($('journal').value.trim()){alert('Save or clear your current reflection before changing the card category.');return;}filter=b.dataset.filter;document.querySelectorAll('#deck-filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});
const key='inner-dragon-v3-reflections';let saved=[];try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(parsed))saved=parsed.filter(x=>x&&typeof x.prompt==='string'&&typeof x.text==='string'&&typeof x.date==='string')}catch{}
function render(){const list=$('history');list.replaceChildren();$('count').textContent='('+saved.length+')';$('clear').disabled=!saved.length;if(!saved.length){const p=document.createElement('p');p.textContent='No saved reflections yet.';list.append(p);return}saved.slice().reverse().forEach(entry=>{const d=document.createElement('div');d.className='entry';const t=document.createElement('time');t.textContent=new Date(entry.date).toLocaleString();const b=document.createElement('strong');b.textContent=entry.prompt;const p=document.createElement('p');p.textContent=entry.text;d.append(t,document.createElement('br'),b,p);list.append(d)})}
function persist(next){try{localStorage.setItem(key,JSON.stringify(next));saved=next;render();return true}catch{$('journal-status').textContent='Browser storage is unavailable or full. Your draft is still on screen.';return false}}
$('save').addEventListener('click',()=>{const value=$('journal').value.trim();if(!value){$('journal-status').textContent='Write a reflection first.';$('journal').focus();return}if(persist([...saved,{date:new Date().toISOString(),prompt:cards[current][1],category:cards[current][0],text:value}])){$('journal').value='';$('journal-status').textContent='Reflection saved on this device.'}});
$('export').addEventListener('click',()=>{if(!saved.length&&!$('journal').value.trim()){$('journal-status').textContent='There is nothing to export yet.';return}const entries=[...saved];if($('journal').value.trim())entries.push({date:new Date().toISOString(),prompt:cards[current][1],text:$('journal').value.trim()+' (draft)'});const blob=new Blob([entries.map(x=>new Date(x.date).toLocaleString()+'\n'+x.prompt+'\n'+x.text).join('\n\n---\n\n')],{type:'text/plain'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='inner-dragon-reflections.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);$('journal-status').textContent='Journal export prepared.'});
$('clear').addEventListener('click',()=>{if(confirm('Delete all saved reflections from this browser?')&&persist([]))$('journal-status').textContent='Saved reflections deleted.'});render();
$('library-filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#library-filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('.library-card').forEach(x=>x.hidden=b.dataset.cat!=='All'&&x.dataset.category!==b.dataset.cat)});
let audio=null,gain=null,osc=null,run=null,end=0,total=0;
const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function silence(){if(audio){try{osc?.stop();audio.close().catch(()=>{})}catch{}audio=null;osc=null;gain=null}}
async function beginTone(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error();audio=new AC();osc=audio.createOscillator();gain=audio.createGain();osc.type='sine';osc.frequency.value=174;gain.gain.value=0;osc.connect(gain).connect(audio.destination);osc.start();await audio.resume();if(audio&&gain)gain.gain.setTargetAtTime(Number($('volume').value)/1000,audio.currentTime,.2)}catch{silence();$('sound-status').textContent='Audio is unavailable; your silent session continues.'}}
function finish(completed=false){clearInterval(run);run=null;silence();$('breathOrb').classList.remove('inhale');$('timer').textContent=completed?'00:00':clock(Number($('duration').value));$('breathText').textContent=completed?'Return to your surroundings':'Ready when you are';$('sound-status').textContent=completed?'Session complete.':'Session ended.';$('start').disabled=false;$('start').textContent='Begin session';$('stop').disabled=true;$('duration').disabled=false;$('tone').disabled=false}
function tick(){const remain=Math.max(0,Math.ceil((end-Date.now())/1000));$('timer').textContent=clock(remain);if(!remain){finish(true);return}const inhale=(total-remain)%8<4;$('breathOrb').classList.toggle('inhale',inhale);$('breathText').textContent=inhale?'Breathe in gently':'Breathe out gently'}
$('duration').addEventListener('change',()=>$('timer').textContent=clock(Number($('duration').value)));
$('start').addEventListener('click',()=>{if(run)return;total=Number($('duration').value);end=Date.now()+total*1000;$('start').disabled=true;$('start').textContent='Session in progress';$('stop').disabled=false;$('duration').disabled=true;$('tone').disabled=true;$('sound-status').textContent='Follow the guide only if comfortable, or breathe naturally.';if($('tone').checked)beginTone();tick();run=setInterval(tick,200)});
$('stop').addEventListener('click',()=>finish());$('volume').addEventListener('input',()=>{if(audio&&gain)gain.gain.setTargetAtTime(Number($('volume').value)/1000,audio.currentTime,.1)});window.addEventListener('pagehide',()=>{if(run)finish()});
$('question').addEventListener('submit',e=>{e.preventDefault();const name=$('name').value.trim(),q=$('questiontext').value.trim();if(!name||!q){$('ask-status').textContent='Please enter your name and question.';return}const body='Hi Inner Dragon,\n\n'+q+'\n\n'+name+'\n'+($('permission').checked?'OK to read on the show with my first name.':'Please do not read my question on the show.');$('drafttext').value=body;$('mail').href='mailto:QuantumEnergyWork888@gmail.com?subject='+encodeURIComponent('Question for Inner Dragon')+'&body='+encodeURIComponent(body);$('draft').hidden=false;$('ask-status').textContent='Draft ready. Open your email app to review and send.'});
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('drafttext').value);$('ask-status').textContent='Message copied.'}catch{$('drafttext').focus();$('drafttext').select();$('ask-status').textContent='Select and copy your message manually.'}});
$('question').addEventListener('input',()=>{if(!$('draft').hidden){$('draft').hidden=true;$('ask-status').textContent='Prepare your message again to include your changes.'}});
