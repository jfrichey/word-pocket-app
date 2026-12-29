// Data for learning English. Never pass this shape through the Mandarin importer.
export const CATEGORIES = Object.freeze({everyday:'日常表达', grammar:'语法', vocab:'词汇'});
export const FORMAT = 'word-pocket.english.v1';
export const MAX_IMAGE = 600_000;
export const validId = value => typeof value === 'string' && /^[A-Za-z0-9_-]{10,90}$/.test(value);
const chinese = /[\u3400-\u9fff]/u;
const latin = /[a-z]/i;

function line(value, max, optional = false) {
  if (optional && value == null) return '';
  if (typeof value !== 'string' || value.length > max || (!optional && !value.trim())) throw new Error('内容格式有误');
  return value.trim();
}

export function parts(sentence) {
  return sentence.split('**').map((text,i) => ({text, bold: i % 2 === 1}));
}

// Keep the original data in backups. Some older notes also include a pronunciation.
export function usageNote(text) {
  if (typeof text !== 'string') return '';
  const original = text.trim();
  const cleaned = original.replace(/(?:(\bIPA|(?:音标|发音|读音)(?:为|是)?|读作)\s*[：:]?\s*)?(\/[^/\n]{1,190}\/|\[[^\]\n]{1,190}\])/giu,
    (match, label, span, offset) => {
      const phonetic = /[æðŋœθ\u0250-\u02afˈˌː]/iu.test(span);
      const prefix = offset === 0 && span.startsWith('/') && !chinese.test(span);
      return phonetic || label || prefix ? '' : match;
    });
  if (cleaned === original) return original;
  return cleaned.replace(/（\s*）|\(\s*\)/gu,'').trim()
    .replace(/^(?:[–—·:：，,。]\s*|-\s+)/u,'').replace(/\s+([，。；])/gu,'$1')
    .replace(/[，；]([，。；])/gu,'$1').trim();
}

// Enlarge a partial highlight only when the full phrase surrounds that
// exact occurrence. Keep inflections and split grammar patterns as written.
export function studyExample({term,example=''}) {
  const spans=parts(example);
  if (spans.length!==3 || !latin.test(spans[1].text) || !/\s/u.test(term)) return example;
  const words=term.split(/\s+/u);
  if (!words.every(w=>/^[a-z'’-]+$/i.test(w))) return example;
  const possessive="(?:my|your|his|her|its|our|their|one['’]s)";
  const pattern=words.map(w=>/^one['’]s$/i.test(w)?possessive:w).join('\\s+');
  const sentence=spans.map(s=>s.text).join('');
  const start=spans[0].text.length,end=start+spans[1].text.length;
  for (const {0:match,index} of sentence.matchAll(new RegExp('\\b'+pattern+'\\b','gi'))) {
    if (index<=start && index+match.length>=end)
      return sentence.slice(0,index)+'**'+match+'**'+sentence.slice(index+match.length);
  }
  return example;
}

export function cleanEnglish(value) {
  if (!Object.hasOwn(CATEGORIES, value?.category)) throw new Error('请选择分类');
  const card = {
    category: value.category, term: line(value.term,160), ipa:line(value.ipa,200,true),
    meaning:line(value.meaning,500), example:line(value.example,600),
    translation:line(value.translation,600), note:line(value.note,1200,true)
  };
  const spans = parts(card.example);
  if (!latin.test(card.term) || !chinese.test(card.meaning) || !chinese.test(card.translation) ||
      spans.length < 3 || spans.length % 2 !== 1 || spans.some(x => x.bold && !latin.test(x.text)) ||
      (card.note && !chinese.test(card.note)) || (card.category === 'grammar' && !card.note)) {
    throw new Error('请填写英文词条、中文释义和译文，并用 ** 标出英文例句中的重点。语法卡需有中文说明。');
  }
  return card;
}

export function cleanCapture(value) {
  if (!validId(value?.id)) throw new Error('记录编号有误');
  const text = line(value.text, 1100, true), image = line(value.image, MAX_IMAGE, true);
  if (!text && !image) throw new Error('请先输入内容或选择照片');
  if (image && !/^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(image)) throw new Error('照片格式有误');
  if (/\bsk-(?:or-v1-)?[A-Za-z0-9_-]{20,}/.test(text)) throw new Error('请勿输入密钥');
  return {id:value.id, text, image};
}
export function cardIdentity(card) {
  return [card.term,card.meaning].map(s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim()).join('\n');
}
export function checkCard(raw) {
  if (!validId(raw?.id) || !raw.id.startsWith('en-')) throw new Error('无法读取英语卡片');
  return {id:raw.id, ...cleanEnglish(raw)};
}
export function cue(card, random = Math.random) {
  const cues = [{lang:'zh-Hans',text:card.meaning}, {lang:'en',text:card.term}];
  const example = studyExample(card);
  const spans = parts(example);
  const targets = spans.filter(s=>s.bold).map(s=>s.text.trim());
  if (spans.length % 2 === 1 && targets.length && targets.every(t=>latin.test(t))) {
    const kind = targets.length > 1 ? '部分' : /\s/u.test(targets[0]) ? '短语' : '词';
    cues.push({lang:'en',text:example,target:targets.join(' … '),question:'加粗的'+kind+'怎么翻译？'});
  }
  return cues[Math.floor(random()*cues.length)];
}
export function checkFrequency(value) {
  if (!Number.isFinite(value) || value < 0 || value > 1) throw new Error('频率有误');
  return value;
}
export function parseBackup(data) {
  if (data?.format !== FORMAT || !Array.isArray(data.cards) || !Array.isArray(data.captures) ||
      !Array.isArray(data.frequencies) || !Array.isArray(data.notes)) throw new Error('请选择英语词袋的备份文件');
  const cards = data.cards.map(checkCard);
  const ids = new Set(cards.map(c => c.id));
  if (ids.size !== cards.length) throw new Error('备份中有重复编号');
  const captures = data.captures.map(raw=>({
    ...cleanCapture(raw), status: raw.status === 'published' ? 'published' : 'pending',
    time:Number.isSafeInteger(raw.time) ? raw.time : Date.now()
  }));
  const frequencies = data.frequencies.filter(x=>ids.has(x.cardId)).map(x=>({cardId:x.cardId, value:checkFrequency(x.value)}));
  const notes = data.notes.filter(x=>ids.has(x.cardId)).map(x=>({cardId:x.cardId, text:line(x.text,1200)}));
  return {cards,captures,frequencies,notes};
}
