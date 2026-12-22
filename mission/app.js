/* Карта миссии. © @gamify_guru. Читает чужие ключи только для чтения: pasport-geroya-v1, svitok-urokov-v1, gk_setting_map_v1. */
(function(){
'use strict';
var KEY='karta-missii-v1',PG_KEY='pasport-geroya-v1',SV_KEY='svitok-urokov-v1',MAP_KEY='gk_setting_map_v1';
var IMG_BASE='https://gamify-guru.github.io/pasportgeroya/img/role-';
var MAX_STEPS=12,MAX_MISSIONS=20;
var ROLES=[
  {id:"captain",icon:"🧭",name:"Капитан",hue:"#ffb347",why:"разобьёт работу на шаги и доведёт её до результата"},
  {id:"scribe",icon:"📜",name:"Летописец",hue:"#e8c27a",why:"зафиксирует главное: даты, правила и выводы, чтобы ничего не потерялось"},
  {id:"timekeeper",icon:"⏳",name:"Хранитель времени",hue:"#7ad7f0",why:"удержит хронологию и темп: что за чем идёт и сколько времени на этап"},
  {id:"tracker",icon:"🕵️",name:"Следопыт улик",hue:"#b79bff",why:"найдёт в источниках факты и докажет каждый ответ"},
  {id:"cartographer",icon:"🗺️",name:"Картограф",hue:"#7fe3ab",why:"превратит тему в схему, карту или таблицу связей"},
  {id:"questioner",icon:"❓",name:"Мастер вопросов",hue:"#ff9ec7",why:"задаст вопросы «почему?» и «а что, если?», чтобы раскрыть тему глубже"},
  {id:"rules",icon:"⚖️",name:"Знаток правил",hue:"#f0d86e",why:"проследит за правилами и критериями, чтобы не было ошибок"},
  {id:"inventor",icon:"💡",name:"Изобретатель",hue:"#ffd166",why:"придумает необычное решение, модель или макет"},
  {id:"voice",icon:"📣",name:"Голос команды",hue:"#ff8a7a",why:"соберёт результат в ясный рассказ и уверенно его представит"},
  {id:"resources",icon:"🎒",name:"Хранитель ресурсов",hue:"#9bd16b",why:"подготовит материалы и данные, чтобы всё было под рукой"},
  {id:"peace",icon:"🕊️",name:"Миротворец",hue:"#a8e6ff",why:"поможет услышать разные мнения и прийти к взвешенному выводу"},
  {id:"inspector",icon:"🧐",name:"Критик-Инспектор",hue:"#ff9a5a",why:"проверит решение, расчёты и логику до сдачи"},
  {id:"liaison",icon:"📡",name:"Связной",hue:"#6fe0d0",why:"уточнит непонятное у учителя и свяжет тему с жизнью"},
  {id:"explorer",icon:"🔬",name:"Исследователь",hue:"#c6a0ff",why:"проверит идею на опыте: измерит, сравнит, сделает вывод"},
  {id:"sage",icon:"🦉",name:"Мудрец",hue:"#d9c7ff",why:"вспомнит нужные формулы, правила и способы из прошлых уроков"}
];
var EX={
  goal:['Спасти зимний отель накануне Рождества','Найти пропавший подарок гостя','Открыть зимнюю ярмарку до праздника','Раскрыть тайну пустого номера 13'],
  stakes:['отель закроется до Рождества','гости останутся без подарков','виновник уйдёт безнаказанным','праздничный банкет сорвётся'],
  dl:['к финальному уроку серии','до 24 декабря','до зимних каникул','всё решится на последнем уроке'],
  win:['найден виновник','собран банкет','получено желание','открыта запертая дверь'],
  step:['находим новую улику','открываем следующую дверь','получаем ключ к финалу','собираем команду на финал']
};
var EXAMPLE={
  name:'Пример: спасти Winter Wish Hotel',
  goal:'Спасти зимний отель накануне Рождества: найти, кто крадёт подарки гостей, и устроить праздничный банкет.',
  roles:['captain','tracker','scribe','questioner'],custom:['Менеджер Mr Blizzard'],
  stakes:'отель закроется до Рождества, а гости останутся без подарков.',
  finalNo:'5',date:'2026-12-24',dlNote:'всё решается на финальном уроке серии',
  win:'найден виновник\nсобран банкет\nполучено желание гостей',
  steps:[
    {topic:'want/expect someone to do',gain:'узнаём правила отеля и получаем первую улику'},
    {topic:'make/let someone do',gain:'сортируем записки гостей и понимаем, кто что просил'},
    {topic:'want/expect someone to do (звонки гостей)',gain:'передаём просьбы гостей и находим подозреваемых'},
    {topic:'see/hear someone doing',gain:'расспрашиваем свидетеля и узнаём, кто виновник'},
    {topic:'закрепление в письме',gain:'пишем отзыв гостя: желание получено, банкет готов'}
  ]
};

/* ---------- helpers ---------- */
function $(id){return document.getElementById(id);}
function oneLine(s){return String(s).replace(/\s+/g,' ').trim();}
function str(v,n){v=(v===undefined||v===null)?'':String(v);return n?v.slice(0,n):v;}
function uid(){return 'm'+Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);}
function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
var memory={};
function isBuilderKey(k){return k===KEY||k===SV_KEY||k===MAP_KEY;}
function lsGet(k){if(window.GameBuilder&&isBuilderKey(k))return window.GameBuilder.get(k);try{return window.localStorage.getItem(k);}catch(e){return memory[k]||null;}}
function lsSet(k,v){if(window.GameBuilder&&isBuilderKey(k)){window.GameBuilder.set(k,v);return;}try{window.localStorage.setItem(k,v);}catch(e){memory[k]=v;}}
function lsDel(k){if(window.GameBuilder&&isBuilderKey(k)){window.GameBuilder.remove(k);return;}try{window.localStorage.removeItem(k);}catch(e){delete memory[k];}}
var toastT=null;
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('show');},2800);}
function fmtDate(iso){var m=String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'.'+m[2]+'.'+m[1]:str(iso);}
function roleById(id){for(var i=0;i<ROLES.length;i++)if(ROLES[i].id===id)return ROLES[i];return null;}

