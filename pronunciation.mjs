import {pinyin} from './vendor/pinyin-pro/index.mjs';

// Local fallback for pre-existing/manual cards; generated cards supply their own
// contextual reading. Never overwrite a reading the learner has edited.
export function sentencePinyin(example=''){
 const text=example.replaceAll('**','').trim();
 if(!/\p{Script=Han}/u.test(text))return '';
 return pinyin(text,{toneType:'symbol',nonZh:'consecutive'})
  .replace(/\s+([，。！？、；：,.!?;:])/gu,'$1').trim();
}
