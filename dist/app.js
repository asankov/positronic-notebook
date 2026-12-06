import {stories,collections} from './stories.js';
import {STORAGE_KEY,emptyEntry,emptyNotebook,validateNotebook,wordCount,todayLocal} from './notebook-store.js';

const $ = selector => document.querySelector(selector);
const ids = stories.map(story => story.id);
$('#search-icon').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';

let state=emptyNotebook(), tab='notes', saveError=false, toastTimer;
try { const stored=localStorage.getItem(STORAGE_KEY); if(stored) state=validateNotebook(JSON.parse(stored),ids); }
catch { saveError=true; queueMicrotask(()=>toast('Your saved notebook could not be loaded. Restore a backup before editing.')); }
const readHash=()=>{try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}};
const hashId=readHash();
if(ids.includes(hashId)) state.selected=hashId;
const currentStory=()=>stories.find(s=>s.id===state.selected)||stories[0];
const entryFor=id=>state.entries[id]||emptyEntry();
const currentEntry=()=>entryFor(state.selected);

function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),4500);}
function updateSaveStatus(){
 $('#save-status').textContent=saveError?'Not saved · export a backup':'Saved on this device';
 $('.notes-meta').classList.toggle('error',saveError);
}
function persist(){
 try {localStorage.setItem(STORAGE_KEY,JSON.stringify(state));saveError=false;}
 catch {if(!saveError) toast('This device could not save your changes. Use Backup to export them.');saveError=true;}
 updateSaveStatus();
}
function updateEntry(changes){state.entries[state.selected]={...currentEntry(),...changes,updatedAt:new Date().toISOString()};persist();}
function renderList(){
 const search=$('#search').value.toLocaleLowerCase().trim(),collection=$('#collection').value;
 const matching=stories.filter(story=>{
  const entry=entryFor(story.id);
  return (!search||`${story.title} ${story.year} ${story.collection}`.toLocaleLowerCase().includes(search)) && (collection==='all'||(collection==='The Complete Robot'?story.number<=31:collection==='favorites'?entry.favorite:['read','reading'].includes(collection)?entry.status===collection:story.collection===collection));
 });
 const list=$('#story-list');list.replaceChildren();
 for(const collection of collections){
  const group=matching.filter(story=>story.collection===collection);if(!group.length)continue;
  const label=document.createElement('div');label.className='collection-label';label.textContent=collection==='The Complete Robot'?'More from The Complete Robot':collection;list.append(label);
  for(const story of group){
   const entry=entryFor(story.id),button=document.createElement('button');button.className=`story-link${story.id===state.selected?' active':''}`;
   if(story.id===state.selected)button.setAttribute('aria-current','page');
   button.dataset.storyId=story.id;
   const num=document.createElement('span');num.className='story-order';num.textContent=String(story.number).padStart(2,'0');
   const title=document.createElement('span');title.className='story-link-title';title.textContent=story.title;
   const dot=document.createElement('span');dot.className=`story-dot ${entry.status}`;dot.setAttribute('aria-label',entry.status==='read'?'Finished':entry.status==='reading'?'Reading':'To be read');
   button.append(num,title,dot);button.addEventListener('click',()=>selectStory(story.id));list.append(button);
  }
 }
 if(!matching.length){const empty=document.createElement('p');empty.className='no-stories';empty.textContent='No stories here yet. Try another search or filter.';list.append(empty);}
 const read=stories.filter(story=>entryFor(story.id).status==='read').length;
 $('#progress-count').textContent=`${read} / ${stories.length} read`;
}
const placeholders={notes:'Your thoughts on this story…',quotes:'A line you want to come back to…',questions:'What are you still wondering about?'};
const tabLabels={notes:'My notes',quotes:'Memorable lines',questions:'Questions'};
function renderEditor(){
 const value=currentEntry()[tab];$('#notes').value=value;$('#notes').placeholder=placeholders[tab];$('#notes').setAttribute('aria-label',tabLabels[tab]);
 $('#notes-panel').setAttribute('aria-labelledby',`tab-${tab}`);
 document.querySelectorAll('[data-tab]').forEach(button=>{const active=button.dataset.tab===tab;button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;});
 renderNoteMeta();
}
function renderNoteMeta(){const value=$('#notes').value,count=wordCount(value);$('#word-count').textContent=`${count} ${count===1?'word':'words'}`;updateSaveStatus();}
function renderStory(){
 const story=currentStory(),entry=currentEntry(),index=stories.indexOf(story);
 document.title=`${story.title} · The Positronic Notebook`;
 $('#story-number').textContent=`${String(story.number).padStart(2,'0')} / ${stories.length}`;
 $('#story-title').textContent=story.title;$('#story-title').style.fontSize=story.title.length>24?'1.8rem':'';
 $('#story-year').textContent=story.year;
 $('#story-collection').textContent=story.collection;
 $('#reading-status').value=entry.status;$('#date-row').hidden=entry.status!=='read';$('#finished-date').value=entry.finishedDate;
 const favorite=$('#favorite-button');favorite.textContent=entry.favorite?'★':'☆';favorite.setAttribute('aria-pressed',String(entry.favorite));favorite.setAttribute('aria-label',entry.favorite?'Remove story from favorites':'Add story to favorites');
 $('#page-position').textContent=String(index+1).padStart(2,'0');
 $('#previous-button').disabled=index===0;$('#previous-button').textContent=index===0?'First story':'Previous story';
 $('#next-button').disabled=index===stories.length-1;$('#next-button').textContent=index===stories.length-1?'Last story':`Next: ${stories[index+1].title}`;
 renderEditor();renderList();
}
function closeMenu(){$('#contents-page').classList.remove('open');$('#menu-button').setAttribute('aria-expanded','false');}
function selectStory(id){if(!ids.includes(id))return;state.selected=id;persist();history.replaceState(null,'',`#${id}`);renderStory();closeMenu();}
$('#notes').addEventListener('input',()=>{updateEntry({[tab]:$('#notes').value});renderNoteMeta();});
document.querySelectorAll('[data-tab]').forEach(button=>{
 button.addEventListener('click',()=>{tab=button.dataset.tab;renderEditor();});
 button.addEventListener('keydown',event=>{const keys=['ArrowLeft','ArrowRight','Home','End'];if(!keys.includes(event.key))return;event.preventDefault();const tabs=Object.keys(tabLabels);const index=tabs.indexOf(tab);tab=tabs[event.key==='Home'?0:event.key==='End'?2:(index+(event.key==='ArrowRight'?1:2))%3];renderEditor();$(`#tab-${tab}`).focus();});
});
$('#favorite-button').addEventListener('click',()=>{updateEntry({favorite:!currentEntry().favorite});renderStory();});
$('#reading-status').addEventListener('change',event=>{const status=event.target.value;updateEntry({status,finishedDate:status==='read'?(currentEntry().finishedDate||todayLocal()):''});renderStory();});
$('#finished-date').addEventListener('change',event=>updateEntry({finishedDate:event.target.value}));
$('#previous-button').addEventListener('click',()=>{const index=stories.findIndex(s=>s.id===state.selected);if(index>0)selectStory(stories[index-1].id);});
$('#next-button').addEventListener('click',()=>{const index=stories.findIndex(s=>s.id===state.selected);if(index<stories.length-1)selectStory(stories[index+1].id);});
$('#search').addEventListener('input',renderList);$('#collection').addEventListener('change',renderList);
$('#menu-button').setAttribute('aria-expanded','false');$('#menu-button').setAttribute('aria-controls','contents-page');
$('#menu-button').addEventListener('click',()=>{$('#contents-page').classList.add('open');$('#menu-button').setAttribute('aria-expanded','true');$('#close-menu').focus();});
$('#close-menu').addEventListener('click',()=>{closeMenu();$('#menu-button').focus();});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
window.addEventListener('hashchange',()=>{const id=readHash();if(ids.includes(id))selectStory(id);});