/* ---------- model ---------- */
function blankMission(){return {id:uid(),name:'',goal:'',roles:[],custom:[],stakes:'',finalNo:'',date:'',dlNote:'',win:'',steps:[{topic:'',gain:''}],example:false,noteHidden:false};}
function sanitizeMission(d){
  d=(d&&typeof d==='object')?d:{};
  var m=blankMission();
  m.id=uid();
  m.name=str(d.name,120);m.goal=str(d.goal,400);m.stakes=str(d.stakes,400);m.win=str(d.win,400);m.dlNote=str(d.dlNote,200);
  var fn=parseInt(d.finalNo,10);m.finalNo=(fn>=1&&fn<=99)?String(fn):'';
  m.date=/^\d{4}-\d{2}-\d{2}$/.test(str(d.date))?d.date:'';
  m.roles=[];(Array.isArray(d.roles)?d.roles:[]).forEach(function(r){if(roleById(r)&&m.roles.indexOf(r)<0)m.roles.push(r);});
  m.custom=[];(Array.isArray(d.custom)?d.custom:[]).forEach(function(c){c=oneLine(str(c,40));if(c&&m.custom.indexOf(c)<0&&m.custom.length<12)m.custom.push(c);});
  var st=(Array.isArray(d.steps)?d.steps:[]).slice(0,MAX_STEPS).map(function(s){s=(s&&typeof s==='object')?s:{};return {topic:str(s.topic,160),gain:str(s.gain,240)};});
  m.steps=st.length?st:[{topic:'',gain:''}];
  m.example=!!d.example;m.noteHidden=!!d.noteHidden;
  return m;
}
function load(){
  var raw=lsGet(KEY),d=null;
  try{d=raw?JSON.parse(raw):null;}catch(e){d=null;}
  var ms=(d&&Array.isArray(d.missions))?d.missions.slice(0,MAX_MISSIONS).map(function(m){var s=sanitizeMission(m);if(m&&m.id)s.id=str(m.id,20)||s.id;return s;}):[];
  if(!ms.length)ms=[blankMission()];
  var cur=d&&d.cur&&ms.some(function(m){return m.id===d.cur;})?d.cur:ms[0].id;
  return {cur:cur,missions:ms};
}
var S=load();
function save(){lsSet(KEY,JSON.stringify({v:1,cur:S.cur,missions:S.missions}));}
function cur(){for(var i=0;i<S.missions.length;i++)if(S.missions[i].id===S.cur)return S.missions[i];return S.missions[0];}
function hasContent(m){return !!(m.name.trim()||m.goal.trim()||m.stakes.trim()||m.win.trim()||m.dlNote.trim()||m.date||m.finalNo||m.roles.length||m.custom.length||m.steps.some(function(s){return s.topic.trim()||s.gain.trim();}));}
function branchFilled(m){return {
  goal:!!m.goal.trim(),
  who:m.roles.length+m.custom.length>0,
  stakes:!!m.stakes.trim(),
  dl:!!(m.date||m.finalNo||m.dlNote.trim()),
  win:!!m.win.trim(),
  link:m.steps.some(function(s){return s.topic.trim()||s.gain.trim();})
};}
function finalNo(m){return m.finalNo||String(m.steps.length);}
function dlText(m){return 'Финал серии: урок '+finalNo(m)+(m.date?' · '+fmtDate(m.date):'');}
function roleNames(m){return m.roles.map(function(id){return roleById(id).name;}).concat(m.custom);}

