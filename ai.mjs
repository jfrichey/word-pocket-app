import {cleanCard, segments, normalized, FORM_KEYS} from './cards.mjs';
import {apiFetch,remoteEnabled} from './transport.mjs';

export const MAX_CAPTURE_TEXT = 1200;
export const cardKey=c=>FORM_KEYS.filter(k=>!['examplePinyin','category'].includes(k)).map(k=>normalized(c[k])).join('|');
const API_KEY_HINT='Paste a regular pay-as-you-go Model Studio API key in the API Key field. It starts with sk-. Don’t use a Coding Plan key.';
const WORKSPACE_HINT='Paste the workspace ID from Model Studio’s Hong Kong region, not the workspace name or URL. It starts with llm- or ws-.';
export const AI_PROVIDERS=Object.freeze({
 openrouter:Object.freeze({name:'OpenRouter',recipient:'OpenRouter and its DeepSeek model provider',region:null}),
 deepseek:Object.freeze({name:'DeepSeek',recipient:'DeepSeek',region:null}),
 qwen:Object.freeze({name:'Qwen',recipient:'Alibaba Cloud Model Studio (Hong Kong)',region:'Hong Kong (China)'})
});
export const isProvider=p=>typeof p==='string'&&Object.hasOwn(AI_PROVIDERS,p);
const providerOrDefault=p=>isProvider(p)?p:'qwen';
const providerInfo=p=>AI_PROVIDERS[providerOrDefault(p)];
const apiKeyHint=p=>p==='openrouter'?'Paste a dedicated OpenRouter API key. It starts with sk-or-v1-. Set its credit limit to $10 with a monthly reset or no reset.':p==='deepseek'?'Paste a DeepSeek API key from the DeepSeek platform. It starts with sk-.':API_KEY_HINT;
const setupIssue=(code,p)=>{
 const name=providerInfo(p).name;
 const issues=new Map([
  ['invalid_workspace',{field:'workspace-id',message:WORKSPACE_HINT}],
  ['invalid_api_key',{field:'api-key',message:apiKeyHint(p)}],
  ['missing_consent',{field:'setup-consent',message:'Check the consent box before saving your '+name+' key.'}],
  ['invalid_setup_request',{field:null,message:'The setup request couldn’t be read. Re-enter the '+name+' credentials and try again.'}],
  ['invalid_provider',{field:null,message:'This provider isn’t available in this version. Reopen Word Pocket and try again.'}],
 ]);
 return issues.get(code);
};
function cardIssue(code,p){
 const provider=providerInfo(p).name;
 const generic=new Map([
  ['ai_monthly_limit','Word Pocket reached its monthly AI limit. You can still use the dictionary.'],
  ['invalid_provider','This provider isn’t available in this version. Reopen Word Pocket or use the dictionary.'],
  ['credential_missing','No '+provider+' key is configured. Open AI settings to add one, or use the dictionary.'],
  ['credential_unreadable','Word Pocket couldn’t open the saved '+provider+' key. Remove it and re-enter it in AI settings.'],
 ]);
 if(generic.has(code))return generic.get(code);
 if(typeof code!=='string'||!code.startsWith(p+'_'))return null;
 const issues=new Map([
  ['balance',provider+' reports insufficient balance. Check your API balance, then retry.'],
  ['budget','Set this OpenRouter key’s credit limit to $10 or less, with a monthly reset or no reset, then retry.'],
  ['connection',p!=='qwen'?provider+' rejected the key or account. Check the key in AI settings.':'Qwen rejected the connection. Check the API key and Hong Kong workspace in AI settings.'],
  ['quota',provider+' is rate-limiting requests or the account is out of quota. Check the provider account or try again later.'],
  ['capacity','The AI model’s hosting service is busy. Your capture is saved; try again later.'],
  ['model',provider+' rejected the model. Try the dictionary for now.'],
  ['request',provider+' couldn’t process this input. Try shorter text or a clearer photo.'],
  ['timeout',provider+' timed out. You can retry from Saved captures.'],
  ['unavailable',provider+' isn’t available right now. Retry later or use the dictionary.'],
  ['response',provider+' returned an incomplete or invalid card. Your capture is saved; tap Retry.'],
 ]);
 return issues.get(code.slice(p.length+1));
}
class WordPocketApiError extends Error{
 constructor(message,field=null,code=null){super(message);this.name='WordPocketApiError';this.field=field;this.code=code;}
}
export const looksLikeApiKey=value=>/^sk-/i.test(value.trim());
export function setupInputIssue({provider='qwen',workspaceId='',apiKey='',consent,useProvidedKey=false}){
 if(!consent)return setupIssue('missing_consent',provider);
 if(provider==='openrouter'&&useProvidedKey===true)return null;
 if(provider==='openrouter')return /^sk-or-v1-[A-Za-z0-9._~+\/-]{12,503}=*$/.test(apiKey.trim())?null:setupIssue('invalid_api_key',provider);
 if(provider==='deepseek'){
  if(!looksLikeApiKey(apiKey)||/^sk-(?:sp|or)-/i.test(apiKey))return setupIssue('invalid_api_key',provider);
  return null;
 }
 if(!workspaceId)return {field:'workspace-id',message:'Enter your Model Studio workspace ID.'};
 if(looksLikeApiKey(workspaceId))return {field:'workspace-id',message:'The workspace field appears to contain an API key and has been cleared. Put the key in the API Key field and the workspace ID in the Workspace ID field.'};
 if(!apiKey)return {field:'api-key',message:'Enter your Model Studio API key.'};
 if(/^(?:llm|ws)-/i.test(apiKey))return {field:'api-key',message:'The API Key field appears to contain a workspace ID. Paste the API key there instead.'};
 if(/^https?:\/\//i.test(workspaceId))return setupIssue('invalid_workspace',provider);
 if(/^sk-(?:sp|or)-/i.test(apiKey))return setupIssue('invalid_api_key',provider);
 return null;
}
function unavailable(path,p){
 const name=providerInfo(p).name;
 return path==='setup'?name+' settings aren’t available right now. Reopen Word Pocket and try again.':name+' isn’t available right now.';
}
function setupStatus(data,p,strict){
 const info=providerInfo(p);
 if(typeof data?.configured!=='boolean'||!Number.isSafeInteger(data.monthlyLimit)||data.monthlyLimit<1||
    !Number.isSafeInteger(data.monthlyUsed)||data.monthlyUsed<0||(strict&&data.provider!==info.name))
    throw new WordPocketApiError(unavailable('setup',p));
 return {configured:data.configured,provider:info.name,region:info.region,monthlyLimit:data.monthlyLimit,monthlyUsed:data.monthlyUsed,
   ...(p==='openrouter'&&data.providedKeyAvailable===true?{providedKeyAvailable:true}:{})};
}
export async function api(path, {method='GET',body,provider,fetcher=fetch}={}){
 const explicit=isProvider(provider), p=providerOrDefault(provider);
 if(provider!==undefined&&!explicit)throw new WordPocketApiError('Choose an available AI provider.');
 const query=explicit&&path==='setup'&&method!=='POST'?'?provider='+p:'';
 const payload=explicit&&method==='POST'?{...body,provider:p}:body;
 let r, data;
 try {
   r=await apiFetch(path+query,{
     method,
     credentials:'same-origin',
     cache:'no-store',
     headers:payload?{'Content-Type':'application/json'}:undefined,
     signal:AbortSignal.timeout(path==='cards'?45000:15000),
     body:payload?JSON.stringify(payload):undefined
   },fetcher);
   if(r.headers.get('content-type')?.includes('application/json'))data=await r.json();
 }catch{
   throw new WordPocketApiError(unavailable(path,p));
 }
 if(!r.ok){
   const code=typeof data?.code==='string'?data.code:null;
   const known=path==='setup'?(r.status===400?setupIssue(code,p):null):cardIssue(code,p);
   if(known)throw new WordPocketApiError(typeof known==='string'?known:known.message,known.field,code);
   if(r.status===401||r.status===403)throw new WordPocketApiError(remoteEnabled?'Connect this device in Sync, then try again.':'Open your private Word Pocket link while signed in to ChatGPT, then try again.');
   if(data===undefined)throw new WordPocketApiError(unavailable(path,p));
   if(path==='cards'&&r.status===409)throw new WordPocketApiError('Check the '+providerInfo(p).name+' connection in AI settings, or use the dictionary.');
   throw new WordPocketApiError(path==='setup'?'Couldn’t update '+providerInfo(p).name+' settings. Check the credentials and try again.':path==='balance'?'Couldn’t check the '+providerInfo(p).name+' API balance.':providerInfo(p).name+' couldn’t make a card right now.');
 }
 if(data===undefined)throw new WordPocketApiError(unavailable(path,p));
 return path==='setup'?setupStatus(data,p,explicit):data;
}

export function capturePayload(c){
 const text=[c.text,c.context?'Context supplied by learner: '+c.context:''].filter(Boolean).join('\n').slice(0,MAX_CAPTURE_TEXT);
 return {...(text?{text}:{}),...(c.image?{image:c.image}:{})};
}

export function reviewedCards(response,deck){
 const candidates=Array.isArray(response?.cards)?response.cards.slice(0,4):[];
 const ids=new Set(deck.map(cardKey));
 const result=[];
 for(const value of candidates){
  const c=cleanCard(value);
  if(!c?.hanzi||!c.pinyin||!c.english||!c.example||!c.exampleEnglish||!segments(c.example).some(x=>x.bold))continue;
  const key=cardKey(c);if(ids.has(key))continue;
  ids.add(key);result.push(c);
 }
 return result;
}
