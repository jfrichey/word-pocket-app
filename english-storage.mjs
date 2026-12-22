// A database per role and guest, independent of every Mandarin storage key.
// Acknowledged cards are replaced together. Pending work lives in separate rows.
export function englishStore(identity) {
  const database=new Promise((resolve,reject)=>{
    const q=indexedDB.open('word-pocket.english.v1.'+identity,1);
    q.onupgradeneeded=()=>q.result.createObjectStore('records');
    q.onsuccess=()=>resolve(q.result);
    q.onerror=q.onblocked=()=>reject(new Error('请允许保存本机数据，然后重试。'));
  });
  async function run(mode,apply) {
    const db=await database;
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('records',mode),request=apply(tx.objectStore('records'));
      tx.oncomplete=()=>resolve(request?.result);
      tx.onerror=tx.onabort=()=>reject(new Error('本机空间不足，请腾出空间后重试。'));
    });
  }
  return {
    read: key=>run('readonly',s=>s.get(key)),
    save: (key,value)=>run('readwrite',s=>s.put(value,key)),
    remove: key=>run('readwrite',s=>s.delete(key)),
    list: prefix=>run('readonly',s=>s.getAll(IDBKeyRange.bound(prefix,prefix+'\uffff'))),
    async ack(key,revision) {
      return run('readwrite',s=>{
        const q=s.get(key);
        q.onsuccess=()=>{if(q.result?.revision===revision)s.delete(key);};
      });
    }
  };
}