/* ---------- confirm ---------- */
var confirmFn=null,lastFocus=null;
function ask(title,text,yes,fn){
  $('confirmTitle').textContent=title;$('confirmText').textContent=text;$('confirmYes').textContent=yes||'Да';
  confirmFn=fn;lastFocus=document.activeElement;
  $('confirmOverlay').hidden=false;document.body.classList.add('lock');$('confirmNo').focus();
}
function closeConfirm(){$('confirmOverlay').hidden=true;document.body.classList.remove('lock');confirmFn=null;if(lastFocus&&lastFocus.focus)lastFocus.focus();}
$('confirmYes').addEventListener('click',function(){var f=confirmFn;closeConfirm();if(f)f();});
$('confirmNo').addEventListener('click',closeConfirm);
$('confirmOverlay').addEventListener('click',function(e){if(e.target===this)closeConfirm();});
document.addEventListener('keydown',function(e){
  if($('confirmOverlay').hidden)return;
  if(e.key==='Escape'){e.preventDefault();closeConfirm();}
  if(e.key==='Tab'){var f=[$('confirmYes'),$('confirmNo')];var i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+2)%2].focus();}
});

/* ---------- rendering ---------- */
function autosize(t){t.style.height='auto';t.style.height=Math.max(t.scrollHeight+2,0)+'px';}
function autosizeAll(){['f-goal','f-stakes','f-win','f-dlnote'].forEach(function(id){autosize($(id));});autosize($('mName'));}
function fillFields(){
  var m=cur();
  $('mName').value=m.name;$('f-goal').value=m.goal;$('f-stakes').value=m.stakes;$('f-win').value=m.win;
  $('f-dlnote').value=m.dlNote;$('f-finalno').value=m.finalNo;$('f-date').value=m.date;
  renderRoles();renderLadder();derive();autosizeAll();
}
function renderTabs(){
  var box=$('tabs');box.textContent='';
  S.missions.forEach(function(m,i){
    var b=mk('button','tab');b.type='button';b.setAttribute('data-id',m.id);
    b.setAttribute('aria-current',m.id===S.cur?'true':'false');
    var n=mk('span','t-name',m.name.trim()||('Миссия '+(i+1)));b.appendChild(n);
    if(m.example)b.appendChild(mk('span','t-ex','пример'));
    b.addEventListener('click',function(){if(S.cur===m.id)return;S.cur=m.id;save();fillFields();renderTabs();});
    box.appendChild(b);
  });
  $('btnDel').disabled=false;
}
function renderRoles(){
  var m=cur(),box=$('roles');box.textContent='';
  ROLES.forEach(function(r){
    var b=mk('button','role');b.type='button';b.setAttribute('data-id',r.id);b.title=r.name+': '+r.why;
    b.style.setProperty('--h',r.hue);
    b.setAttribute('aria-pressed',m.roles.indexOf(r.id)>=0?'true':'false');
    var pic=mk('span','pic');
    var img=new Image();img.alt='';img.width=40;img.height=40;img.decoding='async';
    img.onerror=function(){pic.textContent=r.icon;};
    img.src=IMG_BASE+r.id+'.webp';pic.appendChild(img);
    b.appendChild(pic);b.appendChild(mk('span','nm',r.name));
    b.addEventListener('click',function(){
      var mm=cur(),i=mm.roles.indexOf(r.id);
      if(i>=0)mm.roles.splice(i,1);else mm.roles.push(r.id);
      b.setAttribute('aria-pressed',i>=0?'false':'true');save();derive();
    });
    box.appendChild(b);
  });
  renderCustom();
}
function renderCustom(){
  var m=cur(),box=$('customList');box.textContent='';
  m.custom.forEach(function(c,i){
    var s=mk('span','cchip');s.appendChild(mk('span',null,'✎ '+c));
    var x=mk('button',null,'×');x.type='button';x.setAttribute('aria-label','Убрать роль «'+c+'»');
    x.addEventListener('click',function(){cur().custom.splice(i,1);save();renderCustom();derive();});
    s.appendChild(x);box.appendChild(s);
  });
}
function addCustom(){
  var inp=$('customRole'),v=oneLine(inp.value).slice(0,40);if(!v){inp.focus();return;}
  var m=cur();
  if(m.custom.indexOf(v)>=0){toast('Такая роль уже есть');return;}
  if(m.custom.length>=12){toast('Можно добавить до 12 своих ролей');return;}
  m.custom.push(v);inp.value='';save();renderCustom();derive();
}
function renderLadder(){
  var m=cur(),ol=$('ladder');ol.textContent='';
  var n=m.steps.length;
  m.steps.forEach(function(s,i){
    var li=mk('li','step'+(i===n-1?' final':''));li.setAttribute('data-i',i);li.style.setProperty('--i',i);
    li.appendChild(mk('span','num',String(i+1)));
    var head=mk('div','s-head');
    head.appendChild(mk('span','s-title','Урок '+(i+1)));
    head.appendChild(mk('span','s-arrow',i===n-1?'→ финал':'→ шаг к цели'));
    if(i===n-1)head.appendChild(mk('span','s-flag','🏁 финал'));
    var tools=mk('div','s-tools');
    function tool(act,txt,label,dis,cls){var b=mk('button',cls||'',txt);b.type='button';b.setAttribute('data-act',act);b.setAttribute('aria-label',label+' '+(i+1));b.disabled=!!dis;tools.appendChild(b);return b;}
    tool('up','↑','Поднять урок выше: урок',i===0);
    tool('down','↓','Опустить урок ниже: урок',i===n-1);
    tool('del','×','Удалить урок',n<=1,'s-del');
    head.appendChild(tools);li.appendChild(head);
    var f=mk('div','s-fields');
    function field(key,label,ph,val){var w=mk('label');w.appendChild(mk('span','lbl',label));var inp=document.createElement('input');inp.type='text';inp.maxLength=key==='topic'?160:240;inp.setAttribute('data-f',key);inp.placeholder=ph;inp.value=val;inp.setAttribute('aria-label',label+', урок '+(i+1));
      inp.addEventListener('input',function(){cur().steps[i][key]=inp.value;save();derive();});w.appendChild(inp);f.appendChild(w);}
    field('topic','Тема урока','например: see/hear someone doing',s.topic);
    field('gain','Что приближает к цели','что этот урок даёт для победы',s.gain);
    li.appendChild(f);
    if(i===n-1){var tie=mk('p','tie');tie.setAttribute('data-tie','1');li.appendChild(tie);}
    ol.appendChild(li);
  });
  updateTie();
}
function updateTie(){
  var m=cur(),t=document.querySelector('#ladder .tie');if(!t)return;
  t.textContent='';
  t.appendChild(mk('b',null,'🏁 Связан со сроком и победой. '));
  t.appendChild(document.createTextNode('Срок: '+dlText(m)+'. Победа: '+(oneLine(m.win)||'ещё не описана в ветке «Как поймём, что победили»')+'.'));
}
$('ladder').addEventListener('click',function(e){
  var b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
  var li=b.closest('.step'),i=+li.getAttribute('data-i'),m=cur(),act=b.getAttribute('data-act');
  if(act==='up'||act==='down'){
    var j=act==='up'?i-1:i+1;if(j<0||j>=m.steps.length)return;
    var t=m.steps[i];m.steps[i]=m.steps[j];m.steps[j]=t;save();renderLadder();derive();
    var nb=document.querySelector('#ladder .step[data-i="'+j+'"] [data-act="'+act+'"]');
    if(nb&&!nb.disabled)nb.focus();else{nb=document.querySelector('#ladder .step[data-i="'+j+'"] [data-act="'+(act==='up'?'down':'up')+'"]');if(nb)nb.focus();}
  }else if(act==='del'){
    if(m.steps.length<=1)return;
    m.steps.splice(i,1);save();renderLadder();derive();toast('Урок убран из лесенки');
  }
});
function addStep(text){
  var m=cur();
  if(m.steps.length>=MAX_STEPS){toast('В лесенке не больше '+MAX_STEPS+' уроков');return;}
  m.steps.push({topic:'',gain:text||''});save();renderLadder();derive();
  var inp=document.querySelector('#ladder .step:last-child input[data-f="topic"]');if(inp&&!text)inp.focus();
}
$('btnAddStep').addEventListener('click',function(){addStep('');});

