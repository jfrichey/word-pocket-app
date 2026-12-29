import {frequencyRound} from './reviews.mjs';
import {cue,parts,studyExample,usageNote} from './english-model.mjs';

export const el=(tag,text='',cls='')=>{
  const item=document.createElement(tag);
  item.className=cls;item.textContent=text;
  return item;
};
export const button=(text,action,cls='outline')=>{
  const item=el('button',text,cls);
  item.type='button';item.addEventListener('click',action);return item;
};
export function highlight(parent,text) {
  for(const span of parts(text))parent.append(span.bold?el('strong',span.text):document.createTextNode(span.text));
}
export function details(card) {
  const example=el('div','','answer-example'), sentence=el('p');
  sentence.lang='en';highlight(sentence,studyExample(card));
  example.append(sentence,el('p',card.translation));
  const extra=el('div');
  extra.append(example);
  const note=usageNote(card.note);
  if(note)extra.append(el('p',note,'answer-note'));
  return extra;
}

export function study({$,state,guest,library,onFeedback,onRemove,onSync}) {
  let round=[],position=0,last=null,current=null,advancing=false;
  const area=$('study-content'),category=$('study-category'),message=$('study-message');
  const eligible=()=>state().cards.filter(c=>category.value==='all'||category.value===c.category);
  const focus=element=>element.focus({preventScroll:true});
  const find=id=>eligible().find(x=>x.id===id);
  function deal(){
    if(current)last=current.id;
    if(position>=round.length) {
      round=frequencyRound(eligible().map(c=>c.id),last,state().frequencies);
      position=0;
    }
    current=null;
    while(!current && position<round.length)current=find(round[position++]);
    area.replaceChildren();
    if(!current){
      $('study-count').textContent='';
      if(eligible().length) {round=[];position=0;return deal();}
      area.append(el('p',state().cards.length?'这个分类还没有卡片。':'还没有英语卡片，先添加一个词吧。','status'));
      return;
    }
    $('study-count').textContent=position+' / '+round.length;
    const picked=cue(current),prompt=button('',reveal,'study-card'),line=el('span','','cue');
    line.lang=picked.lang;highlight(line,picked.text);
    prompt.append(line);
    if(picked.question)prompt.append(el('span',picked.question,'card-foot'));
    const question=picked.question?' “'+picked.target+'”怎么翻译？':'';
    prompt.setAttribute('aria-label',picked.text.replaceAll('**','')+question+' · 查看答案');
    area.append(prompt);focus(prompt);
  }
  function reveal(){
    const card=current;
    const answer=el('div','','surface answer'),head=el('h2',card.term);
    head.lang='en';answer.append(head);
    answer.append(el('p',card.meaning,'meaning'),details(card));
    const control=el('div','','study-frequency'),labels=el('div','','frequency-labels'),input=el('input');
    const initial=state().frequencies.get(card.id)??.5;
    labels.append(el('span','少出现'),el('span','多出现'));
    input.type='range';input.min='0';input.max='1';input.step='0.001';input.value=String(initial);
    input.setAttribute('aria-label','出现频率');
    control.append(labels,input);
    const actions=el('div','','study-controls');
    if(!guest) {
      const question=button('?',()=>onFeedback(card));
      question.setAttribute('aria-label','卡片反馈');
      actions.append(question,button('移除',()=>onRemove(card)));
    }
    const advance=button('下一张',async()=>{
      if(advancing || current?.id!==card.id)return;
      advancing=true;advance.disabled=true;input.disabled=true;message.replaceChildren();
      try {
        const value=Number(input.value);
        if(initial!==value){
          await library.frequency(card.id,value);
          state().frequencies.set(card.id,value);
          if(!guest)onSync();
        }
        if(current?.id===card.id)deal();
      } catch {
        message.textContent='无法保存，请重试。';advance.disabled=false;input.disabled=false;
      } finally {advancing=false;}
    },'primary');
    actions.append(advance);
    area.replaceChildren(answer,control,actions);
    focus(advance);
  }
  function reset(){round=[];position=0;message.replaceChildren();deal();}
  category.addEventListener('change',reset);$('shuffle').addEventListener('click',reset);
  return {reset,show:()=>{if(!current||!find(current.id))reset();},
    changed:()=>{if(!$('study-mode').hidden&&(!current||!find(current.id)))reset();}};
}
