'use strict';
(() => {
const $ = id => document.getElementById(id);
const paths = {
 chip:'M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',
 home:'M3 10L12 3L21 10V20H15V14H9V20H3Z',
 bookmark:'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z',
 history:'M3 5V10H8M3 10A9 9 0 1 1 4 16M12 7V12L16 14',
 manage:'M3 7H7M11 7H21M3 17H13M17 17H21M7 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M13 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
 moon:'M21 13A9 9 0 1 1 11 3A8 8 0 0 0 21 13Z',
 sun:'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0',
 layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
 arrow:'M4 12H20M14 6L20 12L14 18', left:'M15 6L9 12L15 18',right:'M9 6L15 12L9 18',
 search:'M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M15 15L21 21',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 list:'M3 5H4M8 5H21M3 12H4M8 12H21M3 19H4M8 19H21',out:'M5 19L19 5M7 5H19V17',
 close:'M6 6L18 18M18 6L6 18',save:'M12 3V15M7 10L12 15L17 10M4 15V21H20V15'
};
const svg = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
const icon = key => '<i>'+svg(key)+'</i>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const covers={mac:'全加器',wave:'时序波形',crossbar:'交叉开关',sram:'存储阵列',gates:'逻辑门',column:'列电路',layout:'总版图',cell:'单元版图',quant:'ReLU'};
const validId = id=>typeof id==='string' && /^[a-z0-9][a-z0-9_-]{0,59}$/.test(id);
const unique = values=>[...new Set(values)];
const goodCatalog = arr=>Array.isArray(arr)&&arr.length && unique(arr.map(x=>x?.id)).length===arr.length &&
  arr.every(x=>x&&validId(x.id)&&['title','course','group','desc'].every(k=>typeof x[k]==='string'&&x[k].trim())&&Object.hasOwn(covers,x.cover));
function warn(text){$('alert').hidden=false;$('alert').textContent=text}
let data=window.CHIPDESK;
if(!goodCatalog(data)){
  warn('清单无法加载。请检查 catalog.js 是否存在、文件名是否重复、分类和封面是否有效。仍可直接打开 lessons 文件夹中的网页。');
  $('focus').hidden=true; document.querySelectorAll('button,input').forEach(b=>b.disabled=true);return;
}
const storageKey='chipdesk-public.v1';
const blank=()=>({v:1,theme:'light',mode:'grid',saved:[],recent:[]});
function parse(raw){
 const s=JSON.parse(raw);
 if(s?.v!==1||!['light','dark'].includes(s.theme)||!['list','grid'].includes(s.mode)||
 !['saved','recent'].every(k=>Array.isArray(s[k])&&s[k].every(validId)))throw Error('invalid');
 return {v:1,theme:s.theme,mode:s.mode,saved:unique(s.saved),recent:unique(s.recent)};
}
let state=blank(),tab='all',group='',active='sram';
try{const raw=localStorage.getItem(storageKey);if(raw) state=parse(raw)}
catch{warn('无法读取工作台记录。可以从右上角的个人设置导入备份。')}
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(state))}
 catch{warn('当前环境不允许保存记录，关闭前请导出备份。')}
}
function download(filename,source,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([source],{type}));a.download=filename;
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function theme(){
 const dark=state.theme==='dark';
 document.documentElement.dataset.theme=state.theme;
 $('theme').innerHTML=icon(dark?'sun':'moon');
 $('theme').title=dark?'切换到浅色':'切换到深色';
 $('theme').setAttribute('aria-label',$('theme').title);
}
$('theme').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';theme();save()};
const find=id=>data.find(x=>x.id===id);
const path=x=>'lessons/'+x.id+'.html';
const picks=()=>data.filter(x=>x.pick).sort((a,b)=>Number(b.id==='sram')-Number(a.id==='sram'));
function showcase(step=0){
 const featured=picks(),n=featured.length;
 $('focus').hidden=tab!=='all'||!n;
 if($('focus').hidden)return;
 const pos=(Math.max(0,featured.findIndex(x=>x.id===active))+step+n)%n;
 const x=featured[pos];
 active=x.id;$('subject').textContent=x.course;$('headline').textContent=x.title;$('sub').textContent=x.desc;
 $('start').href=path(x);$('start').dataset.visit=x.id;
 $('start').firstChild.textContent=state.recent.includes(x.id)?'再次打开':'开始学习';
 $('art').innerHTML=chipArt(x.cover);
 $('slides').hidden=n===1;
 const hadFocus=$('dots').contains(document.activeElement);
 $('dots').innerHTML=featured.map((entry,i)=>`<button data-slide="${entry.id}" aria-pressed="${pos===i}" aria-label="${esc(entry.title)}"></button>`).join('');
 if(hadFocus)$('dots').children[pos].focus();
}
$('prev').onclick=()=>showcase(-1);
$('next').onclick=()=>showcase(1);
$('dots').onclick=e=>{if(e.target.dataset.slide){active=e.target.dataset.slide;showcase()}};
const titles={all:'学习资源',saved:'我的收藏',recent:'最近访问'};
const groups=()=>unique(data.map(x=>x.group));
function filters(){
 if(!groups().includes(group))group='';
 $('groups').innerHTML=['',...groups()].map(g=>`<button aria-pressed="${g===group}" data-group="${esc(g)}">${esc(g||'全部')}</button>`).join('');
}
const normalize=s=>s.toLowerCase().normalize('NFKC').replace(/[\s_×-]+/g,'');
function results(){
 const terms=$('q').value.trim().split(/\s+/).map(normalize);
 const entries=tab==='all'?data:state[tab].map(find).filter(Boolean);
 const visible=entries.filter(x=>(!group||x.group===group)&&terms.every(term=>normalize([x.id,x.title,x.course,x.group,x.desc,x.tags].join(' ')).includes(term)));
 $('count').textContent=visible.length;
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===state.mode));
 $('results').className=state.mode;
 $('results').innerHTML=visible.map(x=>{
   const on=state.saved.includes(x.id),action=on?'取消收藏':'收藏';
   return `<article>
   <a href="${path(x)}" data-visit="${x.id}" target="_blank" rel="noopener">
    <div class="cover" data-cover="${x.cover}">${coverArt(x.cover)}</div>
    <div class="info"><div class="meta"><strong>${esc(x.course)}</strong><span>${esc(x.group)}</span></div>
    <h3>${esc(x.title)}${icon('out')}</h3><p>${esc(x.desc)}</p></div>
   </a>
   <button class="mark" data-mark="${x.id}" aria-label="${action}《${esc(x.title)}》" title="${action}" aria-pressed="${on}">${icon('bookmark')}</button>
  </article>`;
 }).join('');
 if(!visible.length){
   const msg=entries.length?'没有匹配的资源，请试试其他关键词。':tab==='recent'?'尚未打开课程。访问后的资源会按时间排序。':'还没有收藏，点击资源右上角的书签即可收藏。';
   $('results').innerHTML=`<div class="empty">${msg}<button class="tool" id="again">${entries.length?'清除筛选':'浏览全部资源'}</button></div>`;
   $('again').onclick=()=>switchTab(entries.length?tab:'all');
 }
}
function switchTab(name){
 tab=name;group='';$('q').value='';$('tabTitle').textContent=titles[tab];
 document.querySelectorAll('[data-tab]').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 $('tabTitle').closest('.heading').style.marginTop=tab==='all'&&picks().length?'':'32px';
 showcase();filters();results();
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;save();results()});
$('groups').onclick=e=>{
 const el=e.target.closest('button');if(!el)return;
 group=el.dataset.group;
 for(const b of $('groups').children)b.setAttribute('aria-pressed',b===el);
 results();
};
$('q').oninput=results;
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='/'&&e.target!==$('q')){e.preventDefault();$('q').focus();$('q').select()}
 if(e.key==='Escape'&&e.target===$('q')){$('q').value='';results();$('q').blur()}
});
function visit(e){
 const a=e.target.closest('a[data-visit]');
 if(!a||e.button>1)return;
 const id=a.dataset.visit;
 state.recent=[id,...state.recent.filter(v=>v!==id)];save();
 if(active===id)$('start').firstChild.textContent='再次打开';
 if(tab==='recent')setTimeout(results,0);
}
document.addEventListener('click',visit);
document.addEventListener('auxclick',visit);
$('results').onclick=e=>{
 const b=e.target.closest('[data-mark]');if(!b)return;
 const id=b.dataset.mark;
 state.saved=state.saved.includes(id)?state.saved.filter(v=>v!==id):[id,...state.saved];
 save();results();($('results').querySelector('[data-mark="'+id+'"]')||$('results').querySelector('button')||$('q')).focus({preventScroll:true});
};
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
function stats(msg=''){
 $('stats').textContent='已收藏 '+state.saved.filter(find).length+' 项，访问过 '+state.recent.filter(find).length+' 项。';
 $('feedback').textContent=msg;
}
$('settings').onclick=$('profile').onclick=()=>{stats();$('backup').showModal()};
$('export').onclick=()=>download('chipdesk-records.json',JSON.stringify(state,null,2),'application/json');
$('restore').onclick=()=>$('upload').click();
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{
  const loaded=parse(await file.text());
  if(confirm('用这份备份替换当前工作台记录和偏好？')){state=loaded;save();theme();switchTab(tab);stats('已导入。')}
 }catch{stats('无法识别文件，请选择工作台导出的 JSON 备份。')}
};
$('clear').onclick=()=>{if(confirm('清空最近访问？收藏会保留。')){state.recent=[];save();switchTab(tab);stats('已清空。')}};
$('reset').onclick=()=>{if(confirm('删除当前工作台的收藏、访问记录和偏好？如需保留，请先导出。')){state=blank();save();theme();switchTab('all');stats('已重置。')}};

