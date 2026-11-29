import {cleanCard} from './cards.mjs';
import {apiFetch} from './transport.mjs';

export function cleanFeedback(value){
 if(!value||typeof value!=='object'||typeof value.id!=='string'||!value.id||value.id.length>100||
   typeof value.note!=='string'||!value.note.trim()||value.note.length>1200||
   !Number.isSafeInteger(value.time)||value.time<0)throw new Error('Invalid card note.');
 const card=cleanCard(value.card,{preserveId:true});
 if(!card||!value.card.id)throw new Error('Invalid card note.');
 return {id:value.id,time:value.time,note:value.note.trim(),card,
   ...(value.syncedAt!==undefined&&Number.isSafeInteger(value.syncedAt)&&value.syncedAt>=0?{syncedAt:value.syncedAt}:{})};
}

export async function sendFeedback(entry,fetcher=fetch){
 const {syncedAt,...payload}=cleanFeedback(entry);
 const response=await apiFetch('feedback',{method:'POST',credentials:'same-origin',cache:'no-store',
  headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)},fetcher);
 if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw new Error('Note is waiting to sync.');
 const reply=await response.json();
 if(reply.id!==entry.id||reply.saved!==true)throw new Error('Note is waiting to sync.');
 return {...entry,syncedAt:Date.now()};
}
