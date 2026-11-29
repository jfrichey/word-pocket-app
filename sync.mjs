import {canonical,digest,emptyDocument,localDocument,mergeDocuments,normalizeRecord,normalizeDocument,PHOTO_CHUNK,MAX_PHOTO} from './sync-core.mjs';

export function createSyncEngine({request,readLocal,applyLocal,readState,writeState,onStatus=()=>{},online=()=>true}){
 const images=new Map();let running;
 async function prepare(records){
  const out={cards:records.cards.map(x=>normalizeRecord('cards',x)),captures:[],feedback:records.feedback.map(x=>normalizeRecord('feedback',x))};
  for(const capture of records.captures){
   const {image='',...value}=capture;
   if(image){
    if(image.length>MAX_PHOTO||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))throw new Error('A photo cannot be synced. Its local copy is kept.');
    const id=await digest(image);images.set(id,image);value.imageRef={id,length:image.length,parts:Math.ceil(image.length/PHOTO_CHUNK)};
   }
   out.captures.push(normalizeRecord('captures',value));
  }
  return out;
 }
 async function hydrate(document){
  const out={cards:document.cards,captures:[],feedback:document.feedback};
  for(const entry of document.captures){
   const {imageRef,...capture}=entry;let image='';
   if(imageRef){
    image=images.get(imageRef.id);
    if(!image){
     const chunks=[];
     for(let part=0;part<imageRef.parts;part++){
      const row=await request('photos/'+imageRef.id+'/'+part);
      if(row.total!==imageRef.parts||row.length!==imageRef.length||typeof row.content!=='string'||row.content.length>PHOTO_CHUNK)throw new Error('Photo download is incomplete. Your local copy is kept.');
      chunks.push(row.content);
     }
     image=chunks.join('');
     if(image.length!==imageRef.length||await digest(image)!==imageRef.id||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))throw new Error('Photo verification failed. Your local copy is kept.');
     images.set(imageRef.id,image);
    }
   }
   out.captures.push({...capture,image});
  }
  return out;
 }
 async function runPass(){
  if(!online())return {offline:true};
  onStatus('Syncing…');
  let state=await readState()||{base:emptyDocument(),revision:0,uploaded:[],pending:null};
  const uploaded=new Set(state.uploaded||[]);
  const save=async()=>{state.uploaded=[...uploaded];await writeState(structuredClone(state));};
  async function settle(){
   const pending=state.pending;if(!pending)return;
   let revision=pending.revision;
   if(!pending.pull){
    let receipt;
    try{receipt=await request('sync',{method:'POST',value:pending.operation});}
    catch(e){if(e.status===409){state.pending=null;await save();return;}throw e;}
    if(receipt.saved!==true||receipt.opId!==pending.operation.opId||receipt.revision!==pending.operation.expectedRevision+1)throw new Error('Sync acknowledgement was incomplete.');
    revision=receipt.revision;
   }
   const source=pending.pull?pending.source:pending.operation.source,target=pending.pull?pending.document:pending.operation.document;
   // Fetch and verify remote photos before touching the local collection.
   await hydrate(target);
   await applyLocal({source,target,prepare,hydrate});
   state={...state,base:target,revision,pending:null};await save();
  }
  for(let attempt=0;attempt<4;attempt++){
   await settle();
   const remote=await request('sync');
   if(!Number.isSafeInteger(remote.revision)||remote.revision<0)throw new Error('Sync returned an invalid revision.');
   remote.document=normalizeDocument(remote.document);
   if(remote.revision<state.revision||(remote.revision===state.revision&&canonical(remote.document)!==canonical(state.base)))throw new Error('Sync history changed. Your local copy is kept.');
   for(const item of remote.document.captures)if(item.imageRef)uploaded.add(item.imageRef.id);
   const records=await prepare(await readLocal()),local=localDocument(state.base,records);
   const merged=await mergeDocuments(state.base,local,remote.document);
   const localChanged=canonical(local)!==canonical(state.base)&&canonical(local)!==canonical(remote.document);
   if(canonical(merged.document)===canonical(remote.document)&&!localChanged){
    if(canonical(local)!==canonical(remote.document)){
     state.pending={pull:true,source:local,document:remote.document,revision:remote.revision};await save();await settle();
    }else{state.base=remote.document;state.revision=remote.revision;await save();}
    if(canonical(localDocument(state.base,await prepare(await readLocal())))!==canonical(state.base))continue;
    onStatus('Synced');return {synced:true,revision:state.revision};
   }
   for(const item of [...merged.document.captures,...local.captures]){
    const ref=item.imageRef;if(!ref||uploaded.has(ref.id))continue;
    const image=images.get(ref.id);if(!image)throw new Error('Keep the device holding this photo connected.');
    for(let part=0;part<ref.parts;part++)await request('photos/'+ref.id+'/'+part,{method:'PUT',value:{total:ref.parts,length:ref.length,content:image.slice(part*PHOTO_CHUNK,(part+1)*PHOTO_CHUNK)}});
    uploaded.add(ref.id);await save();
   }
   state.pending={operation:{opId:crypto.randomUUID(),expectedRevision:remote.revision,document:merged.document,source:local}};await save();
  }
  await settle();onStatus('Changes saved · sync again for updates');return {synced:false};
 }
 return {run(){
  if(!running)running=runPass().catch(e=>{onStatus(e.message||'Sync couldn’t finish. Your local copy is kept.');throw e;}).finally(()=>{running=null;});
  return running;
 }};
}
