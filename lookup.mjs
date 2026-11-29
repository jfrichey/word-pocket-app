import { SEED } from './cards.mjs';

const HAN = /\p{Script=Han}/u;
const WORDS = /[a-z]+(?:'[a-z]+)*/g;
const TONES = ['','\u0304','\u0301','\u030c','\u0300',''];
const OPTIONAL_PREFIX = /^(?:to|a|an|the)\s+/;
const MAX_CHOICES = 8;
const contextCommon = new Set('a an the of by to from for on at in up as and or is am are was were it its this that with i me my we you your he she they not'.split(' '));
const chineseCommon = new Set(['这个','那个','就是','我们','你们','他们','自己','什么','怎么','这样','真的','一个','为了','因为','可以','这个','那个','有点','然后','已经','一些','一下']);
const bounds = (input,n=320) => typeof input==='string'?input.trim().slice(0,n):'';
const hanKey = text => text.normalize('NFKC').trim().replace(/[。！？，；!?]+$/gu,'');
const enLower = text => text.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-');
const enKey = text => enLower(text).trim().replace(/^[.!?,;:"()]+|[.!?,;:"()]+$/g,'').replace(/\s+/g,' ');
const grammarKey = text => hanKey(text).replace(/\s*/g,'').replace(/[.⋯…_＿]+/g,'…');
const toneKey = text => text.normalize('NFKC').toLowerCase().replace(/u:/g,'ü').replace(/v/g,'ü')
  .normalize('NFD').replace(/[\s'’·.。-]/gu,'');
const spellKey = text => toneKey(text).replace(/u\u0308/g,'v').replace(/[\u0304\u0301\u030c\u0300]|[1-5]/g,'');
const explicitTone = text => /[1-5]|[\u0304\u0301\u030c\u0300]/u.test(toneKey(text));
const hasPinyinShape = text => /^[a-zv0-5]+$/u.test(spellKey(text)) && text.length <= 54 &&
  /^[A-Za-züÜv0-5:'’·.。\s-]+$/u.test(text.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g,'').normalize('NFC'));
const isUsefulGloss = text => !/^(?:CL:|variant of |old variant of |abbr\. for )/.test(text);
const rawGloss = text => text.split('/').map(s=>s.trim()).filter(Boolean);
const dictionaryStatus = 'CC-CEDICT dictionary entry. No example sentence is supplied.';
const fixedGrammar = (hanzi,pinyin,english,example,exampleEnglish,note,aliases=[]) =>
  ({kind:'grammar',hanzi,pinyin,english,example,exampleEnglish,note,aliases});
const authoredGrammar = [
  fixedGrammar('虽然…但是…','suīrán… dànshì…','although …, still …','**虽然**下雨了，**但是**我们还是去了。','Although it rained, we went anyway.','Although 但是 can be omitted in a real sentence, this pattern shows both parts.',['although','even though']),
  fixedGrammar('只要…就…','zhǐyào… jiù…','as long as …, then …','**只要**每天练一点，**就**会有进步。','As long as you practice a little every day, you will improve.','This gives a sufficient condition, unlike 只有…才….',['as long as']),
  fixedGrammar('不是…而是…','bú shì… ér shì…','not …, but rather …','我**不是**不想去，**而是**没有时间。','It’s not that I don’t want to go; it’s that I don’t have time.','Reject the first explanation and supply the real one.',['not but rather']),
  fixedGrammar('不但…而且…','búdàn… érqiě…','not only …, but also …','这条路**不但**近，**而且**很安静。','This route is not only short but also quiet.','The second part adds a point to the first.',['not only but also']),
  fixedGrammar('越…越…','yuè… yuè…','the more …, the more …','她**越**听**越**觉得有意思。','The longer she listened, the more interesting she found it.','Both parts change together.',['the more the more']),
  fixedGrammar('既…又…','jì… yòu…','both … and …','这个办法**既**简单**又**好用。','This method is both simple and easy to use.','Use it to connect two qualities or properties.',['both and']),
];
const authoredReady = [
 {kind:'word',hanzi:'准备好',pinyin:'zhǔnbèi hǎo',english:'to be ready; to get ready',
  example:'你**准备好**了吗？',exampleEnglish:'Are you ready?',
  note:'准备 means “to prepare”; 好 shows that the preparation is complete.',aliases:[]},
 {kind:'word',hanzi:'准备好了',pinyin:'zhǔnbèi hǎo le',english:'to be ready now; all set',
  example:'我**准备好了**，我们走吧。',exampleEnglish:'I’m ready. Let’s go.',
  note:'了 marks the new state: the preparation is done.',aliases:[]},
 {kind:'word',hanzi:'准备好出发',pinyin:'zhǔnbèi hǎo chūfā',english:'to be ready to go; to be ready to leave',
  example:'你**准备好出发**了吗？',exampleEnglish:'Are you ready to go?',
  note:'准备走 (zhǔnbèi zǒu) means to plan or get ready to leave; 好 emphasizes being all set.',aliases:[]},
 {kind:'word',hanzi:'就绪',pinyin:'jiùxù',english:'to be ready; to be in place (equipment or a system)',
  example:'设备已经**就绪**，可以启动了。',exampleEnglish:'The equipment is ready and can be started.',
  note:'Common for equipment, systems, and arrangements. For a person ready to go, use 准备好了.',aliases:[]},
];
const readyPreferences = new Map([
 ['ready',['准备好','准备好了','就绪']],
 ['are you ready',['准备好','准备好了']],
 ['are you ready to go',['准备好出发','准备好','准备好了']],
 ['are you ready to leave',['准备好出发','准备好','准备好了']],
 ['be ready',['准备好','准备好了']],
 ['get ready',['准备好','准备好了']],
 ['ready to go',['准备好出发','准备好了','准备好']],
 ['ready to leave',['准备好出发','准备好了','准备好']],
 ["i'm ready",['准备好了','准备好']],
 ['i am ready',['准备好了','准备好']],
]);
// Reference examples available to look up, not starter cards added to the deck.
const authoredUnderstanding = [
 {kind:'word',hanzi:'了解',pinyin:'liǎojiě',english:'to find out about; to be familiar with; to understand',
  example:'我想先**了解**一下这个项目。',exampleEnglish:'I’d like to learn a bit about this project first.',
  note:'了解 often means learning about something or knowing it well (了解情况). 理解 (lǐjiě) often means grasping a meaning or someone’s reasons (理解他的决定). They overlap when both mean “understand”.',aliases:[]},
 {kind:'word',hanzi:'理解',pinyin:'lǐjiě',english:'to understand the meaning or reasoning; to empathize',
  example:'我终于**理解**了他为什么这么做。',exampleEnglish:'I finally understood why he did that.',
  note:'理解 often means grasping what something means or seeing why someone feels that way (理解他的感受). 了解 (liǎojiě) often means finding out about or getting to know something (了解情况). The meanings can overlap.',aliases:[]},
];
const curated = [...SEED, ...authoredGrammar, ...authoredReady, ...authoredUnderstanding];
const patterns = curated.filter(row=>row.kind==='grammar');

// A small authored list of study hints. It ranks plausible meanings but never
// resolves an ambiguous capture or drops other available senses.
const senseHints = new Map([
 ['bank', [
   [/\b(?:bank account|cash|money|loan|deposit|withdraw|savings|teller|financial)\b|存钱|取款|贷款/iu,['银行']],
   [/\b(?:river|stream|flood|water|shore|creek)\b|河边|河流/iu,['河岸','岸','河边']],
 ]],
 ['light', [
   [/\b(?:bright|brightness|shine|lamp|room|illumination)\b|明亮|光线/iu,['光','灯','光线']],
   [/\b(?:heavy|weight|lightweight|bag|luggage|baggage|suitcase|backpack|carry)\b|很轻|重量/iu,['轻','轻便']],
   [/\b(?:cigarette|candle|fire|ignite)\b|蜡烛|点火/iu,['点燃','点火']],
 ]],
 ['charge', [
   [/\b(?:battery|phone|electric|charger|plug)\b|手机|电池/iu,['充电']],
   [/\b(?:fee|money|price|cost|bill|pay)\b|收费|价格/iu,['收费','费用','要价']],
   [/\b(?:accuse|crime|court|police)\b|指控|起诉/iu,['指控','控告']],
 ]],
 ['行',[
   [/银行|行业|哪行|哪一行|一行字|职业/u,[],['háng']],
   [/也行|还行|不行|行不行|行得通|这样行[吗麼么]|行走|可以/u,[],['xíng']],
 ]],
 ['还',[
   [/还钱|还书|还给|归还|偿还|还债/u,[],['huán']],
   [/还有|还在|还没|还不错|仍然/u,[],['hái']],
 ]],
 ['得',[
   [/不得不|我得去|我得走|你得说|得要/u,[],['děi']],
   [/说得|写得|跑得|听得|觉得/u,[],['de']],
   [/获得|得到|得到了|取得|赢得/u,[],['dé']],
 ]],
 ['便宜',[
   [/价格|花钱|很便宜|打折|钱|买|cost|price/iu,[],['piányi']],
   [/占便宜|占了便宜|占你的便宜/u,[],['piányi']],
 ]],
]);
const relatedAlias = new Map([
 ...readyPreferences,
 ['bank',['银行','河岸','岸']],
 ['river bank',['河岸','河边','岸']],
 ['last train',['末班车']],
 ['last bus',['末班车']],
 ['hold a meeting',['开会']],
 ['attend a meeting',['开会']],
 ['make ends meet',['维持生活','糊口']],
 ['charge my phone',['充电']],
 ['charge your phone',['充电']],
 ['charge a phone',['充电']],
 ['charge a battery',['充电']],
 ['light',['光','光线','灯','轻','轻便','点燃']],
 ['charge',['充电','收费','费用','要价','指控','控告']],
]);

export function displayPinyin(raw){
 return raw.replace(/([\p{L}Üü:]+)([1-5])/gu,(_all,base,num)=>{
  base=base.replace(/u:/gi,c=>c[0]==='u'?'ü':'Ü').replace(/v/gi,c=>c==='v'?'ü':'Ü');
  const low=base.toLowerCase();
  let at=low.indexOf('a');
  if(at<0)at=low.indexOf('e');
  if(at<0)at=low.indexOf('ou');
  if(at<0)for(let i=low.length-1;i>=0;i--)if(/[aeiouü]/.test(low[i])){at=i;break;}
  if(at<0 && /^(?:m|n|ng|hm|hng)$/i.test(base)) at=low.indexOf('m')>=0?low.indexOf('m'):low.indexOf('n');
  return at<0||!TONES[num]?base:(base.slice(0,at+1)+TONES[num]+base.slice(at+1)).normalize('NFC');
 });
}

function append(map,key,value){
 if(!key)return;
 const list=map.get(key);
 if(list)list.push(value);else map.set(key,[value]);
}
const cardKey = c => c.kind+'\t'+c.hanzi+'\t'+toneKey(c.pinyin);
const multiSense = cand => cand.senses > 1;
function indexRows(rows){
 const han=new Map(), en=new Map(), exactTone=new Map(), spell=new Map(), grammars=new Map();
 const fromCurated = new Map(curated.map(c=>[cardKey(c),c]));
 const coveredCurated = new Set();
 const distinct=new Map();
 const english = (candidates,row,gloss)=>{
  const key=enKey(gloss.replace(/^(?:\([^()]*\)\s*)+/u,''));
  if(!key || key.length>125 || !/[a-z]/.test(key))return;
  append(candidates,key,row);
  const unprefixed=key.replace(OPTIONAL_PREFIX,'');
  if(unprefixed!==key)append(candidates,unprefixed,row);
  // Ignore a sense annotation for reverse lookup ("bank (financial institution)").
  const noAnnotation=unprefixed.replace(/\s*\([^()]*\)\s*$/u,'').trim();
  if(noAnnotation&&noAnnotation!==unprefixed)append(candidates,noAnnotation,row);
 };
 for(let rank=0;rank<rows.length;rank++){
  const [simp,trad,raw,gloss]=rows[rank];
  const senses=rawGloss(gloss);
  const pinyin=displayPinyin(raw);
  const base={kind:'word',hanzi:simp,pinyin,english:senses.join('; '),example:'',exampleEnglish:'',
    note:trad?'Traditional: '+trad+'. '+dictionaryStatus:dictionaryStatus};
  const key=cardKey(base);
  const favorite=fromCurated.get(key);
  if(favorite) coveredCurated.add(key);
  let row=distinct.get(key);
  if(!row){
   row={card:favorite??base,rank,glosses:new Set(),senses:0};
   distinct.set(key,row);
  }
  for(const sense of senses)if(isUsefulGloss(sense))row.glosses.add(sense);
  row.senses=Math.max(1,row.glosses.size);
  if(!favorite)row.card.english=[...row.glosses].length?[...row.glosses].join('; ').slice(0,300):base.english;
  append(han,hanKey(simp),row); if(trad)append(han,hanKey(trad),row);
  for(const sense of senses)if(isUsefulGloss(sense))english(en,row,sense);
  append(exactTone,toneKey(raw),row);append(exactTone,toneKey(pinyin),row);
  append(spell,spellKey(raw),row);
 }
 for(const card of curated){
  if(card.kind==='grammar')append(grammars,grammarKey(card.hanzi),{card,rank:-2,senses:1});
  const key=cardKey(card);
  const row=distinct.get(key)??{card,rank:-1,senses:card.english.split(/;\s*/).length};
  if(!coveredCurated.has(key) && card.kind==='word') append(han,hanKey(card.hanzi),row);
  append(exactTone,toneKey(card.pinyin),row);
  append(spell,spellKey(card.pinyin),row);
  for(const alias of [...card.english.split(/;\s*/),...card.aliases])if(!HAN.test(alias))english(en,row,alias);
 }
 return {han,en,exactTone,spell,grammars};
}

let dictionary;
async function dictionaryIndex(){
 if(!dictionary)dictionary=(async()=>{
  const {gzip64}=await import('./lexicon-data.mjs');
  const bytes=Uint8Array.from(atob(gzip64),x=>x.charCodeAt(0));
  const unpacked=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const rows=await new Response(unpacked).json();
  return indexRows(rows);
 })().catch(error=>{dictionary=null;throw error;});
 return dictionary;
}

const unique = candidates => {
 const found=new Map();
 for(const row of candidates){const key=cardKey(row.card);if(!found.has(key))found.set(key,row);}
 return [...found.values()];
};
const contextScore=(row,target,context)=>{
 const english=enKey(target);
 const readyOrder=readyPreferences.get(english);
 if(readyOrder){
  const technical=english==='ready' && /\b(?:equipment|machine|system|server|device|hardware)\b|设备|機器|机器|系统|系統/iu.test(context);
  if(technical && row.card.hanzi==='就绪')return 110;
  const position=readyOrder.indexOf(row.card.hanzi);
  if(position>=0)return 100-position;
 }
 if(!context)return 0;
 const rules=senseHints.get(english)||senseHints.get(hanKey(target))||[];
 const relevant=rules.filter(([condition])=>condition.test(context));
 // A conflicting cue should leave ordering to dictionary frequency.
 if(relevant.length!==1)return 0;
 const [,hanzi,pinyin=[]]=relevant[0];
 if(hanzi.includes(row.card.hanzi))return 100-hanzi.indexOf(row.card.hanzi);
 if(pinyin.some(p=>toneKey(p)===toneKey(row.card.pinyin)))return 100;
 return 0;
};
const order = (candidates,target,context) => unique(candidates).sort((a,b)=>
 contextScore(b,target,context)-contextScore(a,target,context)||a.rank-b.rank||a.card.hanzi.localeCompare(b.card.hanzi,'zh'));
const empty=(contextual=false)=>({matches:[],exact:false,contextual});
const cardsOnly = rows => rows.slice(0,MAX_CHOICES).map(({card})=>{
 const {id,aliases,...usable}=card;
 return usable;
});

function direct(index,text,context='',contextual=false){
 const hanzi=hanKey(text);
 const gram=index.grammars.get(grammarKey(text));
 if(gram?.length)return {matches:cardsOnly(gram),exact:!contextual&&gram.length===1,contextual};
 if(HAN.test(hanzi)){
  const ranked=order(index.han.get(hanzi)||[],hanzi,context);
  return {matches:cardsOnly(ranked),exact:!contextual&&ranked.length===1&&!multiSense(ranked[0]),contextual};
 }
 const en=enKey(text);
 const possible=[];
 // Tone marks explicitly identify a pinyin pronunciation; do not fall back
 // to toneless results or let an unrelated English lookalike change it.
 if(hasPinyinShape(text)&&explicitTone(text)){
  possible.push(...(index.exactTone.get(toneKey(text))||[]));
 }else{
  possible.push(...(index.en.get(en)||[]),...(index.en.get(en.replace(OPTIONAL_PREFIX,''))||[]));
  for(const alias of relatedAlias.get(en)||[])possible.push(...(index.han.get(alias)||[]));
  if(hasPinyinShape(text))possible.push(...(index.spell.get(spellKey(text))||[]));
 }
 const ranked=order(possible,en,context);
 return {matches:cardsOnly(ranked),exact:false,contextual};
}

function explicitTarget(text){
 // Quotes/brackets signal a learner-chosen target. Do not treat contractions
 // as quotes or add unrelated suggestions from the rest of the sentence.
 const marked=text.match(/["“「『【\[]([^"”」』】\]\n]{1,64})["”」』】\]]/u);
 if(marked && marked[1].trim())return {target:marked[1].trim(),context:text};
 const apostrophe=text.match(/(?:^|\s)'([^'\n]{1,56})'(?=\s|[!?.;,]|$)/u);
 if(apostrophe && apostrophe[0]!==text)return {target:apostrophe[1].trim(),context:text};
 const what=text.match(/^what\s+does\s+(.{1,52}?)\s+mean\b/iu);
 if(what)return {target:what[1].trim(),context:text};
 const separated=text.match(/^(.{1,46}?)(?:[：:]|\s+[—–-]\s+)\s*(\S.*)$/u);
 if(separated)return {target:separated[1].trim(),context:separated[2]};
 return null;
}

function containsPattern(text,row){
 const parts=row.hanzi.split('…').filter(Boolean);
 let cursor=0, first=-1;
 if(parts.length<2)return null;
 for(const part of parts){
  const at=text.indexOf(part,cursor);
  if(at<0)return null;
  if(first<0)first=at;
  else if(/[。！？!?；;\n]/u.test(text.slice(cursor,at)))return null;
  cursor=at+part.length;
 }
 if(cursor-first>35 || cursor-first===parts.join('').length)return null;
 return {first,end:cursor};
}
function hanContext(index,text){
 const entries=[];
 for(const card of patterns){
  // Do not infer very broad 一…就… from both characters separated by arbitrary text
  // unless the sentence has clear boundaries around '一'.
  const span=containsPattern(text,card);
  if(span && (card.hanzi!=='一…就…'||!/一[个些点下样天月年]/u.test(text.slice(span.first,span.end)))){
   entries.push({card,rank:-3,senses:1});
  }
 }
 const candidates=[];
 const runs=text.match(/\p{Script=Han}{2,}/gu)||[];
 let offset=0;
 for(const run of runs){
  const chars=[...run];
  for(let start=0;start<chars.length;start++){
   for(let n=Math.min(8,chars.length-start);n>=2;n--){
    const term=chars.slice(start,start+n).join('');
    if(chineseCommon.has(term))continue;
    const rows=order(index.han.get(term)||[],term,text);
    if(rows.length){candidates.push({rows,start:offset+start,end:offset+start+n,n});break;}
   }
  }
  offset+=chars.length+1;
 }
 // Longest useful non-overlapping segments, then left-to-right on the card list.
 const chosen=[];
 for(const c of candidates.sort((a,b)=>b.n-a.n||a.start-b.start)){
  if(!chosen.some(o=>c.start<o.end&&o.start<c.end))chosen.push(c);
 }
 chosen.sort((a,b)=>a.start-b.start);
 // Show at least one suggestion per segment before alternate readings of a segment.
 entries.push(...chosen.map(x=>x.rows[0]),...chosen.flatMap(x=>x.rows.slice(1)));
 return {matches:cardsOnly(unique(entries)),exact:false,contextual:true};
}
function englishContext(index,text){
 const tokens=(enLower(text).match(WORDS)||[]).slice(0,36);
 if(tokens.length<3)return empty(tokens.length>1);
 const spans=[];
 for(let count=Math.min(7,tokens.length);count>=2;count--){
  for(let start=0;start+count<=tokens.length;start++){
   const words=tokens.slice(start,start+count);
   const phrase=words.join(' ');
   if(words.filter(w=>!contextCommon.has(w)).length<2&&!readyPreferences.has(phrase))continue;
   const entries=[...(index.en.get(phrase)||[])];
   for(const alias of relatedAlias.get(phrase)||[])entries.push(...(index.han.get(alias)||[]));
   if(entries?.length&&!spans.some(s=>start<s.end&&start+count>s.start))spans.push({start,end:start+count,entries});
  }
 }
 // A lone word in an English sentence is not a useful inferred target. Ask
 // the learner to quote or separate the target rather than guessing one.
 const candidates=spans.sort((a,b)=>a.start-b.start).flatMap(s=>order(s.entries,tokens.slice(s.start,s.end).join(' '),text).slice(0,2));
 return {matches:cardsOnly(unique(candidates)),exact:false,contextual:true};
}

export async function lookupCapture(text, {context=''}={}){
 const input=bounds(text);
 const note=bounds(context);
 if(!input)return empty();
 const index=await dictionaryIndex();
 const directHit=direct(index,input,note);
 if(directHit.matches.length)return directHit;
 const picked=explicitTarget(input);
 if(picked)return direct(index,picked.target,[picked.context,note].filter(Boolean).join(' '),true);
 if(HAN.test(input))return hanContext(index,input);
 return englishContext(index,input);
}
