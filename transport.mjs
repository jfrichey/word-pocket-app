import {API_BASE} from './runtime.mjs';
export {API_BASE};
export const remoteEnabled=Boolean(API_BASE);
const SESSION_KEY='word-pocket.device.v1';
export function getSession(){try{return JSON.parse(localStorage.getItem(SESSION_KEY)||'null');}catch{return null;}}
export function saveSession(value){if(value)localStorage.setItem(SESSION_KEY,JSON.stringify(value));else localStorage.removeItem(SESSION_KEY);}
export async function apiFetch(path,options={},fetcher=fetch){
 if(!remoteEnabled)return fetcher('./api/'+path,options);
 const headers=new Headers(options.headers),session=getSession();
 if(session?.token)headers.set('Authorization','Bearer '+session.token);
 return fetcher(API_BASE+'/api/'+path,{...options,headers,credentials:'omit',cache:'no-store',redirect:'error'});
}
export async function syncRequest(path,{method='GET',value}={}){
 const response=await apiFetch(path,{method,headers:value===undefined?undefined:{'Content-Type':'application/json'},body:value===undefined?undefined:JSON.stringify(value),signal:AbortSignal.timeout(30000)});
 if(!response.ok){const error=new Error(response.status===401?'Connect this device in Sync.':response.status===409?'The collection changed. Retrying.':'Sync couldn’t finish. Your local copy is kept.');error.status=response.status;throw error;}
 if(!response.headers.get('content-type')?.includes('application/json'))throw new Error('Sync couldn’t finish. Your local copy is kept.');
 return response.json();
}
export const deviceToken=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');

// The active deck pulls shared cards while it is visible. This never submits
// a queued capture to the AI provider. Restored tabs also catch up immediately.
export function watchDeck(update){
 const refresh=()=>{
  if(document.visibilityState!=='hidden'&&navigator.onLine!==false)return update();
 };
 window.addEventListener('online',refresh);
 window.addEventListener('focus',refresh);
 window.addEventListener('pageshow',event=>{if(event.persisted)refresh();});
 document.addEventListener('visibilitychange',refresh);
 setInterval(refresh,30000);
}