// The editor stages the catalog in memory. Only a downloaded catalog changes the portable site.
const form=$('editor'),field=k=>form.elements.namedItem(k);
let index=0,dirty=false,staged=false;
field('cover').innerHTML=Object.entries(covers).map(([id,name])=>`<option value="${id}">${name}</option>`).join('');
function select(i,message=''){
 index=i;dirty=false;
 const x=data[i]||{cover:'mac'};
 $('choose').innerHTML=data.map((entry,j)=>`<option value="${j}">${j+1} · ${esc(entry.title)}</option>`).join('')+(i===data.length?'<option>新资源</option>':'');
 $('choose').selectedIndex=i;
 $('suggestions').innerHTML=groups().map(g=>`<option value="${esc(g)}"></option>`).join('');
 for(const k of ['id','title','course','group','desc','tags','cover'])field(k).value=x[k]||'';
 field('pick').checked=!!x.pick;
 $('remove').disabled=data.length===1||!data[i];
 $('up').disabled=!i||!data[i];$('down').disabled=i>=data.length-1;
 $('report').textContent=message||(staged?'仅在本页预览，记得下载清单。':'共 '+data.length+' 项');
}
function discard(){return !dirty||confirm('放弃尚未应用的表单修改？')}
$('edit').onclick=()=>{if(!dirty)select(Math.min(index,data.length-1));$('manager').showModal()};
$('choose').onchange=e=>{if(discard())select(e.target.selectedIndex);else $('choose').selectedIndex=index};
$('add').onclick=()=>{if(discard()){select(data.length);field('title').focus()}};
form.oninput=e=>{if(e.target!==$('choose')){dirty=true;$('report').textContent='有未应用的修改。'}};
function stage(i){
 staged=true;select(i);switchTab('all');
}
function apply(){
 if(!form.reportValidity())return false;
 const x=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));x.pick=field('pick').checked;
 if(data.some((other,j)=>j!==index&&x.id===other.id)){$('report').textContent='文件名已存在，请修改。';return false}
 if(!goodCatalog([x])){$('report').textContent='请检查文件名和必填项。';return false}
 data[index]=x;stage(index);return true;
}
form.onsubmit=e=>{e.preventDefault();apply()};
function move(step){
 if(dirty&&!apply())return;
 const j=index+step;
 if(j<0||j>=data.length)return;
 [data[j],data[index]]=[data[index],data[j]];stage(j);
}
$('up').onclick=()=>move(-1);$('down').onclick=()=>move(1);
$('remove').onclick=()=>{
 if(confirm('从清单移除《'+data[index].title+'》？原文件仍会保留。')){
  data.splice(index,1);stage(Math.min(index,data.length-1));
 }
};
$('publish').onclick=()=>{
 if((dirty||index===data.length)&&!apply())return;
 download('catalog.js','window.CHIPDESK = '+JSON.stringify(data,null,2)+';\n','text/javascript');
 $('report').textContent='请将下载的 catalog.js 放回站点根目录。';
};
theme();switchTab('all');
})();