/* example chips */
function chips(boxId,list,onClick){
  var box=$(boxId);box.appendChild(mk('span','ex-l','Примеры:'));
  list.forEach(function(t){var b=mk('button',null,t);b.type='button';b.addEventListener('click',function(){onClick(t);});box.appendChild(b);});
}
function addText(inputId,t){
  var el=$(inputId),v=el.value;
  var lines=v.split('\n').map(oneLine);
  if(lines.indexOf(t)>=0){toast('Это уже добавлено');return;}
  el.value=v.trim()?v.replace(/\s+$/,'')+'\n'+t:t;
  el.dispatchEvent(new Event('input',{bubbles:true}));
}
chips('ex-goal',EX.goal,function(t){addText('f-goal',t);});
chips('ex-stakes',EX.stakes,function(t){addText('f-stakes',t);});
chips('ex-win',EX.win,function(t){addText('f-win',t);});
chips('ex-dl',EX.dl,function(t){var el=$('f-dlnote');el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}));});
chips('ex-step',EX.step,function(t){addStep(t);});

/* field bindings */
function bind(id,key,after){
  var el=$(id);
  el.addEventListener('input',function(){cur()[key]=el.value;save();if(el.tagName==='TEXTAREA')autosize(el);derive();if(after)after();});
}
bind('mName','name',function(){renderTabs();});
bind('f-goal','goal');bind('f-stakes','stakes');bind('f-win','win');bind('f-dlnote','dlNote');
bind('f-date','date');
$('f-finalno').addEventListener('input',function(){var v=parseInt(this.value,10);cur().finalNo=(v>=1&&v<=99)?String(v):'';save();derive();});
$('btnAddCustom').addEventListener('click',addCustom);
$('customRole').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();addCustom();}});
$('mName').addEventListener('keydown',function(e){if(e.key==='Enter')e.preventDefault();});

