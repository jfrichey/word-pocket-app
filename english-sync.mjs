import {FORMAT, cardIdentity, checkCard, checkFrequency, cleanCapture, parseBackup} from './english-model.mjs';

export function englishLibrary({guest,store,api}) {
  let snapshot={cards:[],frequencies:[],notes:[]};
  let ongoing=Promise.resolve();
  const serial=job=>{
    const work=ongoing.then(job);
    ongoing=work.catch(()=>{});
    return work;
  };
  const key=id=>'capture:'+id;
  const guard=()=>{if(guest)throw new Error('仅词袋主人可用');};
  const prefs=async()=>{
    const local=await store.list('preference:');
    return new Map([...snapshot.frequencies,...local].map(x=>[x.cardId,x.value]));
  };
  const read=async()=>({
    cards:snapshot.cards, notes:snapshot.notes,
    frequencies:await prefs(),
    captures:(await store.list('capture:')).sort((a,b)=>b.time-a.time)
  });
  async function acceptDeck() {
    const data=await api('deck');
    if (data.language!=='en' || !Array.isArray(data.cards)) throw new Error('无法读取英语词袋');
    const cards=data.cards.map(checkCard);
    if(new Set(cards.map(c=>c.id)).size!==cards.length)throw new Error('卡片编号重复');
    const next={cards,frequencies:guest?[]:data.frequencies.map(x=>({cardId:x.cardId,value:checkFrequency(x.value)})),
      notes:guest?[]:data.notes.map(x=>({cardId:x.cardId,text:x.text}))};
    await store.save('deck',next);
    snapshot=next;
  }
  async function reconcileCaptures() {
    const {captures}=await api('captures');
    // On a fresh guest profile the deck already contains the published
    // cards. Only fetch missing originals needed by the retry queue. Keep
    // local receipts in sync and still fetch every original for owner backups.
    const local=guest?new Map((await store.list('capture:')).map(c=>[c.id,c])):null;
    for (const receipt of captures) {
      const previous=guest?local.get(receipt.id):await store.read(key(receipt.id));
      if (guest && !previous && receipt.status==='published') continue;
      if (previous?.status==='published') continue;
      const raw=previous || cleanCapture(await api('captures/'+receipt.id));
      if (raw.id!==receipt.id) throw new Error('记录编号不同');
      await store.save(key(raw.id),{...raw,time:receipt.time,status:receipt.status==='published'?'published':'pending',error:receipt.error||''});
    }
  }
  async function flushPrefs() {
    if (guest) return;
    for (const p of await store.list('preference:')) {
      try { await api('cards/'+p.cardId+'/frequency',{method:'PUT',value:{value:p.value,time:p.time}}); }
      catch(e){ if(e.status!==404) throw e; }
      await store.ack('preference:'+p.cardId,p.revision);
    }
  }
  async function refresh(onDeck) {
    await flushPrefs();
    await acceptDeck();
    // Show cards even if the following capture request is slow or fails.
    if(onDeck)await onDeck();
    await reconcileCaptures();
  }
  return {
    read,
    async load() { snapshot=await store.read('deck') || snapshot;return read(); },
    sync:onDeck=>serial(()=>refresh(onDeck)),
    async capture(raw) {
      const input=cleanCapture(raw);
      if(guest && input.image)throw new Error('好友目前可添加文字');
      const row={...input,status:'pending',time:Date.now()};
      await store.save(key(input.id),row);
      return row;
    },
    make:id=>serial(async()=>{
      const row=await store.read(key(id));
      if(!row)throw new Error('未找到原文');
      if(row.status==='published') {await acceptDeck();return;}
      try {
        await api('captures',{method:'POST',value:cleanCapture(row)});
        const receipt=await api('captures/'+row.id+'/make',{method:'POST'});
        if(!receipt.published)throw new Error('原文已保存，请稍后重试。');
        await store.save(key(row.id),{...row,status:'published',error:''});
      } catch(e) {
        await store.save(key(row.id),{...row,error:e.message});
        throw e;
      }
      await acceptDeck();
    }),
    async frequency(cardId,value) {
      const before=await store.read('preference:'+cardId);
      const time=Math.max(Date.now(),(before?.time??0)+1);
      await store.save('preference:'+cardId,{cardId,value:checkFrequency(value),time,revision:crypto.randomUUID()});
    },
    edit:card=>serial(async()=>{
      guard();const clean=checkCard(card);
      await api('cards/'+clean.id,{method:'PUT',value:clean});await acceptDeck();
    }),
    remove:id=>serial(async()=>{
      guard();await api('cards/'+id,{method:'DELETE'});await acceptDeck();
    }),
    note:(id,text)=>serial(async()=>{
      guard();await api('cards/'+id+'/note',{method:'PUT',value:{text}});await acceptDeck();
    }),
    async backup() {
      guard();
      const {cards,notes,frequencies,captures}=await read();
      return {format:FORMAT,cards,notes,captures,frequencies:[...frequencies].map(([cardId,value])=>({cardId,value}))};
    },
    restore:data=>serial(async()=>{
      guard();
      const incoming=parseBackup(data);
      await refresh();
      const known=new Map(snapshot.cards.map(c=>[cardIdentity(c),c.id]));
      const ids=new Set(snapshot.cards.map(c=>c.id)),mapping=new Map();
      for(const card of incoming.cards){
        const identity=cardIdentity(card);
        if(known.has(identity))continue;
        const newId=ids.has(card.id)?'en-'+crypto.randomUUID():card.id;
        await api('cards/'+newId,{method:'PUT',value:{...card,id:newId}});
        known.set(identity,newId);ids.add(newId);mapping.set(card.id,newId);
      }
      for(const c of incoming.captures) {
        const existing=await store.read(key(c.id));
        if(existing?.text===c.text && existing?.image===c.image)continue;
        const id=existing?crypto.randomUUID():c.id;
        await store.save(key(id),{...c,id});
      }
      for(const p of incoming.frequencies) {
        const id=mapping.get(p.cardId);
        if(id)await api('cards/'+id+'/frequency',{method:'PUT',value:{value:p.value,time:Date.now()}});
      }
      for(const n of incoming.notes) {
        const id=mapping.get(n.cardId);
        if(id)await api('cards/'+id+'/note',{method:'PUT',value:{text:n.text}});
      }
      await acceptDeck();
      return mapping.size;
    })
  };
}
