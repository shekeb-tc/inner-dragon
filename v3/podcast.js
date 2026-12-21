'use strict';
{
const get=id=>document.getElementById(id);
const episodes=(window.INNER_DRAGON_EPISODES||[]).filter(e=>e&&e.published===true&&e.title&&e.id).slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));
const sample=window.INNER_DRAGON_DEMO, dialog=get('episode-dialog');
let active=null, activePanel='overview';
const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node};
function safeLink(url){try{const u=new URL(url);return u.protocol==='https:'?u.href:null}catch{return null}}
function makeLink(url,label){const href=safeLink(url);if(!href)return null;const a=el('a',label,'button gold');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
function renderPanel(name){
 activePanel=name;
 dialog.querySelectorAll('.ep-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.panel===name)));
 const panel=get('ep-panel');panel.replaceChildren();
 if(name==='overview'){
  for(const item of active.perspectives||[]){const block=el('div',undefined,'perspective');block.append(el('h3',item.name),el('p',item.text));panel.append(block)}
  if(!panel.children.length)panel.append(el('p','Host perspectives will be added as they are reviewed.'));
 }else if(name==='transcript'){
  panel.append(el('h3','Episode transcript'),el('p',active.transcript||'A verified transcript will be available after recording and editorial review. No transcript has been invented for this preview.'));
 }else{
  panel.append(el('h3','Continue the conversation'),el('p',active.reflection||'A reflection prompt will be added after the conversation.'));
  if(active.reflection){const b=el('button','Use this reflection in my journal','button gold');b.type='button';b.addEventListener('click',()=>{
   if(get('journal').value.trim()){alert('Save or clear your current reflection before switching prompts.');return;}
   const prompt=active.reflection;
   let i=cards.findIndex(c=>c[1]===prompt);if(i<0){cards.push(['Inside',prompt]);i=cards.length-1}
   current=i;filter='All';
   document.querySelectorAll('#deck-filters button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter==='All')));
   get('cardtype').textContent=active===sample?'ILLUSTRATIVE EPISODE REFLECTION':'EPISODE REFLECTION';get('cardq').textContent=prompt;
   dialog.close();location.hash='reflect';get('journal').focus({preventScroll:true});
  });panel.append(b)}
 }
}
function openEpisode(ep){
 active=ep;get('ep-status').textContent=ep===sample?'ILLUSTRATIVE EPISODE PAGE · NOT RECORDED':(ep.date||'PUBLISHED EPISODE');get('ep-title').textContent=ep.title;get('ep-description').textContent=ep.description||'';
 const links=get('episode-links');links.replaceChildren();
 for(const [url,label] of [[ep.videoUrl,'Watch on YouTube'],[ep.audioUrl,'Listen to the podcast']]){const a=makeLink(url,label);if(a)links.append(a)}
 if(!links.children.length)links.append(el('p','Video and audio links will appear after actual publication.','fine'));
 get('ep-sound').hidden=!ep.relatedSound;get('ep-library').hidden=!ep.relatedLibrary;
 renderPanel('overview');dialog.showModal();
}
get('preview-episode').addEventListener('click',()=>openEpisode(sample));
get('close-episode').addEventListener('click',()=>dialog.close());
dialog.querySelector('.ep-tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-panel]');if(b&&active)renderPanel(b.dataset.panel)});
for(const id of ['ep-sound','ep-library'])get(id).addEventListener('click',()=>dialog.close());
const topicSelect=get('episode-topic'),search=get('episode-search');
for(const topic of [...new Set(episodes.flatMap(e=>e.topics||[]))].sort()){const o=el('option',topic);o.value=topic;topicSelect.append(o)}
function renderArchive(){
 const q=search.value.trim().toLowerCase(),t=topicSelect.value,matching=episodes.filter(e=>(t==='All'||(e.topics||[]).includes(t))&&[e.title,e.description,...(e.topics||[])].join(' ').toLowerCase().includes(q));
 const list=get('episode-list');list.replaceChildren();get('archive-count').textContent=episodes.length?matching.length+' of '+episodes.length+' published conversations':'No published episodes yet.';get('archive-empty').hidden=matching.length!==0;
 if(episodes.length&&!matching.length){get('archive-empty').replaceChildren(el('p','No episodes match these filters. Try another search.'))}
 for(const ep of matching){const item=el('article',undefined,'episode-item');item.append(el('p',ep.date||'Published episode','eyebrow'),el('h3',ep.title),el('p',ep.description||''));const b=el('button','Open episode','button gold');b.addEventListener('click',()=>openEpisode(ep));item.append(b);list.append(item)}
}
search.addEventListener('input',renderArchive);topicSelect.addEventListener('change',renderArchive);renderArchive();
if(episodes.length){
 const latest=episodes[0],feature=get('episode-feature'),copy=feature.querySelector('.feature-copy');copy.replaceChildren(el('p','LATEST CONVERSATION','eyebrow'),el('h3',latest.title),el('p',latest.description||''));
 const actions=el('div',undefined,'actions');for(const [url,label] of [[latest.videoUrl,'Watch episode'],[latest.audioUrl,'Listen now']]){const a=makeLink(url,label);if(a)actions.append(a)}const b=el('button','Episode details','button');b.addEventListener('click',()=>openEpisode(latest));actions.append(b);copy.append(actions);
}
const review=get('review-dialog'),rkey='inner-dragon-v3-review';let notes=[];try{const v=JSON.parse(localStorage.getItem(rkey)||'[]');if(Array.isArray(v))notes=v.filter(n=>n&&typeof n.note==='string')}catch{}
function showNotes(){get('review-count').textContent='('+notes.length+')';const list=get('review-list');list.replaceChildren();for(const n of notes.slice().reverse()){const d=el('div',undefined,'entry');d.append(el('strong',n.reviewer+' · '+n.section),el('p',n.rating+' — '+n.note));list.append(d)}}
get('open-review').addEventListener('click',()=>{showNotes();review.showModal()});
get('review-close').addEventListener('click',()=>review.close());
get('review-form').addEventListener('submit',e=>{e.preventDefault();const note=get('review-note').value.trim();if(!note)return;const next=[...notes,{reviewer:get('reviewer').value,section:get('review-section').value,rating:get('review-rating').value,note,date:new Date().toISOString()}];try{localStorage.setItem(rkey,JSON.stringify(next));notes=next;get('review-note').value='';get('review-status').textContent='Feedback saved locally. Export to share with the team.';showNotes()}catch{get('review-status').textContent='Browser storage is unavailable. Copy your note before closing.'}});
get('review-export').addEventListener('click',()=>{if(!notes.length){get('review-status').textContent='Save feedback first.';return}const blob=new Blob([JSON.stringify(notes,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='inner-dragon-v3-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);get('review-status').textContent='Feedback export prepared.'});
}
