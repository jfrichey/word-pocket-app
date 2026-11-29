import {FORM_KEYS,cleanCard} from './cards.mjs';
import {createBackup} from './backup.mjs';

// Explicitly approved by the owner in this chat on 2026-11-28.
// Deliver only to the private app where that owner is building this deck.
export const APPROVED_ORIGIN='https://word-pocket-test-20261128.jacob-richey-6834.chatgpt.site';
export const APPROVAL_ID='everyday-16-2026-11-28';
export const PRACTICAL_APPROVAL_ID='practical-6-2026-11-28';
export const DELIVERY_KEY='word-pocket.approved-packs.v1';
const DECK_KEY='word-pocket.deck.v1';
const word=(id,hanzi,pinyin,english,example,exampleEnglish,note)=>cleanCard({
 id:'approved-20261128-'+id,kind:'word',hanzi,pinyin,english,example,exampleEnglish,note
},{preserveId:true});

export const EVERYDAY_CARDS=[
 word('rang','让','ràng','to have, let, or make someone do something',
  '他**让**我等一下。','He asked me to wait a moment.',
  'Everyday 让 can express a request, permission, or a cause; context tells you which. It does not necessarily mean force. 令 (lìng) is more formal, often with reactions or feelings; it is not interchangeable with every use of 让.'),
 word('jiao','叫','jiào','to tell or ask someone to do something',
  '他**叫**我给你打电话。','He told me to call you.',
  '叫 + person + action is common in speech. It overlaps with 让 when telling someone to do something. This use is different from 叫 meaning to be called or to shout.'),
 word('bi','逼','bī','to force or pressure someone',
  '别**逼**我喝酒。','Don’t pressure me to drink.',
  'Stronger than 让 or 叫: it suggests pressure against someone’s wishes. 别逼我 means “Don’t pressure me” or “Don’t push me.”'),
 word('yiwei','以为','yǐwéi','to think or assume, often mistakenly',
  '我**以为**你走了。','I thought you’d left.',
  'Here the speaker discovers the person is still here. 以为 often introduces an assumption that turns out wrong; it is not the default for every English “I thought.” Use 觉得 for an opinion.'),
 word('juede','觉得','juéde','to think or feel; to have an opinion',
  '我**觉得**这家不错。','I think this place is pretty good.',
  'A common conversational way to give an impression or opinion. Unlike 以为, it does not itself suggest that you were mistaken. It can also describe a feeling, as in 觉得累.'),
 word('wozaixiang','我在想…','wǒ zài xiǎng…','I’m thinking…; I was thinking… (introducing an idea)',
  '**我在想**，要不明天再去？','I was thinking—how about going tomorrow instead?',
  'Introduce an idea you are considering. 在 marks ongoing thought; it does not mark past tense. English often uses “I was thinking…” to introduce the same kind of suggestion. No mistaken assumption is implied.'),
 word('faxian','发现','fāxiàn','to notice, discover, or realize a fact',
  '我才**发现**没带钥匙。','I only just realized I didn’t bring my keys.',
  'Useful for noticing something you did not know before. 才 adds “only now/then.” 意识到 often emphasizes becoming aware of a meaning, problem, or consequence; the two can overlap.'),
 word('yishidao','意识到','yìshídào','to realize; to become aware of something',
  '我这才**意识到**，他是在开玩笑。','That’s when I realized he was joking.',
  'Often describes understanding what a situation means. 发现 can also express realization, especially a newly noticed fact; this is a typical emphasis, not a strict division.'),
 word('yuanlai','原来','yuánlái','oh, so…; it turns out… (a new realization)',
  '**原来**你也住这儿！','Oh, you live here too!',
  'Use it when something clicks or you discover an explanation. 原来如此 means “Oh, I see.” 原来 can also mean “originally”; this card practices its realization use.'),
 word('xiangqilai','想起来','xiǎng qǐlái','to remember; to have something come back to mind',
  '我**想起来**了，你上次说过。','Now I remember—you mentioned it last time.',
  'Something comes back to mind. 记得 describes having a memory; 想起来 describes recalling it. Unlike 发现, it need not be a new fact.'),
 word('meimenr','没门儿','méi ménr','not a chance!; no way! (refusal)',
  '想让我请客？**没门儿**！','You want me to treat you? No chance!',
  'An emphatic refusal: it can be playful between friends or blunt. It is not the surprised “No way!” of 真的假的. 儿 adds an r sound to 门 here, rather than a separate syllable.'),
 word('zuomengba','做梦吧','zuò mèng ba','dream on! (an unrealistic expectation)',
  '想让我六点起床？**做梦吧**！','You expect me to get up at six? Dream on!',
  'Dismisses an expectation as unrealistic. It can sound sharper than teasing 想得美. With friends it can be joking; tone matters. 梦想吧 is not the usual equivalent of this “dream on.”'),
 word('xiangdemei','想得美','xiǎng de měi','you wish!; dream on!',
  '还想让我洗碗？**想得美**！','And you expect me to do the dishes? You wish!',
  'A teasing or dismissive reply to an overly optimistic expectation. It can be friendly banter or sound rude, depending on tone and relationship. 得 is neutral-tone de here.'),
 word('zhendejiade','真的假的','zhēn de jiǎ de','seriously?; for real?',
  '你买单？**真的假的**？','You’re paying? Seriously?',
  'A very conversational reaction of surprise or disbelief, asking whether something is really true. Unlike 没门儿, it is not a refusal.'),
 word('kaopu','靠谱','kàopǔ','reliable; trustworthy; sensible',
  '这人挺**靠谱**的。','This person’s pretty reliable.',
  'Use for a person you can rely on, credible information, or a sensible plan. 不靠谱 means unreliable or dubious. 离谱 is stronger and means something is far outside reasonable bounds.'),
 word('lipu','离谱','lípǔ','ridiculous; way out of line; far-fetched',
  '这价格也太**离谱**了吧！','That price is ridiculous!',
  'An everyday reaction when something is far beyond what seems reasonable. 太离谱了 can also react to an absurd story or situation. 不靠谱 is closer to unreliable than outrageous.'),
];