const modal=$('#modal');
function openModal(title,content){$('#modal-content').innerHTML=`<h2>${title}</h2>${content}`;modal.showModal();}
$('#close-modal').addEventListener('click',()=>modal.close());
modal.addEventListener('click',event=>{if(event.target===modal){const box=modal.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)modal.close();}});
$('#laws-button').addEventListener('click',()=>openModal('The Three Laws',`<p>A quick reference to the principles at the heart of many of these stories, in paraphrase.</p><div class="law"><span>First law · Protect</span><p>A robot must keep humans safe, both through its actions and by intervening when necessary.</p></div><div class="law"><span>Second law · Obey</span><p>A robot follows human instructions, provided they are compatible with human safety.</p></div><div class="law"><span>Third law · Preserve</span><p>A robot protects its own existence when doing so is compatible with the first two laws.</p></div><p class="fine-print">First explicitly introduced in “Runaround” (1942). Watch how Asimov tests their boundaries.</p>`));
$('#about-button').addEventListener('click',()=>openModal('A place to think.',`<p>A personal companion to Isaac Asimov’s robot stories. Choose a story, mark your progress, and make its page your own.</p><p>Your notes are saved automatically in this browser’s local storage. They stay on this device and browser; clearing site data removes them. Use Backup to keep a copy or move your notebook to another device.</p><p class="fine-print">The index covers 37 short stories: the 31 in <em>The Complete Robot</em> plus six later stories. Collection groups avoid duplicates: “More from The Complete Robot” lists its stories not already filed under <em>I, Robot</em> or <em>The Rest of the Robots</em>. The list is grouped by collection, then first-publication year; you can read in any order.</p><p class="fine-print">Bibliography: <a href="https://en.wikipedia.org/wiki/The_Complete_Robot" target="_blank" rel="noreferrer">The Complete Robot contents</a> and <a href="https://www.asimovonline.com/oldsite/sf_fantasy_story_list.html" target="_blank" rel="noreferrer">Isaac Asimov’s short fiction index</a>. An independent fan-made notebook. Contains no story texts.</p>`));
$('#overview-button').addEventListener('click',()=>{
 const read=stories.filter(s=>entryFor(s.id).status==='read').length,reading=stories.filter(s=>entryFor(s.id).status==='reading').length;
 openModal('Your reading log.',`<div class="reading-summary">${read} FINISHED · ${reading} READING · ${stories.length-read-reading} TO DISCOVER</div><div id="log-list"></div>`);
 for(const story of stories){const entry=entryFor(story.id),button=document.createElement('button');button.className='log-row';const title=document.createElement('span');title.textContent=story.title;const detail=document.createElement('small');detail.textContent=`${story.collection} · ${story.year}${entry.favorite?' · Favorite':''}`;title.append(detail);const status=document.createElement('span');status.className='log-status';status.textContent=entry.status==='read'?`Finished${entry.finishedDate?' · '+entry.finishedDate:''}`:entry.status==='reading'?'Reading':'To be read';button.append(title,status);button.addEventListener('click',()=>{selectStory(story.id);modal.close();});$('#log-list').append(button);}
});
$('#backup-button').addEventListener('click',()=>{
 const count=Object.values(state.entries).filter(e=>e.notes||e.quotes||e.questions).length;
 openModal('Keep your notebook safe.',`<p>Download a backup of all your notes, favorites, and reading progress. Restore it in any browser to bring your notebook along.</p><div class="backup-summary">${count} ${count===1?'story has':'stories have'} notes · ${stories.filter(s=>entryFor(s.id).status==='read').length} stories finished</div><div class="modal-actions"><button class="primary-button" id="export-button">Download backup</button><button class="secondary-button" id="import-button">Restore backup</button><input id="import-file" type="file" accept=".json,application/json" class="file-input" aria-label="Choose notebook backup"></div><p class="fine-print">Restoring replaces this notebook. You’ll be able to review the backup first.</p><div id="import-preview"></div>`);
 $('#export-button').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`positronic-notebook-${todayLocal()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Notebook backup downloaded.');});
 $('#import-button').addEventListener('click',()=>$('#import-file').click());
 $('#import-file').addEventListener('change',async event=>{
  const file=event.target.files?.[0];if(!file)return;
  try{
   if(file.size>5*1024*1024)throw new Error('This backup is too large (maximum 5 MB).');
   const imported=validateNotebook(JSON.parse(await file.text()),ids);
   const container=$('#import-preview');container.replaceChildren();
   const p=document.createElement('p');p.textContent=`Ready to restore ${Object.keys(imported.entries).length} story entries. This replaces your current notes and progress. Download a backup first if you want to keep them.`;
   const button=document.createElement('button');button.className='primary-button';button.textContent='Replace notebook & restore';button.addEventListener('click',()=>{state=imported;persist();history.replaceState(null,'',`#${state.selected}`);renderStory();modal.close();toast(saveError?'Restored in memory. Export a backup to keep it.':'Your notebook has been restored.');});container.append(p,button);
  }catch(error){$('#import-preview').textContent=error instanceof SyntaxError?'That file is not valid JSON. Choose a notebook backup.':error.message;}
  event.target.value='';
 });
});
renderStory();
