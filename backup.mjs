import {cleanCard, FORM_KEYS, newId, segments, categoryFor, CATEGORY_LABELS} from './cards.mjs';
import {cleanFeedback} from './feedback.mjs';
import {sentencePinyin} from './pronunciation.mjs';
import {cleanReview,mergeReviewBackup} from './reviews.mjs';

export const MAX_BACKUP_BYTES = 128 * 1024 * 1024;
const MAX_RECORDS = 20000;
const cardFields = {hanzi:120,pinyin:180,english:300,example:500,exampleEnglish:500,note:1200};
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const idOK = x => typeof x === 'string' && x.length > 0 && x.length <= 100;
const canStudy = c => c.hanzi || c.pinyin || c.english || segments(c.example).some(x=>x.bold);
const cardKey = c => JSON.stringify(FORM_KEYS.map(k=>k==='examplePinyin'?(c[k]||sentencePinyin(c.example)):k==='category'?categoryFor(c):c[k]));
const captureKey = c => JSON.stringify([c.text,c.context,c.image,c.time,c.status||'',c.processedAt??null,c.provider||'',c.lastError||'',c.cardIds||[]]);
const problem = () => new Error('This backup contains an invalid or unsupported record. Nothing was imported.');

function validateCard(value) {
 if(!record(value)||!idOK(value.id)||!['word','grammar'].includes(value.kind))throw problem();
 const c={id:value.id,kind:value.kind};
 for(const [key,max] of Object.entries(cardFields)){
  if(typeof value[key]!=='string'||value[key].length>max)throw problem();
  c[key]=value[key];
 }
 if(!canStudy(c))throw problem();
 if(value.examplePinyin!==undefined&&(typeof value.examplePinyin!=='string'||value.examplePinyin.length>3500))throw problem();
 if(value.category!==undefined&&!Object.hasOwn(CATEGORY_LABELS,value.category))throw problem();
 return {...c,category:categoryFor(value),examplePinyin:value.examplePinyin||sentencePinyin(c.example)};
}
function validateCapture(value) {
 if(!record(value)||!idOK(value.id)||!Number.isSafeInteger(value.time)||value.time<0)throw problem();
 const c={id:value.id,time:value.time};
 for(const key of ['text','context','image']){
  const text=value[key]??'';
  if(typeof text!=='string'||text.length>(key==='image'?12*1024*1024:12000))throw problem();
  c[key]=text;
 }
 if(!c.text&&!c.image)throw problem();
 if(c.image&&(!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(c.image)||c.image.split(',')[1].length%4))throw problem();
 if(value.status!==undefined){if(!['made','pending'].includes(value.status))throw problem();c.status=value.status;}
 if(value.processedAt!==undefined){if(!Number.isSafeInteger(value.processedAt)||value.processedAt<0)throw problem();c.processedAt=value.processedAt;}
 if(value.provider!==undefined){if(typeof value.provider!=='string'||value.provider.length>100)throw problem();c.provider=value.provider;}
 if(value.lastError!==undefined){if(typeof value.lastError!=='string'||value.lastError.length>500)throw problem();c.lastError=value.lastError;}
 if(value.cardIds!==undefined){if(!Array.isArray(value.cardIds)||value.cardIds.length>100||value.cardIds.some(x=>!idOK(x)))throw problem();c.cardIds=[...value.cardIds];}
 return c;
}
function fullBackup(value) {
 if(![2,3,4,5,6].includes(value.version))throw new Error('This backup version is not supported. Nothing was imported.');
 if(!Array.isArray(value.cards)||!Array.isArray(value.captures)||
    value.cards.length>MAX_RECORDS||value.captures.length>MAX_RECORDS)throw problem();
 const notes=value.feedback??[];
 if(!Array.isArray(notes)||notes.length>MAX_RECORDS)throw problem();
 const feedback=notes.map(value=>cleanFeedback({...value,card:validateCard(value.card)}));
 const history=value.reviews??[];
 if(!Array.isArray(history)||history.length>100000)throw problem();
 const reviews=history.map(cleanReview);
 if(new Set(reviews.map(x=>x.id)).size!==reviews.length)throw problem();
 return {cards:value.cards.map(validateCard),captures:value.captures.map(validateCapture),feedback,reviews,legacy:false,rejected:0};
}
export function createBackup(cards,captures,now=new Date(),feedback=[],reviews=[]) {
 const checked=fullBackup({version:6,cards,captures,feedback,reviews});
 return {format:'word-pocket-backup',version:6,exportedAt:now.toISOString(),cards:checked.cards,captures:checked.captures,feedback:checked.feedback,reviews:checked.reviews};
}
export function parseBackup(text) {
 if(typeof text!=='string'||new TextEncoder().encode(text).byteLength>MAX_BACKUP_BYTES)
  throw new Error('Choose a Word Pocket JSON backup under 128 MB.');
 let parsed;
 try{parsed=JSON.parse(text);}catch{throw new Error('Couldn’t read this JSON backup. Nothing was imported.');}
 if(parsed?.format==='word-pocket-backup')return fullBackup(parsed);
 if(record(parsed)&&parsed.format!==undefined&&parsed.format!=='word-pocket-deck')throw problem();
 if(parsed?.format==='word-pocket-deck'&&parsed.version!==1)throw problem();
 // Continue to accept the original deck-only backups and arrays of cards.
 const source=Array.isArray(parsed)?parsed:parsed?.cards;
 if(!Array.isArray(source)||source.length>MAX_RECORDS)throw problem();
 const cards=source.map(c=>cleanCard(c,{preserveId:true})).filter(c=>c&&canStudy(c));
 return {cards,captures:[],feedback:[],reviews:[],legacy:true,rejected:source.length-cards.length};
}
export function mergeBackup(cards,captures,incoming,feedback=[],reviews=[]) {
 // A capture can be saved before a full localStorage write fails. Give a
 // conflicting imported card a stable ID so retrying reconnects that capture.
 // This hash is an identifier, not a security or content-integrity check;
 // exact content comparison and the ID collision check remain authoritative.
 function importedCardId(signature){
  let hash=14695981039346656037n;
  for(let i=0;i<signature.length;i++)hash=BigInt.asUintN(64,(hash^BigInt(signature.charCodeAt(i)))*1099511628211n);
  return 'import-card-'+hash.toString(16).padStart(16,'0');
 }
 function merge(existing,added,key,stableCardIds=false){
  const ids=new Set(existing.map(x=>x.id)), seen=new Map(existing.map(x=>[key(x),x.id])), result=existing.slice(), fresh=[], remapped=new Map();
  for(const item of added){
   const signature=key(item);
   if(seen.has(signature)){remapped.set(item.id,seen.get(signature));continue;}
   const next={...item};
   if(ids.has(next.id)&&stableCardIds){
    const base=importedCardId(signature);next.id=base;
    for(let suffix=2;ids.has(next.id);suffix++)next.id=base+'-'+suffix;
   }else while(ids.has(next.id))next.id=newId();
   remapped.set(item.id,next.id);ids.add(next.id);seen.set(signature,next.id);result.push(next);fresh.push(next);
  }
  return {all:result,fresh,remapped};
 }
 const deck=merge(cards,incoming.cards,cardKey,true);
 const linkedCaptures=incoming.captures.map(c=>c.cardIds?{...c,cardIds:c.cardIds.map(id=>deck.remapped.get(id)||id)}:c);
 const inbox=merge(captures,linkedCaptures,captureKey);
 const notes=merge(feedback,incoming.feedback||[],x=>JSON.stringify([x.time,x.note,cardKey(x.card)]));
 // Imported notes must be acknowledged by this app's server, even if they were
 // previously synced from another origin. The server makes retries idempotent.
 for(const note of notes.fresh)delete note.syncedAt;
 const history=mergeReviewBackup(reviews,incoming.reviews||[],deck.remapped);
 return {cards:deck.all,captures:inbox.all,newCards:deck.fresh,newCaptures:inbox.fresh,feedback:notes.all,newFeedback:notes.fresh,reviews:history.all,newReviews:history.fresh};
}
