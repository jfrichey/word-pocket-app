const validId=x=>typeof x==='string'&&x.length>0&&x.length<=100&&!/[\u0000-\u001f]/.test(x);
export function cleanReview(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||!validId(value.id)||!validId(value.cardId)||
    !Number.isSafeInteger(value.time)||value.time<0)throw new Error('Invalid study result.');
 const base={id:value.id,cardId:value.cardId,time:value.time};
 if(value.frequency!==undefined){
  if(typeof value.frequency!=='number'||!Number.isFinite(value.frequency)||value.frequency<0||value.frequency>1||value.correct!==undefined)throw new Error('Invalid frequency.');
  return {...base,frequency:value.frequency};
 }
 if(typeof value.correct!=='boolean')throw new Error('Invalid study result.');
 return {...base,correct:value.correct};
}
export const sameReview=(a,b)=>JSON.stringify(cleanReview(a))===JSON.stringify(cleanReview(b));
export function reviewScores(reviews){
 const scores=new Map(),seen=new Set();
 for(const r of [...reviews].sort((a,b)=>a.time-b.time||(a.id<b.id?-1:a.id>b.id?1:0))){
  if(r.frequency!==undefined)continue;
  if(seen.has(r.id))continue;seen.add(r.id);
  scores.set(r.cardId,Math.max(0,Math.min(6,(scores.get(r.cardId)||0)+(r.correct?-1:2))));
 }
 return scores;
}
export function reviewFrequencies(reviews){
 const out=new Map([...reviewScores(reviews)].map(([id,score])=>[id,.5+score/12]));
 for(const row of [...reviews].sort((a,b)=>a.time-b.time||(a.id<b.id?-1:a.id>b.id?1:0))){
  if(row.frequency!==undefined)out.set(row.cardId,cleanReview(row).frequency);
 }
 return out;
}
export function frequencyRound(ids,lastId,frequencies=new Map(),random=Math.random){
 const unique=[...new Set(ids)],weights=new Map(),copies=new Map();
 for(const id of unique){
  const frequency=Math.max(0,Math.min(1,frequencies.get(id)??.5)),extra=Math.min(2,unique.length-1)*frequency;
  copies.set(id,1+Math.floor(extra)+(random()<extra%1?1:0));weights.set(id,1+6*frequency);
 }
 return arrange(unique,lastId,copies,weights,random);
}
export function weightedRound(ids,lastId,scores=new Map(),random=Math.random){
 const unique=[...new Set(ids)],left=new Map(unique.map(id=>[id,1+Math.min(2,unique.length-1,Math.floor((scores.get(id)||0)/2))]));
 return arrange(unique,lastId,left,new Map(unique.map(id=>[id,1+(scores.get(id)||0)])),random);
}
function arrange(unique,lastId,left,weights,random){
 const out=[],recent=lastId?[lastId]:[];let total=[...left.values()].reduce((a,b)=>a+b,0);
 // A majority of the previous card can require dropping one extra repeat
 // to avoid an immediate repeat at the boundary of a small round.
 if(unique.length>1&&left.get(lastId)>total-left.get(lastId)){left.set(lastId,left.get(lastId)-1);total--;}
 while(total){
  const available=unique.filter(id=>left.get(id)>0),previous=recent.at(-1);
  const urgent=available.find(id=>left.get(id)>total-left.get(id));
  let candidates=urgent&&urgent!==previous?[urgent]:available.filter(id=>id!==previous);
  if(!candidates.length)candidates=available;
  const spaced=candidates.filter(id=>!recent.includes(id));if(spaced.length)candidates=spaced;
  const weight=id=>weights.get(id),sum=candidates.reduce((n,id)=>n+weight(id),0);
  let draw=Math.max(0,Math.min(1-Number.EPSILON,random()))*sum,id=candidates.at(-1);
  for(const candidate of candidates){draw-=weight(candidate);if(draw<0){id=candidate;break;}}
  out.push(id);left.set(id,left.get(id)-1);total--;recent.push(id);if(recent.length>3)recent.shift();
 }
 return out;
}

function importedId(value){
 let hash=14695981039346656037n;
 for(const char of JSON.stringify(cleanReview(value)))hash=BigInt.asUintN(64,(hash^BigInt(char.codePointAt(0)))*1099511628211n);
 return 'import-review-'+hash.toString(16).padStart(16,'0');
}
export function mergeReviewBackup(existing,incoming,cardIds=new Map()){
 const all=existing.slice(),byId=new Map(existing.map(x=>[x.id,x])),fresh=[];
 for(const raw of incoming){
  let next=cleanReview(raw),cardId=cardIds.get(next.cardId)||next.cardId;
  if(cardId!==next.cardId){next={...next,cardId};next.id=importedId(next);}
  if(byId.has(next.id)&&!sameReview(byId.get(next.id),next)){
   const base=importedId(next);next={...next,id:base};
   for(let n=2;byId.has(next.id)&&!sameReview(byId.get(next.id),next);n++)next.id=base+'-'+n;
  }
  if(byId.has(next.id))continue;
  all.push(next);fresh.push(next);byId.set(next.id,next);
 }
 return {all,fresh};
}