/* ---------- derived UI ---------- */
var wasAll=false;
function derive(userAction){
  var m=cur(),f=branchFilled(m),cnt=0;
  Object.keys(f).forEach(function(k){if(f[k])cnt++;var br=$('br-'+k);if(br)br.classList.toggle('filled',f[k]);});
  $('stFilled').textContent=cnt;$('stRoles').textContent=m.roles.length+m.custom.length;$('stSteps').textContent=m.steps.length;
  $('barFill').style.width=(cnt/6*100)+'%';
  var bar=document.querySelector('.bar[role=progressbar]');bar.setAttribute('aria-valuenow',cnt);
  $('barText').textContent=cnt===0?'Начните с цели миссии':(cnt===6?'Все ветки заполнены':'Заполнено веток: '+cnt+' из 6');
  var all=cnt===6;$('done').hidden=!all;if(all&&!wasAll&&userAction!==false)confetti();wasAll=all;
  $('rolesCount').textContent='Выбрано ролей: '+(m.roles.length+m.custom.length);
  $('dlMain').textContent=dlText(m);
  $('dlSub').textContent='Уроков в лесенке: '+m.steps.length+(m.finalNo&&+m.finalNo<m.steps.length?' (в лесенке больше шагов, чем номер финала)':'');
  $('exampleBanner').hidden=!(m.example&&!m.noteHidden);
  updateTie();buildPrint();scheduleLinks();
}
function confetti(){
  var c=$('confetti');c.textContent='';var cols=['#ffd166','#7fe3ab','#f08cff','#7ad7f0','#ff9a4a'];
  for(var i=0;i<28;i++){var p=document.createElement('i');p.style.left=(Math.random()*100)+'%';p.style.background=cols[i%cols.length];p.style.animationDelay=(Math.random()*0.8)+'s';c.appendChild(p);}
  setTimeout(function(){c.textContent='';},4000);
}

