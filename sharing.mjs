import {inviteBoth,showInvite} from './dual.mjs';
import {syncRequest,getSession} from './transport.mjs';
const element=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e;};
export function initializeSharing(){
 const actions=document.getElementById('sync-dialog').querySelector('.actions');if(!actions)return;
 const launch=element('button','Share deck');launch.type='button';launch.className='outline';actions.append(launch);
 launch.addEventListener('click',async()=>{
  if(!getSession()?.token){
   document.getElementById('sync-status').textContent='Connect this device before sharing.';
   return;
  }
  const dialog=element('dialog'),inside=element('div'),heading=element('div'),title=element('h2','Share deck'),close=element('button','Done');
  inside.className='dialog-inner';heading.className='section-head';close.className='outline';close.type='button';heading.append(title,close);inside.append(heading);
  const scope=element('p');
  scope.setAttribute('aria-live','polite');
  inside.append(scope,element('p','Your friend can add words by typing. They have 20 AI requests a month across the shared decks. Study preferences stay separate.'));
  const form=element('form'),label=element('label','Friend’s name'),name=element('input'),submit=element('button','Create invitation');
  label.className='field-label';name.required=true;name.maxLength=80;label.append(name);submit.className='primary';submit.type='submit';
  const access=element('label'),both=element('input');
  both.type='checkbox';both.checked=true;access.className='check-line';
  access.append(both,element('span','Include English with Mandarin'));
  const describe=()=>{scope.textContent=both.checked
    ?'You and your friend can study and add words to the same Mandarin and English decks. New cards sync both ways.'
    :'You and your friend can study and add words to the same Mandarin deck. English stays private for this invitation.';};
  both.addEventListener('change',describe);describe();
  form.append(label,access,submit);inside.append(form);
  const message=element('p'),linkArea=element('p'),list=element('ul');message.className='status';message.setAttribute('role','status');list.className='deck-list';inside.append(message,linkArea,list);dialog.append(inside);document.body.append(dialog);
  close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();
  async function refresh(){
   const {invitations}=await syncRequest('invitations');list.replaceChildren();
   for(const invite of invitations.filter(i=>i.status!=='revoked')){
    const item=element('li'),text=element('span',invite.name+' · '+invite.status),revoke=element('button','Revoke');revoke.type='button';revoke.className='outline';
    revoke.addEventListener('click',async()=>{revoke.disabled=true;try{await syncRequest('invitations/'+invite.id,{method:'DELETE'});linkArea.replaceChildren();await refresh();message.textContent='Access revoked.';}catch(e){message.textContent=e.message;revoke.disabled=false;}});
    item.append(text,revoke);list.append(item);
   }
  }
  form.addEventListener('submit',async event=>{
   event.preventDefault();if(submit.disabled)return;submit.disabled=true;message.textContent='Creating invitation…';
   try{
    linkArea.replaceChildren();
    if(both.checked){
      const invite=await inviteBoth(name.value);
      showInvite(linkArea,invite);
      message.textContent='Mandarin and English · Open in a regular browser within 3 days.';
      await refresh().catch(()=>{});return;
    }
    const invite=await syncRequest('invitations',{method:'POST',value:{name:name.value.trim()}});
    if(!/^[A-Za-z0-9_-]{43}$/.test(invite.code))throw new Error('The invitation was not confirmed.');
    const url=new URL('./friend.html',location.href);url.hash='invite='+invite.code;
    showInvite(linkArea,{url:url.href});
    message.textContent='Send this link to '+invite.name+'. It works once and expires in 3 days.';await refresh();
   }catch(e){message.textContent=e.message;}finally{submit.disabled=false;}
  });
  try{await refresh();}catch(e){message.textContent=e.message;}
 });
}
