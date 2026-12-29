// Use only the two deployment constants passed by transport.mjs. Storage
// can suggest an index, never an address. "check" probes public health only.
export function guestRouting(primary,alternate,tab,now=Date.now) {
  const urls=[primary,alternate],key='word-pocket.guest-route.v1';
  let selected,deadline=0,hint;
  function remember(index){
    if(index<0||index>1)return;
    hint={index,until:now()+120000};
    try{tab?.setItem(key,JSON.stringify(hint));}catch{}
  }
  function preferred(){
    let item=hint;
    if(!item)try{item=JSON.parse(tab?.getItem(key)||'null');}catch{}
    return (item?.index===0||item?.index===1)&&item.until>now()&&item.until<=now()+120000
      ?item.index:null;
  }
  function choose(check){
    const i=preferred();
    const probe=async n=>{await check(urls[n]);return n;};
    if(i===null)return Promise.any([probe(0),probe(1)]);
    // A reachable homepage alone is weaker evidence than a successful read.
    // A remembered route gets a short head start, never a full timeout.
    // Even if one public probe hangs, the healthy route wins promptly.
    let timer,release;
    const grace=new Promise(done=>{release=done;timer=setTimeout(done,400);});
    const priority=probe(i).catch(e=>{release();throw e;});
    const backup=probe(1-i).then(async index=>{await grace;return index;});
    return Promise.any([priority,backup]).finally(()=>{clearTimeout(timer);release();});
  }
  return async function use(check,request,isRead){
    if(!selected||deadline<=now()){
      deadline=now()+120000;
      selected=choose(check);
    }
    const active=selected;
    let index;
    try{
      index=await active;
      const reply=await request(urls[index]); // exactly one authenticated call
      if(reply.status>=500||reply.status===408)throw Object.assign(new Error('Service unavailable'),{reply});
      // An intermediary can send a sign-in page with a 401/403. Only the
      // actual API's JSON error is authoritative about this guest's access.
      if(isRead){
        if(!reply.headers.get('content-type')?.includes('application/json'))throw new Error('Expected JSON');
        // Catch a connection that stalls after response headers. The original
        // signal covers the body, and no provider/write call is ever repeated.
        const body=await reply.text();
        const data=JSON.parse(body);
        if(!reply.ok && (reply.status===404 || typeof data?.error!=='string' || !data.error))
          throw new Error('Unexpected guest response');
        if(active===selected)remember(index);
        return new Response(body,{status:reply.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
      }
      return reply;
    }catch(error){
      if(active===selected){
        selected=undefined;
        if(index===0||index===1)remember(1-index);
      }
      if(error.reply)return error.reply;
      throw error;
    }
  };
}
