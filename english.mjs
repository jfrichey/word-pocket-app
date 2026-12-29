import {getSession,syncRequest,watchDeck} from './transport.mjs';
import {linkJob,homeForGuest} from './guest-return.mjs';
import {autoGuest,checkGuest} from './guest-refresh.mjs';
import {MAX_IMAGE,cleanEnglish,usageNote} from './english-model.mjs';
import {englishStore} from './english-storage.mjs';
import {englishLibrary} from './english-sync.mjs';
import {study,details,button,el} from './english-study.mjs';
import {request,joinOrResume,fingerprint,inviteBoth,showInvite} from './dual.mjs';

const $=id=>document.getElementById(id);
const url=new URL(location.href),code=new URLSearchParams(url.hash.slice(1)).get('invite');
// Ordinary English bookmarks work in the same guest profile. Explicit
// invites, owner devices and pairing parameters retain their normal routes.
let savedGuest=false;
if(!url.search&&!url.hash)try{savedGuest=Boolean(homeForGuest(url,localStorage));}catch{}
const guest=savedGuest||url.searchParams.get('shared')==='1'||code!==null;
if(guest)$('switch').href='./friend.html';
$('switch').hidden=guest;
if(guest){
  $('count').textContent='…';
  $('sync').disabled=true;
  $('connection').textContent='正在连接共享词袋…';
}
if(guest)$('disclosure').textContent='添加时，文字将发送给 OpenRouter 及其模型提供商，生成的卡片会加入共享词袋。';
if(code!==null||savedGuest)history.replaceState(null,'',url.pathname+'?shared=1');
// Same-page fragment navigation does not reload modules. Re-enter the
// invitation flow before a second link can be mistaken for the current one.
window.addEventListener('hashchange',()=>{
  if(new URLSearchParams(location.hash.slice(1)).has('invite'))location.reload();
});
let state={cards:[],captures:[],notes:[],frequencies:new Map()}, library,studyUI,session,editing,commenting;
let busy=false,refreshing,showProgress=false,photo='',choosing=false;
let returning,hasDeck=false,blocked=false;
const status=(area,message)=>{$(area).textContent=message;};
const explain=e=>/[\u3400-\u9fff]/.test(e.message)?e.message:'暂时无法完成，请稍后重试。';
const pending=()=>state.captures.filter(c=>c.status!=='published');
function render(cardsChanged=true) {
  if(blocked)return;
  $('count').textContent=returning&&!hasDeck&&!state.cards.length?'…':state.cards.length;
  $('waiting-count').textContent=pending().length;
  $('waiting').hidden=!pending().length;
  if(cardsChanged&&$('library').open)renderList();
  const queue=$('queue');queue.replaceChildren();
  for(const row of pending()){
    const line=el('li'),p=el('div','','item-main'),retry=button('重试',()=>send(row));
    retry.disabled=busy;
    p.append(el('p',row.text||'照片'),el('small',row.error||'已保存，等待制卡'));
    line.append(p,retry);queue.append(line);
  }
  studyUI?.changed();
}
async function reload(){
  const previous=state.cards;
  state=await library.read();
  render(previous!==state.cards && JSON.stringify(previous)!==JSON.stringify(state.cards));
}
async function refresh(visible=false){
  if(!library||blocked)return;
  if(returning)return returning.refresh();
  if(visible){showProgress=true;status('connection','同步中…');}
  if(refreshing)return refreshing;
  refreshing=(async()=>{
    let received=false;
    try {
      await library.sync(async()=>{await reload();received=true;});
      await reload();status('connection',showProgress?'已同步':'');
    } catch(e){status('connection',received?'卡片已更新，添加记录暂未同步。':explain(e));}
    finally{refreshing=null;showProgress=false;}
  })();
  return refreshing;
}
function renderList(){
  const list=$('list'),q=$('search').value.toLowerCase().trim();
  const opened=new Set([...list.querySelectorAll('details[open]')].map(item=>item.dataset.card));
  list.replaceChildren();
  for(const c of [...state.cards].reverse()){
    if(![c.term,c.meaning,c.example,c.translation,usageNote(c.note)].some(v=>v.toLowerCase().includes(q)))continue;
    const row=el('li'),item=el('details','','item-main'),summary=el('summary',c.term);
    item.dataset.card=c.id;item.open=opened.has(c.id);
    summary.append(el('small',c.meaning));
    item.append(summary,details(c));
    if(!guest){
      const actions=el('div','','actions');
      actions.append(button('编辑',()=>edit(c)),button('反馈',()=>feedback(c)),button('移除',()=>remove(c)));
      item.append(actions);
    }
    row.append(item);list.append(row);
  }
  if(!list.children.length)list.append(el('li',q?'没有匹配的卡片。':'还没有英语卡片。','status'));
}
function edit(c){
  editing=c;
  const visible={...c,note:usageNote(c.note)};
  for(const input of $('edit').elements)if(input.name)input.value=visible[input.name]||'';
  status('edit-message','');$('editor').showModal();
}
function feedback(c){
  commenting=c;$('feedback-text').value=state.notes.find(n=>n.cardId===c.id)?.text||'';
  status('feedback-message','');$('feedback').showModal();
}
async function remove(c){
  const area=$('library').open?'library-message':'study-message';
  try{
    await library.remove(c.id);await reload();
    const undo=button('撤销',async()=>{
      undo.disabled=true;
      try {await library.edit(c);await reload();status(area,'已恢复');}
      catch(e){status(area,explain(e));}
    },'subtle');
    $(area).replaceChildren(el('span','已移除'),undo);
  } catch(e){status(area,explain(e));}
}
async function submit(action,form,message,dialog){
  const save=$(form).querySelector('button');save.disabled=true;
  try{await action();await reload();$(dialog).close();}
  catch(e){status(message,explain(e));}finally{save.disabled=false;}
}
$('edit').onsubmit=e=>{
  e.preventDefault();
  const fields=Object.fromEntries(new FormData(e.target));
  if(fields.note===usageNote(editing.note))fields.note=editing.note;
  submit(()=>library.edit({id:editing.id,...cleanEnglish({...fields,ipa:editing.ipa})}),'edit','edit-message','editor');
};
$('comment').onsubmit=e=>{
  e.preventDefault();
  submit(()=>library.note(commenting.id,$('feedback-text').value),'comment','feedback-message','feedback');
};
function lock(value){busy=value;$('add').disabled=blocked||value||choosing||!library;$('file').disabled=value||choosing||guest||!library;for(const b of $('queue').querySelectorAll('button')) b.disabled=blocked||value;}
async function send(row){
  if(busy||blocked)return;
  lock(true);status('result','正在制卡…');
  try {
    if(navigator.onLine===false){status('result','已保存在本机，联网后可点击“重试”制卡。');return;}
    await library.make(row.id);status('result','已添加');
  }
  catch(e){status('result',explain(e));}
  finally{lock(false);await reload();}
}
function setPhoto(value){
  photo=value;$('photo-strip').hidden=!value;
  if(value)$('photo-preview').src=value;
  else{$('photo-preview').removeAttribute('src');$('file').value='';}
}
$('clear-photo').onclick=()=>setPhoto('');
$('file').onchange=async()=>{
  const file=$('file').files[0];if(!file||guest||busy||choosing)return;
  choosing=true;lock(false);setPhoto('');let bitmap;
  try{
    bitmap=await createImageBitmap(file);
    const canvas=document.createElement('canvas');
    let ratio=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));
    for(let step=0;step<5;step++,ratio*=.8){
      canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      const image=canvas.toDataURL('image/jpeg',.84);
      if(image.length<=MAX_IMAGE){setPhoto(image);return;}
    }
    throw new Error();
  }catch{status('result','无法读取照片，请换一张。');}
  finally{bitmap?.close();choosing=false;lock(false);}
};
$('capture-form').onsubmit=async event=>{
  event.preventDefault();if(!library||busy||choosing||blocked)return;
  const text=$('text').value.trim(),image=photo;
  if(!text&&!image){$('text').focus();return;}
  lock(true);
  try{
    const row=await library.capture({id:crypto.randomUUID(),text,image});
    if($('text').value.trim()===text)$('text').value='';
    if(photo===image)setPhoto('');
    $('queue').hidden=false;lock(false);await send(row);
  }catch(e){status('result',explain(e));lock(false);}
};
$('waiting').onclick=()=>{$('queue').hidden=!$('queue').hidden;};
for(const m of ['capture','study'])$(m+'-tab').onclick=()=>{
  for(const name of ['capture','study']){
    $(name+'-mode').hidden=m!==name;$(name+'-tab').setAttribute('aria-pressed',String(m===name));
  }
  if(m==='study')studyUI?.show();
};
$('deck').onclick=()=>{status('library-message','');renderList();$('library').showModal();};
$('search').oninput=renderList;
for(const close of document.querySelectorAll('[data-close]'))close.onclick=()=>close.closest('dialog').close();
$('export').onclick=async()=>{
  try{
    const json=JSON.stringify(await library.backup());
    const a=el('a');a.download='word-pocket-english-'+new Date().toISOString().slice(0,10)+'.json';
    a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }catch(e){status('library-message',explain(e));}
};
$('import').onchange=async()=>{
  const file=$('import').files[0];if(!file)return;
  try{
    const count=await library.restore(JSON.parse(await file.text()));await reload();
    status('library-message','已导入 '+count+' 张新卡片。');
  }catch(e){status('library-message',explain(e));}
  finally{$('import').value='';}
};
let linkTask,inviteVersion=0,listVersion=0;
const currentInvite=version=>$('invite').open&&version===inviteVersion;
function inviteBusy(value){
  $('invite-form').querySelector('button').disabled=value;
  $('friend-name').disabled=value;
  $('return-link').disabled=value;
}
function clearInvite(){
  ++inviteVersion;
  linkTask=null;
  $('invite-link').replaceChildren();
  status('invite-status','');
}
function resetInvite(){
  clearInvite();
  inviteBusy(false);
  $('friend-name').value='';
  $('return-link').checked=false;
  $('invite-list').replaceChildren();
}
async function invitations(){
  const version=++listVersion;
  const {invitations}=await syncRequest('invitations');
  if(version!==listVersion||!$('invite').open)return;
  const list=$('invite-list');list.replaceChildren();
  for(const item of invitations.filter(x=>['invited','connected'].includes(x.status))){
    const row=el('li');
    const revoke=button('撤销邀请',async()=>{
      revoke.disabled=true;
      const active=inviteVersion;
      try{
        await syncRequest('invitations/'+item.id,{method:'DELETE'});
        if(currentInvite(active)){
          clearInvite();inviteBusy(false);status('invite-status','已撤销');
        }
        if($('invite').open)await invitations().catch(()=>{});
      }catch{
        if(currentInvite(active))status('invite-status','撤销失败，请重试。');
        revoke.disabled=false;
      }
    });
    row.append(el('span',item.name+(item.status==='connected'?' · 已连接':' · 等待接受')),revoke);list.append(row);
  }
}
$('share').onclick=async()=>{
  if(guest||!library)return;
  resetInvite();
  const active=inviteVersion;
  $('invite').showModal();
  try{await invitations();}catch{if(currentInvite(active))status('invite-status','暂时无法获取邀请列表。');}
};
$('invite').addEventListener('close',()=>{if(!$('invite').open)resetInvite();});
$('friend-name').addEventListener('input',clearInvite);
$('return-link').addEventListener('change',clearInvite);
$('invite-form').onsubmit=async e=>{
  e.preventDefault();
  if(guest||!library||!$('invite').open||$('friend-name').disabled)return;
  const name=$('friend-name').value.trim(),repeat=$('return-link').checked;
  if(!name){status('invite-status','请输入好友名字。');return;}
  const active=++inviteVersion;
  inviteBusy(true);$('invite-link').replaceChildren();status('invite-status','正在生成…');
  try{
    // Only retry the same job in this dialog with the same recipient and mode.
    if(repeat&&linkTask?.name!==name)linkTask={name,run:linkJob(name,syncRequest,request,location.href)};
    const invite=repeat?await linkTask.run():await inviteBoth(name);
    if(!currentInvite(active))return;
    linkTask=null;
    showInvite($('invite-link'),invite,true);
    status('invite-status',repeat?'请私发给好友，让对方收藏原消息。请勿转发。':'请好友在三天内用常用浏览器打开一次。');
  }catch{
    if(currentInvite(active))status('invite-status','无法生成链接，请稍后重试。');
  }finally{
    if(currentInvite(active))inviteBusy(false);
    if($('invite').open)invitations().catch(()=>{});
  }
};
async function start(){
  session=guest?await joinOrResume(code):getSession();
  if(!session?.token)throw new Error(guest?'请从原消息重新打开邀请链接。':'请先在中文词袋中连接这台设备。好友请从原消息重新打开邀请链接。');
  const identity=guest?'friend.'+await fingerprint(session.token):'owner';
  const store=englishStore(identity);
  const api=(path,options)=>{
    if(guest&&session.reusable)checkGuest(session);
    const current=guest?JSON.parse(localStorage.getItem('word-pocket.friend-session.v1')||'null'):getSession();
    if(current?.token!==session.token)throw new Error('连接已更换，请重新打开词袋。');
    return request('english/'+(guest?'shared/':'')+path,session.token,options);
  };
  library=englishLibrary({guest,store,api});
  state=await library.load();
  if(guest&&session.reusable)checkGuest(session);
  studyUI=study({$,state:()=>state,guest,library,onFeedback:feedback,onRemove:remove,onSync:()=>refresh()});
  for(const id of ['photo','share','backup'])$(id).hidden=guest;
  if(guest&&session.reusable){
    returning=autoGuest({
      lang:'en',session,pause:()=>busy,
      status:text=>status('connection',text),
      lock(){
        blocked=true;
        for(const d of document.querySelectorAll('dialog[open]'))d.close();
        for(const id of ['capture-mode','study-mode','switch'])$(id).hidden=true;
        for(const id of ['capture-tab','study-tab','deck','sync','add'])$(id).disabled=true;
        $('count').textContent='—';
      },
      async pull(){
        await library.sync(async()=>{checkGuest(session);hasDeck=true;await reload();});
        checkGuest(session);await reload();
      }
    });
  }else watchDeck(()=>{if(!busy&&!refreshing)return refresh();});
  lock(false);render();
  $('switch').hidden=false;
  $('sync').disabled=false;
  await refresh();
}
$('sync').onclick=()=>library?refresh(true):location.reload();
start().catch(e=>{
  if(guest){
    library=null;
    $('count').textContent='—';
    $('sync').disabled=false;
    $('sync').textContent='重试';
  }
  status('connection',explain(e));
});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
