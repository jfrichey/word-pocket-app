import {pinyin} from './vendor/pinyin-pro/index.mjs';

// Local fallback for pre-existing/manual cards; generated cards supply their own
// contextual reading. Never overwrite a reading the learner has edited.
export function sentencePinyin(example=''){
 const text=example.replaceAll('**','').trim();
 if(!/\p{Script=Han}/u.test(text))return '';
 return pinyin(text,{toneType:'symbol',nonZh:'consecutive'})
  .replace(/\s+([，。！？、；：,.!?;:])/gu,'$1').trim();
}

const noteCache=new Map();
export function noteWithPinyin(note=''){
 if(noteCache.has(note))return noteCache.get(note);
 const result=note.replace(/\p{Script=Han}+(?:(?:…+|\.{2,})\p{Script=Han}+)*(?:…+|\.{2,})?/gu,(chinese,offset)=>{
  const reading=sentencePinyin(chinese);
  const following=note.slice(offset+chinese.length).match(/^[\s'"‘’“”]*[（(]([^()（）]{1,120})[）)]/u)?.[1];
  const compact=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}|[^a-z]/gu,'');
  if(following&&(compact(following)===compact(reading)||(/^[\p{Script=Latin}\p{M}\s'’.,;:\-…1-5]+$/u.test(following)&&/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüńňǹ]/iu.test(following))))return chinese;
  return chinese+' ('+reading+')';
 });
 if(noteCache.size>=256)noteCache.clear();noteCache.set(note,result);return result;
}
