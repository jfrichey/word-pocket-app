import {cleanReview} from './reviews.mjs';

export function createReviewSync({request,readLocal,markUploaded,applyRemote,readCursor,writeCursor,path='reviews'}){
 let running;
 async function run(){
  for(;;){
   const pending=(await readLocal()).filter(x=>!x.synced).slice(0,100).map(cleanReview);
   if(!pending.length)break;
   const response=await request(path,{method:'POST',value:{reviews:pending}});
   const ids=pending.map(x=>x.id);
   if(!Array.isArray(response.savedIds)||response.savedIds.length!==ids.length||new Set(response.savedIds).size!==ids.length||ids.some(id=>!response.savedIds.includes(id)))throw new Error('Study results were not fully acknowledged. Your local copy is kept.');
   await markUploaded(pending);
  }
  let cursor=await readCursor()||0;
  for(;;){
   const page=await request(path+'?after='+cursor);
   if(!Array.isArray(page.reviews)||page.reviews.length>200||!Number.isSafeInteger(page.nextCursor)||page.nextCursor<cursor||typeof page.hasMore!=='boolean'||(page.hasMore&&page.nextCursor===cursor))throw new Error('Study sync returned an incomplete page.');
   const reviews=page.reviews.map(cleanReview);
   if(new Set(reviews.map(x=>x.id)).size!==reviews.length)throw new Error('Study sync returned duplicate results.');
   await applyRemote(reviews);
   cursor=page.nextCursor;await writeCursor(cursor);
   if(!page.hasMore)break;
  }
  return {synced:!(await readLocal()).some(x=>!x.synced)};
 }
 return {run(){if(!running)running=run().finally(()=>{running=null;});return running;}};
}
