import {API_BASE, syncRequest, deviceToken, guestFetch} from './transport.mjs';

const FRIEND = 'word-pocket.friend-session.v1';
const PENDING = 'word-pocket.en.pending.v1';
const MANDARIN_PENDING = 'word-pocket.friend-join.v1';
const validToken = value=>/^[a-zA-Z0-9_-]{43}$/.test(value||'');
const stored = key=>JSON.parse(localStorage.getItem(key)||'null');
const errorFor = status=>status===401?'连接已过期，请重新连接。':status===429?'本月制卡次数已用完。':'暂时无法连接，请稍后重试。';
export async function request(path,token,{method='GET',value}={}) {
  if (!API_BASE || navigator.onLine===false) throw new Error('当前离线，请联网后重试。');
  let response;
  try {
    const guest=/^(english\/)?shared\//.test(path);
    const options={
      method,credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(guest&&method==='GET'?18_000:65_000),
      headers:{...(token?{Authorization:'Bearer '+token}:{}),...(value?{'Content-Type':'application/json'}:{})},
      body:value?JSON.stringify(value):undefined
    };
    response=await (guest?guestFetch(path,options):fetch(API_BASE+'/api/'+path,options));
  } catch { throw new Error('暂时无法连接，请稍后重试。'); }
  let data;
  try { data=await response.json(); } catch { throw new Error(errorFor()); }
  if (!response.ok) {
    // An HTML login page or proxy error must never invalidate a saved grant.
    if(typeof data?.error!=='string'||!response.headers.get('content-type')?.includes('application/json'))
      throw new Error(errorFor());
    const msg=/[\u3400-\u9fff]/.test(data.error) ? data.error : errorFor(response.status);
    const e=new Error(msg); e.status=response.status; throw e;
  }
  return data;
}

export async function fingerprint(value) {
  const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('');
}

// Reuse the existing friend session for Mandarin. Never use the owner's device
// access as a fallback, even on a computer that also has an owner login.
export async function joinOrResume(code,send=request) {
  let prior=stored(FRIEND);
  let pending=stored(PENDING);
  const mandarin=localStorage.getItem(MANDARIN_PENDING);
  const stillSelected=()=>stored(FRIEND)?.token===prior?.token && stored(PENDING)?.token===pending?.token
    && localStorage.getItem(MANDARIN_PENDING)===mandarin;
  const changed=()=>Object.assign(new Error('词袋已切换，请重新打开。'),{status:409});
  if (code!=null) {
    if (!validToken(code)) throw new Error('邀请链接不完整，请重新打开。');
    const fingerprintOfLink=await fingerprint(code);
    if(!stillSelected())throw changed();
    if (prior?.both===true && prior.linkId===fingerprintOfLink && validToken(prior.token)) {
      localStorage.removeItem(PENDING);
      return prior;
    }
    if (pending?.code!==code) {
      pending={code,token:deviceToken()};
      localStorage.setItem(PENDING,JSON.stringify(pending));
    }
  }
  if (pending) {
    let result;
    try {
      result=await send('shared/session',null,{method:'POST',value:pending});
      const access=await send('english/shared/access',pending.token);
      if (access?.language!=='en'||access.role!=='guest')throw new Error('无法确认好友权限，请重试。');
    } catch(e) {
      if ([400,401,403].includes(e.status)) {
        if(stillSelected())localStorage.removeItem(PENDING);
        throw new Error('邀请已失效或已在其他浏览器使用。请联系邀请人。');
      }
      throw e;
    }
    const linkId=await fingerprint(pending.code);
    if(!stillSelected()){
      const current=stored(FRIEND);
      if(current?.both===true && current.token===pending.token)return current;
      throw changed();
    }
    prior={token:pending.token,name:result.name,both:true,linkId};
    localStorage.setItem(FRIEND,JSON.stringify(prior));
    // A successful new grant supersedes any interrupted Mandarin-only join.
    localStorage.removeItem(MANDARIN_PENDING);
    localStorage.removeItem(PENDING);
  }
  if (!validToken(prior?.token) || !prior.both) throw new Error('请打开好友发来的邀请链接。如果用过长期链接，请从原消息重新打开。');
  return prior;
}

export async function inviteBoth(name,send=syncRequest) {
  if(!name.trim())throw new Error('Enter a friend’s name.');
  const invite=await send('english/invitations',{method:'POST',value:{name:name.trim()}});
  if (!invite?.id || !invite.name || !validToken(invite.code) || !invite.decks?.includes('en') || !invite.decks?.includes('zh')) {
    throw new Error('Both decks could not be confirmed.');
  }
  const url=new URL('./english.html?shared=1',location.href);
  url.hash='invite='+invite.code;
  return {name:invite.name,url:url.href};
}
export function showInvite(area,invite,zh=false) {
  const field=document.createElement('input'),copy=document.createElement('button');
  field.readOnly=true;field.value=invite.url;field.setAttribute('aria-label',zh?'邀请链接':'Friend invitation');
  field.addEventListener('focus',()=>field.select());
  copy.type='button';copy.className='primary';copy.textContent=zh?'复制链接':'Copy link';
  copy.addEventListener('click',async()=>{
    try { await navigator.clipboard.writeText(invite.url);copy.textContent=zh?'已复制':'Copied'; }
    catch { field.focus();field.select();copy.textContent=zh?'请手动复制':'Select and copy'; }
  });
  area.classList.add('invite-link');area.replaceChildren(field,copy);
  if(navigator.share) {
    const share=document.createElement('button');share.type='button';share.className='outline';
    share.textContent=zh?'分享':'Share';
    share.addEventListener('click',()=>navigator.share({title:'词袋 · Word Pocket',url:invite.url}).catch(()=>{}));
    area.append(share);
  }
}
