// Authored from Jacob's 4 December 2026 vocabulary discussion.
// Productive combinations (听懂, 弄明白, 讲清楚, etc.) belong in examples.
export const UNDERSTANDING_PACK_ID = 'understand-explain-20261204';

const word = (id, hanzi, pinyin, english, usage, examples, variants = []) => {
 const [first, ...more] = examples;
 return {
  id: 'ue-20261204-' + id, kind: 'word', hanzi, pinyin, english,
  example: first[0], exampleEnglish: first[2], variants, examples,
  note: usage + '\n\nExample pronunciation: ' + first[1] +
   '\n\nMore examples:\n' + more.map(e => e.join('\n')).join('\n\n'),
 };
};

export const UNDERSTANDING_WORDS = [
 word('dong', '懂', 'dǒng', 'to understand; to get it',
  'Everyday understanding of meaning, languages, subjects, or people. 听懂 = understand what you hear; 看懂 = understand what you read or see; 读懂 emphasizes reading. 弄懂 / 搞懂 = figure out. 没听懂 means you did not understand that utterance; 听不懂 means you cannot understand what you are hearing.', [
   ['我懂你的意思。', 'Wǒ dǒng nǐ de yìsi.', 'I get what you mean.'],
   ['我没听懂，你能再说一遍吗？', 'Wǒ méi tīngdǒng, nǐ néng zài shuō yí biàn ma?', 'I did not understand. Could you say it again?'],
   ['我看懂了这个证明。', 'Wǒ kàndǒng le zhège zhèngmíng.', 'I understood this proof.'],
   ['这个公式我还没弄懂。', 'Zhège gōngshì wǒ hái méi nòngdǒng.', 'I have not figured out this formula yet.'],
  ]),
 word('mingbai', '明白', 'míngbai', 'to understand; to see clearly; clear',
  'Emphasizes that the meaning or situation is clear to you. 明白了 is a natural “Got it / Now I see.” 弄明白 / 搞明白 = get something straight; 想明白 = work it out by thinking. Clear understanding can be simple or very deep.', [
   ['我明白了，谢谢！', 'Wǒ míngbai le, xièxie!', 'Now I understand. Thank you!'],
   ['我知道答案，但不明白为什么。', 'Wǒ zhīdao dá’àn, dàn bù míngbai wèishénme.', 'I know the answer, but I do not understand why.'],
   ['这件事我终于想明白了。', 'Zhè jiàn shì wǒ zhōngyú xiǎng míngbai le.', 'I finally thought this through and understood it.'],
  ]),
 word('lijie', '理解', 'lǐjiě', 'to comprehend meaning or reasoning; to understand someone’s perspective',
  'Use for ideas, logic, reasons, and feelings. 理解 does not imply agreement. Compare 了解: familiarity with the facts or background. Both words can describe deep understanding; this is a difference in emphasis.', [
   ['我理解你的想法。', 'Wǒ lǐjiě nǐ de xiǎngfǎ.', 'I understand your thinking.'],
   ['我理解你的感受，但不一定同意你的决定。', 'Wǒ lǐjiě nǐ de gǎnshòu, dàn bù yídìng tóngyì nǐ de juédìng.', 'I understand your feelings, but I do not necessarily agree with your decision.'],
   ['我终于理解了这个证明的思路。', 'Wǒ zhōngyú lǐjiě le zhège zhèngmíng de sīlù.', 'I finally understood the reasoning behind this proof.'],
  ]),
 word('liaojie', '了解', 'liǎojiě', 'to know about; to be familiar with; to find out about',
  'Often concerns background, facts, or knowing what someone is like. It can mean very deep familiarity, not just superficial knowledge. 认识他 = be acquainted with him; 了解他 = know what he is like; 理解他 = see his reasons or perspective. 了 is liǎo here.', [
   ['我想了解一下这里的情况。', 'Wǒ xiǎng liǎojiě yíxià zhèlǐ de qíngkuàng.', 'I would like to find out about the situation here.'],
   ['我很了解他，但不理解他为什么这么做。', 'Wǒ hěn liǎojiě tā, dàn bù lǐjiě tā wèishénme zhème zuò.', 'I know him well, but I do not understand why he did this.'],
   ['你对上海的历史了解多少？', 'Nǐ duì Shànghǎi de lìshǐ liǎojiě duōshao?', 'How much do you know about Shanghai’s history?'],
  ], ['瞭解']),
 word('dongde', '懂得', 'dǒngde', 'to understand or appreciate; to know how or know to',
  'Often used for principles, values, or knowing how one should behave. 懂得珍惜 = appreciate and know to value something. Use 懂 in result combinations such as 听懂 and 看懂.', [
   ['他懂得尊重别人。', 'Tā dǒngde zūnzhòng biérén.', 'He knows to respect other people.'],
   ['离开家以后，我才懂得父母的辛苦。', 'Líkāi jiā yǐhòu, wǒ cái dǒngde fùmǔ de xīnkǔ.', 'Only after leaving home did I appreciate my parents’ hard work.'],
   ['我们要懂得珍惜时间。', 'Wǒmen yào dǒngde zhēnxī shíjiān.', 'We should learn to value our time.'],
  ]),
 word('zhidao', '知道', 'zhīdao', 'to know a fact; to be aware of information',
  'Knowing information does not necessarily mean understanding its explanation. 知道答案 = know the answer; 理解原理 = understand the underlying principle. 知道了 acknowledges that you have received the information.', [
   ['你知道他什么时候来吗？', 'Nǐ zhīdao tā shénme shíhou lái ma?', 'Do you know when he is coming?'],
   ['我知道答案，但还不懂这个方法。', 'Wǒ zhīdao dá’àn, dàn hái bù dǒng zhège fāngfǎ.', 'I know the answer, but I do not understand this method yet.'],
   ['知道了，我会准时到。', 'Zhīdao le, wǒ huì zhǔnshí dào.', 'Got it. I will be there on time.'],
  ]),
 word('renshi', '认识', 'rènshi', 'to know or recognize; to be acquainted with; understanding or awareness',
  'Use for acquaintance with people and recognition of characters. 认识一个字 = recognize a character; it does not necessarily mean you can write it. As a noun, 认识 can mean an understanding or view. 认识到 means come to recognize or realize.', [
   ['我认识他，但不太了解他。', 'Wǒ rènshi tā, dàn bú tài liǎojiě tā.', 'I know him, but I do not know him very well.'],
   ['这个字我认识，可是不会写。', 'Zhège zì wǒ rènshi, kěshì bú huì xiě.', 'I recognize this character, but I cannot write it.'],
   ['我们逐渐认识到这个问题的重要性。', 'Wǒmen zhújiàn rènshi dào zhège wèntí de zhòngyàoxìng.', 'We gradually came to recognize the importance of this issue.'],
  ], ['認識']),
 word('qingchu', '清楚', 'qīngchu', 'clear; clearly understood or known',
  '我不太清楚 often means “I am not really sure.” 弄清楚 / 搞清楚 = establish the facts. 没听清楚 concerns hearing clearly; 没听懂 concerns understanding the meaning. 说清楚 / 讲清楚 = explain clearly.', [
   ['我不太清楚具体的情况。', 'Wǒ bú tài qīngchu jùtǐ de qíngkuàng.', 'I am not really sure about the details.'],
   ['我没听清楚，你能再说一遍吗？', 'Wǒ méi tīng qīngchu, nǐ néng zài shuō yí biàn ma?', 'I did not hear clearly. Could you say it again?'],
   ['先把原因弄清楚，再做决定。', 'Xiān bǎ yuányīn nòng qīngchu, zài zuò juédìng.', 'Find out the reason first, then make a decision.'],
  ]),
 word('xiangtong', '想通', 'xiǎngtōng', 'to think something through; to resolve a mental block; to come to terms with',
  'Suggests getting past something that was hard to make sense of or accept. Depending on context, it can concern intellectual reasoning or emotional acceptance. 想明白 also means figuring something out through thought.', [
   ['我终于想通了。', 'Wǒ zhōngyú xiǎngtōng le.', 'I finally worked it out / came to terms with it.'],
   ['我怎么也想不通他为什么要走。', 'Wǒ zěnme yě xiǎngbutōng tā wèishénme yào zǒu.', 'I just cannot understand why he wants to leave.'],
   ['想通以后，我就不再生气了。', 'Xiǎngtōng yǐhòu, wǒ jiù bú zài shēngqì le.', 'Once I came to terms with it, I was no longer angry.'],
  ]),
 word('linghui', '领会', 'lǐnghuì', 'to grasp the meaning, intention, or spirit',
  'Somewhat formal. Often used for an author’s intention, the point of an explanation, or the spirit of instructions. 领悟 places more emphasis on gaining insight.', [
   ['我还没有领会作者的意思。', 'Wǒ hái méiyǒu lǐnghuì zuòzhě de yìsi.', 'I have not yet grasped what the author means.'],
   ['他很快就领会了老师的意图。', 'Tā hěn kuài jiù lǐnghuì le lǎoshī de yìtú.', 'He quickly grasped the teacher’s intention.'],
   ['读第二遍时，我才领会了这句话的含义。', 'Dú dì èr biàn shí, wǒ cái lǐnghuì le zhè jù huà de hányì.', 'Only on the second reading did I grasp the meaning of this sentence.'],
  ], ['領會']),
 word('lingwu', '领悟', 'lǐngwù', 'to gain insight; to come to a deeper understanding',
  'Often suggests insight reached through thought or experience. It can be gradual or sudden. 悟 is associated with realization and insight.', [
   ['我慢慢领悟了其中的道理。', 'Wǒ mànmàn lǐngwù le qízhōng de dàolǐ.', 'I gradually grasped the underlying lesson.'],
   ['直到自己做了老师，我才领悟到教学的难处。', 'Zhídào zìjǐ zuò le lǎoshī, wǒ cái lǐngwù dào jiàoxué de nánchu.', 'Only when I became a teacher did I appreciate the difficulties of teaching.'],
   ['听了这个例子，她突然领悟了。', 'Tīng le zhège lìzi, tā tūrán lǐngwù le.', 'After hearing this example, she suddenly understood.'],
  ], ['領悟']),
 word('tihui', '体会', 'tǐhuì', 'to experience and appreciate; understanding gained through experience',
  'Emphasizes personally feeling or experiencing something. Compare 理解 for grasping a meaning or perspective, and 体谅 for being considerate of another person’s difficulties.', [
   ['现在我能体会你的感受了。', 'Xiànzài wǒ néng tǐhuì nǐ de gǎnshòu le.', 'Now I can appreciate how you feel.'],
   ['住在国外以后，我才体会到学语言的重要性。', 'Zhù zài guówài yǐhòu, wǒ cái tǐhuì dào xué yǔyán de zhòngyàoxìng.', 'Only after living abroad did I appreciate the importance of learning languages.'],
   ['这次经历让我有了新的体会。', 'Zhè cì jīnglì ràng wǒ yǒu le xīn de tǐhuì.', 'This experience gave me a new understanding.'],
  ], ['體會']),
 word('yihui', '意会', 'yìhuì', 'to understand intuitively or implicitly',
  'Understanding something without a fully explicit verbal explanation. Common in 只可意会，不可言传: something can be grasped intuitively but is hard to put into words.', [
   ['这种感觉很难解释，只能意会。', 'Zhè zhǒng gǎnjué hěn nán jiěshì, zhǐ néng yìhuì.', 'This feeling is hard to explain; it can only be grasped intuitively.'],
   ['有些意思需要读者自己意会。', 'Yǒuxiē yìsi xūyào dúzhě zìjǐ yìhuì.', 'Some meanings must be inferred by the reader.'],
   ['这句话背后的意思，你可以慢慢意会。', 'Zhè jù huà bèihòu de yìsi, nǐ kěyǐ mànmàn yìhuì.', 'You can gradually grasp the meaning behind this sentence.'],
  ], ['意會']),
 word('huiyi', '会意', 'huìyì', 'to catch an implied meaning; to understand an unspoken message',
  'Often appears in 会意地一笑, “give a knowing smile.” It also names a category of Chinese character formation; here the focus is catching someone’s meaning. Compare 意会, understanding intuitively.', [
   ['他看了我一眼，我会意地点了点头。', 'Tā kàn le wǒ yì yǎn, wǒ huìyì de diǎn le diǎn tóu.', 'He glanced at me, and I nodded in understanding.'],
   ['她没有解释，只是会意地笑了笑。', 'Tā méiyǒu jiěshì, zhǐshì huìyì de xiào le xiào.', 'She did not explain; she just gave a knowing smile.'],
   ['听到这句话，大家都露出了会意的笑容。', 'Tīng dào zhè jù huà, dàjiā dōu lùchū le huìyì de xiàoróng.', 'On hearing this, everyone gave a knowing smile.'],
  ], ['會意']),
 word('tiliang', '体谅', 'tǐliàng', 'to be understanding and considerate of someone’s difficulties',
  'Adds consideration or tolerance to understanding. 理解 can mean simply seeing someone’s reasons; 体谅 suggests making allowances for their situation. 谅解 more often includes forgiveness.', [
   ['请体谅他的难处。', 'Qǐng tǐliàng tā de nánchu.', 'Please be understanding about his difficulties.'],
   ['她最近很忙，我们应该体谅她。', 'Tā zuìjìn hěn máng, wǒmen yīnggāi tǐliàng tā.', 'She has been very busy lately; we should be considerate.'],
   ['谢谢你一直体谅我。', 'Xièxie nǐ yìzhí tǐliàng wǒ.', 'Thank you for always being understanding toward me.'],
  ], ['體諒']),
 word('liangjie', '谅解', 'liàngjiě', 'to understand and make allowances; to forgive in light of the circumstances',
  'Often used when asking for understanding after causing trouble or offense. 理解 does not itself imply forgiveness. 请谅解 is common in polite notices and apologies.', [
   ['给你添麻烦了，希望你能谅解。', 'Gěi nǐ tiān máfan le, xīwàng nǐ néng liàngjiě.', 'I have caused you trouble. I hope you can understand and forgive me.'],
   ['了解事情的经过以后，她终于谅解了他。', 'Liǎojiě shìqing de jīngguò yǐhòu, tā zhōngyú liàngjiě le tā.', 'After learning what had happened, she finally forgave him.'],
   ['如有不便，敬请谅解。', 'Rú yǒu búbiàn, jìng qǐng liàngjiě.', 'Please accept our apologies for any inconvenience.'],
  ], ['諒解']),
 word('shuxi', '熟悉', 'shúxī', 'to be familiar with through experience or exposure',
  'Use for people, places, procedures, or material you know well through contact. 熟悉 does not necessarily imply mastery. 精通 suggests high proficiency; 掌握 suggests command of something you can use.', [
   ['我已经很熟悉这里的环境了。', 'Wǒ yǐjīng hěn shúxī zhèlǐ de huánjìng le.', 'I am already very familiar with the surroundings here.'],
   ['你熟悉这个软件吗？', 'Nǐ shúxī zhège ruǎnjiàn ma?', 'Are you familiar with this software?'],
   ['这个声音听起来很熟悉。', 'Zhège shēngyīn tīng qǐlái hěn shúxī.', 'This voice sounds very familiar.'],
  ]),
 word('zhangwo', '掌握', 'zhǎngwò', 'to master; to have command of; to have information in hand',
  'Often means understanding something well enough to use it. Common with 方法, 技能, and 知识. It can also mean having reliable information about a situation.', [
   ['学生需要掌握这个方法。', 'Xuésheng xūyào zhǎngwò zhège fāngfǎ.', 'Students need to master this method.'],
   ['听懂了不等于掌握了。', 'Tīngdǒng le bù děngyú zhǎngwò le.', 'Understanding an explanation does not mean you have mastered it.'],
   ['我们还没有掌握全部情况。', 'Wǒmen hái méiyǒu zhǎngwò quánbù qíngkuàng.', 'We do not yet have all the facts.'],
  ]),
 word('jingtong', '精通', 'jīngtōng', 'to be highly proficient in; to have expert command of',
  'Stronger than being familiar with a subject. Often used for languages, technical fields, or professional skills. 精通法语 implies a high level of proficiency.', [
   ['她精通法语和中文。', 'Tā jīngtōng Fǎyǔ hé Zhōngwén.', 'She has an excellent command of French and Chinese.'],
   ['他精通概率论。', 'Tā jīngtōng gàilǜlùn.', 'He has expert knowledge of probability theory.'],
   ['熟悉一个软件并不代表精通它。', 'Shúxī yí ge ruǎnjiàn bìng bù dàibiǎo jīngtōng tā.', 'Being familiar with a program does not mean you have mastered it.'],
  ]),
 word('tongxiao', '通晓', 'tōngxiǎo', 'to have thorough knowledge of; to be well versed in',
  'Fairly formal, often describing broad or thorough knowledge of languages, history, or principles. It overlaps with 精通, which often emphasizes expert proficiency.', [
   ['他通晓中国历史。', 'Tā tōngxiǎo Zhōngguó lìshǐ.', 'He is well versed in Chinese history.'],
   ['她通晓多种语言。', 'Tā tōngxiǎo duō zhǒng yǔyán.', 'She has a thorough command of several languages.'],
   ['这位学者通晓古代文化。', 'Zhè wèi xuézhě tōngxiǎo gǔdài wénhuà.', 'This scholar has extensive knowledge of ancient culture.'],
  ], ['通曉']),
 word('mingliao', '明了', 'míngliǎo', 'to understand clearly; clear and intelligible',
  'More written or formal than 明白 when used as a verb. Also an adjective, especially in 简单明了, “simple and clear.” Read 了 as liǎo here.', [
   ['读完说明以后，我已明了其中的原因。', 'Dú wán shuōmíng yǐhòu, wǒ yǐ míngliǎo qízhōng de yuányīn.', 'After reading the explanation, I understood the reason.'],
   ['这个解释简单明了。', 'Zhège jiěshì jiǎndān míngliǎo.', 'This explanation is simple and clear.'],
   ['他的意思很明了。', 'Tā de yìsi hěn míngliǎo.', 'His meaning is quite clear.'],
  ], ['明瞭']),
 word('yishidao', '意识到', 'yìshí dào', 'to realize; to become aware of',
  'Focuses on becoming aware of a fact or issue. Often followed by a whole clause. 理解 emphasizes making sense of something after or while becoming aware of it. 意识 by itself can also mean awareness or consciousness.', [
   ['我突然意识到自己走错路了。', 'Wǒ tūrán yìshí dào zìjǐ zǒucuò lù le.', 'I suddenly realized that I had gone the wrong way.'],
   ['他没有意识到这个问题有多严重。', 'Tā méiyǒu yìshí dào zhège wèntí yǒu duō yánzhòng.', 'He did not realize how serious this problem was.'],
   ['我们逐渐意识到时间不够了。', 'Wǒmen zhújiàn yìshí dào shíjiān bú gòu le.', 'We gradually realized that we were running out of time.'],
  ], ['意識到']),
 word('kantou', '看透', 'kàntòu', 'to see through; to understand the underlying nature thoroughly',
  'Often used for understanding a person’s character, motives, or a situation beneath appearances. 看穿 often emphasizes uncovering a disguise, lie, or trick.', [
   ['我终于看透了他的想法。', 'Wǒ zhōngyú kàntòu le tā de xiǎngfǎ.', 'I finally saw what he was really thinking.'],
   ['她好像能看透我的心思。', 'Tā hǎoxiàng néng kàntòu wǒ de xīnsi.', 'She seems able to read my mind.'],
   ['经历了这些事，他把很多事情看透了。', 'Jīnglì le zhèxiē shì, tā bǎ hěn duō shìqing kàntòu le.', 'After these experiences, he came to see many things for what they were.'],
  ]),
 word('kanchuan', '看穿', 'kànchuān', 'to see through; to detect what is concealed',
  'Common with lies, tricks, disguises, and someone’s hidden intentions. It suggests recognizing the reality underneath a misleading appearance.', [
   ['她一眼就看穿了他的谎言。', 'Tā yì yǎn jiù kànchuān le tā de huǎngyán.', 'She saw through his lie immediately.'],
   ['你的计划已经被他看穿了。', 'Nǐ de jìhuà yǐjīng bèi tā kànchuān le.', 'He has already seen through your plan.'],
   ['我没有看穿这个骗局。', 'Wǒ méiyǒu kànchuān zhège piànjú.', 'I failed to see through this scam.'],
  ]),
 word('lihui', '理会', 'lǐhuì', 'to pay attention to; to heed; also to understand or grasp',
  'The everyday sense is often attention, especially in negatives: 别理会他 = do not pay attention to him. Dictionaries also list understanding or grasping a meaning; use 理解 or 明白 for the ordinary “I understand.”', [
   ['别理会那些无聊的评论。', 'Bié lǐhuì nàxiē wúliáo de pínglùn.', 'Do not pay attention to those pointless comments.'],
   ['他没有理会我的建议。', 'Tā méiyǒu lǐhuì wǒ de jiànyì.', 'He paid no attention to my advice.'],
   ['我跟他说话，他却不理会我。', 'Wǒ gēn tā shuōhuà, tā què bù lǐhuì wǒ.', 'I spoke to him, but he ignored me.'],
  ], ['理會']),
 word('jieshi', '解释', 'jiěshì', 'to explain; an explanation',
  'The general default for explaining meaning, reasons, or how something makes sense. 说明 often sets out information; 讲解 often walks someone through learning material. 解释 does not itself guarantee that the listener understood.', [
   ['你能给我解释一下吗？', 'Nǐ néng gěi wǒ jiěshì yíxià ma?', 'Could you explain it to me?'],
   ['你能解释一下这两个词的区别吗？', 'Nǐ néng jiěshì yíxià zhè liǎng ge cí de qūbié ma?', 'Could you explain the difference between these two words?'],
   ['我解释了，但没讲清楚。', 'Wǒ jiěshì le, dàn méi jiǎng qīngchu.', 'I gave an explanation, but I did not make it clear.'],
   ['他没有解释为什么迟到。', 'Tā méiyǒu jiěshì wèishénme chídào.', 'He did not explain why he was late.'],
  ], ['解釋']),
 word('shuoming', '说明', 'shuōmíng', 'to explain or set out information; to show or indicate; instructions',
  'Often presents facts, details, or instructions. It can also mean that evidence shows something. 使用说明 = instructions for use. 说明白 is a different combination: 说 + 明白, “say it clearly.” 说明 and 解释 overlap.', [
   ['请说明一下具体情况。', 'Qǐng shuōmíng yíxià jùtǐ qíngkuàng.', 'Please explain the specific circumstances.'],
   ['这说明他已经知道了。', 'Zhè shuōmíng tā yǐjīng zhīdao le.', 'This shows that he already knows.'],
   ['使用之前，请先看说明。', 'Shǐyòng zhīqián, qǐng xiān kàn shuōmíng.', 'Please read the instructions before using it.'],
   ['请把你的意思说明白。', 'Qǐng bǎ nǐ de yìsi shuō míngbai.', 'Please make your meaning clear.'],
  ], ['說明']),
 word('jiangjie', '讲解', 'jiǎngjiě', 'to explain by walking someone through material',
  'Common for teaching, demonstrations, and guided explanations. A teacher 讲解s a problem or method. It overlaps with 解释, with more emphasis on explaining the material to an audience.', [
   ['老师给我们讲解了这个公式。', 'Lǎoshī gěi wǒmen jiǎngjiě le zhège gōngshì.', 'The teacher explained this formula to us.'],
   ['你能再讲解一下这道题吗？', 'Nǐ néng zài jiǎngjiě yíxià zhè dào tí ma?', 'Could you walk through this problem again?'],
   ['导游正在讲解这座建筑的历史。', 'Dǎoyóu zhèngzài jiǎngjiě zhè zuò jiànzhù de lìshǐ.', 'The guide is explaining the history of this building.'],
  ], ['講解']),
 word('jieshuo', '解说', 'jiěshuō', 'to explain through narration; to provide commentary',
  'Often accompanies what an audience is watching: sports, films, exhibitions, or videos. 解说员 = commentator. 讲解 more often emphasizes teaching or systematically walking through material.', [
   ['他正在解说这场比赛。', 'Tā zhèngzài jiěshuō zhè chǎng bǐsài.', 'He is commentating on this match.'],
   ['这个视频有中文解说。', 'Zhège shìpín yǒu Zhōngwén jiěshuō.', 'This video has Chinese narration.'],
   ['听了解说以后，我更了解这幅画了。', 'Tīng le jiěshuō yǐhòu, wǒ gèng liǎojiě zhè fú huà le.', 'After listening to the commentary, I understood more about this painting.'],
  ], ['解說']),
 word('chanshu', '阐述', 'chǎnshù', 'to expound; to set out ideas or a position in detail',
  'Formal. Common in essays, presentations, and academic discussion. 阐述 emphasizes developing and presenting the ideas; 阐明 emphasizes making a point clear; 阐释 emphasizes explaining meaning in detail. They overlap.', [
   ['他详细阐述了自己的观点。', 'Tā xiángxì chǎnshù le zìjǐ de guāndiǎn.', 'He set out his views in detail.'],
   ['这篇文章阐述了研究的主要思路。', 'Zhè piān wénzhāng chǎnshù le yánjiū de zhǔyào sīlù.', 'This article sets out the main approach of the research.'],
   ['请用一个例子阐述你的想法。', 'Qǐng yòng yí ge lìzi chǎnshù nǐ de xiǎngfǎ.', 'Please develop your idea using an example.'],
  ], ['闡述']),
 word('chanming', '阐明', 'chǎnmíng', 'to clarify or make a principle, position, or meaning clear',
  'Formal. Common with 立场, 观点, and 道理. Compare 阐述, which emphasizes laying out ideas in detail, and 澄清, which often clears up a misunderstanding or false impression.', [
   ['她清楚地阐明了自己的立场。', 'Tā qīngchu de chǎnmíng le zìjǐ de lìchǎng.', 'She clearly explained her position.'],
   ['这个例子阐明了一个重要的道理。', 'Zhège lìzi chǎnmíng le yí ge zhòngyào de dàolǐ.', 'This example clarifies an important principle.'],
   ['作者在开头阐明了文章的目的。', 'Zuòzhě zài kāitóu chǎnmíng le wénzhāng de mùdì.', 'The author makes the purpose of the article clear at the beginning.'],
  ], ['闡明']),
 word('chanshi', '阐释', 'chǎnshì', 'to elucidate; to explain or interpret in detail',
  'Formal, often used for theories, texts, meanings, or ideas. Close to 解释 with a more scholarly or detailed emphasis. 阐述 focuses on exposition; 诠释 often emphasizes an interpretation.', [
   ['老师用简单的语言阐释了这个理论。', 'Lǎoshī yòng jiǎndān de yǔyán chǎnshì le zhège lǐlùn.', 'The teacher explained this theory in simple language.'],
   ['这本书阐释了这些概念之间的关系。', 'Zhè běn shū chǎnshì le zhèxiē gàiniàn zhījiān de guānxi.', 'This book elucidates the relationships between these concepts.'],
   ['他对这句话作了详细的阐释。', 'Tā duì zhè jù huà zuò le xiángxì de chǎnshì.', 'He gave a detailed interpretation of this sentence.'],
  ], ['闡釋']),
 word('quanshi', '诠释', 'quánshì', 'to interpret or explain meaning; an interpretation',
  'Often used for literature, ideas, music, and artistic performance. It can describe how someone expresses their understanding of a work, not only a verbal explanation. Compare 解读, interpreting significance or implications.', [
   ['我喜欢她对这首诗的诠释。', 'Wǒ xǐhuan tā duì zhè shǒu shī de quánshì.', 'I like her interpretation of this poem.'],
   ['不同的演员会用不同的方式诠释这个角色。', 'Bùtóng de yǎnyuán huì yòng bùtóng de fāngshì quánshì zhège juésè.', 'Different actors interpret this role in different ways.'],
   ['这次演奏给了这首曲子新的诠释。', 'Zhè cì yǎnzòu gěi le zhè shǒu qǔzi xīn de quánshì.', 'This performance offered a new interpretation of the piece.'],
  ], ['詮釋']),
 word('jiedu', '解读', 'jiědú', 'to interpret what something means or implies',
  'Used for texts, data, policies, events, and other material whose significance needs interpretation. 分析 examines parts or causes; 解读 explains how to understand what the material means.', [
   ['我们应该怎样解读这些数据？', 'Wǒmen yīnggāi zěnyàng jiědú zhèxiē shùjù?', 'How should we interpret these data?'],
   ['这篇文章解读了新的政策。', 'Zhè piān wénzhāng jiědú le xīn de zhèngcè.', 'This article interprets the new policy.'],
   ['同一句话可以有不同的解读。', 'Tóng yí jù huà kěyǐ yǒu bùtóng de jiědú.', 'The same sentence can have different interpretations.'],
  ], ['解讀']),
 word('chengqing', '澄清', 'chéngqīng', 'to clarify; to clear up confusion or a mistaken claim',
  'Use for clearing up misunderstandings, rumors, or confusion about facts. This abstract meaning is chéngqīng. The characters also have a dèngqīng reading concerning letting liquid settle.', [
   ['我想澄清一个误会。', 'Wǒ xiǎng chéngqīng yí ge wùhuì.', 'I would like to clear up a misunderstanding.'],
   ['他发表声明，澄清了事实。', 'Tā fābiǎo shēngmíng, chéngqīng le shìshí.', 'He issued a statement clarifying the facts.'],
   ['在讨论之前，我们先澄清几个概念。', 'Zài tǎolùn zhīqián, wǒmen xiān chéngqīng jǐ ge gàiniàn.', 'Before discussing this, let us clarify a few concepts.'],
  ]),
 word('jiaodai', '交代', 'jiāodài', 'to give an account; to communicate necessary details or instructions',
  'Can concern explaining what happened, handing over work, or telling someone what to do. In questioning or accusations it may sound like demanding an account; elsewhere it is neutral. 交待 is an alternative spelling in some of these uses.', [
   ['请把事情的经过交代清楚。', 'Qǐng bǎ shìqing de jīngguò jiāodài qīngchu.', 'Please give a clear account of what happened.'],
   ['走之前，我把工作交代给了同事。', 'Zǒu zhīqián, wǒ bǎ gōngzuò jiāodài gěi le tóngshì.', 'Before leaving, I handed over the work and explained it to a colleague.'],
   ['老师交代我们明天带课本。', 'Lǎoshī jiāodài wǒmen míngtiān dài kèběn.', 'The teacher told us to bring our textbooks tomorrow.'],
  ], ['交待']),
 word('bianjie', '辩解', 'biànjiě', 'to explain in one’s defense; to defend or justify oneself',
  'Responds to criticism or accusation. Sometimes carries the suggestion of making excuses, depending on the context. 解释 is more neutral.', [
   ['他一直在为自己辩解。', 'Tā yìzhí zài wèi zìjǐ biànjiě.', 'He kept defending himself.'],
   ['我不是在辩解，只是想解释原因。', 'Wǒ bú shì zài biànjiě, zhǐshì xiǎng jiěshì yuányīn.', 'I am not making excuses; I just want to explain the reason.'],
   ['她没有辩解，而是承认了错误。', 'Tā méiyǒu biànjiě, ér shì chéngrèn le cuòwù.', 'She did not defend herself; she admitted the mistake.'],
  ], ['辯解']),
 word('zhushi', '注释', 'zhùshì', 'to annotate or gloss; explanatory notes',
  'Often explains words, references, or passages in a text. It can be a verb or a noun. 注解 is very close in meaning. 注释 is also the ordinary word for a comment in computer code.', [
   ['这本书的注释很详细。', 'Zhè běn shū de zhùshì hěn xiángxì.', 'The notes in this book are very detailed.'],
   ['请给这些生词加上注释。', 'Qǐng gěi zhèxiē shēngcí jiāshàng zhùshì.', 'Please add explanatory notes for these new words.'],
   ['我在代码里写了几行注释。', 'Wǒ zài dàimǎ lǐ xiě le jǐ háng zhùshì.', 'I wrote a few lines of comments in the code.'],
  ], ['註釋', '注釋']),
 word('zhujie', '注解', 'zhùjiě', 'to explain a text through annotations; an explanatory note',
  'Close to 注释, especially for textual explanations of words, sentences, or older works. Both can name the explanatory notes themselves.', [
   ['我需要一本带注解的诗集。', 'Wǒ xūyào yì běn dài zhùjiě de shījí.', 'I need a poetry collection with explanatory notes.'],
   ['这个注解帮助我理解了原文。', 'Zhège zhùjiě bāngzhù wǒ lǐjiě le yuánwén.', 'This annotation helped me understand the original text.'],
   ['他给这段古文作了详细的注解。', 'Tā gěi zhè duàn gǔwén zuò le xiángxì de zhùjiě.', 'He supplied detailed annotations for this classical passage.'],
  ], ['註解']),
 word('gaosu', '告诉', 'gàosu', 'to tell someone information',
  'Usually 告诉 + person + information. Telling someone an answer does not necessarily explain the reasoning. Compare 给某人解释, explaining something to someone.', [
   ['请告诉我你的想法。', 'Qǐng gàosu wǒ nǐ de xiǎngfǎ.', 'Please tell me what you think.'],
   ['他告诉我答案，却没有解释原因。', 'Tā gàosu wǒ dá’àn, què méiyǒu jiěshì yuányīn.', 'He told me the answer but did not explain the reason.'],
   ['你能告诉我怎么去地铁站吗？', 'Nǐ néng gàosu wǒ zěnme qù dìtiězhàn ma?', 'Could you tell me how to get to the metro station?'],
  ], ['告訴']),
 word('jieshao', '介绍', 'jièshào', 'to introduce; to give an overview or background',
  'Use for introducing people or presenting basic information about a place, project, or topic. 解释 focuses more on making a meaning or reason understandable.', [
   ['我来介绍一下这个项目。', 'Wǒ lái jièshào yíxià zhège xiàngmù.', 'Let me give a brief introduction to this project.'],
   ['请简单介绍一下你自己。', 'Qǐng jiǎndān jièshào yíxià nǐ zìjǐ.', 'Please introduce yourself briefly.'],
   ['朋友给我介绍了一位中文老师。', 'Péngyou gěi wǒ jièshào le yí wèi Zhōngwén lǎoshī.', 'A friend introduced me to a Chinese teacher.'],
  ], ['介紹']),
 word('miaoshu', '描述', 'miáoshù', 'to describe what something is like',
  'Focuses on describing appearance, characteristics, an experience, or a situation. It does not by itself imply explaining why something happened. Compare 分析 for examining causes.', [
   ['你能描述一下当时的情况吗？', 'Nǐ néng miáoshù yíxià dāngshí de qíngkuàng ma?', 'Could you describe the situation at the time?'],
   ['这种感觉很难用语言描述。', 'Zhè zhǒng gǎnjué hěn nán yòng yǔyán miáoshù.', 'This feeling is hard to describe in words.'],
   ['他详细描述了那个地方的样子。', 'Tā xiángxì miáoshù le nàge dìfang de yàngzi.', 'He described in detail what that place looked like.'],
  ]),
 word('jiangshu', '讲述', 'jiǎngshù', 'to narrate; to recount events or experiences',
  'Common with 故事 and 经历. 讲述 gives an account or narrative; 讲解 walks someone through an explanation or learning material.', [
   ['她讲述了自己在上海的生活。', 'Tā jiǎngshù le zìjǐ zài Shànghǎi de shēnghuó.', 'She talked about her life in Shanghai.'],
   ['这部电影讲述了一个家庭的故事。', 'Zhè bù diànyǐng jiǎngshù le yí ge jiātíng de gùshi.', 'This film tells the story of a family.'],
   ['他向学生讲述了自己的研究经历。', 'Tā xiàng xuésheng jiǎngshù le zìjǐ de yánjiū jīnglì.', 'He told the students about his research experiences.'],
  ], ['講述']),
 word('chenshu', '陈述', 'chénshù', 'to state or present facts or a position; a statement',
  'Usually formal and relatively factual. Common with 事实, 理由, and 观点. 阐述 places more emphasis on developing the ideas in detail.', [
   ['请客观地陈述事实。', 'Qǐng kèguān de chénshù shìshí.', 'Please state the facts objectively.'],
   ['她清楚地陈述了自己的理由。', 'Tā qīngchu de chénshù le zìjǐ de lǐyóu.', 'She clearly stated her reasons.'],
   ['我们先听听双方的陈述。', 'Wǒmen xiān tīngting shuāngfāng de chénshù.', 'Let us first hear what both sides have to say.'],
  ], ['陳述']),
 word('jieda', '解答', 'jiědá', 'to answer or resolve a question, often with an explanation',
  'Common for questions, problems, and doubts. 回答 is the broader everyday “answer”; 解答 often suggests providing a solution or enough explanation to resolve the question.', [
   ['老师耐心地解答了我的问题。', 'Lǎoshī nàixīn de jiědá le wǒ de wèntí.', 'The teacher patiently answered my question.'],
   ['这本书有每道题的详细解答。', 'Zhè běn shū yǒu měi dào tí de xiángxì jiědá.', 'This book has detailed solutions to every problem.'],
   ['讲座结束后，他会解答大家的疑问。', 'Jiǎngzuò jiéshù hòu, tā huì jiědá dàjiā de yíwèn.', 'After the talk, he will answer everyone’s questions.'],
  ]),
 word('fenxi', '分析', 'fēnxī', 'to analyze; analysis',
  'Examines parts, relationships, evidence, or causes. 分析数据 = analyze data; 解读数据 = interpret what the data mean. An analysis may provide the basis for an explanation.', [
   ['我们先分析一下失败的原因。', 'Wǒmen xiān fēnxī yíxià shībài de yuányīn.', 'Let us first analyze the reasons for the failure.'],
   ['学生正在分析这些数据。', 'Xuésheng zhèngzài fēnxī zhèxiē shùjù.', 'The student is analyzing these data.'],
   ['你的分析很有道理。', 'Nǐ de fēnxī hěn yǒu dàolǐ.', 'Your analysis makes a lot of sense.'],
  ]),
];
