// Authored from Jacob's 5 December 2026 frequency/commonness discussion.
// Only lexical distinctions and less familiar vocabulary are added.
// Familiar words and transparent combinations stay in usage notes.
export const FREQUENCY_PACK_ID = 'frequency-commonness-20261205';

const word = (id, hanzi, pinyin, english, usage, examples, variants = []) => {
 const [first, ...more] = examples;
 return {
  id:'fc-20261205-' + id, kind:'word', hanzi, pinyin, english,
  example:first[0], exampleEnglish:first[2], variants, examples,
  note:usage + '\n\nExample pronunciation: ' + first[1] +
   '\n\nMore examples:\n' + more.map(e => e.join('\n')).join('\n\n'),
 };
};

export const FREQUENCY_WORDS = [
 word('nande', '难得', 'nándé', 'rarely; a rare or welcome opportunity; hard to come by',
  'Often conveys that something happens unusually rarely, with a sense of opportunity, appreciation, or surprise. 难得有空 = rarely get free time; 难得的机会 = a precious/rare opportunity. 难得你今天这么早 can sound pleasantly surprised or teasing. For neutral frequency use 很少.', [
   ['我难得有一个空闲的周末。', 'Wǒ nándé yǒu yí ge kòngxián de zhōumò.', 'It is rare for me to have a free weekend.'],
   ['难得大家都有空，一起吃饭吧。', 'Nándé dàjiā dōu yǒu kòng, yìqǐ chīfàn ba.', 'It is rare for everyone to be free; let’s eat together.'],
   ['这是一个难得的机会。', 'Zhè shì yí ge nándé de jīhuì.', 'This is a rare opportunity.'],
  ], ['難得']),
 word('ouer', '偶尔', 'ǒu’ěr', 'occasionally; once in a while',
  'Describes low frequency, not necessarily chance or accident. 偶尔 + verb. Usually less frequent than 经常; 有时候 is broader and less precise. Compare 偶然, which emphasizes chance or an unexpected occurrence.', [
   ['我偶尔喝一杯咖啡。', 'Wǒ ǒu’ěr hē yì bēi kāfēi.', 'I have a cup of coffee once in a while.'],
   ['我们偶尔一起打乒乓球。', 'Wǒmen ǒu’ěr yìqǐ dǎ pīngpāngqiú.', 'We occasionally play table tennis together.'],
   ['我平时在家做饭，偶尔出去吃。', 'Wǒ píngshí zài jiā zuòfàn, ǒu’ěr chūqu chī.', 'I normally cook at home and occasionally eat out.'],
  ], ['偶爾']),
 word('ouran', '偶然', 'ǒurán', 'by chance; accidental; happening unexpectedly',
  'Focuses on chance rather than a place on the frequency scale. 偶然遇见 = happen to meet; 偶然的机会 = a chance opportunity. It can overlap with an occasional occurrence, but 偶尔 is the clear everyday choice for how often you do something.', [
   ['我在书店偶然遇见了他。', 'Wǒ zài shūdiàn ǒurán yùjiàn le tā.', 'I happened to run into him in a bookshop.'],
   ['我偶然发现了这家咖啡店。', 'Wǒ ǒurán fāxiàn le zhè jiā kāfēidiàn.', 'I discovered this café by chance.'],
   ['这不是偶然的。', 'Zhè bú shì ǒurán de.', 'This is not a coincidence.'],
  ]),
 word('shibushi', '时不时', 'shí bù shí', 'every now and then; from time to time',
  'Conversational; suggests intermittent recurrence. 时不时(地) + verb. It is not an exact frequency and need not be rarer or more frequent than 偶尔. Compare 不时, a somewhat more written alternative.', [
   ['他时不时给我发个消息。', 'Tā shí bù shí gěi wǒ fā ge xiāoxi.', 'He sends me a message every now and then.'],
   ['我时不时会想起那件事。', 'Wǒ shí bù shí huì xiǎngqǐ nà jiàn shì.', 'I think of that incident from time to time.'],
   ['这台电脑时不时出点问题。', 'Zhè tái diànnǎo shí bù shí chū diǎn wèntí.', 'This computer has a little problem now and then.'],
  ], ['時不時']),
 word('bushi', '不时', 'bù shí', 'from time to time; at intervals',
  'Often used in written descriptions of repeated, intermittent events. Despite 不, the whole word is positive: 不时有人来 = people come from time to time. It does not mean not often. 时不时 is more conversational.', [
   ['他不时看一眼手机。', 'Tā bù shí kàn yì yǎn shǒujī.', 'He glances at his phone from time to time.'],
   ['窗外不时传来鸟叫声。', 'Chuāngwài bù shí chuánlái niǎojiàoshēng.', 'Bird calls can be heard outside the window at intervals.'],
   ['讲课的时候，她不时举个例子。', 'Jiǎngkè de shíhou, tā bù shí jǔ ge lìzi.', 'She gives an example from time to time while teaching.'],
  ], ['不時']),
 word('shichang', '时常', 'shícháng', 'often; frequently',
  'Similar to 经常 / 常常, sometimes a little more written or reflective. No reliable percentage separates them. Contrast 时常 (often) with 时不时 (every now and then); they are not interchangeable in every context.', [
   ['我时常想起大学时的朋友。', 'Wǒ shícháng xiǎngqǐ dàxué shí de péngyou.', 'I often think of my friends from university.'],
   ['我们时常讨论这个问题。', 'Wǒmen shícháng tǎolùn zhège wèntí.', 'We often discuss this question.'],
   ['他时常提醒我早点休息。', 'Tā shícháng tíxǐng wǒ zǎodiǎn xiūxi.', 'He often reminds me to get some rest earlier.'],
  ], ['時常']),
 word('pinfan', '频繁', 'pínfán', 'frequent; happening repeatedly, often in a short period',
  'Emphasizes the number or density of repetitions. Common patterns: 频繁地 + verb; verb + 得很频繁; adjective + noun, as in 频繁的变化. More formal than 经常. It can suggest excessive repetition but is not inherently negative.', [
   ['这段时间他出差很频繁。', 'Zhè duàn shíjiān tā chūchāi hěn pínfán.', 'He has been traveling for work frequently lately.'],
   ['不要频繁地打断别人。', 'Bú yào pínfán de dǎduàn biérén.', 'Do not keep interrupting other people.'],
   ['我们最近联系得很频繁。', 'Wǒmen zuìjìn liánxì de hěn pínfán.', 'We have been in frequent contact lately.'],
  ], ['頻繁']),
 word('santianliangtou', '三天两头', 'sān tiān liǎng tóu', 'every few days; very often (colloquial)',
  'An idiom for frequent recurrence, not a literal schedule of three days or two days. It often carries mild complaint or emphasis. 三天两头就 + verb is common; do not use it to specify an exact appointment interval.', [
   ['这台电脑三天两头出问题。', 'Zhè tái diànnǎo sān tiān liǎng tóu chū wèntí.', 'This computer keeps having problems.'],
   ['他三天两头就来找我聊天。', 'Tā sān tiān liǎng tóu jiù lái zhǎo wǒ liáotiān.', 'He comes to chat with me every few days.'],
   ['你怎么三天两头忘带钥匙？', 'Nǐ zěnme sān tiān liǎng tóu wàng dài yàoshi?', 'How come you keep forgetting your keys?'],
  ], ['三天兩頭']),
 word('pingshi', '平时', 'píngshí', 'normally; in everyday life; at ordinary times',
  'Sets the ordinary-time background, often contrasting with today, holidays, or an unusual situation. It is not itself a frequency measurement: 平时很少… is perfectly natural. 我平时喝茶 = tea is my everyday habit; 我经常喝茶 = I drink tea often. Also a noun in 比平时早.', [
   ['我平时喝茶，今天想喝咖啡。', 'Wǒ píngshí hē chá, jīntiān xiǎng hē kāfēi.', 'I normally drink tea, but today I feel like coffee.'],
   ['我平时很少喝酒。', 'Wǒ píngshí hěn shǎo hē jiǔ.', 'I rarely drink in my everyday life.'],
   ['今天我比平时起得早。', 'Jīntiān wǒ bǐ píngshí qǐ de zǎo.', 'Today I got up earlier than usual.'],
  ], ['平時']),
 word('pingchang', '平常', 'píngcháng', 'normally; ordinarily; ordinary / unremarkable',
  'As a time expression, close to 平时: 我平常… = I normally…. As an adjective it means ordinary or unremarkable: 很平常的一件事. 平常 can contrast ordinary life with a special occasion. It does not mean an exact frequency, and ordinary is not the same as widespread.', [
   ['你平常几点睡觉？', 'Nǐ píngcháng jǐ diǎn shuìjiào?', 'What time do you normally go to bed?'],
   ['我平常不喝酒，今天只喝一杯。', 'Wǒ píngcháng bù hē jiǔ, jīntiān zhǐ hē yì bēi.', 'I normally do not drink; today I am just having one glass.'],
   ['这只是很平常的一件事。', 'Zhè zhǐ shì hěn píngcháng de yí jiàn shì.', 'This is just a very ordinary thing.'],
  ]),
 word('tongchang', '通常', 'tōngcháng', 'usually; normally; under typical circumstances',
  'Describes the usual case or choice. Contrast 我经常喝咖啡 (I drink coffee often) with 早餐我通常喝咖啡 (coffee is my usual breakfast drink). Someone can rarely go out but usually choose the same restaurant when they do. 通常 does not mean most people unless the sentence establishes that scope.', [
   ['早餐我通常喝咖啡。', 'Zǎocān wǒ tōngcháng hē kāfēi.', 'I usually drink coffee with breakfast.'],
   ['我很少出去吃饭；出去的时候，通常吃面。', 'Wǒ hěn shǎo chūqu chīfàn; chūqu de shíhou, tōngcháng chī miàn.', 'I rarely eat out; when I do, I usually have noodles.'],
   ['这家店通常九点开门。', 'Zhè jiā diàn tōngcháng jiǔ diǎn kāimén.', 'This shop usually opens at nine.'],
  ]),
 word('wangwang', '往往', 'wǎngwǎng', 'often; tend to (a recurring pattern under certain conditions)',
  'Highlights a pattern inferred from repeated experience, especially when X happens, Y tends to happen. 经常 can simply report repeated actions; 往往 suggests a general tendency. Use 我经常去那里 for an uncomplicated habit. 往往 is not a natural way to announce a single future plan.', [
   ['我一忙起来，往往就忘了吃饭。', 'Wǒ yì máng qǐlái, wǎngwǎng jiù wàng le chīfàn.', 'When I get busy, I tend to forget to eat.'],
   ['周末这家店往往要排队。', 'Zhōumò zhè jiā diàn wǎngwǎng yào páiduì.', 'At weekends, you often have to queue at this shop.'],
   ['看起来简单的问题，往往不容易回答。', 'Kàn qǐlái jiǎndān de wèntí, wǎngwǎng bù róngyì huídá.', 'Questions that look simple are often difficult to answer.'],
  ]),
 word('yixiang', '一向', 'yíxiàng', 'always; consistently; as a longstanding habit or characteristic',
  'Emphasizes an established pattern over a long time: 一向很认真 = has always been conscientious. 总是 often emphasizes repeated occasions; 一向 emphasizes consistency of character or habit. 一直 commonly concerns continuity through a period. None is simply a more frequent version of 经常.', [
   ['他做事一向很认真。', 'Tā zuòshì yíxiàng hěn rènzhēn.', 'He has always been conscientious about his work.'],
   ['我一向不太喜欢甜的饮料。', 'Wǒ yíxiàng bú tài xǐhuan tián de yǐnliào.', 'I have never been very fond of sweet drinks.'],
   ['她一向说到做到。', 'Tā yíxiàng shuō dào zuò dào.', 'She has always kept her word.'],
  ]),
 word('shizhong', '始终', 'shǐzhōng', 'throughout; all along; from beginning to end',
  'Continuity across the whole relevant period, not repeated frequency. More written than 一直. 我始终相信你 = I believed in you throughout. 始终没… says something remained undone or absent for the entire period.', [
   ['我始终相信你。', 'Wǒ shǐzhōng xiāngxìn nǐ.', 'I have believed in you all along.'],
   ['讨论时，他始终没有说话。', 'Tǎolùn shí, tā shǐzhōng méiyǒu shuōhuà.', 'He did not speak at any point during the discussion.'],
   ['她始终保持冷静。', 'Tā shǐzhōng bǎochí lěngjìng.', 'She stayed calm throughout.'],
  ], ['始終']),
 word('changjian', '常见', 'chángjiàn', 'common; commonly seen or encountered',
  'Describes how commonly a thing, situation, or practice is encountered. Patterns: X 很常见; 常见的 + noun; 做某事很常见. 我常见他 can also literally mean I often see him; for an arbitrary personal habit say 我经常 + verb. 很常见 does not entail that most people do it.', [
   ['这种错误很常见。', 'Zhè zhǒng cuòwù hěn chángjiàn.', 'This kind of mistake is common.'],
   ['在这里，骑自行车上班很常见。', 'Zài zhèlǐ, qí zìxíngchē shàngbān hěn chángjiàn.', 'Cycling to work is common here.'],
   ['这是学习中文时常见的问题。', 'Zhè shì xuéxí Zhōngwén shí chángjiàn de wèntí.', 'This is a common issue when learning Chinese.'],
  ], ['常見']),
 word('shaojian', '少见', 'shǎojiàn', 'uncommon; rarely seen',
  'The commonness of something you encounter. 很少见 = rare/uncommon; 少见的 + noun. Compare 我很少迟到 (I rarely arrive late) with 这种情况很少见 (this situation is uncommon). Both 少见 and 不常见 can describe something unusual without saying it is extraordinarily rare.', [
   ['这种情况很少见。', 'Zhè zhǒng qíngkuàng hěn shǎojiàn.', 'This situation is uncommon.'],
   ['这个字在日常生活中很少见。', 'Zhège zì zài rìcháng shēnghuó zhōng hěn shǎojiàn.', 'This character is rarely seen in everyday life.'],
   ['这么安静的周末真少见。', 'Zhème ānjìng de zhōumò zhēn shǎojiàn.', 'A weekend this quiet is really unusual.'],
  ], ['少見']),
 word('hanjian', '罕见', 'hǎnjiàn', 'rare; exceptionally uncommon',
  'Stronger and somewhat more formal than 不常见 or 少见, without a fixed numerical threshold. Describe an event, condition, or object: 罕见的现象; 这种情况很罕见. For I rarely do X, normally use 我很少… rather than 我罕见…. 稀有 often concerns scarcity, as in 稀有金属 (rare metals).', [
   ['这是一种罕见的现象。', 'Zhè shì yì zhǒng hǎnjiàn de xiànxiàng.', 'This is a rare phenomenon.'],
   ['在这个季节下雪很罕见。', 'Zài zhège jìjié xià xuě hěn hǎnjiàn.', 'Snow is rare in this season.'],
   ['这么严重的错误相当罕见。', 'Zhème yánzhòng de cuòwù xiāngdāng hǎnjiàn.', 'Mistakes this serious are quite rare.'],
  ], ['罕見']),
 word('pubian', '普遍', 'pǔbiàn', 'widespread; prevalent; generally across a group',
  'Describes broad distribution across people, places, or cases. X 很普遍 = X is widespread; 人们普遍认为… = people generally believe…. It does not strictly mean everyone. Contrast 经常 (frequency), 常见 (commonly encountered), 普遍 (widespread), 普通 (ordinary).', [
   ['这种做法很普遍。', 'Zhè zhǒng zuòfǎ hěn pǔbiàn.', 'This practice is widespread.'],
   ['同学们普遍觉得这次考试很难。', 'Tóngxuémen pǔbiàn juéde zhè cì kǎoshì hěn nán.', 'The students generally felt that this exam was difficult.'],
   ['这不是个别问题，而是一个普遍的问题。', 'Zhè bú shì gèbié wèntí, ér shì yí ge pǔbiàn de wèntí.', 'This is a widespread problem rather than an isolated one.'],
  ]),
];