// The owner approved these six; 麻烦 and 差不多 were explicitly excluded.
export const PRACTICAL_CARDS=[
 word('laideji','来得及','lái de jí','to have enough time; to be able to do something in time',
  '现在走还**来得及**。','There’s still time if we leave now.',
  'Enough time remains to do something. 来不及 means there is not enough time. 赶得上 overlaps when catching a train or reaching an event; 来得及 also works for other actions, such as 来得及吃饭 (have time to eat).'),
 word('gandeshang','赶得上','gǎn de shàng','to catch or reach something in time',
  '还能**赶得上**末班地铁吗？','Can we still catch the last metro?',
  'Here the focus is catching a particular train or event before it is too late. 赶不上 is the negative. It overlaps with 来得及 in travel situations; 来得及 emphasizes having enough time to do something.'),
 word('shunbian','顺便','shùnbiàn','in passing; while you’re at it; as an extra convenience',
  '你下楼的时候，**顺便**帮我拿个快递吧。','While you’re downstairs, grab a package for me.',
  'Do an extra thing alongside something you were doing anyway. Contrast 特意: going especially for that purpose. 顺便问一下 can introduce an aside: “By the way, may I ask…”'),
 word('teyi','特意','tèyì','specially; specifically; to make a special effort for a purpose',
  '你不用**特意**跑一趟。','You don’t need to make a special trip.',
  'Highlights a particular purpose or effort; often used for a considerate gesture. Unlike 顺便, it was not just an incidental extra. 特地 is often interchangeable in this example.'),
 word('darao','打扰','dǎrǎo','to interrupt or disturb someone',
  '不好意思，**打扰**一下。','Sorry to interrupt.',
  'Acknowledge interrupting someone’s attention, work, or rest. 麻烦你… often introduces a favour; 打扰一下 apologizes for the interruption before you speak. Both can politely acknowledge inconvenience.'),
 word('chadianr','差点儿','chàdiǎnr','almost; nearly (an event that came close to happening)',
  '我**差点儿**坐过站。','I nearly missed my stop.',
  'In this example you did not ride past your stop. Compare 差不多准备好了 (almost ready): that describes approaching completion, while this is a near miss. 差一点儿 usually works here too.'),
];
export const APPROVED_PACKS=[
 {id:APPROVAL_ID,cards:EVERYDAY_CARDS},
 {id:PRACTICAL_APPROVAL_ID,cards:PRACTICAL_CARDS},
];
export const APPROVED_CARDS=APPROVED_PACKS.flatMap(pack=>pack.cards);

const signature=card=>JSON.stringify(FORM_KEYS.filter(k=>!['examplePinyin','category'].includes(k)).map(key=>card[key]));
export function deliverApprovedCards(storage,initialCards,{origin}={}){
 if(origin!==APPROVED_ORIGIN)return {cards:initialCards,added:0,delivered:false};
 const receipts=JSON.parse(storage.getItem(DELIVERY_KEY)||'[]');
 if(!Array.isArray(receipts)||receipts.some(x=>typeof x!=='string'))throw new Error('Invalid delivery record');
 const pending=APPROVED_PACKS.filter(pack=>!receipts.includes(pack.id));
 if(!pending.length)return {cards:initialCards,added:0,delivered:true};
 const incoming=pending.flatMap(pack=>pack.cards);
 const raw=storage.getItem(DECK_KEY), existing=raw===null?initialCards:JSON.parse(raw);
 // Validate before writing. Never replace an unreadable collection with a pack.
 createBackup(existing,[]);createBackup(incoming,[]);
 const ids=new Set(existing.map(c=>c.id)), content=new Set(existing.map(signature));
 const additions=incoming.filter(c=>!ids.has(c.id)&&!content.has(signature(c))).map(c=>({...c}));
 const next=[...additions,...existing];
 if(additions.length)storage.setItem(DECK_KEY,JSON.stringify(next));
 let delivered=true;
 try{storage.setItem(DELIVERY_KEY,JSON.stringify([...receipts,...pending.map(pack=>pack.id)]));}catch{delivered=false;}
 // A receipt failure can be retried: stable IDs prevent duplicate cards and
 // protect edits. A saved receipt means deletions stay deleted on later visits.
 return {cards:next,added:additions.length,delivered};
}