/* ---------- connectors (desktop) ---------- */
var linkT=null;
function scheduleLinks(){clearTimeout(linkT);linkT=setTimeout(drawLinks,30);}
function drawLinks(){
  var svg=$('links'),map=$('map');
  if(getComputedStyle(svg).display==='none'){svg.textContent='';return;}
  var mr=map.getBoundingClientRect(),W=mr.width,H=mr.height;if(!W||!H||$('center').getBoundingClientRect().width<2){svg.textContent='';return;}
  svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('width',W);svg.setAttribute('height',H);
  var c=$('center').getBoundingClientRect(),cx=c.left-mr.left+c.width/2,cy=c.top-mr.top+c.height/2,rx=c.width/2,ry=c.height/2;
  var out='';
  [['goal','L','#ffd166'],['stakes','L','#ff9a4a'],['dl','L','#7ad7f0'],['who','R','#f08cff'],['win','R','#7fe3ab'],['link','B','#b79bff']].forEach(function(b){
    var r=$('br-'+b[0]).getBoundingClientRect(),ex,ey;
    if(b[1]==='L'){ex=r.right-mr.left;ey=r.top-mr.top+Math.min(r.height/2,60);}
    else if(b[1]==='R'){ex=r.left-mr.left;ey=r.top-mr.top+Math.min(r.height/2,60);}
    else{ex=cx;ey=r.top-mr.top;}
    var dx=ex-cx,dy=ey-cy,q=Math.sqrt((dx/rx)*(dx/rx)+(dy/ry)*(dy/ry));if(!isFinite(q)||q===0)return;var t=1/q,sx=cx+dx*t,sy=cy+dy*t,d;
    if(b[1]==='B')d='M'+sx+' '+sy+' L'+ex+' '+ey;
    else{var mx=sx+(ex-sx)/2;d='M'+sx+' '+sy+' C'+mx+' '+sy+' '+mx+' '+ey+' '+ex+' '+ey;}
    out+='<path d="'+d+'" fill="none" stroke="'+b[2]+'" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 8" opacity=".95"/><circle cx="'+ex+'" cy="'+ey+'" r="5" fill="'+b[2]+'"/>';
  });
  svg.innerHTML=out;
}
if(window.ResizeObserver){var ro=new ResizeObserver(scheduleLinks);ro.observe($('map'));ro.observe($('center'));}
window.addEventListener('resize',scheduleLinks);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){autosizeAll();scheduleLinks();buildPrint();});

/* ---------- world / external reads ---------- */
function readJSON(k){var raw=lsGet(k);if(!raw)return null;try{return JSON.parse(raw);}catch(e){return null;}}
function mapSuggestion(){
  var d=readJSON(MAP_KEY);if(!d||typeof d!=='object')return '';
  var p=str(d.project).trim(),pl=str(d.place).trim();
  if(p&&pl)return p+': '+pl;return p||pl;
}
function pgRoles(){
  var d=readJSON(PG_KEY),out=[];if(!d||!Array.isArray(d.students))return out;
  d.students.forEach(function(s){if(!s)return;[s.roleId].concat(Array.isArray(s.extra)?s.extra:[]).forEach(function(id){if(roleById(id)&&out.indexOf(id)<0)out.push(id);});});
  return out;
}
function svTopics(){
  var d=readJSON(SV_KEY),out=[];if(!Array.isArray(d))return out;
  d.forEach(function(r){var t=oneLine(str(r&&r.topic));if(t)out.push(t.slice(0,160));});
  return out;
}
function refreshExternal(){
  var w=mapSuggestion();$('worldBox').hidden=!w;$('worldName').textContent=w;
  $('btnPullPg').hidden=pgRoles().length===0;
  $('btnPullSv').hidden=svTopics().length===0;
}
window.addEventListener('focus',refreshExternal);window.addEventListener('storage',refreshExternal);
document.addEventListener('visibilitychange',function(){if(!document.hidden)refreshExternal();});
$('btnPullPg').addEventListener('click',function(){
  var ids=pgRoles(),m=cur(),n=0;
  ids.forEach(function(id){if(m.roles.indexOf(id)<0){m.roles.push(id);n++;}});
  save();renderRoles();derive();
  toast(n?'Добавлено ролей из Паспорта героя: '+n:'Все роли класса уже выбраны');
});
$('btnPullSv').addEventListener('click',function(){
  var topics=svTopics();if(!topics.length)return;
  var m=cur();
  var apply=function(){
    var mm=cur(),cut=0;
    topics.forEach(function(t,i){
      if(i>=MAX_STEPS){cut++;return;}
      if(!mm.steps[i])mm.steps[i]={topic:'',gain:''};
      mm.steps[i].topic=t;
    });
    save();renderLadder();derive();
    toast('Темы из Свитка: '+(topics.length-cut)+(cut?' (остальные '+cut+' не поместились)':'')+'. Свиток не изменён');
  };
  var has=m.steps.some(function(s,i){return s.topic.trim()&&topics[i]&&s.topic.trim()!==topics[i];});
  if(has)ask('Заменить темы уроков?','Темы шагов лесенки будут заменены темами из Свитка уроков. Поле «Что приближает к цели» не изменится.','Заменить',apply);else apply();
});

