// The sync format contains photo references, never credentials or raw photos.
export const KINDS=['cards','captures','feedback'];
export const PHOTO_CHUNK=96*1024;
export const MAX_PHOTO=12*1024*1024;
export const MAX_DOCUMENT=1_000_000;
export const emptyDocument=()=>({version:1,cards:[],captures:[],feedback:[],deleted:{cards:[],captures:[],feedback:[]}});
export const canonical=value=>JSON.stringify(sortValue(value));
function sortValue(value){
 if(Array.isArray(value))return value.map(sortValue);
 if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,sortValue(value[k])]));
 return value;
}
export async function digest(value){
 const bytes=new TextEncoder().encode(typeof value==='string'?value:canonical(value));
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export const validId=x=>typeof x==='string'&&x.length>0&&x.length<=100&&!/[\u0000-\u001f]/.test(x);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const fail=()=>{throw new Error('Invalid sync data.');};
const integer=x=>Number.isSafeInteger(x)&&x>=0;
function text(x,max,required=false){if(typeof x!=='string'||x.length>max||(required&&!x.trim()))fail();return x;}
function card(value){
 if(!object(value)||!validId(value.id)||!['word','grammar'].includes(value.kind)||!['everyday','grammar','vocab'].includes(value.category))fail();
 const out={id:value.id,kind:value.kind,category:value.category};
 for(const [key,max]of Object.entries({hanzi:120,pinyin:180,english:300,example:500,examplePinyin:3500,exampleEnglish:500,note:1200}))out[key]=text(value[key],max);
 if(!out.hanzi&&!out.pinyin&&!out.english&&!out.example)fail();return out;
}
export function photoRef(value){
 if(!object(value)||typeof value.id!=='string'||!/^\w{64}$/.test(value.id)||!/^[a-f0-9]+$/.test(value.id)||
  !integer(value.length)||value.length<24||value.length>MAX_PHOTO||value.parts!==Math.ceil(value.length/PHOTO_CHUNK))fail();
 return {id:value.id,length:value.length,parts:value.parts};
}
export function normalizeRecord(kind,value){
 if(!object(value)||!validId(value.id))fail();
 if(kind==='cards')return card(value);
 if(!integer(value.time))fail();
 if(kind==='feedback')return {id:value.id,time:value.time,note:text(value.note,1200,true),card:card(value.card)};
 if(kind!=='captures')fail();
 const out={id:value.id,time:value.time,text:text(value.text??'',12000),context:text(value.context??'',12000)};
 if(value.image)fail();
 if(value.imageRef)out.imageRef=photoRef(value.imageRef);
 if(!out.text&&!out.imageRef)fail();
 if(value.status!==undefined){if(!['made','pending'].includes(value.status))fail();out.status=value.status;}
 if(value.processedAt!==undefined){if(!integer(value.processedAt))fail();out.processedAt=value.processedAt;}
 if(value.provider!==undefined)out.provider=text(value.provider,100);
 if(value.lastError!==undefined)out.lastError=text(value.lastError,500);
 if(value.cardIds!==undefined){if(!Array.isArray(value.cardIds)||value.cardIds.length>100||value.cardIds.some(x=>!validId(x)))fail();out.cardIds=[...value.cardIds];}
 return out;
}
const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
export function normalizeDocument(value){
 if(!object(value)||value.version!==1||!object(value.deleted))fail();
 const out=emptyDocument();
 for(const kind of KINDS){
  if(!Array.isArray(value[kind])||value[kind].length>20000||!Array.isArray(value.deleted[kind])||value.deleted[kind].length>20000)fail();
  out[kind]=value[kind].map(v=>normalizeRecord(kind,v)).sort(byId);
  out.deleted[kind]=[...new Set(value.deleted[kind])].sort();
  if(out.deleted[kind].some(x=>!validId(x)))fail();
  const ids=new Set(out[kind].map(x=>x.id));
  if(ids.size!==out[kind].length||out.deleted[kind].some(id=>ids.has(id)))fail();
 }
 if(new TextEncoder().encode(canonical(out)).length>MAX_DOCUMENT)throw new Error('The collection is too large to sync. Your local copy is kept.');
 return out;
}
// Absence means removal only after this device has seen the record in its base.
export function localDocument(base,records){
 const out=emptyDocument();
 for(const kind of KINDS){
  out[kind]=records[kind];
  const present=new Set(records[kind].map(x=>x.id)),gone=new Set(base.deleted[kind]);
  for(const prior of base[kind])if(!present.has(prior.id))gone.add(prior.id);
  for(const id of present)gone.delete(id);
  out.deleted[kind]=[...gone];
 }
 return normalizeDocument(out);
}
const same=(a,b)=>canonical(a)===canonical(b);
const mapKind=(doc,kind)=>new Map([...doc[kind].map(x=>[x.id,x]),...doc.deleted[kind].map(id=>[id,null])]);
export async function mergeDocuments(base,local,remote){
 const out=emptyDocument(),remapped=new Map();let conflicts=0;
 for(const kind of KINDS){
  const b=mapKind(base,kind),l=mapKind(local,kind),r=mapKind(remote,kind),active=new Map(),gone=new Set();
  for(const id of new Set([...b.keys(),...l.keys(),...r.keys()])){
   const before=b.get(id),left=l.get(id),right=r.get(id);let chosen;
   if(same(left,before))chosen=right;
   else if(same(right,before)||same(left,right))chosen=left;
   // A stale device must not resurrect a removal. The source of every write is
   // retained privately by the server, including an edit concurrent with removal.
   else if(left===null||right===null)chosen=null;
   else if(left===undefined)chosen=right;
   else if(right===undefined)chosen=left;
   else{
    chosen=right;
    const copyId='conflict-'+(await digest(left)).slice(0,32);
    if(!r.has(copyId)&&!l.has(copyId)){active.set(copyId,{...left,id:copyId});conflicts++;}
    if(kind==='cards')remapped.set(id,copyId);
   }
   if(chosen===null)gone.add(id);else if(chosen!==undefined)active.set(id,chosen);
  }
  // Relink only the local capture edition; review-note snapshots are immutable.
  if(kind==='captures'&&remapped.size){
   for(const [id,item]of active){
    if(same(item,l.get(id))&&item.cardIds)active.set(id,{...item,cardIds:item.cardIds.map(x=>remapped.get(x)||x)});
   }
  }
  out[kind]=[...active.values()].filter(x=>!gone.has(x.id));out.deleted[kind]=[...gone];
 }
 return {document:normalizeDocument(out),conflicts};
}
