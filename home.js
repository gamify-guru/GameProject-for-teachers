(function(){
'use strict';
const B=GameBuilder,{MAP,SCROLL,META,MISSION}=B.keys;const $=id=>document.getElementById(id);
const text=v=>v==null?'':String(v),filled=v=>text(v).trim().length>0;
const labels={captain:'Капитан',scribe:'Летописец',timekeeper:'Хранитель времени',tracker:'Следопыт улик',cartographer:'Картограф',questioner:'Мастер вопросов',rules:'Знаток правил',inventor:'Изобретатель',voice:'Голос команды',resources:'Хранитель ресурсов',peace:'Миротворец',inspector:'Критик-Инспектор',liaison:'Связной',explorer:'Исследователь',sage:'Мудрец'};
const settingFields=[['place','Место'],['mood','Атмосфера'],['problem','Общая проблема'],['rules','Правила мира'],['topics','Учебные темы'],['absent','Чего в мире нет']];
function arr(v){return Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[]}
function roles(m){return (Array.isArray(m.roles)?m.roles.map(k=>labels[k]||k):[]).concat(Array.isArray(m.custom)?m.custom:[]).join(', ')}
function branchCount(m){return [m.goal,roles(m),m.stakes,m.date||m.finalNo||m.dlNote,m.win,arr(m.steps).some(s=>filled(s.topic)||filled(s.gain))?'yes':''].filter(filled).length}
function rowFilled(r){return ['day','goal','subject','topic','outcome','game','scene','notes','ideaIndex'].some(k=>filled(r[k]))||r.played||r.rating>0}
function node(tag,txt,cls){const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el}
function line(parent,label,value){if(!filled(value))return;const p=node('p');p.append(node('strong',label+': '),document.createTextNode(text(value)));parent.append(p)}
function showStat(id,n,total,str){$(id+'-stat')?.replaceChildren(document.createTextNode(str));const stat=$('s-'+id);stat.textContent=!total||n===0?'Не начато':n===total?'Готово':'В работе';stat.classList.toggle('done',!!total&&n===total);$(id+'-bar').style.width=(total?Math.min(100,100*n/total):0)+'%'}
function render(){
 const map=B.data(MAP),rows=arr(B.data(SCROLL,undefined,[])).filter(rowFilled),meta=B.data(META),missions=arr(B.data(MISSION).missions).filter(m=>branchCount(m)||filled(m.name));
 const ready=rows.filter(r=>filled(r.goal)&&filled(r.topic)).length,fields=settingFields.slice(0,4).filter(([k])=>filled(map[k])).length,done=missions.filter(m=>branchCount(m)===6).length;
 showStat('lessons',ready,rows.length,ready+' из '+rows.length+' уроков с целью и темой');showStat('setting',fields,4,fields+' из 4 основных частей');showStat('mission',missions.reduce((n,m)=>n+branchCount(m),0),missions.length*6,done+' из '+missions.length+' миссий собрано');
 const host=$('summary');host.replaceChildren(node('h3',B.name()));
 function block(name){const b=node('section',undefined,'summary-block');b.append(node('h3',name));host.append(b);return b}
 let b=block('1. Свиток уроков');line(b,'Мир проекта',filled(map.project)||filled(map.place)?[map.project,map.place].filter(filled).join(': '):meta.world);if(!rows.length)b.append(node('p','Пока нет уроков.','empty'));
 rows.forEach((r,i)=>{b.append(node('h4','Урок '+(i+1)+(r.day?' · '+r.day:'')+(r.played?' · сыграно':'')));for(const [k,l] of [['goal','Цель'],['subject','Предмет'],['topic','Тема'],['outcome','Результат'],['game','Игра'],['scene','Локация'],['notes','Заметки']])line(b,l,r[k]);if(r.rating)line(b,'Оценка',r.rating+'/5')});
 b=block('2. Карта сеттинга');let n=0;for(const [k,l] of settingFields){if(filled(map[k])){line(b,l,map[k]);n++}}if(!n)b.append(node('p','Пока нет описания мира.','empty'));
 b=block('3. Карта миссии');if(!missions.length)b.append(node('p','Пока нет миссий.','empty'));
 missions.forEach((m,i)=>{b.append(node('h4',m.name||'Миссия '+(i+1)));line(b,'Цель',m.goal);line(b,'Кто',roles(m));line(b,'Ставки',m.stakes);line(b,'Срок',[m.finalNo?'Урок '+m.finalNo:'',m.date,m.dlNote].filter(filled).join(' · '));line(b,'Победа',m.win);const steps=arr(m.steps).filter(s=>filled(s.topic)||filled(s.gain));if(steps.length){b.append(node('h4','Связь с уроками'));const list=node('ul');steps.forEach((s,i)=>list.append(node('li','Урок '+(i+1)+': '+[s.topic,s.gain].filter(filled).join(' · '))));b.append(list)}});
 const input={map,meta,rows,missions};
 const promptData=ProjectPrompt.data(input),flags=ProjectPrompt.progress(promptData),count=flags.filter(Boolean).length;
 $('master-text').value=ProjectPrompt.build(input);
 $('master-progress').textContent=count===3?'Данные всех трёх этапов учтены. Промпт готов.':'Есть данные '+count+' из 3 этапов. '+(flags[0]?'Незаполненные разделы будут отмечены как требующие уточнения.':'Добавьте хотя бы один урок с целью и темой, чтобы получить предметный сценарий.');
 document.title=B.name()+' · Конструктор игрового проекта';
}
function message(t){$('message').textContent=t}
document.querySelectorAll('[data-page]').forEach(a=>a.href=B.link(a.dataset.page));
$('project-title').value=B.data(MAP).project||'';
$('project-title').addEventListener('input',()=>{B.rename($('project-title').value);render()});
$('new-project').addEventListener('click',()=>location.href=B.link('home',B.makeProject()));
$('copy').addEventListener('click',async()=>{const t=$('summary').innerText+'\n\n© @gamify_guru';try{await navigator.clipboard.writeText(t);message('Текст скопирован.')}catch(e){const a=node('textarea');a.value=t;document.body.append(a);a.select();if(document.execCommand('copy'))message('Текст скопирован.');else message('Выделите и скопируйте текст паспорта вручную.');a.remove()}});
$('master-copy').addEventListener('click',async()=>{
 const field=$('master-text'),value=field.value,msg=$('master-message');
 try{await navigator.clipboard.writeText(value);msg.textContent='Мастер-промпт скопирован. Вставьте его в свой AI-помощник.'}
 catch(e){$('master-preview').open=true;field.focus();field.select();let ok=false;try{ok=document.execCommand('copy')}catch{}msg.textContent=ok?'Мастер-промпт скопирован.':'Текст выделен — нажмите Ctrl+C или Cmd+C.'}
});
$('master-download').addEventListener('click',()=>{
 const a=node('a'),u=URL.createObjectURL(new Blob(['\uFEFF'+$('master-text').value],{type:'text/plain;charset=utf-8'}));a.href=u;
 a.download=(B.name().replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'project')+'-master-prompt.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
 $('master-message').textContent='Мастер-промпт скачан.';
});
$('print').addEventListener('click',()=>window.print());
$('export').addEventListener('click',()=>{const a=node('a'),u=URL.createObjectURL(new Blob([JSON.stringify(B.archive(),null,2)],{type:'application/json'}));a.href=u;a.download=(B.name().replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'project')+'-project.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);message('Резервная копия скачана.')});
$('import').addEventListener('click',()=>$('file').click());
$('file').addEventListener('change',async()=>{const f=$('file').files[0];if(!f)return;try{if(f.size>15000000)throw Error('Файл слишком большой.');const d=B.validateBackup(JSON.parse(await f.text()));location.href=B.link('home',B.makeProject(d))}catch(e){message('Не удалось загрузить: '+e.message)}finally{$('file').value=''}});
const legacy=B.legacy();if(Object.keys(legacy).length){$('legacy').hidden=false;$('legacy').addEventListener('click',()=>{if(confirm('Создать новый проект из сохранений старых инструментов? Оригинальные данные не изменятся.')){try{const d=B.validateBackup({app:'gamify-guru-project-builder',version:1,data:legacy});location.href=B.link('home',B.makeProject(d))}catch(e){message('Не удалось перенести: '+e.message)}}})}
render();
window.addEventListener('storage',()=>{if(document.activeElement!==$('project-title'))$('project-title').value=B.data(MAP).project||'';render()});
})();