/* ---------- missions ---------- */
function switchTo(id){S.cur=id;save();fillFields();renderTabs();}
$('btnNew').addEventListener('click',function(){
  if(S.missions.length>=MAX_MISSIONS){toast('Можно хранить до '+MAX_MISSIONS+' миссий');return;}
  var m=blankMission();S.missions.push(m);S.cur=m.id;save();fillFields();renderTabs();$('mName').focus();
});
$('btnDup').addEventListener('click',function(){
  if(S.missions.length>=MAX_MISSIONS){toast('Можно хранить до '+MAX_MISSIONS+' миссий');return;}
  var src=cur(),m=sanitizeMission(JSON.parse(JSON.stringify(src)));
  m.name=(src.name.trim()||'Миссия')+' (копия)';m.example=false;m.noteHidden=false;
  var i=S.missions.indexOf(src);S.missions.splice(i+1,0,m);S.cur=m.id;save();fillFields();renderTabs();toast('Копия миссии создана');
});
$('btnDel').addEventListener('click',function(){
  var m=cur();
  ask('Удалить миссию?','Миссия «'+(m.name.trim()||'без названия')+'» будет удалена. Это нельзя отменить.','Да, удалить',function(){
    var i=S.missions.indexOf(m);S.missions.splice(i,1);
    if(!S.missions.length)S.missions.push(blankMission());
    S.cur=S.missions[Math.min(i,S.missions.length-1)].id;save();fillFields();renderTabs();toast('Миссия удалена');
  });
});
$('btnExample').addEventListener('click',function(){
  var m=cur(),ex=sanitizeMission(EXAMPLE);ex.example=true;
  if(!hasContent(m)){ex.id=m.id;S.missions[S.missions.indexOf(m)]=ex;}
  else{if(S.missions.length>=MAX_MISSIONS){toast('Можно хранить до '+MAX_MISSIONS+' миссий');return;}S.missions.push(ex);S.cur=ex.id;}
  S.cur=ex.id;save();fillFields();renderTabs();toast('Добавлена пример-миссия: замените её своей');
});
$('btnHideExample').addEventListener('click',function(){cur().noteHidden=true;save();derive();});
$('btnReset').addEventListener('click',function(){
  ask('Начать заново?','Все миссии на этой странице будут стёрты. Это нельзя отменить. Если нужна копия, сначала скачайте JSON.','Да, начать заново',function(){
    lsDel(KEY);S=load();wasAll=false;fillFields();renderTabs();toast('Карта очищена');
  });
});

/* ---------- JSON ---------- */
$('btnExport').addEventListener('click',function(){
  var data={app:'karta-missii',v:1,exported:new Date().toISOString(),missions:S.missions};
  var blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='karta-missii.json';document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);toast('JSON сохранён');
});
$('btnImport').addEventListener('click',function(){$('fileImport').click();});
$('fileImport').addEventListener('change',function(){
  var f=this.files&&this.files[0],inp=this;if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){
    var d;try{d=JSON.parse(rd.result);}catch(e){toast('Не получилось прочитать файл: нужен JSON, сохранённый этой картой');inp.value='';return;}
    var list=Array.isArray(d)?d:(d&&Array.isArray(d.missions)?d.missions:(d&&Array.isArray(d.steps)?[d]:[]));
    list=list.filter(function(x){return x&&typeof x==='object';});
    if(!list.length){toast('В файле нет миссий этой карты');inp.value='';return;}
    var room=MAX_MISSIONS-S.missions.length,add=list.slice(0,Math.max(room,0)).map(sanitizeMission);
    if(!add.length){toast('Можно хранить до '+MAX_MISSIONS+' миссий');inp.value='';return;}
    if(S.missions.length===1&&!hasContent(S.missions[0]))S.missions=[];
    add.forEach(function(m){S.missions.push(m);});S.cur=add[0].id;save();fillFields();renderTabs();
    toast('Загружено миссий: '+add.length+(list.length>add.length?' (остальные не поместились)':'')+'. Прежние миссии сохранены');inp.value='';
  };
  rd.readAsText(f);
});

