// One opt-in return link per friend. Keep the link key separate from the
// browser's regular guest credential. Only the latter goes to an API.
export const FRIEND='word-pocket.friend-session.v1';
const DEVICE='word-pocket.device.v1', pending='word-pocket.en.pending.v1';
const ascii43=v=>typeof v==='string' && /^[A-Za-z0-9_-]{43}$/.test(v);
const encode=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const parse=value=>{try{return JSON.parse(value);}catch{return null;}};
const badLink=()=>new Error('链接不完整。请从原消息复制完整链接，在浏览器中打开。');

async function tokenFor(key) {
  if(!ascii43(key))throw badLink();
  const input=new TextEncoder().encode('word-pocket/guest-return/v1/'+key);
  return encode(new Uint8Array(await crypto.subtle.digest('SHA-256',input)));
}

// Keep this job in memory while the owner dialog is open. On a retry reuse
// the same invitation and the same token. Never connect the owner's browser
// as the guest, or use the owner transport for a guest call.
export function linkJob(name,owner,guest,base) {
  name=name.trim();
  if(!name)throw new Error('请输入好友名字。');
  const address=new URL('./guest.html',base);
  const key=encode(crypto.getRandomValues(new Uint8Array(32)));
  let invite,token,active=false,done,creating;
  async function create(){
    if(done)return done;
    token??=await tokenFor(key);
    invite??=await owner('english/invitations',{method:'POST',value:{name}});
    const {id,code,decks}=invite;
    if(!id || !ascii43(code) || !decks?.includes('zh') || !decks.includes('en'))throw new Error('请先确认两个词袋的权限。');
    if(!active){
      await guest('shared/session',null,{method:'POST',value:{code,token}});
      active=true;
    }
    const access=await guest('english/shared/access',token);
    if(access?.role!=='guest'||access?.language!=='en')throw new Error('好友权限验证失败。');
    const result=await owner('english/return-links',{method:'POST',value:{id,token}});
    if(!result?.reusable || result.id!==id)throw new Error('长期链接尚未启用。');
    address.hash='key='+key;
    done={id,name,url:address.href};
    return done;
  }
  return ()=>creating??=create().finally(()=>{creating=undefined;});
}

const path=lang=>lang==='zh'?'./friend.html':'./english.html?shared=1';
const fit=g=>g?.both===true&&g.reusable===true&&ascii43(g.token);
const last=(storage,g)=>storage.getItem('word-pocket.last-guest-deck.v1')==='zh'&&fit(g)?'zh':'en';

// Called before starting the owner app. Pairing, explicit routes and owners
// always keep their own entry points. Never infer access from a visitor's name.
export function homeForGuest(page,storage){
  try{
    if(page.hash||page.search||storage.getItem(DEVICE)||storage.getItem(pending)||
       storage.getItem('word-pocket.friend-join.v1'))return null;
    const current=parse(storage.getItem(FRIEND));
    return fit(current)?path(last(storage,current)):null;
  }catch{return null;}
}
export function rememberDeck(storage,session,lang){
  try{
    if(fit(session)&&parse(storage.getItem(FRIEND))?.token===session.token)
      storage.setItem('word-pocket.last-guest-deck.v1',lang==='zh'?'zh':'en');
  }catch{}
}

const pendingReturn='word-pocket.return-check.v1';
export function pendingVisit(tab){
  try{
    const item=parse(tab?.getItem(pendingReturn));
    if(ascii43(item?.token)&&item.until>Date.now()&&item.until<=Date.now()+600000)return item;
    tab?.removeItem(pendingReturn);
  }catch{}
  return null;
}

export function returnVisit(hash,storage,guest,tab) {
  const match=/^#key=([A-Za-z0-9_-]{43})$/.exec(hash);
  // A later tab can have switched guests while this request was in flight.
  const previous=storage.getItem(FRIEND);
  const otherJoin='word-pocket.friend-join.v1';
  const pendingEnglish=storage.getItem(pending),pendingMandarin=storage.getItem(otherJoin);
  function checkInvitations(){
    if(storage.getItem(pending)!==pendingEnglish || storage.getItem(otherJoin)!==pendingMandarin)
      throw Object.assign(new Error('其他页面已打开新邀请。'),{status:409});
  }
  const clearOldInvitations=()=>{
    storage.removeItem(pending);
    storage.removeItem('word-pocket.friend-join.v1');
  };
  const retry=!hash&&!previous&&pendingVisit(tab);
  const forget=()=>{try{tab?.removeItem(pendingReturn);}catch{}};
  if(hash)forget();
  if(!match&&!retry)throw badLink();
  const derived=retry?retry.token:tokenFor(match[1]);
  const until=retry?retry.until:Date.now()+600000;
  return async function connect(){
    const token=await derived;
    checkInvitations();
    const prior=parse(previous);
    if(fit(prior)&&prior.token===token&&previous===storage.getItem(FRIEND)) {
      // A previously verified device can reopen its cached study data offline.
      // All server actions, including automatic refresh, still check revocation.
      // An abandoned invitation for another guest must not take over on Swap.
      clearOldInvitations();
      return path(last(storage,prior));
    }
    // A reload while network access is being checked should not need the
    // original message. Never persist the private link itself.
    if(!previous)try{tab?.setItem(pendingReturn,JSON.stringify({token,until}));}catch{}
    let grant;
    try{grant=await guest('english/shared/access',token);}
    catch(error){if([401,403,409].includes(error?.status))forget();throw error;}
    forget();
    if(grant?.role!=='guest'||grant.language!=='en')
      throw Object.assign(new Error('无法确认共享词袋权限。'),{status:403});
    checkInvitations();
    const latest=storage.getItem(FRIEND);
    if(latest!==previous&&parse(latest)?.token!==token)
      throw Object.assign(new Error('其他页面刚刚切换了词袋，请重新打开链接。'),{status:409});
    const session={token,both:true,reusable:true};
    storage.setItem(FRIEND,JSON.stringify(session));
    if(parse(storage.getItem(FRIEND))?.token!==token)throw new Error('无法保存登录状态。');
    clearOldInvitations();
    rememberDeck(storage,session,'en');
    return path('en');
  };
}

export function clearDenied(storage,session,status) {
  // No deletion on a timeout, missing route, quota response, or provider error.
  // Call only for an authentication rejection on an actual deck/access read.
  if(status!==401||!fit(session))return false;
  if(parse(storage.getItem(FRIEND))?.token!==session.token)return false;
  storage.removeItem(FRIEND);
  storage.removeItem('word-pocket.last-guest-deck.v1');
  return true;
}
