import {cleanCard,normalized} from './cards.mjs';
import {UNDERSTANDING_PACK_ID,UNDERSTANDING_WORDS} from './understanding-words.mjs';
import {FREQUENCY_PACK_ID,FREQUENCY_WORDS} from './frequency-words.mjs';
import {RECENT_CHAT_PACK_ID,RECENT_CHAT_WORDS} from './recent-chat-words.mjs';

// These additions were requested for this private collection, not other installs.
export const STUDY_UPDATE_API='https://word-pocket.jfrichey-word-pocket.workers.dev';
export const STUDY_UPDATES=[
 {id:UNDERSTANDING_PACK_ID,title:'Understanding and explaining',time:Date.parse('2026-12-04T00:00:00Z'),words:UNDERSTANDING_WORDS},
 {id:FREQUENCY_PACK_ID,title:'Frequency and commonness',time:Date.parse('2026-12-05T00:00:00Z'),words:FREQUENCY_WORDS},
 {id:RECENT_CHAT_PACK_ID,title:'Recent Chinese chats and homework',time:Date.parse('2026-12-06T00:00:00Z'),words:RECENT_CHAT_WORDS},
];
export const studyReceiptId=pack=>'study-pack-'+pack.id;

// Call only after a successful authenticated pull. Completed captures serve as
// synchronized receipts, including their tombstones if the owner deletes them.
// Card IDs stay stable so existing grades and capture links remain meaningful.
export function planStudyUpdates({apiBase,cards,captures,base}){
 const result={cards:[...cards],receipts:[],added:0,updated:0};
 if(apiBase!==STUDY_UPDATE_API||!base)return result;
 const delivered=new Set([...captures,...base.captures].map(c=>c.id));
 for(const id of base.deleted.captures)delivered.add(id);
 const deleted=new Set(base.deleted.cards),ids=new Set(cards.map(c=>c.id));
 for(const pack of STUDY_UPDATES){
  const receiptId=studyReceiptId(pack);
  if(delivered.has(receiptId))continue;
  const cardIds=[];
  for(const source of pack.words){
   const keys=new Set([source.hanzi,...source.variants].map(normalized));
   const index=result.cards.findIndex(c=>keys.has(normalized(c.hanzi)));
   if(index<0){
    // Never resurrect a deleted card or overwrite an unrelated ID collision.
    if(deleted.has(source.id)||ids.has(source.id))continue;
    const card=cleanCard({...source,examplePinyin:source.examples[0][1]},{preserveId:true});
    result.cards.push(card);ids.add(card.id);cardIds.push(card.id);result.added++;
    continue;
   }
   const prior=result.cards[index],next={...prior};cardIds.push(prior.id);
   for(const key of ['pinyin','english'])if(!next[key])next[key]=source[key];
   if(!next.example){
    next.example=cleanCard(source,{preserveId:true}).example;
    next.examplePinyin=source.examples[0][1];next.exampleEnglish=source.exampleEnglish;
   }
   const usage=source.note.split('\n\nExample pronunciation:')[0];
   const supplement=usage+'\n\nExamples:\n'+source.examples.map(e=>e.join('\n')).join('\n\n');
   const note=next.note||'';
   if(!note.includes(source.note)&&!note.includes(supplement)){
    const combined=note?note+'\n\nAdditional usage:\n'+supplement:supplement;
    // The deployed sync format caps notes at 1,200 characters. Keep personal
    // notes intact when the supplement will not fit; never truncate them.
    if(combined.length<=1200)next.note=combined;
   }
   if(JSON.stringify(next)!==JSON.stringify(prior)){result.cards[index]=next;result.updated++;}
  }
  result.receipts.push({id:receiptId,time:pack.time,
   text:pack.title+'\n'+pack.words.map(w=>w.hanzi).join('、'),
   context:'Vocabulary requested in your Chinese study discussion. Existing headwords were reused; examples and comparisons are in the cards.',
   status:'made',processedAt:pack.time,provider:'curated',cardIds});
 }
 return result;
}