/* ---------- print (одна страница A4 landscape) ---------- */
function buildPrint(){
  var root=$('printSheet'),m=cur();
  root.textContent='';
  var wrap=mk('div','ps-wrap'),main=mk('div','ps-main'),inner=mk('div','ps-inner');
  var head=mk('div','ps-head'),hl=mk('div');hl.appendChild(mk('div','ps-h','Карта миссии'));hl.appendChild(mk('p','ps-sub','Быстрая прокачка'));head.appendChild(hl);
  var w=mapSuggestion();head.appendChild(mk('p','ps-world',w?'Мир проекта: '+w:''));inner.appendChild(head);
  var g=mk('div','ps-grid');
  var c=mk('div','ps-center');c.appendChild(mk('small',null,'Миссия'));c.appendChild(mk('b',null,m.name.trim()||'без названия'));g.appendChild(c);
  function box(cls,col,title,hint,txt){var b=mk('div','ps-box '+cls);b.style.setProperty('--c',col);b.appendChild(mk('h3',null,title));b.appendChild(mk('p','hint',hint));b.appendChild(mk('p',null,txt.trim()||'—'));g.appendChild(b);return b;}
  box('ps-l-goal','#e0a020','Цель','что нужно сделать в мире проекта',m.goal);
  box('ps-l-stakes','#e8731a','Ставки','что случится, если не успеть или не справиться',m.stakes);
  box('ps-l-dl','#2aa6c8','Срок','к какому уроку или дате всё решается',dlText(m)+'. Уроков в лесенке: '+m.steps.length+(m.dlNote.trim()?'\n'+m.dlNote.trim():''));
  var who=box('ps-r-who','#c050e0','Кто','роли, которые выполняют миссию','');
  who.lastChild.textContent='';
  var rl=mk('div','ps-roles');
  m.roles.forEach(function(id){var r=roleById(id),s=mk('span','ps-role'),im=new Image();im.alt='';im.src=IMG_BASE+id+'.webp';im.onerror=function(){var i=mk('i',null,r.icon);im.replaceWith(i);};s.appendChild(im);s.appendChild(document.createTextNode(r.name));rl.appendChild(s);});
  m.custom.forEach(function(cn){var s=mk('span','ps-role');s.appendChild(mk('i',null,'✎'));s.appendChild(document.createTextNode(cn));rl.appendChild(s);});
  if(!m.roles.length&&!m.custom.length)rl.textContent='—';
  who.lastChild.appendChild(rl);
  box('ps-r-win','#2fb877','Как поймём, что победили','видимый результат',m.win);
  inner.appendChild(g);
  var lad=mk('div','ps-ladder'),lb=mk('div','ps-box');lb.style.setProperty('--c','#7b61d9');
  lb.appendChild(mk('h3',null,'Связь с уроками'));lb.appendChild(mk('p','hint','каждый урок приближает к цели на один шаг'));
  var st=mk('div','ps-steps');
  m.steps.forEach(function(s,i){
    var last=i===m.steps.length-1,d=mk('div','ps-step'+(last?' fin':''));
    d.appendChild(mk('b',null,'Урок '+(i+1)+(last?' · финал':'')));
    d.appendChild(document.createTextNode(' '+(s.topic.trim()||'—')));
    var gg=mk('div','g','→ '+(s.gain.trim()||'—'));d.appendChild(gg);
    if(last){d.appendChild(mk('div','g','🏁 '+dlText(m)+(oneLine(m.win)?' · победа: '+oneLine(m.win):'')));}
    st.appendChild(d);
  });
  lb.appendChild(st);lad.appendChild(lb);inner.appendChild(lad);
  main.appendChild(inner);wrap.appendChild(main);
  var strip=mk('div','ps-strip');strip.appendChild(mk('span',null,'© @gamify_guru'));strip.appendChild(mk('span',null,'·'));strip.appendChild(mk('span',null,'Сначала реальные уроки, потом мир · t.me/game_kwest'));wrap.appendChild(strip);
  root.appendChild(wrap);
  fitPrint();
}
function fitPrint(){
  var root=$('printSheet'),inner=root.querySelector('.ps-inner');if(!inner)return;
  root.style.removeProperty('--z');
  var avail=(186-8-2)*3.7795,h=inner.offsetHeight;
  var z=h>avail?Math.max(avail/h,.35):1;
  root.style.setProperty('--z',z.toFixed(3));
}
$('btnPrint').addEventListener('click',function(){buildPrint();window.print();});
window.addEventListener('beforeprint',buildPrint);

/* ---------- init ---------- */
$('exampleBanner').hidden=true;
fillFields();renderTabs();refreshExternal();derive(false);
window.__karta={state:function(){return S;},ROLES:ROLES};
})();
