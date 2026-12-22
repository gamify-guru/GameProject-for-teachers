(function(){
'use strict';
const ROOT='gg-project-builder-v1', PREFIX=ROOT+':', KEYS=['gk_setting_map_v1','gk_setting_map_done_v1','svitok-urokov-v1','svitok-urokov-meta-v1','karta-missii-v1'];
const MAP=KEYS[0], SCROLL=KEYS[2], META=KEYS[3], MISSION=KEYS[4];
const mem=new Map();let storageFailed=false;
function read(k){try{return localStorage.getItem(k)}catch(e){storageFailed=true;return mem.get(k)||null}}
function write(k,v){mem.set(k,String(v));try{localStorage.setItem(k,String(v))}catch(e){storageFailed=true;warn()}}
function del(k){mem.delete(k);try{localStorage.removeItem(k)}catch(e){storageFailed=true;warn()}}
function json(s,def){try{return JSON.parse(s)||def}catch{return def}}
function validId(id){return typeof id==='string'&&/^p[a-z0-9-]{1,70}$/.test(id)}
function uid(){return 'p'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11)}
function registry(){let r=json(read(ROOT),{});let ids=Array.isArray(r.ids)?[...new Set(r.ids.filter(validId))]:[];return {ids,active:ids.includes(r.active)?r.active:ids[0]}}
let r=registry();if(!r.ids.length){r.ids=[uid()];r.active=r.ids[0];write(ROOT,JSON.stringify(r))}
let requested=new URLSearchParams(location.search).get('p');let id=r.ids.includes(requested)?requested:r.active;
if(r.active!==id){r.active=id;write(ROOT,JSON.stringify(r))}
if(requested!==id){const u=new URL(location.href);u.searchParams.set('p',id);history.replaceState(null,'',u)}
const scoped=(key,p=id)=>PREFIX+p+':'+key;
function get(key){return read(scoped(key))}
function mapWorld(m){return [m.project,m.place].filter(v=>typeof v==='string'&&v.trim()).map(v=>v.trim()).join(': ')}
function set(key,value){
 if(key===MAP){
   const old=mapWorld(data(MAP)),next=mapWorld(json(value,{})),meta=data(META);
   if((!meta.world||meta.world.trim()===old)&&next!==old){meta.world=next;write(scoped(META),JSON.stringify(meta))}
 }
 write(scoped(key),value);if(key===MAP)updateSelector()
}
function remove(key){if(key===MAP){const meta=data(META);if(meta.world&&meta.world.trim()===mapWorld(data(MAP))){meta.world='';write(scoped(META),JSON.stringify(meta))}}del(scoped(key));if(key===MAP)updateSelector()}
function data(key,p=id,def={}){return json(read(scoped(key,p)),def)}
function name(p=id){const m=data(MAP,p);return typeof m.project==='string'&&m.project.trim()?m.project.trim():'Проект без названия'}
function rename(value){const m=data(MAP);m.project=String(value).slice(0,80);set(MAP,JSON.stringify(m));updateSelector()}
function baseUrl(){const s=document.querySelector('script[src*="builder.js"]');if(s&&s.src)return new URL('./',s.src);const page=document.querySelector('[data-builder-nav]')?.dataset.builderNav;return new URL(page&&page!=='home'?'../':'./',location.href)}
function link(page,p=id){return new URL((page==='home'?'index.html':page+'/index.html')+'?p='+encodeURIComponent(p),baseUrl()).href}
function makeProject(raw){const reg=registry();const p=uid();reg.ids.push(p);reg.active=p;for(const k of KEYS){if(raw&&typeof raw[k]==='string')write(scoped(k,p),raw[k])}write(ROOT,JSON.stringify(reg));return p}
function archive(){const entries={};for(const k of KEYS){const v=get(k);if(v!==null)entries[k]=v}return {app:'gamify-guru-project-builder',version:1,project:name(),exported:new Date().toISOString(),data:entries}}
function validateBackup(obj){
 if(!obj||obj.app!=='gamify-guru-project-builder'||obj.version!==1||!obj.data||typeof obj.data!=='object'||Array.isArray(obj.data))throw Error('Нужен JSON из этого конструктора.');
 const out={};for(const k of KEYS){if(!Object.hasOwn(obj.data,k))continue;const v=obj.data[k];if(typeof v!=='string'||v.length>3000000)throw Error('Некорректные данные проекта.');const x=JSON.parse(v);if(k===SCROLL?!Array.isArray(x):k!==KEYS[1]&&(!x||typeof x!=='object'||Array.isArray(x)))throw Error('Некорректный формат раздела.');if(k===MISSION&&!Array.isArray(x.missions))throw Error('Некорректная карта миссии.');out[k]=v}return out
}
function legacy(){const out={};for(const k of KEYS){const v=read(k);if(v!==null){try{JSON.parse(v);out[k]=v}catch{}}}return out}
function warn(){const w=document.querySelector('.gb-status');if(w&&storageFailed){w.textContent='Браузер не разрешил сохранять данные. Не закрывайте страницу до экспорта.';w.classList.add('on')}}
function updateSelector(){const s=document.querySelector('.gb-select');if(!s)return;s.replaceChildren();for(const p of registry().ids){const o=new Option(name(p),p,p===id,p===id);s.append(o)}}
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
const stages=[['home','Проект'],['lessons','1 · Свиток уроков'],['setting','2 · Карта сеттинга'],['mission','3 · Карта миссии']];
function nav(){
 const host=document.querySelector('[data-builder-nav]');if(!host)return;
 const page=host.dataset.builderNav,bar=el('nav','gb-bar');bar.setAttribute('aria-label','Этапы конструктора');
 const row=el('div','gb-row'), heading=el('a','gb-title','Конструктор игрового проекта');heading.href=link('home');row.append(heading);
 const select=el('select','gb-select');select.setAttribute('aria-label','Выбрать проект');select.addEventListener('change',()=>location.href=link(page,select.value));row.append(select);bar.append(row);
 const tabs=el('div','gb-tabs');for(const [key,title] of stages){const a=el('a','gb-tab',title);a.href=link(key);if(key===page)a.setAttribute('aria-current','page');tabs.append(a)}bar.append(tabs,el('div','gb-status'));host.append(bar);updateSelector();warn();
 if(page!=='home'){const next=el('div','gb-next'),i=stages.findIndex(s=>s[0]===page);const a=el('a',null,'Вернуться к проекту');a.href=link('home');const b=el('a',null,i===3?'Итоги проекта':stages[i+1][1]);b.href=link(i===3?'home':stages[i+1][0]);next.append(a,b);document.querySelector('.foot')?.before(next)}
 const inp=document.getElementById('project');if(inp)inp.addEventListener('input',()=>setTimeout(updateSelector,0));
 window.addEventListener('storage',()=>updateSelector());
}
window.GameBuilder={get,set,remove,data,name,rename,link,makeProject,archive,validateBackup,legacy,keys:{MAP,SCROLL,META,MISSION},current:id};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',nav);else nav();
})();
