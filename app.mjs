import {SEED, FORM_KEYS, cleanCard, segments, chooseFacet, normalized, newId, CATEGORY_LABELS, inCategory} from './cards.mjs';
import {api, capturePayload, reviewedCards, cardKey, MAX_CAPTURE_TEXT, looksLikeApiKey, setupInputIssue, AI_PROVIDERS, isProvider} from './ai.mjs';
import {lookupCapture} from './lookup.mjs';
import {createBackup,parseBackup,mergeBackup,MAX_BACKUP_BYTES} from './backup.mjs';
import {deliverApprovedCards} from './approved-cards.mjs';
import {cleanFeedback,sendFeedback} from './feedback.mjs';
import {API_BASE,remoteEnabled,getSession,saveSession,syncRequest,deviceToken} from './transport.mjs';
import {createSyncEngine} from './sync.mjs';
import {canonical,localDocument,mergeDocuments} from './sync-core.mjs';
import {noteWithPinyin} from './pronunciation.mjs';
import {cleanReview,sameReview,reviewFrequencies,frequencyRound} from './reviews.mjs';
import {createReviewSync} from './review-sync.mjs';
import {initializeSharing} from './sharing.mjs';
import {planStudyUpdates,STUDY_UPDATE_API} from './study-updates.mjs';
const $=id=>document.getElementById(id);
const DECK_KEY='word-pocket.deck.v1';
const CATEGORY_KEY='word-pocket.study-category.v1';
let studyCategory='all';
try{const selected=localStorage.getItem(CATEGORY_KEY);if(Object.hasOwn(CATEGORY_LABELS,selected))studyCategory=selected;}catch{}
const ADD_MODE_KEY='word-pocket.add-mode.v1';
function readAddProvider(){
 try{const value=localStorage.getItem(ADD_MODE_KEY);return isProvider(value)?value:value===null&&remoteEnabled?'openrouter':null;}catch{return null;}
}
let addProvider=readAddProvider(), settingsProvider=addProvider||'openrouter';
let cards=[], queued=[], queueId=null, activePhoto='', pendingContext='', photoVersion=0, editId=null, drafts=[], draftTotal=0, draftSource=null;
let round=[], position=0, lastId=null, current=null, revealed=false, view='capture', dialogMode='deck', installPrompt=null;
let processing=false, batchStop=false, feedbackCard=null, feedbackBusy=false, syncingFeedback=false;
let syncEngine,reviewSync,syncTimer,syncRunning,applyingSync=false;
let reviews=[],scores=new Map(),ratingBusy=false,studyTurn=0,frequencyDraft=.5,frequencyInitial=.5;
let dbPromise, draftCapture, setupChecking=false, connection=null, setupBusy=false, balanceBusy=false, setupVersion=0, working=false, photoLoading=false;
function getDB(){
 if(!dbPromise) dbPromise=new Promise((resolve,reject)=>{
  const q=indexedDB.open('word-pocket.captures.v1',4);
  q.onupgradeneeded=()=>{for(const name of ['inbox','feedback','sync_state','reviews'])if(!q.result.objectStoreNames.contains(name))q.result.createObjectStore(name,{keyPath:'id'});};
  q.onsuccess=()=>{q.result.onversionchange=()=>{q.result.close();dbPromise=null;};resolve(q.result);};
  q.onblocked=()=>{status('capture-status','Close other Word Pocket tabs, then reopen this one.');};
  q.onerror=()=>reject(q.error);
 });
 return dbPromise;
}
async function records(name,mode,apply){
 const db=await getDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(name,mode), request=apply(tx.objectStore(name));
  tx.oncomplete=()=>{if(mode==='readwrite'&&name!=='sync_state')scheduleSync();resolve(request?.result);};
  tx.onerror=tx.onabort=()=>reject(tx.error||new Error('Could not update saved captures.'));
 });
}
const inbox=(mode,apply)=>records('inbox',mode,apply);
const feedbackStore=(mode,apply)=>records('feedback',mode,apply);
const reviewsStore=(mode,apply)=>records('reviews',mode,apply);
async function loadReviews(){
 const rows=await reviewsStore('readonly',s=>s.getAll());
 reviews=rows.map(cleanReview);scores=reviewFrequencies(reviews);
}
async function acceptReviews(incoming,{uploaded=false}={}){
 if(!incoming.length)return;
 const db=await getDB();
 await new Promise((resolve,reject)=>{
  const tx=db.transaction('reviews','readwrite'),store=tx.objectStore('reviews'),q=store.getAll();let error;
  q.onsuccess=()=>{
   const existing=new Map(q.result.map(x=>[x.id,x]));
   for(const item of incoming){
    const row=cleanReview(item),prior=existing.get(row.id);
    if(prior&&!sameReview(prior,row)){error=new Error('A study result conflicts with this device. Both copies are kept.');tx.abort();return;}
    if(!uploaded||prior)store.put({...row,synced:true});
   }
  };
  tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(error||tx.error||new Error('Couldn’t save study results. Your local history is kept.'));
 });
 await loadReviews();
}
const waiting=()=>queued.filter(x=>x.status!=='made');
async function loadInbox(){
 try{queued=(await inbox('readonly',s=>s.getAll())).sort((a,b)=>b.time-a.time);updateCounts();if($('deck-dialog').open&&dialogMode==='inbox')renderDialog();}catch{}
}
function loadDeck(){
 try{
   const raw=localStorage.getItem(DECK_KEY);
   cards=raw===null?(remoteEnabled?[]:SEED.map(c=>cleanCard(c,{preserveId:true}))):JSON.parse(raw).map(c=>cleanCard(c,{preserveId:true})).filter(Boolean);
 }catch{cards=SEED.map(c=>cleanCard(c,{preserveId:true}));status('capture-status','Couldn’t read the saved deck. Starter cards are shown.');}
 updateCounts();
}
function updateCounts(){
 $('deck-count').textContent=cards.length;
 $('inbox-count').textContent=waiting().length;
 $('open-inbox').hidden=!waiting().length;
}
function saveDeck(next){
 try{localStorage.setItem(DECK_KEY,JSON.stringify(next));}
 catch{return false;}
 cards=next;updateCounts();scheduleSync();return true;
}
function status(id, message=''){$(id).textContent=message;}
function elem(tag,text='',cls=''){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;}
function addSegments(el,s){for(const x of segments(s))el.append(x.bold?elem('strong',x.text):document.createTextNode(x.text));}
function action(title,cls,handler){const b=elem('button',title,cls);b.type='button';b.addEventListener('click',handler);return b;}
function setMode(mode,{scroll=true}={}){
 const changed=mode!==view;
 view=mode;
 $('capture-mode').hidden=mode!=='capture';
 $('study-mode').hidden=mode!=='study';
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 if(mode==='study'&&(!current||!cards.some(c=>c.id===current.id))) resetRound();
 if(scroll&&changed)window.scrollTo(0,0);
}
function clearCapture(){
 queueId=null; pendingContext=''; $('capture-text').value=''; setPhoto('');
}
function capture(){return {text:$('capture-text').value.trim(),context:pendingContext,image:activePhoto};}
function setPhoto(val,{invalidate=true}={}){
 if(invalidate)photoVersion++;
 activePhoto=val; $('photo-strip').hidden=!val;
 if(val)$('photo-preview').src=val;
 else{$('photo-preview').removeAttribute('src');$('photo-input').value='';$('camera-input').value='';}
}
function updateAdd(){
 $('draft-button').disabled=working||photoLoading;
 $('process-waiting').disabled=working||photoLoading||!waiting().length;
 $('stop-processing').hidden=!processing;
}
async function prepPhoto(file){
 if(!file.type.startsWith('image/'))throw new Error('Choose an image from your camera or photos.');
 if(file.size>30*1024*1024)throw new Error('That image is over 30 MB. Try a screenshot or a crop.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();img.src=url;await img.decode();
  const scale=Math.min(1,1024/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const cx=canvas.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,canvas.width,canvas.height);cx.drawImage(img,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/jpeg',.8);
 } finally{URL.revokeObjectURL(url);}
}
function renderAddMode(){
 const recipient=addProvider?AI_PROVIDERS[addProvider].recipient:null;
 $('draft-button').textContent='Add';
 $('capture-settings').textContent=addProvider?'AI ⚙':'Dictionary ⚙';
 $('capture-settings').setAttribute('aria-label','Capture settings: '+(addProvider?AI_PROVIDERS[addProvider].name:'dictionary'));
 $('capture-disclosure').hidden=!recipient;
 status('capture-disclosure',recipient?'Sends this text and any selected photo to '+recipient+'.':'');
}
function setAddProvider(provider){
 addProvider=provider;renderAddMode();
 try{
  if(provider)localStorage.setItem(ADD_MODE_KEY,provider);
  else if(remoteEnabled)localStorage.setItem(ADD_MODE_KEY,'dictionary');
  else localStorage.removeItem(ADD_MODE_KEY);
  return true;
 }catch{return false;}
}
function renderConnection(){
 const provider=settingsProvider, info=AI_PROVIDERS[provider], workspace=provider==='qwen';
 const configured=connection?.configured===true, active=addProvider===provider;
 const provided=provider==='openrouter'&&connection?.providedKeyAvailable===true;
 $('setup-provider').disabled=setupBusy;
 $('use-dictionary').disabled=!addProvider;
 $('workspace-field').hidden=!workspace;
 $('workspace-id').required=workspace;
 $('workspace-id').disabled=!workspace;
 $('api-key').placeholder=workspace?'sk-… (not a Coding Plan key)':provider==='openrouter'?'sk-or-v1-…':'sk-…';
 $('provider-key-field').hidden=provided;
 $('api-key').required=!provided;$('api-key').disabled=provided;
 $('setup-submit').textContent=provided?'Connect provided key':'Save key';
 $('setup-disconnect').textContent=provided?'Disconnect':'Remove key';
 status('provider-key-label',info.name+' API key');
 status('credential-consent-text',(provided?'Connect the '+info.name+' key already supplied for Word Pocket.':'Store this '+info.name+' API key for Word Pocket.')+' It will only be used if I turn on AI for Add.');
 status('current-add-mode',addProvider?'Current: '+AI_PROVIDERS[addProvider].name:'Current: dictionary');
 status('provider-disclosure','AI mode sends the submitted text and any selected photo to '+info.recipient+'. Your deck is not sent. API usage may be billed by the provider.');
 $('provider-actions').hidden=!configured;
 $('check-balance').hidden=!['deepseek','openrouter'].includes(provider)||!configured;
 $('check-balance').textContent=provider==='openrouter'?'Check credit limit':'Check API balance';
 $('check-balance').disabled=setupBusy||balanceBusy;
 $('setup-form').hidden=!connection||configured;
 $('deepseek-key-info').hidden=provider!=='deepseek'||!connection||configured;
 $('openrouter-key-info').hidden=provider!=='openrouter'||configured;
 $('setup-disconnect').disabled=$('setup-submit').disabled=setupBusy;
 $('mode-agreement').hidden=active;
 $('use-provider').hidden=active;
 $('use-provider').disabled=setupBusy||!$('mode-consent').checked;
 $('use-provider').textContent='Use '+info.name+' on Add';
 status('mode-consent-text','I agree that tapping Add will send the submitted text and any selected photo to '+info.recipient+'.');
 if(!connection)status('setup-summary',setupChecking?'Checking '+info.name+' settings…':'Couldn’t check '+info.name+' settings. Reopen this dialog to try again.');
 else if(configured)status('setup-summary','Key saved. '+connection.monthlyUsed+' of '+connection.monthlyLimit+' Word Pocket AI requests used this month.');
 else status('setup-summary',provided?'Your key has been supplied. Connect it below to get started.':workspace?'Use a pay-as-you-go Model Studio key and workspace from the Hong Kong region.':'Use '+(provider==='openrouter'?'an ':'a ')+info.name+' API key. No workspace ID is needed.');
}
async function loadConnection(){
 const provider=settingsProvider, version=++setupVersion;
 setupChecking=true;connection=null;renderConnection();
 try{
  const next=await api('setup',{provider});
  if(version===setupVersion)connection=next;
 }catch{}
 finally{if(version===setupVersion){setupChecking=false;renderConnection();}}
}
const setupFields=['workspace-id','api-key','setup-consent'];
function clearSetupMarks(){setupFields.forEach(id=>$(id).removeAttribute('aria-invalid'));}
function setupIssue({message,field}){
 status('setup-status',message);
 clearSetupMarks();
 if(setupFields.includes(field)){
  $(field).setAttribute('aria-invalid','true');
  if($('setup-dialog').open)$(field).focus();
 }
}
function clearSecrets(){
 $('api-key').value='';
 $('workspace-id').value='';
 $('workspace-id').type='text';
 $('setup-consent').checked=false;
 $('mode-consent').checked=false;
 clearSetupMarks();
}
function openSetup(){
 if($('deck-dialog').open)$('deck-dialog').close();
 if(!setupBusy){
  clearSecrets();status('setup-status');
  settingsProvider=addProvider||'openrouter';
  $('setup-provider').value=settingsProvider;
  loadConnection();
 }
 if(!$('setup-dialog').open)$('setup-dialog').showModal();
}
async function connect(e){
 e.preventDefault();if(setupBusy)return;
 const provider=settingsProvider, apiKey=$('api-key').value.trim(), workspaceId=$('workspace-id').value.trim(), consent=$('setup-consent').checked;
 const useProvidedKey=provider==='openrouter'&&connection?.providedKeyAvailable===true;
 $('api-key').value='';
 if(looksLikeApiKey(workspaceId)){
  $('workspace-id').value='';
  $('workspace-id').type='text';
 }
 const issue=setupInputIssue({provider,workspaceId,apiKey,consent,useProvidedKey});
 if(issue){setupIssue(issue);return;}
 clearSetupMarks();
 setupBusy=true;setupChecking=false;setupVersion++;renderConnection();status('setup-status','Saving key…');
 try{
  connection=await api('setup',{method:'POST',provider,body:{...(useProvidedKey?{useProvidedKey:true}:{apiKey}),consent:true,...(provider==='qwen'?{workspaceId}:{})}});
  clearSecrets();
  status('setup-status','Key saved. Choose whether to use '+AI_PROVIDERS[provider].name+' when you tap Add.');
 }catch(err){setupIssue(err);}
 finally{setupBusy=false;renderConnection();}
}
async function disconnect(){
 const provider=settingsProvider, name=AI_PROVIDERS[provider].name;
 if(setupBusy||!window.confirm(connection?.providedKeyAvailable?'Disconnect '+name+'? You can reconnect the provided key later.':'Remove the saved '+name+' key?'))return;
 setupBusy=true;setupChecking=false;setupVersion++;renderConnection();status('setup-status','Removing key…');
 try{
  connection=await api('setup',{method:'DELETE',provider});
  if(addProvider===provider)setAddProvider(null);
  status('setup-status','Key removed. Your deck is unchanged.');
 }catch(err){status('setup-status',err.message);}
 finally{setupBusy=false;renderConnection();}
}
async function checkBalance(){
 if(balanceBusy||setupBusy||!['deepseek','openrouter'].includes(settingsProvider)||!connection?.configured)return;
 const provider=settingsProvider,name=AI_PROVIDERS[provider].name;
 const version=setupVersion;
 balanceBusy=true;renderConnection();status('setup-status','Checking '+name+' without generating a card…');
 try{
  const report=await api('balance',{method:'POST',provider});
  if(provider==='openrouter'){
   const amount=x=>x===null||(typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=100000);
   if(report?.provider!=='OpenRouter'||!amount(report.limit)||!amount(report.remaining)||![null,'monthly','daily','weekly'].includes(report.reset))throw new Error();
   const valid=report.limit>0&&report.limit<=10&&[null,'monthly'].includes(report.reset);
   const message=valid?'Key allowance: $'+report.remaining+' remaining of $'+report.limit+(report.reset?' per '+report.reset.replace('ly',''):' total')+'. This checks the key’s limit; an AI card still needs available account credit.':'Set this key’s credit limit to $10 or less, with a monthly reset or no reset, before using Add.';
   if(version===setupVersion&&$('setup-dialog').open)status('setup-status',message);
   return;
  }
  if(typeof report?.available!=='boolean'||!Array.isArray(report.balances)||report.balances.length>2)throw new Error();
  const amounts=report.balances.filter(x=>['USD','CNY'].includes(x?.currency)&&typeof x.total==='string'&&/^-?\d{1,15}(?:\.\d{1,12})?$/.test(x.total)).map(x=>x.currency+' '+x.total);
  if(version===setupVersion&&$('setup-dialog').open)status('setup-status',(report.available?'DeepSeek reports API access is available.':'DeepSeek reports API access is unavailable.')+(amounts.length?' Balance: '+amounts.join(' · ')+'.':''));
 }catch(error){
  if(version===setupVersion&&$('setup-dialog').open)status('setup-status',error?.name==='WordPocketApiError'?error.message:'Couldn’t check the '+name+' connection.');
 }finally{balanceBusy=false;renderConnection();}
}
function result(actions=[]){
 const el=$('capture-result');el.replaceChildren(...actions);el.hidden=!actions.length;
}
function loadPending(row,{forText=false}={}){
 const entry=capture();
 if((entry.text||entry.image)&&queueId!==row.id&&!confirm('Replace the text or photo you haven’t added yet?'))return;
 if($('deck-dialog').open)$('deck-dialog').close();
 setMode('capture');clearCapture();closeDraft();result();
 queueId=row.id;pendingContext=row.context||'';$('capture-text').value=row.text;setPhoto(row.image||'');
 status('capture-status',row.lastError||'');
 if(forText)$('capture-text').focus();
}
function manualCapture(row){
 if($('deck-dialog').open)$('deck-dialog').close();
 const han=/^[\p{Script=Han}\s…]+$/u.test(row.text);
 const raw=[row.text,row.context].filter(Boolean).join('\n');
 const draft=han?{hanzi:row.text.slice(0,120),note:row.context||''}:{note:raw};
 beginDrafts([draft],row.image?'Add what you know. The photo stays in Saved captures.':'Add what you know. One clue is enough to save.',row.id);
 if(row.image){$('draft-photo').src=row.image;$('draft-photo').hidden=false;}
}
function pendingActions(row){
 if(!row)return [];
 const actions=[...(addProvider?[action('Retry with '+AI_PROVIDERS[addProvider].name,'outline',()=>retryCapture(row))]:[]),
   action(row.image?'Edit photo note':'Edit capture','subtle',()=>loadPending(row,{forText:true})),
   action('Make card by hand','outline',()=>manualCapture(row))];
 return actions;
}
async function retryCapture(row){
 if(working||photoLoading)return;
 const provider=addProvider;
 if(!provider){openSetup();return;}
 working=true;updateAdd();result();
 try{await generate(row,provider);}finally{working=false;updateAdd();}
}
function pendingResult(message,row,extra=[]){
 status('capture-status',message);
 const original=[row?.text,row?.context].filter(Boolean).join('\n');
 result([...(original?[elem('p',original,'lookup-original')]:[]),...extra,...pendingActions(row)]);
}
function candidateResult(matches,row,contextual=false){
 status('capture-status',contextual?'Possible matches in your capture. Choose the word and sense you meant.':matches.length===1?'Does this match what you meant?':'Which meaning did you want?');
 const original=elem('p',[row.text,row.context].filter(Boolean).join('\n'),'lookup-original');
 const choices=elem('ul','','lookup-choices');
 for(const card of matches){
  const label=elem('span','','choice-text');
  const title=elem('strong',card.hanzi);title.lang='zh-Hans';
  label.append(title,elem('span',card.pinyin,'choice-pinyin'),elem('span',card.english,'choice-english'));
  const pick=action('','outline choice',async()=>{
    if(working)return;working=true;updateAdd();
    try{await saveSelection(row,[card]);}finally{working=false;updateAdd();}
  });
  pick.append(label,elem('span','Use','choice-use'));
  const li=elem('li');li.append(pick);choices.append(li);
 }
 result([original,choices,...pendingActions(row)]);
}
async function saveSelection(row,items,provider='dictionary'){
 const seen=new Set(cards.map(cardKey));
 const saved=[], matched=[];
 let existing;
 for(const card of items){
  if(seen.has(cardKey(card))){const match=cards.find(c=>cardKey(c)===cardKey(card));existing||=match;if(match)matched.push(match.id);continue;}
  const same=cards.find(c=>sameDictionaryCard(c,card));
  if(same){existing||=same;matched.push(same.id);continue;}
  seen.add(cardKey(card));saved.push(card);
 }
 if(saved.length&&!saveDeck([...saved,...cards])){pendingResult('The deck couldn’t be updated. The original is saved for later.',row);return;}
 if(saved.length){current=null;if(view==='study')resetRound();}
 // The capture is the original record, including after successful generation.
 try{await inbox('readwrite',s=>s.put({...row,status:'made',processedAt:Date.now(),provider,lastError:'',cardIds:[...new Set([...saved.map(c=>c.id),...matched])]}));await loadInbox();}catch{}
 const focusCard=saved[0]||existing;
 status('capture-status',(saved.length===1?'Added '+saved[0].hanzi+'.':saved.length?'Added '+saved.length+' cards.':'Already in your deck.')+
  (row.image?' Photo kept.':''));
 const links=[];
 if(focusCard)links.push(action('Edit','subtle',()=>{const card=cards.find(x=>x.id===focusCard.id);if(card)beginDrafts([card],'',null,card.id);}));
 if(saved.length)links.push(action('Undo','outline',async ()=>{
  const ids=new Set(saved.map(x=>x.id));
  try{
   await inbox('readwrite',s=>s.put(row));await loadInbox();
   if(!saveDeck(cards.filter(x=>!ids.has(x.id))))throw new Error();
   current=null;if(view==='study')resetRound();
   if(editId&&ids.has(editId))closeDraft();
   pendingResult('Card addition undone. Original saved for later.',row);
  }catch{status('capture-status','Couldn’t undo. Your deck is unchanged.');}
 }));
 result(links);
 return true;
}
function sameDictionaryCard(a,b){
 const pronunciation=x=>x.toLowerCase().normalize('NFC').replace(/[\s….,'’]/gu,'');
 return a.kind===b.kind&&normalized(a.hanzi)===normalized(b.hanzi)&&pronunciation(a.pinyin)===pronunciation(b.pinyin)&&normalized(a.english)===normalized(b.english)&&(!b.example||normalized(a.example)===normalized(b.example));
}
function aiFallback(row){
 return [
  action('Use dictionary for this capture','outline',async()=>{
   if(working)return;
   working=true;updateAdd();
   try{await useDictionary(row);}finally{working=false;updateAdd();}
  }),
  action('Add mode settings','subtle',openSetup),
 ];
}
async function recordFailure(row,message){
 try{await inbox('readwrite',store=>store.put({...row,status:'pending',lastError:message.slice(0,500)}));await loadInbox();}catch{}
}
async function generate(row,provider){
 const info=AI_PROVIDERS[provider];
 if(navigator.onLine===false){
  const message='Saved offline. Retry when connected.';
  await recordFailure(row,message);pendingResult(message,row,aiFallback(row));return {ok:false,stop:true,message};
 }
 status('capture-status','Making card…');
 try{
  const reply=await api('cards',{method:'POST',provider,body:capturePayload(row)});
  const ready=reviewedCards(reply,[]);
  if(!ready.length){
   const question=typeof reply?.message==='string'&&reply.message.length<=300?reply.message.trim():'';
   const message=question||'No card returned. Add a little context and retry.';
   await recordFailure(row,message);pendingResult(message,row,aiFallback(row));return {ok:false,stop:false,message};
  }
  const saved=await saveSelection(row,ready,provider);
  return {ok:!!saved,stop:!saved,...(!saved&&{message:'The deck couldn’t be updated. The original is saved for later.'})};
 }catch(e){
  const message=e?.name==='WordPocketApiError'?e.message:info.name+' couldn’t make a card right now.';
  await recordFailure(row,message);pendingResult(message,row,aiFallback(row));
  const unusable=e?.code===provider+'_response';
  return {ok:false,stop:!unusable,unusable,message};
 }
}
async function processWaiting(){
 if(working||photoLoading)return;
 const provider=addProvider;
 if(!provider){openSetup();return;}
 if(navigator.onLine===false){status('queue-status','Offline. Captures are saved.');return;}
 working=processing=true;batchStop=false;updateAdd();renderDialog();
 let completed=0,attempted=0,total=0,unusableRun=0,needsRetry=0,needsContext=0,stopReason='';
 status('queue-status','Checking…');
 try{
  const account=await api('setup',{provider});
  if(!account.configured)throw new Error('Connect AI in Settings first.');
  await loadInbox();
  const pending=waiting().slice().sort((a,b)=>a.time-b.time);total=pending.length;
  const remaining=Math.max(0,account.monthlyLimit-account.monthlyUsed);
  if(!remaining)throw new Error('Monthly AI limit reached. Captures are saved.');
  for(const row of pending.slice(0,remaining)){
   if(batchStop||provider!==addProvider)break;
   const latest=queued.find(x=>x.id===row.id);
   if(!latest||latest.status==='made')continue;
   status('queue-status',`${attempted+1} / ${total}…`);
   const outcome=await generate(latest,provider);attempted++;
   if(outcome.ok)completed++;
   if(outcome.unusable){needsRetry++;unusableRun++;}else unusableRun=0;
   if(!outcome.ok&&!outcome.stop&&!outcome.unusable)needsContext++;
   if(outcome.stop){stopReason=outcome.message;break;}
   if(unusableRun===3){stopReason='Three unusable replies in a row. Try again later.';break;}
  }
  if(!stopReason&&!batchStop&&total>remaining&&attempted===remaining)stopReason='Monthly AI limit reached.';
  const details=[batchStop?'stopped':'',stopReason?`Paused: ${stopReason}`:'',needsRetry?`${needsRetry} need retry`:'',needsContext?`${needsContext} need context`:''].filter(Boolean);
  status('queue-status',`${completed} added · ${waiting().length} waiting`+(details.length?' · '+details.join(' · '):''));
 }catch(e){status('queue-status',e.message||'Couldn’t make cards. Captures are saved.');}
 finally{working=processing=false;updateAdd();renderDialog();}
}
async function useDictionary(c){
 if(!c.text){
  pendingResult('Photo saved on this device. The dictionary can’t read photos; type or paste the characters to look them up.',c);return;
 }
 try{
  status('capture-status','Looking in the dictionary…');
  const {matches,exact,contextual,strategy}=await lookupCapture(c.text,{context:c.context});
  const fromContext=contextual===true||strategy==='context';
  const ready=matches.slice(0,6).map(i=>{
   const source=c.text;
   const quoted=fromContext&&source!==i.hanzi&&source.length<180&&source.includes(i.hanzi)&&/^[\p{Script=Han}\s，。！？、；：（）「」《》…]+$/u.test(source);
   const fields=quoted&&!i.example?{...i,example:source,note:[i.note,'Example from your capture.'].filter(Boolean).join(' ')}:i;
   return cleanCard(fields);
  }).filter(i=>i?.hanzi&&i.pinyin&&i.english);
  if(!ready.length){await recordFailure(c,'No dictionary match. Switch to AI in Settings.');pendingResult('No dictionary match. Switch to AI in Settings.',c,[action('Settings','outline',openSetup)]);return;}
  if(exact&&ready.length===1){await saveSelection(c,ready);return;}
  candidateResult(ready,c,fromContext);
 }catch{
  pendingResult('Dictionary unavailable. The original is saved for later.',c);
 }
}
async function makeCard(e){
 e.preventDefault();
 if(working||photoLoading)return;
 const c=capture(), originalPhotoVersion=photoVersion, provider=addProvider;
 if(!c.text&&!c.image){status('capture-status','Type a word or add a photo first.');$('capture-text').focus();return;}
 const previous=queued.find(x=>x.id===queueId);
 const row={...c,id:queueId||newId(),time:previous?.time||Date.now(),status:'pending'};
 working=true;updateAdd();result();status('capture-status','Saving capture…');
 try{
  await inbox('readwrite',s=>s.put(row));
 }catch{
  status('capture-status','This browser couldn’t save the capture. Copy your text somewhere safe before leaving.');
  working=false;updateAdd();return;
 }
 const comp=capture();
 if(photoVersion===originalPhotoVersion&&(queueId===null||queueId===row.id)&&['text','context','image'].every(k=>comp[k]===c[k]))clearCapture();
 await loadInbox();
 try{
  if(c.text.length>MAX_CAPTURE_TEXT){pendingResult('Saved for later. Shorten this capture to 1,200 characters and try again.',row);return;}
  if(provider&&provider!==addProvider){
   pendingResult('Saved for later. Add mode changed before this capture was sent.',row);return;
  }
  if(provider)await generate(row,provider);
  else await useDictionary(row);
 }finally{working=false;updateAdd();if($('deck-dialog').open&&dialogMode==='inbox')renderDialog();}
}
function beginDrafts(list,label,source=null,id=null){
 setMode('capture'); drafts=list;draftTotal=list.length;draftSource=source;editId=id;
 draftCapture=capture();$('draft-photo').hidden=true;$('draft-photo').removeAttribute('src');status('draft-note',label);showDraft();
}
function showDraft(){
 const c=drafts[0]||{};
 $('draft-heading').textContent=editId?'Edit card':draftTotal>1?'Card '+(draftTotal-drafts.length+1)+' of '+draftTotal:'Card draft';
 $('draft-skip').hidden=drafts.length<2;
 for(const k of FORM_KEYS)$('f-'+k).value=c[k]||(k==='kind'?'word':k==='category'?'vocab':'');
 $('draft-panel').hidden=false;status('draft-status');
 $('draft-panel').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function closeDraft(){
 drafts=[];editId=draftSource=null;$('draft-panel').hidden=true;
}
async function commitDraft(e){
 e.preventDefault();
 const id=editId;
 const values=Object.fromEntries(FORM_KEYS.map(k=>[k,$('f-'+k).value]));
 const card=cleanCard({...values,id},{preserveId:true});
 if(!card){status('draft-status','Add at least one clue: Chinese, pinyin, English, or a sentence.');return;}
 if(!facetsForSave(card)){status('draft-status','For a sentence-only card, put **double asterisks** around the target word or grammar markers.');return;}
 const matching=cards.find(c=>c.id!==id&&c.kind===card.kind&&['hanzi','pinyin','english','example','examplePinyin','exampleEnglish','note'].every(k=>normalized(c[k])===normalized(card[k])));
 if(matching){
  status('draft-status','That exact card is already in your deck. Edit the draft or close it.');return;
 }
 const next=id?cards.map(c=>c.id===id?card:c):[card,...cards];
 if(!saveDeck(next)){status('draft-status','Couldn’t save in this browser. Copy the card before leaving.');return;}
 current=null;
 drafts.shift();
 if(drafts.length){showDraft();status('draft-status','Previous card saved.');return;}
 const source=draftSource, creatingCapture=draftCapture;
 closeDraft();
 if(!id){const comp=capture();if(source===queueId&&['text','context','image'].every(k=>comp[k]===creatingCapture[k]))clearCapture();}
 status('capture-status',id?'Card updated.':'Card saved. Find it in My deck or Study.');
 if(source){
  try{const row=queued.find(x=>x.id===source);if(row)await inbox('readwrite',s=>s.put({...row,status:'made',processedAt:Date.now(),provider:'manual',lastError:'',cardIds:[card.id]}));await loadInbox();}
  catch{status('capture-status','Card saved. The original is still in Saved captures.');}
 }
}
function facetsForSave(c){return c.hanzi||c.pinyin||c.english||segments(c.example).some(x=>x.bold);}
function resetRound(){
 round=frequencyRound(inCategory(cards,studyCategory).map(c=>c.id),lastId,scores);position=0;drawCurrent();
}
function drawCurrent(){
 studyTurn++;
 const card=cards.find(c=>c.id===round[position]);
 current=card?{...card,facet:chooseFacet(card)}:null;
 frequencyInitial=frequencyDraft=card?(scores.get(card.id)??.5):.5;
 revealed=false;renderStudy();
}
function nextCard(){
 if(current)lastId=current.id;
 position++;
 if(position>=round.length){resetRound();return;}
 drawCurrent();
}
async function rateCard(cardId,turn){
 if(ratingBusy||working||applyingSync||!revealed||studyTurn!==turn||current?.id!==cardId)return;
 if(frequencyDraft===frequencyInitial){nextCard();$('study-content').querySelector('.study-card')?.focus({preventScroll:true});return;}
 ratingBusy=true;renderStudy();status('study-message');
 const review=cleanReview({id:newId(),cardId,time:reviews.reduce((time,r)=>Math.max(time,r.time+1),Date.now()),frequency:frequencyDraft});
 let advanced=false;
 try{
  await reviewsStore('readwrite',s=>s.add(review));
  // The result is already durable. A later read failure must not invite a
  // second rating for this same answer.
  reviews.push(review);scores=reviewFrequencies(reviews);
  await loadReviews().catch(()=>{});
  if(studyTurn===turn&&current?.id===cardId){nextCard();advanced=true;}
 }catch{status('study-message','Couldn’t save your result. Try again.');}
 finally{ratingBusy=false;renderStudy();if(advanced)$('study-content').querySelector('.study-card')?.focus({preventScroll:true});}
}
function renderStudy(){
 const area=$('study-content');area.replaceChildren();
 $('study-actions').hidden=!current;
 if(!current?.facet){
   const empty=elem('div','','surface');empty.append(elem('h2',studyCategory==='all'?'No cards':'No '+CATEGORY_LABELS[studyCategory].toLowerCase()+' cards'),action('＋ Add','primary',()=>setMode('capture')));area.append(empty);return;
 }
 const [kind,value]=current.facet;
 $('study-count').textContent=(position+1)+' / '+round.length;
 if(!revealed){
  const b=action('','study-card',()=>{revealed=true;renderStudy();$('answer-title')?.focus({preventScroll:true});});
  b.setAttribute('aria-label',kind+': '+value.replaceAll('**','')+'. Tap to reveal.');
  const f=elem('span','','cue');if(kind==='Chinese characters'||kind==='Example sentence')f.lang='zh-Hans';
  if(kind==='Example sentence')addSegments(f,value);else f.textContent=value;
  b.append(f);area.append(b);
 }else{
  const box=elem('div','','surface answer');
  const title=elem('h2',current.hanzi||current.english||current.pinyin||'Example sentence');title.id='answer-title';title.tabIndex=-1;
  if(current.hanzi)title.lang='zh-Hans';box.append(title);
  if(current.pinyin&&current.pinyin!==title.textContent)box.append(elem('p',current.pinyin,'pron'));
  if(current.english&&current.english!==title.textContent)box.append(elem('p',current.english,'meaning'));
  if(current.example||current.exampleEnglish){
   const field=elem('div','','answer-example');
   if(current.example){const line=elem('p');line.lang='zh-Hans';addSegments(line,current.example);field.append(line);}
   if(current.examplePinyin)field.append(elem('p',current.examplePinyin,'example-pinyin'));
   if(current.exampleEnglish)field.append(elem('p',current.exampleEnglish));
   box.append(field);
  }
  if(current.note)box.append(elem('p',noteWithPinyin(current.note),'answer-note'));
  area.append(box);
  const frequency=elem('div','','study-frequency'),labels=elem('div','','frequency-labels'),slider=elem('input');
  labels.append(elem('span','Less often'),elem('span','More often'));
  slider.type='range';slider.min='0';slider.max='1';slider.step='0.001';slider.value=String(frequencyDraft);slider.disabled=ratingBusy;
  slider.setAttribute('aria-label','How often to show this card');
  slider.addEventListener('input',()=>{frequencyDraft=Number(slider.value);});
  frequency.append(labels,slider);area.append(frequency);
 }
 const controls=elem('div','','study-controls');
 const report=action('?','outline report-card',()=>openFeedback(current));
 report.setAttribute('aria-label','Leave a note about this card');
 controls.append(action('Remove','subtle',()=>removeCard(current.id)),report);
 if(revealed){const id=current.id,turn=studyTurn;controls.append(action('Next','primary',()=>rateCard(id,turn)));}
 for(const b of controls.children)b.disabled=ratingBusy;
 $('study-category').disabled=ratingBusy;
 area.append(controls);
}
function removeCard(id){
 const index=cards.findIndex(c=>c.id===id), removed=cards[index];
 if(!removed)return;
 if(!saveDeck(cards.filter(c=>c.id!==id))){status('study-message','Couldn’t remove card.');return;}
 current=null;if(view==='study')resetRound();renderDialog();
 const line=$('study-message');
 line.replaceChildren(elem('span','Removed'),action('Undo','outline',()=>{
  if(cards.some(c=>c.id===id)){line.replaceChildren();return;}
  const next=cards.slice();next.splice(Math.min(index,next.length),0,removed);
  if(!saveDeck(next)){status('study-message','Couldn’t restore card.');return;}
  line.replaceChildren();current=null;if(view==='study')resetRound();renderDialog();
 }));
}
function openFeedback(card){
 feedbackCard=cleanCard(card,{preserveId:true});
 if(!feedbackCard)return;
 $('feedback-title').textContent=feedbackCard.hanzi||'Card note';
 $('feedback-note').value='';status('feedback-status');
 $('feedback-dialog').showModal();$('feedback-note').focus();
}
async function syncFeedback(){
 if(syncingFeedback||navigator.onLine===false)return false;
 syncingFeedback=true;
 try{
  const notes=await feedbackStore('readonly',s=>s.getAll());
  for(const note of notes.filter(n=>!n.syncedAt)){
   const saved=await sendFeedback(note);
   await feedbackStore('readwrite',s=>s.put(saved));
  }
  for(const target of ['study-message','capture-status'])
   if($(target).textContent==='Note saved · waiting to sync')status(target,'Note saved for review');
  return true;
 }catch{return false;}
 finally{syncingFeedback=false;}
}
async function saveFeedback(e){
 e.preventDefault();if(feedbackBusy||!feedbackCard)return;
 const note=$('feedback-note').value.trim();if(!note)return;
 feedbackBusy=true;$('feedback-save').disabled=true;
 try{
  const entry=cleanFeedback({id:newId(),time:Date.now(),note,card:feedbackCard});
  await feedbackStore('readwrite',s=>s.put(entry));
  $('feedback-dialog').close();
  const target=view==='study'?'study-message':'capture-status';
  status(target,'Note saved · waiting to sync');
  if(await syncFeedback())status(target,'Note saved for review');
 }catch{status('feedback-status','Couldn’t save. Keep your note and try again.');}
 finally{feedbackBusy=false;$('feedback-save').disabled=false;}
}
function showDialog(which){
 dialogMode=which;
 $('dialog-title').textContent=which==='deck'?'Deck':'Captures';
 $('queue-actions').hidden=which!=='inbox';
 $('show-processed').checked=false;updateAdd();
 $('search-label').hidden=which!=='deck';
 $('backup-actions').hidden=false;
 $('deck-settings').hidden=which!=='deck';
 $('deck-search').value='';
 status('dialog-status');
 renderDialog();
 if(!$('deck-dialog').open)$('deck-dialog').showModal();
}
function renderDialog(){
 const list=$('deck-list');list.replaceChildren();
 const q=normalized($('deck-search').value);
 const data=dialogMode==='deck'?cards.filter(c=>!q||['hanzi','pinyin','english','note','example'].some(k=>normalized(c[k]).includes(q))):queued.filter(x=>$('show-processed').checked||x.status!=='made');
 if(!data.length){list.append(elem('li',dialogMode==='inbox'?'Nothing waiting.':q?'No matching cards.':'No saved cards yet.'));return;}
 for(const x of data){
  const row=elem('li'), head=elem('div','','item-main');
  if(dialogMode==='deck'){
   const label=elem('p',x.hanzi||x.english||x.pinyin||x.example.replaceAll('**',''));
   if(x.hanzi)label.lang='zh-Hans';
   head.append(label,elem('small',[x.pinyin&&x.hanzi?x.pinyin:'',x.english&&x.english!==label.textContent?x.english:'',x.kind==='grammar'?'Grammar':''].filter(Boolean).join(' · ')));
   row.append(head,action('Edit','outline',()=>{$('deck-dialog').close();beginDrafts([x],'',null,x.id);}),
     action('Remove','subtle',()=>{removeCard(x.id);$('deck-dialog').close();setMode('study');}));
  }else{
   row.className='capture-row';row.append(head);
   head.append(elem('p',x.text||'Photo capture'),elem('small',[x.status==='made'?'✓ Added':'Waiting',x.context||'',x.image?'Photo attached':''].filter(Boolean).join(' · ')));
   if(x.status!=='made'&&x.lastError)head.append(elem('small',x.lastError,'capture-error'));
   const isBusy=working||photoLoading;
   const open=action('Open','outline',()=>loadPending(x));
   const manual=action('Fill in','subtle',()=>manualCapture(x));
   open.disabled=isBusy;manual.disabled=isBusy;
   if(addProvider&&x.status!=='made'){const retry=action('Retry','outline',()=>{$('deck-dialog').close();return retryCapture(x);});retry.disabled=isBusy;row.append(retry);}
   const remove=action('Delete','subtle',async()=>{
    if(working||photoLoading)return;
    if(!window.confirm('Delete this saved capture?'))return;
    try{await inbox('readwrite',s=>s.delete(x.id));await loadInbox();if(queueId===x.id)queueId=null;renderDialog();}
    catch{status('dialog-status','Couldn’t delete the saved capture.');}
   });
   remove.disabled=isBusy;row.append(open,manual,remove);
  }
  list.append(row);
 }
}
function download(url,name){
 const a=elem('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
}
function savedDeck(){
 const raw=localStorage.getItem(DECK_KEY);
 return raw===null?cards:JSON.parse(raw);
}
async function backup(){
 if(working||ratingBusy){status('dialog-status','Wait for the current save to finish, then back up.');return;}
 $('export').disabled=true;
 try{
  const captures=await inbox('readonly',s=>s.getAll());
  const feedback=await feedbackStore('readonly',s=>s.getAll());
  const history=await reviewsStore('readonly',s=>s.getAll());
  const data=createBackup(savedDeck(),captures,new Date(),feedback,history), s=JSON.stringify(data);
  const blob=new Blob([s],{type:'application/json'});
  if(blob.size>MAX_BACKUP_BYTES)throw new Error('This collection exceeds the 128 MB backup limit. Keep this browser and ask for help exporting it.');
  const url=URL.createObjectURL(blob);
  download(url,'word-pocket-full-'+new Date().toISOString().slice(0,10)+'.json');setTimeout(()=>URL.revokeObjectURL(url),30000);
  status('dialog-status','Backup downloaded: '+data.cards.length+' cards, '+captures.length+' captures, '+captures.filter(c=>c.image).length+' photos. Keep the file somewhere safe.');
 }catch{status('dialog-status','Couldn’t create a complete backup. Keep this browser’s data and try again; no partial backup was downloaded.');}
 finally{$('export').disabled=false;}
}
async function restore(file){
 if(working||ratingBusy){status('dialog-status','Wait for the current save to finish, then import.');return;}
 working=true;updateAdd();$('export').disabled=true;
 let importedCaptures=0;
 try{
  if(!file||file.size>MAX_BACKUP_BYTES)throw new Error('Choose a Word Pocket JSON backup under 128 MB.');
  const incoming=parseBackup(await file.text());
  const existingCaptures=await inbox('readonly',s=>s.getAll());
  const existingFeedback=await feedbackStore('readonly',s=>s.getAll());
  const existingReviews=await reviewsStore('readonly',s=>s.getAll());
  const merged=mergeBackup(savedDeck(),existingCaptures,incoming,existingFeedback,existingReviews);
  // All incoming captures commit in one transaction. Import is additive;
  // a subsequent localStorage failure keeps them safe and can be retried.
  if(merged.newCaptures.length)await inbox('readwrite',s=>{for(const row of merged.newCaptures)s.add(row);});
  importedCaptures=merged.newCaptures.length;
  if(merged.newFeedback.length)await feedbackStore('readwrite',s=>{for(const note of merged.newFeedback)s.add(note);});
  if(merged.newReviews.length)await reviewsStore('readwrite',s=>{for(const review of merged.newReviews)s.add(review);});
  if(!saveDeck(merged.cards))throw new Error('Couldn’t save the imported cards. Existing cards are intact. Free space and import this file again.');
  await loadInbox();await loadReviews();
  current=null;if(view==='study')resetRound();renderDialog();
  status('dialog-status','Imported '+merged.newCards.length+' cards and '+importedCaptures+' captures ('+merged.newCaptures.filter(c=>c.image).length+' photos). Existing data was kept; identical entries were skipped.'+(incoming.legacy?' This older backup contains cards only.':'')+(incoming.rejected?' Unusable cards skipped: '+incoming.rejected+'.':''));
 }catch(e){await loadInbox();status('dialog-status',(importedCaptures?importedCaptures+' captures were saved. ':'')+(e.message||'Couldn’t import this backup.'));}
 finally{working=false;updateAdd();$('export').disabled=false;}
}
function scheduleSync(){
 if(!remoteEnabled||applyingSync||!getSession()?.token)return;
 clearTimeout(syncTimer);syncTimer=setTimeout(()=>runSync().catch(()=>{}),700);
}
async function readLocalCollection(){
 const [captures,feedback]=await Promise.all([inbox('readonly',s=>s.getAll()),feedbackStore('readonly',s=>s.getAll())]);
 return {cards:savedDeck().map(c=>cleanCard(c,{preserveId:true})),captures,feedback};
}
const ordered=items=>[...items].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
async function applySyncedCollection({source,target,prepare,hydrate}){
 if(working||applyingSync||ratingBusy)throw new Error('Waiting for this save to finish.');
 applyingSync=true;working=true;updateAdd();
 const guarded=['capture-mode','study-mode','deck-dialog','feedback-dialog'];for(const id of guarded)$(id).inert=true;
 try{
  const rawDeck=localStorage.getItem(DECK_KEY),current=await readLocalCollection();
  const fresh=localDocument(source,await prepare(current));
  const merged=await mergeDocuments(source,fresh,target),next=await hydrate(merged.document);
  const db=await getDB();
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(['inbox','feedback'],'readwrite');let ready=0;
   const qs={inbox:tx.objectStore('inbox').getAll(),feedback:tx.objectStore('feedback').getAll()};
   const finish=()=>{
    if(++ready!==2)return;
    if(canonical(ordered(qs.inbox.result))!==canonical(ordered(current.captures))||canonical(ordered(qs.feedback.result))!==canonical(ordered(current.feedback))){tx.abort();return;}
    for(const [storeName,kind]of [['inbox','captures'],['feedback','feedback']]){
     const store=tx.objectStore(storeName),previous=new Map(qs[storeName].result.map(x=>[x.id,x])),ids=new Set(next[kind].map(x=>x.id));
     for(const id of previous.keys())if(!ids.has(id))store.delete(id);
     for(const item of next[kind]){
      const prior=previous.get(item.id);
      store.put(kind==='feedback'&&prior?.syncedAt?{...item,syncedAt:prior.syncedAt}:item);
     }
    }
   };
   qs.inbox.onsuccess=finish;qs.feedback.onsuccess=finish;
   tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(new Error('Local data changed or storage is full. Sync will retry.'));
  });
  if(localStorage.getItem(DECK_KEY)!==rawDeck)throw new Error('Another tab changed the deck. Sync will retry.');
  if(!saveDeck(next.cards))throw new Error('Local storage is full. Your saved data and sync receipt are kept.');
  await loadInbox();
 }finally{
  working=false;applyingSync=false;for(const id of guarded)$(id).inert=false;updateAdd();
  // Refresh the current cue only if the card was changed or removed remotely.
  if(view==='study'&&current){const updated=cards.find(c=>c.id===current.id);if(!updated||canonical(cleanCard(current,{preserveId:true}))!==canonical(updated))resetRound();}
  if(view==='study'&&!current)resetRound();if($('deck-dialog').open)renderDialog();
 }
}
function renderSyncButtons(){
 const connected=Boolean(getSession()?.token);
 for(const id of ['sync-now','sync-pair','sync-disconnect'])$(id).hidden=!connected;
}
async function applyStudyUpdates(){
 if(API_BASE!==STUDY_UPDATE_API)return null;
 if(working||applyingSync||ratingBusy)throw new Error('Waiting for this save to finish.');
 applyingSync=true;working=true;updateAdd();
 const guarded=['capture-mode','study-mode','deck-dialog','feedback-dialog'];for(const id of guarded)$(id).inert=true;
 try{
  const rawDeck=localStorage.getItem(DECK_KEY);
  const [captures,states]=await Promise.all([inbox('readonly',s=>s.getAll()),records('sync_state','readonly',s=>s.getAll())]);
  const update=planStudyUpdates({apiBase:API_BASE,cards:savedDeck(),captures,base:states.find(x=>x.id===API_BASE)?.value?.base});
  if(!update.receipts.length)return null;
  if(localStorage.getItem(DECK_KEY)!==rawDeck)throw new Error('Another tab changed the deck. Sync will retry.');
  // Save cards first. A failed receipt write can safely replay this idempotent
  // merge; a failed card write must never record delivery of missing words.
  if(!saveDeck(update.cards))throw new Error('Free some device storage, then Sync to add the requested vocabulary.');
  await inbox('readwrite',s=>{for(const receipt of update.receipts)s.put(receipt);});
  await loadInbox();return update;
 }finally{
  working=false;applyingSync=false;for(const id of guarded)$(id).inert=false;updateAdd();
  if(view==='study'&&current){const updated=cards.find(c=>c.id===current.id);if(!updated||canonical(cleanCard(current,{preserveId:true}))!==canonical(updated))resetRound();}
  if(view==='study'&&!current)resetRound();if($('deck-dialog').open)renderDialog();
 }
}
async function runSync(){
 if(!remoteEnabled||!getSession()?.token||!syncEngine)return;
 if(syncRunning)return syncRunning;
 if(working||ratingBusy){scheduleSync();return;}
 if(navigator.onLine===false){status('sync-status','Offline · changes stay on this device');return;}
 const run=async()=>{
  let collection=await syncEngine.run(),update;
  if(collection.synced){
   update=await applyStudyUpdates();
   if(update)collection=await syncEngine.run();
  }
  const history=await reviewSync.run();
  if(update&&collection.synced)status('capture-status','Vocabulary synced: '+update.added+' new words'+(update.updated?', '+update.updated+' existing cards expanded':'')+'.');
  if(collection.synced&&history.synced)status('sync-status','Synced');
  else{status('sync-status','Changes saved · syncing remaining updates');scheduleSync();}
 };
 syncRunning=(async()=>{
  try{await (navigator.locks?.request?navigator.locks.request('word-pocket-sync',run):run());await syncFeedback();}
  catch(e){status('sync-status',e.message||'Sync couldn’t finish. Your local copy is kept.');}
 })().finally(()=>{syncRunning=null;});
 return syncRunning;
}
async function initializeSync(){
 if(!remoteEnabled)return;
 initializeSharing();
 $('sync-open').hidden=false;
 syncEngine=createSyncEngine({request:syncRequest,readLocal:readLocalCollection,applyLocal:applySyncedCollection,
  readState:async()=>{const rows=await records('sync_state','readonly',s=>s.getAll());return rows.find(x=>x.id===API_BASE)?.value;},
  writeState:value=>records('sync_state','readwrite',s=>s.put({id:API_BASE,value})),
  onStatus:message=>status('sync-status',message==='Synced'?'Syncing study results…':message),online:()=>navigator.onLine!==false});
 reviewSync=createReviewSync({path:'reviews-v2',request:syncRequest,readLocal:()=>reviewsStore('readonly',s=>s.getAll()),
  markUploaded:rows=>acceptReviews(rows,{uploaded:true}),applyRemote:acceptReviews,
  readCursor:async()=>{const rows=await records('sync_state','readonly',s=>s.getAll());return rows.find(x=>x.id===API_BASE+'/reviews-v2')?.value||0;},
  writeCursor:value=>records('sync_state','readwrite',s=>s.put({id:API_BASE+'/reviews-v2',value}))});
 $('sync-open').addEventListener('click',()=>{renderSyncButtons();$('sync-dialog').showModal();runSync();});
 $('sync-close').addEventListener('click',()=>$('sync-dialog').close());
 $('sync-now').addEventListener('click',runSync);
 $('sync-pair').addEventListener('click',async()=>{
  try{
   const pair=await syncRequest('pairs',{method:'POST'});
   if(!/^[A-Za-z0-9_-]{43}$/.test(pair.code))throw new Error('Couldn’t create a device link.');
   const url=new URL(location.href);url.hash='connect='+pair.code;
   $('sync-link').href=url.href;$('sync-link').textContent=url.href;$('sync-link-wrap').hidden=false;
   status('sync-status','Open this private link on your other device within 10 minutes.');
  }catch(e){status('sync-status',e.message);}
 });
 $('sync-disconnect').addEventListener('click',async()=>{
  try{await syncRequest('session',{method:'DELETE'});saveSession(null);renderSyncButtons();status('sync-status','Disconnected · local cards kept');}
  catch(e){status('sync-status',e.message);}
 });
 const code=new URLSearchParams(location.hash.slice(1)).get('connect');
 if(code){
  history.replaceState(null,'',location.pathname+location.search);
  if(/^[A-Za-z0-9_-]{43}$/.test(code)){
   $('sync-dialog').showModal();status('sync-status','Connecting…');
   const key='word-pocket.pending-connection.v1';
   try{
    let pending=JSON.parse(localStorage.getItem(key)||'null');
    if(pending?.code!==code){pending={code,token:deviceToken(),name:/mobile|android|iphone/i.test(navigator.userAgent)?'Phone':'Computer'};localStorage.setItem(key,JSON.stringify(pending));}
    const result=await syncRequest('session',{method:'POST',value:pending});
    if(result.connected!==true)throw new Error('The device connection was not confirmed.');
    saveSession({token:pending.token,name:result.name,expiresAt:result.expiresAt});localStorage.removeItem(key);
   }catch(e){status('sync-status',e.message||'Connection failed. Open the same private link to retry.');}
  }
 }
 renderSyncButtons();
 window.addEventListener('online',runSync);window.addEventListener('focus',runSync);
 window.addEventListener('storage',e=>{if(e.key===DECK_KEY){loadDeck();scheduleSync();}});
 setInterval(()=>{if(document.visibilityState!=='hidden')runSync();},30000);
 await runSync();
}
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('deck-open').addEventListener('click',()=>showDialog('deck'));
$('open-inbox').addEventListener('click',()=>showDialog('inbox'));
$('all-captures').addEventListener('click',()=>showDialog('inbox'));
$('show-processed').addEventListener('change',renderDialog);
$('process-waiting').addEventListener('click',processWaiting);
$('stop-processing').addEventListener('click',()=>{batchStop=true;status('queue-status','Stopping after this card…');});
$('feedback-close').addEventListener('click',()=>$('feedback-dialog').close());
$('feedback-form').addEventListener('submit',saveFeedback);
window.addEventListener('online',syncFeedback);
$('dialog-close').addEventListener('click',()=>$('deck-dialog').close());
$('deck-search').addEventListener('input',renderDialog);
$('export').addEventListener('click',backup);
$('restore-input').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';return f?restore(f):undefined;});
$('study-category').value=studyCategory;
$('study-category').addEventListener('change',e=>{
 const value=e.target.value;studyCategory=Object.hasOwn(CATEGORY_LABELS,value)?value:'all';
 try{localStorage.setItem(CATEGORY_KEY,studyCategory);}catch{}
 lastId=current?.id||lastId;resetRound();
});
$('shuffle').addEventListener('click',()=>{if(current)lastId=current.id;resetRound();});
for(const id of ['camera-input','photo-input']){
 $(id).addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;
  $('photo-menu').open=false;
  e.target.value='';
  const token=++photoVersion;
  photoLoading=true;updateAdd();
  status('capture-status','Preparing photo…');
  try{
   const image=await prepPhoto(file);
   if(token===photoVersion){setPhoto(image,{invalidate:false});status('capture-status','');}
  }catch{if(token===photoVersion)status('capture-status','Couldn’t read this photo. Try a screenshot or a crop.');}
  finally{if(token===photoVersion){photoLoading=false;updateAdd();}}
 });
}
$('photo-save-copy').addEventListener('click',()=>{if(activePhoto)download(activePhoto,'word-pocket-capture.jpg');});
$('photo-clear').addEventListener('click',()=>{setPhoto('');photoLoading=false;updateAdd();status('capture-status');});
$('capture-form').addEventListener('submit',makeCard);
$('setup-form').addEventListener('submit',connect);
for(const id of setupFields)$(id).addEventListener('input',e=>{
  $(id).removeAttribute('aria-invalid');
  if(id==='workspace-id'){
   const type=looksLikeApiKey(e.target.value)?'password':'text';
   if(e.target.type!==type)e.target.type=type;
  }
});
$('setup-open').addEventListener('click',openSetup);
$('capture-settings').addEventListener('click',openSetup);
$('setup-provider').addEventListener('change',e=>{
 const next=e.target.value;if(setupBusy||!isProvider(next))return;
 settingsProvider=next;clearSecrets();status('setup-status');loadConnection();
});
$('mode-consent').addEventListener('change',renderConnection);
$('use-provider').addEventListener('click',()=>{
 const provider=settingsProvider;
 if(setupBusy||!connection?.configured||!$('mode-consent').checked)return;
 const saved=setAddProvider(provider);
 $('mode-consent').checked=false;renderConnection();
 status('setup-status',AI_PROVIDERS[provider].name+' is now selected for Add'+(saved?'.':' in this tab only.'));
});
$('use-dictionary').addEventListener('click',()=>{
 const saved=setAddProvider(null);
 $('mode-consent').checked=false;renderConnection();
 status('setup-status',saved?'Add now uses the dictionary.':'Add now uses the dictionary in this tab. The change could not be saved.');
});
window.addEventListener('storage',e=>{if(e.key===ADD_MODE_KEY||e.key===null){addProvider=readAddProvider();renderAddMode();}});
$('setup-close').addEventListener('click',()=>$('setup-dialog').close());
$('setup-dialog').addEventListener('close',clearSecrets);
$('setup-disconnect').addEventListener('click',disconnect);
$('check-balance').addEventListener('click',checkBalance);
$('draft-close').addEventListener('click',closeDraft);
$('draft-form').addEventListener('submit',commitDraft);
$('draft-skip').addEventListener('click',()=>{if(drafts.length>1){drafts.shift();showDraft();}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false;});
$('install').addEventListener('click',async ()=>{if(installPrompt){const event=installPrompt;installPrompt=null;$('install').hidden=true;await event.prompt();}});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;});
if('serviceWorker' in navigator&&location.protocol!=='file:')
 navigator.serviceWorker.register('./sw.js').catch(()=>{});
loadDeck();
try{
 const delivery=deliverApprovedCards(localStorage,cards,{origin:typeof location==='undefined'?null:location.origin});
 cards=delivery.cards.map(c=>cleanCard(c,{preserveId:true})).filter(Boolean);updateCounts();
 if(delivery.added)status('capture-status','Added '+delivery.added+' approved cards to My deck.');
}catch{status('capture-status','Couldn’t add the approved cards. Your saved deck was kept; try opening the app again when storage is available.');}
Promise.all([loadInbox(),loadReviews().catch(()=>status('study-message','Couldn’t load study results. Your saved history is kept.'))]).then(()=>{updateAdd();initializeSync().catch(()=>status('sync-status','Couldn’t open sync storage. Your local data is kept.'));});renderAddMode();
syncFeedback();
