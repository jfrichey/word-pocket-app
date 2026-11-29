import {sentencePinyin} from './pronunciation.mjs';
export const CATEGORY_LABELS=Object.freeze({everyday:'Everyday',grammar:'Grammar',vocab:'Vocab'});
const everyday=new Set(['岁岁平安','我在想…','没门儿','做梦吧','想得美','真的假的','原来','来得及','赶得上','顺便','特意','打扰','差点儿','准备好出发了','准备好出发','准备好了','对了','没关系','不好意思','没事','算了','随便','好吧','哪有','得了吧','别提了']);
export function categoryFor(card){
 if(Object.hasOwn(CATEGORY_LABELS,card.category))return card.category;
 if(card.kind==='grammar')return 'grammar';
 if(everyday.has(card.hanzi?.trim())||/\b(?:slang|conversational expression|exclamation|greeting|refusal|interjection|dream on|you wish|by the way|not a chance|for real)\b/i.test(card.english||''))return 'everyday';
 return 'vocab';
}
export const inCategory=(cards,category)=>category==='all'?cards:cards.filter(c=>categoryFor(c)===category);
export const FORM_KEYS = ['kind','category','hanzi','pinyin','english','example','examplePinyin','exampleEnglish','note'];
const word=(id,hanzi,pinyin,english,example,exampleEnglish,note='',aliases=[])=>({id,kind:'word',hanzi,pinyin,english,example,exampleEnglish,note,aliases});
const grammar=(...args)=>({...word(...args),kind:'grammar'});
export const SEED=[
 word('suggest','提建议','tí jiànyì','to make a suggestion','如果你有想法，可以**提建议**。','If you have an idea, you can make a suggestion.','提 is the verb here. 提出建议 is a slightly more formal alternative.',['give advice','give a suggestion','make a suggestion','propose','建议']),
 word('adapt','适应','shìyìng','to adapt to; to get used to','我慢慢**适应**了上海的生活。','I gradually got used to life in Shanghai.','Follow it directly with what you adapt to: 适应新环境.',['adapt','get used to','adjust']),
 word('habit','养成习惯','yǎngchéng xíguàn','to develop a habit','我想**养成**每天写几个汉字的**习惯**。','I want to get into the habit of writing a few Chinese characters every day.','The parts can separate: 养成 + specific habit + 的习惯.',['develop a habit','form a habit','cultivate a habit']),
 word('longterm','长期','chángqī','long-term; over a long period','这不是我的**长期**计划。','This isn’t my long-term plan.','Can modify a noun (长期计划) or describe duration before a verb (长期住在这里).',['long-term','long term']),
 word('stable','站稳','zhànwěn','to steady yourself; to get your footing','车还没停**稳**，你先**站稳**。','The vehicle hasn’t come to a full stop yet; steady yourself first.','稳 is a result complement in 站稳. 恢复平衡 means regain your balance.',['catch your balance','regain your footing','steady yourself']),
 word('schedule','安排时间','ānpái shíjiān','to plan or make time','我得**安排时间**练琴。','I need to make time to practice.','安排 is also used for making arrangements more broadly.',['schedule time','make time','arrange time']),
 word('assure','保证','bǎozhèng','to promise; to guarantee','我**保证**下次准时到。','I promise I’ll be on time next time.','As a noun, it can mean assurance or guarantee.',['guarantee','promise']),
 word('enough','充足','chōngzú','ample; sufficient','最近我的睡眠不太**充足**。','I haven’t been getting enough sleep lately.','Common with 时间, 睡眠, and 资金.',['ample','sufficient']),
 word('routine','作息','zuòxī','daily routine; work and rest schedule','最近我想调整一下**作息**。','I’d like to adjust my daily routine lately.','作息时间 often refers to when you get up, work, and go to bed.',['daily routine','sleep schedule']),
 word('safety','岁岁平安','suìsuì píng’ān','peace and safety year after year','愿你**岁岁平安**，日日欢喜。','May you be safe year after year and joyful day after day.','A traditional blessing; a wordplay with 碎碎 (shattered) is common at Lunar New Year.',['peace and safety year after year']),
 grammar('while','一边…一边…','yìbiān… yìbiān…','to do two things at the same time','我**一边**做饭，**一边**听音乐。','I listen to music while I cook.','Both actions happen simultaneously; often, the same person does them both.',['一边...一边...','do two things at once','while']),
 grammar('assoon','一…就…','yī… jiù…','as soon as …, then …','我**一**到家**就**给你发消息。','I’ll text you as soon as I get home.','Use 一 before the first action and 就 before the result. In 一到家, 一 is pronounced yí.',['as soon as','as soon as…','一...就...']),
 grammar('even','连…都…','lián… dōu…','even …','**连**我老师**都**没听过这个说法。','Even my teacher hasn’t heard that expression.','Put the surprising or extreme example immediately after 连. 也 can often replace 都.',['连...都...','even','lian dou']),
 grammar('only','只有…才…','zhǐyǒu… cái…','only if …; only when …','**只有**多开口，**才**能说得更自然。','Only by speaking more can you sound more natural.','只有 marks a necessary condition. Compare 只要…就… (“as long as”).',['只有...才...','only if','only when']),
];
const tidy=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
export const newId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const HANDLES = {hanzi:120,pinyin:180,english:300,example:500,examplePinyin:3500,exampleEnglish:500,note:1200};
export function cleanCard(input,{preserveId=false}={}){
 if(!input||typeof input!=='object')return null;
 const card={id:(preserveId&&tidy(input.id,100))||newId(),kind:input.kind==='grammar'?'grammar':'word'};
 for(const [key,limit] of Object.entries(HANDLES))card[key]=tidy(input[key],limit);
 if(!card.hanzi&&!card.pinyin&&!card.english&&!card.example)return null;
 if(!card.example.includes('**')&&Array.isArray(input.highlights)){
   card.example=markTerms(card.example,input.highlights.map(v=>tidy(v,120)).filter(Boolean).slice(0,12));
 } else if(card.example&&!card.example.includes('**')&&card.hanzi){
   const parts=card.hanzi.split(/[…\.]+/u).map(s=>s.trim()).filter(Boolean);
   card.example=markTerms(card.example,parts);
 }
 card.category=categoryFor({...card,category:input.category});
 if(card.example&&!card.examplePinyin)card.examplePinyin=sentencePinyin(card.example);
 return card;
}
export function markTerms(text, terms){
 let valid=[...new Set(terms.filter(t=>typeof t==='string'&&t&&text.includes(t)))].sort((a,b)=>b.length-a.length);
 if(!valid.length)return text;
 const pattern=valid.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
 return text.replace(new RegExp(pattern,'gu'), match=>'**'+match+'**');
}
export const segments=s=>s.split(/(\*\*[^*]+\*\*)/gu).filter(Boolean).map(t=>t.startsWith('**')&&t.endsWith('**')?{text:t.slice(2,-2),bold:true}:{text:t,bold:false});
export const normalized=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}|[^\p{L}\p{N}]/gu,'');
export function localMatch(s){
 let query=normalized(s);
 if(!query)return null;
 return SEED.find(c=>[c.hanzi,c.pinyin,c.english,...c.aliases].some(a=>normalized(a)===query))||null;
}
export function readGenerated(text){
 const raw=String(text||'').trim();
 if(!raw||raw.length>100000)throw new Error('Paste the JSON reply first (up to 100 KB).');
 const fenced=raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
 let parsed;
 try{parsed=JSON.parse(fenced?fenced[1]:raw);}catch{throw new Error('I couldn’t read that JSON. Copy the entire reply, including the opening and closing braces.');}
 const input=Array.isArray(parsed)?parsed:Array.isArray(parsed?.cards)?parsed.cards:[parsed];
 const cards=input.slice(0,1000).map(c=>cleanCard(c)).filter(Boolean);
 if(!cards.length)throw new Error('No usable cards found. Include Chinese, pinyin, English, or a sentence on at least one card.');
 return cards;
}
export const facets = c => Object.entries({ 'Chinese characters':c.hanzi,'Pinyin':c.pinyin,'English meaning':c.english,'Example sentence': c.example && segments(c.example).some(x=>x.bold) ? c.example : '' }).filter(([,v])=>v);
export function makeRound(cards,lastId,random=Math.random){
 const deck=cards.filter(c=>facets(c).length).map(c=>c.id);
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 if(deck.length>1&&deck[0]===lastId)[deck[0],deck[1]]=[deck[1],deck[0]];
 return deck;
}
export function chooseFacet(card,r=Math.random){const list=facets(card);return list[Math.floor(r()*list.length)]||null;}
