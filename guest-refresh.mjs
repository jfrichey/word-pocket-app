import {FRIEND,clearDenied,rememberDeck} from './guest-return.mjs';

// Visible guest pages pull data. No capture submission or generation here.
// Use the same queue for taps, timer ticks and reconnects on either deck.
export function followGuest({pull, problem=()=>{}, pause=()=>false, validate=()=>{},
    win=window, doc=document, net=navigator, clock=globalThis, cadence=30000}) {
  let timer,running,again=false,attempt=0,closed=false;
  const visible=()=>!closed&&doc.visibilityState!=='hidden';
  function cancel(){clock.clearTimeout(timer);timer=undefined;}
  function schedule(delay){
    cancel();
    if(visible()&&net.onLine!==false)timer=clock.setTimeout(refresh,delay);
  }
  function stop(){
    if(closed)return;
    closed=true;cancel();
    for(const [target,event,fn] of events)target.removeEventListener(event,fn);
  }
  function refresh(event){
    cancel();
    if(!visible())return Promise.resolve();
    // A frozen tab may have missed a storage event. Check before showing even
    // cached data, including when offline or waiting for a capture to finish.
    try{validate(event);}catch(e){stop();problem('access',e);return Promise.resolve();}
    if(net.onLine===false){problem('offline');return Promise.resolve();}
    if(running){again=true;return running;}
    if(pause()){schedule(1000);return Promise.resolve();}
    let delay=cadence;
    running=Promise.resolve().then(pull).then(()=>{attempt=0;},error=>{
      if(closed)return;
      if(error?.status===401||error?.status===403||error?.status===409){
        stop();problem('access',error);return;
      }
      delay=error?.status===429?60000:Math.min(cadence,2000*2**Math.min(attempt++,5));
      if(error?.status===429)again=false;
      problem(net.onLine===false?'offline':'retry',error);
    }).finally(()=>{
      running=undefined;
      schedule(again?0:delay);
      again=false;
    });
    return running;
  }
  const wake=event=>{if(visible())refresh(event);else cancel();};
  const events=[
    [win,'online',wake],[win,'offline',wake],[win,'focus',wake],
    [win,'pageshow',wake],[doc,'visibilitychange',wake]
  ];
  for(const [target,event,fn] of events)target.addEventListener(event,fn);
  return {refresh,stop};
}

// Keep two open tabs from submitting a draft as the wrong person after a
// link switch. Browser Back can restore an entire page from memory.
export function checkGuest(session,storage=localStorage) {
  let token;
  try{token=JSON.parse(storage.getItem(FRIEND))?.token;}catch{}
  if(!session?.token || token!==session.token)
    throw Object.assign(new Error('Guest changed'),{status:409});
}

export function autoGuest({lang,session,pause,pull,status,lock}) {
  const en=lang==='en';
  const note=(zh,english)=>status(en?zh:english);
  let closed=false,job;
  const checked=()=>checkGuest(session);
  function block(error){
    if(closed)return;
    closed=true;job.stop();window.removeEventListener('storage',changed);
    try{clearDenied(localStorage,session,error?.status);}catch{}
    lock();
    if(error?.status===409)note('词袋已切换，请重新打开。','Guest changed. Reopen Word Pocket.');
    else note('无法访问，请重新打开好友分享的链接。','Access unavailable. Reopen the shared link.');
  }
  function changed(event){
    if(event.key===FRIEND||event.key===null){try{checked();}catch(e){block(e);}}
  }
  window.addEventListener('storage',changed);
  rememberDeck(localStorage,session,lang);
  job=followGuest({pause,validate(event){
    checked();
    if(['pageshow','visibilitychange','focus'].includes(event?.type))rememberDeck(localStorage,session,lang);
  },async pull(){
    checked();
    await pull();
    checked();
    if(!closed)status('');
  },problem(what,error){
    if(what==='access')return block(error);
    if(what==='offline')note('当前离线，联网后自动同步。','Offline. Sync will resume automatically.');
    else note('同步未完成，稍后自动重试。','Sync incomplete. Retrying automatically.');
  }});
  return {refresh:job.refresh,stop(){
    closed=true;job.stop();window.removeEventListener('storage',changed);
  }};
}
