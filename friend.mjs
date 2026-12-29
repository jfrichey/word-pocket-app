import {autoGuest,checkGuest} from './guest-refresh.mjs';
import {guestFetch,watchDeck} from './transport.mjs';
import {cleanCard,chooseFacet,segments,normalized} from './cards.mjs';
import {noteWithPinyin} from './pronunciation.mjs';
import {frequencyRound} from './reviews.mjs';
const $=id=>document.getElementById(id),SESSION='word-pocket.friend-session.v1',PENDING='word-pocket.friend-join.v1';
const el=(tag,text='',cls='')=>{const node=document.createElement(tag);node.textContent=text;node.className=cls;return node;};
const button=(label,action,cls='outline')=>{const b=el('button',label,cls);b.type='button';b.addEventListener('click',action);return b;};
const secret=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
let session,cards=[],rows=[],frequencies=new Map(),round=[],position=0,lastId=null,busy=false,writing=false,current;
try{session=JSON.parse(localStorage.getItem(SESSION)||'null');}catch{}
let database;
function db(){return database??=new Promise((resolve,reject)=>{const q=indexedDB.open('word-pocket.friend.v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('records',{keyPath:'id'});q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function storage(mode,apply){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('records',mode),q=apply(tx.objectStore('records'));tx.oncomplete=()=>resolve(q?.result);tx.onerror=tx.onabort=()=>reject(tx.error||new Error('Couldn’t save on this device.'));});}
const namespace=()=>session?.token||'unconnected';
const save=(key,value)=>storage('readwrite',s=>s.put({id:namespace()+':'+key,key,value}));
async function load(){
 const all=(await storage('readonly',s=>s.getAll())).filter(x=>x.id.startsWith(namespace()+':'));
 const previous=cards;
 cards=all.find(x=>x.key==='deck')?.value||[];rows=all.filter(x=>x.key.startsWith('capture:')).map(x=>x.value);
 frequencies=new Map(all.filter(x=>x.key.startsWith('frequency:')).map(x=>[x.key.slice(10),x.value]));renderPending();$('count').textContent=session?.reusable&&!hasDeck&&!cards.length?'…':cards.length;
 if($('library').open&&JSON.stringify(previous)!==JSON.stringify(cards))renderList();
}
async function request(path,{method='GET',value,token=session?.token}={}){
 if(navigator.onLine===false)throw new Error('Offline. Your saved cards and captures stay on this device.');
 if(session?.reusable&&token)checkGuest(session);
 const response=await guestFetch('shared/'+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(value?{'Content-Type':'application/json'}:{})},body:value?JSON.stringify(value):undefined,credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(method==='GET'?18000:60000)});
 const data=await response.json();
 if(!response.ok)throw Object.assign(new Error(data?.error||'Couldn’t connect. Your capture is saved.'),{status:response.status});
 return data;
}
function switchAccess(){
  const toggle=document.getElementById('english-switch');
  if(toggle)toggle.hidden=session?.both!==true;
}
let refreshing,returning,hasDeck=false;
function refresh(){
 if(returning)return returning.refresh();
 if(!refreshing)refreshing=fetchDeck().finally(()=>{refreshing=null;});
 return refreshing;
}
async function fetchDeck(){
 switchAccess();
  if(!session?.token){
    // A previous page can finish the join while this one is open.
    if(resumeDualJoin())return;
    if(JSON.parse(localStorage.getItem(SESSION)||'null')?.token){location.reload();return;}
    $('connection').textContent='Open the full invitation link in this browser to connect.';
    $('count').textContent='—';
    return;
  }
 try{
   const status=await request('session'),deck=await request('deck');
  const checked=deck.cards.map(c=>cleanCard(c,{preserveId:true}));if(checked.some(x=>!x))throw new Error('The deck could not be read.');
   if(returning)checkGuest(session);
   await save('deck',checked);hasDeck=true;await load();
  // A first shared card can arrive while the empty Study screen is open.
  // Keep a current answer and its unsaved slider untouched on additions.
  if(current&&!cards.some(c=>c.id===current.id)){current=null;round=[];position=0;}
  if(!$('study').hidden&&!current)next();
  $('connection').textContent='Connected · '+status.name;
   const remote=await request('captures');
   for(const row of remote.captures)await save('capture:'+row.id,row);
   if(remote.captures.length)await load();
 }catch(e){if(returning)throw e;$('connection').textContent=e.message;}
}
function renderPending(){
 const area=$('pending');area.replaceChildren();
 for(const row of rows.filter(x=>x.status!=='published')){
  const item=el('li'),text=el('div');text.append(el('p',row.text),el('small',row.error||'Saved for later'));item.append(text,button('Retry',()=>send(row)));area.append(item);
 }
}
async function send(row){
 if(busy)return;busy=true;$('add').disabled=true;$('capture-message').textContent='Making card…';
 try{
  await request('captures',{method:'POST',value:{id:row.id,text:row.text,context:row.context||''}});
  const result=await request('captures/'+row.id+'/make',{method:'POST'});await save('capture:'+row.id,result.capture);await load();
  if(result.capture.status==='published'){$('capture-message').textContent='Added';if(returning)setTimeout(refresh,0);else{await refreshing;await refresh();}}
  else $('capture-message').textContent=result.capture.error||'Saved. Try again shortly.';
 }catch(e){$('capture-message').textContent=e.message;}
 finally{busy=false;$('add').disabled=false;}
}
$('capture-form').addEventListener('submit',async event=>{
 event.preventDefault();if(busy||writing||!$('text').value.trim())return;
 if(!session?.token){$('capture-message').textContent='Open your invitation first.';return;}
 const text=$('text').value.trim(),row={id:crypto.randomUUID(),text,context:'',time:Date.now(),status:'pending',error:''};
 writing=true;$('add').disabled=true;
 try{await save('capture:'+row.id,row);if($('text').value.trim()===text)$('text').value='';await load();writing=false;await send(row);}
 catch{$('capture-message').textContent='Couldn’t save. Keep your text and try again.';}
 finally{writing=false;$('add').disabled=false;}
});
function next(){
 if(current)lastId=current.id;
 const byId=new Map(cards.map(card=>[card.id,card]));
 // Consume one scheduled ID per cue. A refresh may have removed a future card.
 while(position<round.length&&!byId.has(round[position]))position++;
 if(position>=round.length){round=frequencyRound([...byId.keys()],lastId,frequencies);position=0;}
 current=byId.get(round[position++]);renderCard();
}
function appendExample(node,text){for(const part of segments(text))node.append(part.bold?el('strong',part.text):document.createTextNode(part.text));}
// This view uses the shared cards the friend can already study, never the
// owner's sync document, captures, account settings, or study history.
function renderList(){
 const list=$('list'),query=normalized($('search').value);
 const opened=new Set([...list.querySelectorAll('details[open]')].map(item=>item.dataset.card));
 list.replaceChildren();
 for(const c of [...cards].reverse()){
  if(query&&![c.hanzi,c.pinyin,c.english,c.example,c.exampleEnglish,c.note].some(v=>normalized(v).includes(query)))continue;
  const row=el('li'),item=el('details','','item-main'),summary=el('summary',c.hanzi||c.english||c.pinyin||c.example.replaceAll('**',''));
  if(c.hanzi)summary.lang='zh-Hans';
  item.dataset.card=c.id;item.open=opened.has(c.id);
  summary.append(el('small',[c.pinyin,c.hanzi&&c.english].filter(Boolean).join(' · ')));
  item.append(summary);
  const sentence=el('p');sentence.lang='zh-Hans';appendExample(sentence,c.example);item.append(sentence);
  for(const line of [c.examplePinyin,c.exampleEnglish,noteWithPinyin(c.note)])if(line)item.append(el('p',line));
  row.append(item);list.append(row);
 }
 if(!list.children.length)list.append(el('li',query?'No matching cards.':'No saved cards yet.'));
}
$('deck-open').addEventListener('click',()=>{$('search').value='';renderList();$('library').showModal();});
$('search').addEventListener('input',renderList);
$('deck-close').addEventListener('click',()=>$('library').close());
function renderCard(revealed=false){
 const area=$('card');area.replaceChildren();if(!current){area.append(el('p','No cards yet.'));return;}
 if(!revealed){const [kind,text]=chooseFacet(current),cue=button('',()=>renderCard(true),'study-card'),line=el('span','','cue');if(kind==='Example sentence')appendExample(line,text);else line.textContent=text;cue.append(line);area.append(cue);return;}
 const answer=el('div','','surface answer');answer.append(el('h2',current.hanzi),el('p',current.pinyin,'pron'),el('p',current.english,'meaning'));
 const example=el('div','','answer-example'),sentence=el('p');appendExample(sentence,current.example);example.append(sentence,el('p',current.examplePinyin),el('p',current.exampleEnglish));answer.append(example,el('p',noteWithPinyin(current.note),'answer-note'));area.append(answer);
 const control=el('div','','study-frequency'),labels=el('div','','frequency-labels'),slider=el('input');labels.append(el('span','Less often'),el('span','More often'));slider.type='range';slider.min='0';slider.max='1';slider.step='0.001';slider.value=String(frequencies.get(current.id)??.5);slider.setAttribute('aria-label','How often to show this card');control.append(labels,slider);area.append(control);
 const id=current.id,advance=button('Next',async()=>{advance.disabled=true;try{await save('frequency:'+id,Number(slider.value));frequencies.set(id,Number(slider.value));$('study-message').textContent='';next();}catch{$('study-message').textContent='Couldn’t save. Try again.';advance.disabled=false;}},'primary');area.append(advance);
}
for(const mode of ['capture','study'])$(mode+'-mode-button').addEventListener('click',()=>{for(const other of ['capture','study']){$(other).hidden=other!==mode;$(other+'-mode-button').setAttribute('aria-pressed',String(other===mode));}if(mode==='study'&&!current)next();});
$('refresh').addEventListener('click',refresh);
let redirecting=false;
function resumeDualJoin(){
  if(redirecting)return true;
  if(session?.token||new URLSearchParams(location.hash.slice(1)).has('invite')||localStorage.getItem(PENDING))return false;
  const pending=JSON.parse(localStorage.getItem('word-pocket.en.pending.v1')||'null');
  if(!/^[A-Za-z0-9_-]{43}$/.test(pending?.code||'')||!/^[A-Za-z0-9_-]{43}$/.test(pending?.token||''))return false;
  // Continue in the same browser with the original pending token. No new invitation.
  redirecting=true;
  location.replace('./english.html?shared=1');
  return true;
}
async function start(){
  if(resumeDualJoin())return;
 await load();
 const code=new URLSearchParams(location.hash.slice(1)).get('invite');
 if(code){
  history.replaceState(null,'',location.pathname+location.search);
  if(!/^[A-Za-z0-9_-]{43}$/.test(code))throw new Error('Invalid invitation.');
  let pending=JSON.parse(localStorage.getItem(PENDING)||'null');
  if(pending?.code!==code){pending={code,token:secret()};localStorage.setItem(PENDING,JSON.stringify(pending));}
 }
 const pending=JSON.parse(localStorage.getItem(PENDING)||'null');
 if(pending){
   const enKey='word-pocket.en.pending.v1',other=localStorage.getItem(enKey);
   const result=await request('session',{method:'POST',value:pending,token:null});
   if(JSON.parse(localStorage.getItem(PENDING)||'null')?.token!==pending.token ||
      JSON.parse(localStorage.getItem(SESSION)||'null')?.token!==session?.token ||
      localStorage.getItem(enKey)!==other)
     throw new Error('Guest changed. Reopen Word Pocket.');
   session={token:pending.token,name:result.name};
   localStorage.setItem(SESSION,JSON.stringify(session));
   localStorage.removeItem(PENDING);localStorage.removeItem(enKey);
 }
 switchAccess();await load();
 if(session?.reusable){
  returning=autoGuest({lang:'zh',session,pause:()=>busy||writing,pull:fetchDeck,
    status:text=>{$('connection').textContent=text;},
    lock(){
      if($('library').open)$('library').close();
      for(const id of ['capture','study','english-switch'])$(id).hidden=true;
      for(const id of ['study-mode-button','capture-mode-button','deck-open','refresh','add'])$(id).disabled=true;
      $('count').textContent='—';
    }
  });
}else watchDeck(()=>{if(session?.token&&!busy&&!writing&&!refreshing)return refresh();});
 await refresh();
}
start().catch(e=>{$('connection').textContent=e.message;});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
