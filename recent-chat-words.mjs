// Recent Chinese discussions, including the 3 December homework and 主要.
// Transparent combinations appear in examples rather than as separate cards.
export const RECENT_CHAT_PACK_ID='recent-chats-20261206';
const word=(id,hanzi,pinyin,english,usage,examples,variants=[])=>{
 const [first,...more]=examples;
 return {id:'recent-20261206-'+id,kind:'word',hanzi,pinyin,english,variants,examples,
  example:first[0],exampleEnglish:first[2],
  note:usage+'\n\nExample pronunciation: '+first[1]+'\n\nMore examples:\n'+more.map(e=>e.join('\n')).join('\n\n')};
};
export const RECENT_CHAT_WORDS=[
 word('yuanlai','原来','yuánlái','it turns out; originally; original',
  '原来 introduces a newly understood fact or explanation: “Oh, so…” It can also describe the former situation (原来住在…) or modify a noun (原来的计划). Unlike 发现, it is not the verb “discover”; unlike 以为, it does not state a mistaken assumption.',[
   ['原来你也住在上海！','Yuánlái nǐ yě zhù zài Shànghǎi!','Oh, you live in Shanghai too!'],
   ['我原来住在布达佩斯。','Wǒ yuánlái zhù zài Bùdápèisī.','I used to live in Budapest.'],
   ['我们还是按原来的计划走吧。','Wǒmen háishi àn yuánlái de jìhuà zǒu ba.','Let’s stick to the original plan.'],
  ],['原來']),
 word('faxian','发现','fāxiàn','to discover; to notice; to find out',
  'A verb describing finding out a fact: 发现 + noun or clause. 我发现… states the act of noticing; 原来… presents what has just become clear. 意识到 often emphasizes awareness of a problem or implication; the uses overlap.',[
   ['我发现自己忘带钥匙了。','Wǒ fāxiàn zìjǐ wàng dài yàoshi le.','I realized I had forgotten my keys.'],
   ['我发现这个方法很有用。','Wǒ fāxiàn zhège fāngfǎ hěn yǒuyòng.','I found this method very useful.'],
   ['我以前以为他是老师，后来发现他是学生。','Wǒ yǐqián yǐwéi tā shì lǎoshī, hòulái fāxiàn tā shì xuésheng.','I used to think he was a teacher; later I found out he was a student.'],
  ],['發現']),
 word('yiwei','以为','yǐwéi','to think; to assume, often mistakenly',
  'Presents a belief or assumption, often one later shown wrong. The mistake is common, not an absolute requirement. 觉得 gives an opinion or impression; 发现 describes finding out; 原来 presents a realization. 以为 itself is not a past-tense marker.',[
   ['我以为你已经走了。','Wǒ yǐwéi nǐ yǐjīng zǒu le.','I thought you had already left.'],
   ['别以为这件事很容易。','Bié yǐwéi zhè jiàn shì hěn róngyì.','Don’t assume this is easy.'],
   ['我以为今天不开门，原来照常营业！','Wǒ yǐwéi jīntiān bù kāimén, yuánlái zhàocháng yíngyè!','I thought it was closed today; it turns out it is open as usual!'],
  ],['以為']),
 word('zhuyao','主要','zhǔyào','main; principal; mainly',
  '主要原因: adjectival “main reason.” 我主要在家工作 / 主要是…: adverbial “mainly.” In 主要是缺少练习的机会, an understood subject such as 问题 or 原因 may be omitted. That does not make 主要 a noun. Dictionaries listing it as an adjective do not restrict it to modifying nouns.',[
   ['主要原因是缺少练习的机会。','Zhǔyào yuányīn shì quēshǎo liànxí de jīhuì.','The main reason is a lack of opportunities to practice.'],
   ['我主要在家工作。','Wǒ zhǔyào zài jiā gōngzuò.','I mainly work at home.'],
   ['这主要是时间的问题。','Zhè zhǔyào shì shíjiān de wèntí.','This is mainly a matter of time.'],
  ]),
 word('zhichi','支持','zhīchí','to support; support',
  'Support a person, proposal, or action: 支持某人 / 支持这个决定. It can also be a noun, as in 谢谢你的支持. Contrast 反对.',[
   ['我支持你的决定。','Wǒ zhīchí nǐ de juédìng.','I support your decision.'],
   ['你支持还是反对这个计划？','Nǐ zhīchí háishi fǎnduì zhège jìhuà?','Do you support or oppose this plan?'],
   ['谢谢你的支持。','Xièxie nǐ de zhīchí.','Thank you for your support.'],
  ]),
 word('fandui','反对','fǎnduì','to oppose; to object to',
  'Takes the opposed person, proposal, or action directly. 不同意 is disagreement; 反对 can suggest a more active objection. 反对使用… = oppose using…',[
   ['我不反对使用新技术。','Wǒ bù fǎnduì shǐyòng xīn jìshù.','I don’t object to using new technology.'],
   ['他反对这个安排。','Tā fǎnduì zhège ānpái.','He objects to this arrangement.'],
   ['你为什么反对？','Nǐ wèishénme fǎnduì?','Why do you object?'],
  ],['反對']),
 word('fuza','复杂','fùzá','complex; complicated',
  'Describes something with many interacting parts or issues. 困难 emphasizes difficulty; a complex problem may also be difficult, but the words are not identical.',[
   ['一开始，我们可能会遇到复杂的问题。','Yì kāishǐ, wǒmen kěnéng huì yùdào fùzá de wèntí.','At first, we may encounter complicated problems.'],
   ['情况比我想的复杂。','Qíngkuàng bǐ wǒ xiǎng de fùzá.','The situation is more complicated than I thought.'],
   ['别把事情想得太复杂。','Bié bǎ shìqing xiǎng de tài fùzá.','Don’t overcomplicate things in your mind.'],
  ],['複雜']),
 word('fanying','反应','fǎnyìng','reaction; to react; to respond',
  'A response to an event, words, or a stimulus: 对…的反应. 反应过来 = mentally catch on. Distinguish 反映 fǎnyìng, “reflect/report”; they sound the same.',[
   ['他听到这个消息有什么反应？','Tā tīngdào zhège xiāoxi yǒu shénme fǎnyìng?','How did he react to the news?'],
   ['我过了一会儿才反应过来。','Wǒ guò le yíhuìr cái fǎnyìng guòlái.','It took me a moment to catch on.'],
   ['大家对新规定的反应不一样。','Dàjiā duì xīn guīdìng de fǎnyìng bù yíyàng.','People have different reactions to the new rule.'],
  ],['反應']),
 word('wangji','忘记','wàngjì','to forget',
  '忘记 + a fact or an action. 忘记带… means forget to bring…; 忘带 is a common shorter form. Distinguish not remembering a past action from forgetting to do it through context.',[
   ['我忘记他的名字了。','Wǒ wàngjì tā de míngzi le.','I have forgotten his name.'],
   ['别忘记带钥匙。','Bié wàngjì dài yàoshi.','Don’t forget to bring your keys.'],
   ['我忘了给你回消息。','Wǒ wàng le gěi nǐ huí xiāoxi.','I forgot to reply to your message.'],
  ],['忘記']),
 word('fanfu','反复','fǎnfù','repeatedly; over and over; a recurrence',
  'Emphasizes repeating an action, examination, or change, rather than ordinary frequency like 经常. 反复证明 = repeatedly demonstrate. 病情反复 describes a condition recurring or fluctuating.',[
   ['事实反复证明，这个方法有效。','Shìshí fǎnfù zhèngmíng, zhège fāngfǎ yǒuxiào.','The facts repeatedly show that this method works.'],
   ['这个句子我反复读了好几遍。','Zhège jùzi wǒ fǎnfù dú le hǎo jǐ biàn.','I read this sentence over and over.'],
   ['这个问题需要反复考虑。','Zhège wèntí xūyào fǎnfù kǎolǜ.','This question needs to be considered carefully, more than once.'],
  ],['反覆','反復']),
 word('cuowu','错误','cuòwù','mistake; error; wrong; incorrect',
  'A noun in 犯错误 / 纠正错误 and an adjective in 错误的判断. 犯错误 is the usual collocation for making a mistake; 做错误 is not.',[
   ['人工智能也会犯错误。','Réngōng zhìnéng yě huì fàn cuòwù.','AI can make mistakes too.'],
   ['我发现了一个错误。','Wǒ fāxiàn le yí ge cuòwù.','I found an error.'],
   ['这个判断是错误的。','Zhège pànduàn shì cuòwù de.','This judgment is wrong.'],
  ],['錯誤']),
 word('queshao','缺少','quēshǎo','to lack; to be short of',
  '缺少 + something needed: 缺少时间、经验、机会. 少 emphasizes a small amount; 缺少 emphasizes insufficiency or absence. 缺乏 is a more formal alternative in many abstract contexts.',[
   ['我缺少练习中文的机会。','Wǒ quēshǎo liànxí Zhōngwén de jīhuì.','I lack opportunities to practice Chinese.'],
   ['我们现在缺少经验。','Wǒmen xiànzài quēshǎo jīngyàn.','We lack experience at the moment.'],
   ['这篇文章不缺少想法。','Zhè piān wénzhāng bù quēshǎo xiǎngfǎ.','This article is not short of ideas.'],
  ]),
 word('shuru','输入','shūrù','to input; to enter data; input',
  'Enter text, numbers, or information into a device/system. 输入问题 means type in a question. Contrast 输出, output.',[
   ['请先输入密码。','Qǐng xiān shūrù mìmǎ.','Please enter your password first.'],
   ['我把问题输入了聊天框。','Wǒ bǎ wèntí shūrù le liáotiānkuāng.','I typed the question into the chat box.'],
   ['这个号码输入错了。','Zhège hàomǎ shūrù cuò le.','This number was entered incorrectly.'],
  ],['輸入']),
 word('tichu','提出','tíchū','to put forward; to raise; to propose',
  'Introduces a question, suggestion, request, or objection: 提出问题、建议、要求. 提出 emphasizes putting it forward; 指出 identifies or draws attention to something.',[
   ['她提出了一个很好的建议。','Tā tíchū le yí ge hěn hǎo de jiànyì.','She made a very good suggestion.'],
   ['你可以直接提出自己的需求。','Nǐ kěyǐ zhíjiē tíchū zìjǐ de xūqiú.','You can state your needs directly.'],
   ['学生提出了一个有意思的问题。','Xuésheng tíchū le yí ge yǒu yìsi de wèntí.','A student raised an interesting question.'],
  ]),
 word('zhiding','制定','zhìdìng','to formulate; to draw up',
  'Used with plans, rules, policies, and standards: 制定计划 / 制定规则. 决定 means decide; 制定 is the act of developing or drawing up the plan itself.',[
   ['我们需要制定一个长期计划。','Wǒmen xūyào zhìdìng yí ge chángqī jìhuà.','We need to draw up a long-term plan.'],
   ['学校制定了新的规定。','Xuéxiào zhìdìng le xīn de guīdìng.','The school introduced new rules.'],
   ['先制定计划，再开始行动。','Xiān zhìdìng jìhuà, zài kāishǐ xíngdòng.','Make a plan first, then act.'],
  ]),
 word('huati','话题','huàtí','topic of conversation; subject of discussion',
  'A topic people discuss. 换个话题 = change the subject; 回到这个话题 = return to this topic. 题目 may instead mean an exercise, exam question, or title.',[
   ['我们换个话题吧。','Wǒmen huàn ge huàtí ba.','Let’s change the subject.'],
   ['这是一个很有意思的话题。','Zhè shì yí ge hěn yǒu yìsi de huàtí.','This is a very interesting topic.'],
   ['我们刚才谈到什么话题了？','Wǒmen gāngcái tándào shénme huàtí le?','What topic were we just discussing?'],
  ],['話題']),
 word('xuanze','选择','xuǎnzé','to choose; a choice; an option',
  'Both verb and noun. 选择做某事 = choose to do something; 没有选择 = have no choice. 选 is the common shorter verb.',[
   ['你为什么选择来上海？','Nǐ wèishénme xuǎnzé lái Shànghǎi?','Why did you choose to come to Shanghai?'],
   ['我们还有别的选择吗？','Wǒmen hái yǒu bié de xuǎnzé ma?','Do we have any other options?'],
   ['这不是一个容易的选择。','Zhè bú shì yí ge róngyì de xuǎnzé.','This is not an easy choice.'],
  ],['選擇']),
 word('biaoda','表达','biǎodá','to express; expression',
  'Express ideas, feelings, or meaning: 表达想法、感情、意思. 解释 makes something understandable; 表达 puts your meaning into words or another form.',[
   ['我不知道怎么表达这个意思。','Wǒ bù zhīdào zěnme biǎodá zhège yìsi.','I don’t know how to express this meaning.'],
   ['你可以直接表达自己的想法。','Nǐ kěyǐ zhíjiē biǎodá zìjǐ de xiǎngfǎ.','You can express your ideas directly.'],
   ['这个表达很自然。','Zhège biǎodá hěn zìrán.','This expression sounds natural.'],
  ],['表達']),
 word('zhichu','指出','zhǐchū','to point out; to identify',
  'Directs attention to a fact, error, or issue: 指出错误 / 指出… . 提出 raises a new question or proposal; 指出 identifies something for others to notice.',[
   ['有些人指出，人工智能会犯错误。','Yǒuxiē rén zhǐchū, réngōng zhìnéng huì fàn cuòwù.','Some people point out that AI can make mistakes.'],
   ['老师指出了我发音的问题。','Lǎoshī zhǐchū le wǒ fāyīn de wèntí.','The teacher pointed out the problem with my pronunciation.'],
   ['谢谢你指出这个错误。','Xièxie nǐ zhǐchū zhège cuòwù.','Thank you for pointing out this mistake.'],
  ]),
 word('xiugai','修改','xiūgǎi','to revise; to edit; to modify',
  'Change existing text, plans, code, or settings. 改正 emphasizes correcting something wrong; 修改 may simply improve or alter it.',[
   ['我修改了一下这句话。','Wǒ xiūgǎi le yíxià zhè jù huà.','I revised this sentence a little.'],
   ['这个计划还需要修改。','Zhège jìhuà hái xūyào xiūgǎi.','This plan still needs revision.'],
   ['修改以后，意思更清楚了。','Xiūgǎi yǐhòu, yìsi gèng qīngchu le.','After the revision, the meaning is clearer.'],
  ]),
 word('shiyan','试验','shìyàn','to test; to try out; a trial; an experiment',
  'Try something out to test its performance or results. 实验 also means experiment, especially a scientific experiment; the two overlap, but 试验 often emphasizes testing a method or product.',[
   ['我们正在试验一种新方法。','Wǒmen zhèngzài shìyàn yì zhǒng xīn fāngfǎ.','We are testing a new method.'],
   ['试验结果怎么样？','Shìyàn jiéguǒ zěnmeyàng?','How were the test results?'],
   ['先做一次小规模的试验。','Xiān zuò yí cì xiǎo guīmó de shìyàn.','First carry out a small-scale trial.'],
  ],['試驗']),
 word('shenzhi','甚至','shènzhì','even; to the point of',
  'Introduces a more surprising or extreme case. Often paired with 连…都…, but that pattern is not compulsory. Unlike ordinary 也, it stresses the unexpected extent.',[
   ['他忙得甚至没有时间吃饭。','Tā máng de shènzhì méiyǒu shíjiān chīfàn.','He is so busy he does not even have time to eat.'],
   ['这个问题甚至老师也答不上来。','Zhège wèntí shènzhì lǎoshī yě dá bu shànglái.','Even the teacher cannot answer this question.'],
   ['我们可以修改，甚至重写这篇文章。','Wǒmen kěyǐ xiūgǎi, shènzhì chóngxiě zhè piān wénzhāng.','We can revise, or even rewrite, this article.'],
  ]),
 word('shishi','事实','shìshí','fact; reality',
  'A fact, contrasted with a belief or opinion. 事实证明… = the facts show…; 事实上 = in fact. 实际 often describes what is actual or practical.',[
   ['这是事实，不是我的看法。','Zhè shì shìshí, bú shì wǒ de kànfǎ.','This is a fact, not my opinion.'],
   ['事实证明，他的判断是对的。','Shìshí zhèngmíng, tā de pànduàn shì duì de.','The facts show that his judgment was right.'],
   ['事实上，我以前来过这里。','Shìshí shàng, wǒ yǐqián lái guo zhèlǐ.','In fact, I have been here before.'],
  ],['事實']),
 word('zhengming','证明','zhèngmíng','to prove; to demonstrate; proof; a certificate',
  '证明 + proposition establishes that it is true; 事实证明… means events/facts demonstrate… . As a noun it can mean proof, or a document certifying something. 不等于“解释”: an explanation need not prove a claim.',[
   ['你能证明这个结论吗？','Nǐ néng zhèngmíng zhège jiélùn ma?','Can you prove this conclusion?'],
   ['事实却反复证明，他们低估了人工智能。','Shìshí què fǎnfù zhèngmíng, tāmen dīgū le réngōng zhìnéng.','Yet the facts repeatedly show that they underestimated AI.'],
   ['申请时需要工作证明。','Shēnqǐng shí xūyào gōngzuò zhèngmíng.','Proof of employment is required when applying.'],
  ],['證明']),
 word('shiyong','适用','shìyòng','to be applicable; to apply; to be suitable for use',
  'Usually 适用于 + person, situation, or domain. 适用 describes where a rule or method applies; 使用 means use, and 适合 more broadly means suit or fit.',[
   ['这个方法适用于初学者。','Zhège fāngfǎ shìyòng yú chūxuézhě.','This method is suitable for beginners.'],
   ['这条规则不适用于这里。','Zhè tiáo guīzé bú shìyòng yú zhèlǐ.','This rule does not apply here.'],
   ['这种解释在所有情况下都适用吗？','Zhè zhǒng jiěshì zài suǒyǒu qíngkuàng xià dōu shìyòng ma?','Does this explanation apply in every situation?'],
  ],['適用']),
 word('que','却','què','yet; however; nevertheless',
  'An adverb emphasizing contrast with an expectation, normally after the subject and before the predicate. 但/但是 can introduce the contrasting clause; 但…却… uses both. In 但事实却反复证明…, 却 is optional and strengthens the contrast.',[
   ['我以为很简单，做起来却很难。','Wǒ yǐwéi hěn jiǎndān, zuò qǐlái què hěn nán.','I thought it was simple, but it was hard to do.'],
   ['他很忙，却总是愿意帮忙。','Tā hěn máng, què zǒngshì yuànyì bāngmáng.','He is busy, yet always willing to help.'],
   ['大家都同意，我却有点担心。','Dàjiā dōu tóngyì, wǒ què yǒudiǎn dānxīn.','Everyone agrees, but I am a little worried.'],
  ],['卻']),
 word('digu','低估','dīgū','to underestimate',
  'Judge someone’s ability, a difficulty, an amount, or a risk as lower than it really is. Contrast 高估, overestimate. 估计 is estimate.',[
   ['别低估自己的能力。','Bié dīgū zìjǐ de nénglì.','Don’t underestimate your ability.'],
   ['我们低估了这个问题的复杂性。','Wǒmen dīgū le zhège wèntí de fùzáxìng.','We underestimated the complexity of this problem.'],
   ['他们可能低估了人工智能。','Tāmen kěnéng dīgū le réngōng zhìnéng.','They may have underestimated AI.'],
  ]),
 word('shehui','社会','shèhuì','society',
  'Society as the larger human community or social system. Common in 社会问题 and 社会发展. 与社会有关的 can often be expressed with 社会 before a noun.',[
   ['新技术正在改变社会。','Xīn jìshù zhèngzài gǎibiàn shèhuì.','New technology is changing society.'],
   ['这是一个复杂的社会问题。','Zhè shì yí ge fùzá de shèhuì wèntí.','This is a complex social issue.'],
   ['如果我们想让社会进步，就应该接受和使用新技术。','Rúguǒ wǒmen xiǎng ràng shèhuì jìnbù, jiù yīnggāi jiēshòu hé shǐyòng xīn jìshù.','If we want society to progress, we should accept and use new technology.'],
  ],['社會']),
 word('jinbu','进步','jìnbù','to make progress; progress; progressive',
  'Progress or improvement: 有进步 / 进步了. 发展 is development and need not itself mean improvement. 进步 can also describe progressive ideas or positions; context matters.',[
   ['你的中文进步很大。','Nǐ de Zhōngwén jìnbù hěn dà.','Your Chinese has improved a lot.'],
   ['一开始可能很难，但以后一定会有进步。','Yì kāishǐ kěnéng hěn nán, dàn yǐhòu yídìng huì yǒu jìnbù.','It may be difficult at first, but there will definitely be progress later.'],
   ['我想每天进步一点。','Wǒ xiǎng měitiān jìnbù yìdiǎn.','I want to improve a little every day.'],
  ],['進步']),
 word('jieshou','接受','jiēshòu','to accept; to receive',
  'Accept a suggestion, fact, invitation, or treatment. 收到 means receive something that arrives; 接受 can mean being willing to take or agree to it. 接受现实 = accept reality.',[
   ['我愿意接受你的建议。','Wǒ yuànyì jiēshòu nǐ de jiànyì.','I am willing to accept your suggestion.'],
   ['这个结果很难接受。','Zhège jiéguǒ hěn nán jiēshòu.','This result is hard to accept.'],
   ['接受新技术不等于相信它永远不会出错。','Jiēshòu xīn jìshù bù děngyú xiāngxìn tā yǒngyuǎn bú huì chūcuò.','Accepting new technology does not mean believing it will never make mistakes.'],
  ]),
 word('jishu','技术','jìshù','technology; technique; technical skill',
  'Can mean technology broadly or a particular practical skill/technique. 科技 is science and technology; 技巧 often emphasizes a specific knack or skillful method.',[
   ['我们应该学习使用新技术。','Wǒmen yīnggāi xuéxí shǐyòng xīn jìshù.','We should learn to use new technology.'],
   ['这个问题在技术上可以解决。','Zhège wèntí zài jìshù shàng kěyǐ jiějué.','This problem can be solved technically.'],
   ['他的乒乓球技术比我好。','Tā de pīngpāngqiú jìshù bǐ wǒ hǎo.','His table tennis skills are better than mine.'],
  ],['技術']),
 word('yudao','遇到','yùdào','to encounter; to run into; to meet',
  'Encounter a person, situation, difficulty, or opportunity. 遇到问题 is the natural collocation for encountering a problem; 见面 focuses on people meeting each other.',[
   ['学习新东西时，难免会遇到问题。','Xuéxí xīn dōngxi shí, nánmiǎn huì yùdào wèntí.','When learning something new, you are bound to encounter problems.'],
   ['我昨天在地铁上遇到一个朋友。','Wǒ zuótiān zài dìtiě shàng yùdào yí ge péngyou.','I ran into a friend on the metro yesterday.'],
   ['遇到不懂的词，可以先看上下文。','Yùdào bù dǒng de cí, kěyǐ xiān kàn shàngxiàwén.','When you encounter an unfamiliar word, you can first look at the context.'],
  ]),
];
// Retain the original IDs for these previously approved words so their existing
// deletion markers still apply if they were deliberately removed.
for(const word of RECENT_CHAT_WORDS)if(['原来','发现','以为'].includes(word.hanzi))
 word.id=word.id.replace('recent-20261206-','approved-20261128-');
