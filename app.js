'use strict';
(() => {
const {sections, path, books, sources, chapters, jobs, parts, entryPoints} = window.HANDBOOK;
const {repos,codes}=window.CODE_INDEX;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const byId = Object.fromEntries(chapters.map(c=>[c.id,c]));
const groups = Object.keys(sections);
const inGroup = group => chapters.filter(c=>c.group===group);
// 对外展示练习序号，保存时沿用原项目的 step，保留历史记录。
const units=path.flatMap(s=>s.units);
const track=units.flatMap(u=>u.ids.map(id=>byId[id]));
const core=new Set(track.map(c=>c.id));
const stageOf=id=>path.findIndex(s=>s.units.some(u=>u.ids.includes(id))||s.extra.some(([,ids])=>ids.includes(id)));
const levels={main:'实习主线',extra:'按需补充',elective:'方向拓展',project:'项目清单'};
const level=id=>id==='jd'?'project':core.has(id)?'main':stageOf(id)>=0?'extra':'elective';
const stageUrl=i=>'#path/stage/'+(i+1);
const taskNumber=u=>units.indexOf(u)+1;
const taskUrl=u=>'#path/jd/'+taskNumber(u);
const taskDone=u=>state.done.jd?.includes(u.step)??false;
const taskName=u=>'练习 '+numbered(taskNumber(u))+' · '+byId.jd.points[u.step];
const codeByChapter=new Map(chapters.map(c=>[c.id,codes.filter(r=>r.chapters.includes(c.id))]));
const codeId=r=>'code:'+r.repo+':'+r.file+':'+r.symbol;
const codeUrl=r=>'https://github.com/'+repos[r.repo].name+'/blob/'+repos[r.repo].sha+'/'+r.file.split('/').map(encodeURIComponent).join('/')+'#L'+r.start+(r.start!==r.end?'-L'+r.end:'');
const codeTitle=r=>repos[r.repo].name+' · '+r.symbol;
const codeLocation=r=>r.file+' · L'+r.start+(r.start!==r.end?'–'+r.end:'');
const totalTopics=cs=>cs.reduce((n,c)=>n+c.points.length+c.more.length,0);
const numbered = n => String(n).padStart(2,'0');
const esc = v => String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const symbols = {
 path:'M5 16a3 3 0 1 0 .01 0M19 2a3 3 0 1 0 .01 0M8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8',
 course:'M3 5h18v13H3z M10 9l5 2.5-5 2.5zM8 21h8',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 books:'M4 4v16M8 4v16M12 6v14M16 4l5 15',
 save:'M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5z',
 panel:'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M9 4v16',
 sun:'M12 7a5 5 0 1 0 .01 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
 moon:'M20.8 14A9.3 9.3 0 0 1 10 3.2a9 9 0 1 0 10.8 10.8Z',
 code:'m7 6-5 6 5 6m10-12 5 6-5 6M14 4l-4 16',
 terminal:'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M7 9l3 3-3 3m6 0h4',
 branch:'M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4M6 16v-4h12v4',
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 database:'M4 6a8 3 0 1 0 16 0A8 3 0 1 0 4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
 layout:'M3 5h18v15H3zM3 9h18M7 7h.2M9 9v11',
 sigma:'M18 7V4H6l7 8-7 8h12v-3',
 brain:'M12 6a3.5 3.5 0 0 0-7 0Q1 8 4 12q-3 5 2 6a3 3 0 0 0 6 0V6a3.5 3.5 0 0 1 7 0q4 2 1 6 3 5-2 6a3 3 0 0 1-6 0M5 6q0 3 3 3m11-3q0 3-3 3M6 18q0-3 2-3m10 3q0-3-2-3',
 boxes:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 cloud:'M7 19a5 5 0 0 1-1-10 6.5 6.5 0 0 1 12.5 1A4.5 4.5 0 0 1 18 19Z',
 folder:'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2zM3 10h18',
 briefcase:'M4 7h16q1 0 1 1v11H3V8q0-1 1-1M9 7V4h6v3M3 12q9 3 18 0M12 12v3',
 progress:'M12 3a9 9 0 1 1-8.5 6M12 3v9l5 3M3 4v4h4',
 check:'m5 12 4 4L19 6', search:'M17 17l4 4M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 next:'m9 5 7 7-7 7', arrow:'M4 12h16m-6-6 6 6-6 6', back:'M20 12H4m6-6-6 6 6 6',
 x:'M6 6l12 12M6 18 18 6', out:'M6 18 18 6H7m11 0v11', down:'m6 9 6 6 6-6',
 up:'m6 15 6-6 6 6', all:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
 fold:'m7 3 5 5 5-5M7 21l5-5 5 5', expand:'m7 8 5-5 5 5M7 16l5 5 5-5',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4'
};
function icon(name,size=18) {
 let s='<svg class="ico '+name+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" ';
 if(name==='yt')return s+'fill="#f13838"><rect x="1" y="4" width="22" height="16" rx="5"/><path d="M10 8v8l6.5-4Z" fill="white"/></svg>';
 if(name==='bili')return s+'fill="none" stroke="#18a6d5" stroke-width="2.25" stroke-linecap="round"><rect x="2" y="6.5" width="20" height="14" rx="3.5"/><path d="m7 3 3.5 3.5M17 3l-3.5 3.5M8 12v3m8-3v3"/></svg>';
 return s+'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[name]+'"/></svg>';
}
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon,19));
let memory=true;
function get(k,fallback) {try{return JSON.parse(localStorage.getItem('handbook.'+k))??fallback}catch{memory=false;return fallback}}
function put(k,v) {try{localStorage.setItem('handbook.'+k,JSON.stringify(v));return true}catch{memory=false;return false}}
// 片段与阅读章节独立记录。同一条资料在不同学习路径中共用标记。
const statusNames=['未看','正在看','已看并理解'];
const videoId=v=>'video:'+sources[v.key].id+':'+v.from+'-'+(v.to??'');
function readingId(r){
 // 共用书籍主页、整本 PDF 或项目说明的条目，需要靠章节区分。
 const sharedPage=r.url===books[r.book].url||r.book==='mml'||r.book==='design';
 return 'read:'+r.book+':'+(sharedPage?r.chapter:r.url);
}
const extraId=c=>'link:'+c.extra[1];
const materialGroups=new Map(),materialIds=new Set();
function includeMaterial(group,id){
 if(!materialGroups.has(group))materialGroups.set(group,new Set());
 materialGroups.get(group).add(id);
 materialIds.add(id);
}
for(const c of chapters){
 for(const v of c.videos)includeMaterial('course:'+v.key,videoId(v));
 for(const r of c.reads)includeMaterial('book:'+r.book,readingId(r));
 if(c.extra)materialIds.add(extraId(c));
}
codes.forEach(r=>materialIds.add(codeId(r)));
function validMarks(raw){
 return Object.fromEntries(Object.entries(raw||{}).filter(([id,n])=>materialIds.has(id)&&(n===1||n===2)));
}
// 兼容最初按数组下标保存的记录。选读项按名称记录，不改变原大纲的完成条件。
function validRecords(raw){
 const done={},more={};
 for(const c of chapters){
  const points=raw?.done?.[c.id],extra=raw?.more?.[c.id];
  if(Array.isArray(points))done[c.id]=[...new Set(points.filter(i=>Number.isInteger(i)&&i>=0&&i<c.points.length))];
  if(Array.isArray(extra))more[c.id]=[...new Set(extra.filter(p=>c.more.includes(p)))];
 }
 const known=id=>typeof id==='string'&&Object.hasOwn(byId,id);
 const saved=Array.isArray(raw?.saved)?[...new Set(raw.saved.filter(known))]:[];
 return {done,more,saved,recent:known(raw?.recent)?raw.recent:'',marks:validMarks(raw?.marks),
  theme:raw?.theme==='light'||raw?.theme==='dark'?raw.theme:document.documentElement.dataset.theme||'dark'};
}
let lastPage=get('last','#path');
function goTo(dest){
 location.hash=dest.startsWith('#')?dest:'#'+dest;
}
let state=validRecords(get('records',null));
document.documentElement.dataset.theme=state.theme;
let q='', notifyTimer, view, chapter, group, route, folded=new Set(), rail=new Set(), filter='all', domain='all', device=matchMedia('(max-width: 850px)');
let activeStage=0,levelFilter='all',pendingStep=null,pendingCodeQuery='',repoFilter='all',codeQuery='',shelfFilter='all', statusFilter='all', searchIndex=-1, oldURL='', scrolls=new Map();
function toast(msg){let n=$('#notice');n.textContent=msg;n.classList.add('show');clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>n.classList.remove('show'),2400)}
function persist(){
 put('records',state);if(!memory)toast('浏览器禁用了本地存储，本次进度仅在当前页面保留');
}
function exportData(){
 return {format:1,...validRecords(state),last:lastPage};
}
function updateTheme(){
 let dark=document.documentElement.dataset.theme==='dark';
 $('#theme').innerHTML=icon(dark?'sun':'moon',20);
 $('#theme').title=dark?'切换到浅色':'切换到深色';
}
function done(c){return (state.done[c.id]||[]).length===c.points.length}
function nDone(cs){return cs.filter(done).length}
function progress(cs){let n=nDone(cs);return '<div class="meter" aria-hidden="true"><i style="width:'+(cs.length?100*n/cs.length:0)+'%"></i></div>'}
const pages={path:['path','学习路线'],all:['all','全部知识点'],courses:['course','课程索引'],books:['books','推荐书单'],code:['code','GitHub 源码'],saved:['save','我的收藏']};
const active=match=>match?' active':'';
function nav(){
 const previous=$('#nav').scrollTop;
 const counts={saved:state.saved.length};
 let h=Object.entries(pages).map(([k,[ic,title]])=>'<a class="navlink'+active(k===view&&chapter?.id!=='jd')+'" href="#'+k+'">'+icon(ic)+title+(counts[k]?'<small>'+counts[k]+'</small>':'')+'</a>').join('');
 h+='<a class="navlink'+active(chapter?.id==='jd')+'" href="#path/jd">'+icon('folder')+'岗位助手项目<small>'+(state.done.jd?.length||0)+'/'+units.length+'</small></a>';
 h+='<div class="navcap">学科目录</div>';
 for(const g of groups){
  const open=rail.has(g),s=sections[g];
  h+='<div class="navrow'+active(group===g&&view==="g")+'"><a href="#g/'+g+'">'+icon(s.icon)+s.title+'</a><button aria-label="'+(open?'收起':'展开')+s.title+'" aria-expanded="'+open+'" data-fold="'+g+'">'+icon(open?'down':'next',14)+'</button></div>';
  if(open) h+='<div class="subnav">'+inGroup(g).map(c=>'<a class="'+active(c.id===chapter?.id)+'" href="#g/'+g+'/'+c.id+'">'+esc(c.title)+'</a>').join('')+'</div>';
 }
 $('#nav').innerHTML=h;
 $('#nav').scrollTop=previous;
 let child=$('#nav .subnav .active');
 if(child&&view==='g'&&child.offsetTop+child.offsetHeight>$('#nav').scrollTop+$('#nav').clientHeight)$('#nav').scrollTop=child.offsetTop-$('#nav').clientHeight/2;
 $('#local').innerHTML='<button data-act="record">'+icon('progress')+'学习记录'+icon('next',14)+'</button>';
}
const external=(url,body,cls='',tip='')=>'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" '+(tip?'title="'+esc(tip)+'" aria-label="'+esc(tip)+'"':'')+'>'+body+'</a>';
function statusOf(id){
 const ids=materialGroups.get(id);
 if(!ids)return state.marks[id]||0;
 let touched=0,understood=0;
 for(const key of ids){
  if(state.marks[key])touched++;
  if(state.marks[key]===2)understood++;
 }
 return understood===ids.size?2:touched?1:0;
}
function statusOptions(n){
 return statusNames.map((name,i)=>'<option value="'+i+'"'+(i===n?' selected':'')+'>'+name+'</option>').join('');
}
function statusPicker(id,title){
 const n=statusOf(id),size=materialGroups.get(id)?.size;
 const label=(size>1?'全部 '+size+' 项 · ':'')+title+'的学习状态';
 return '<label class="mark" data-state="'+n+'" title="'+esc(label)+'">'+
  '<span aria-hidden="true">'+statusNames[n]+'</span>'+icon('down',13)+
  '<select aria-label="'+esc(label)+'" data-mark="'+esc(id)+'">'+statusOptions(n)+'</select></label>';
}
function changeStatus(control){
 const id=control.dataset.mark,n=Number(control.value);
 if(!statusNames[n]||(!materialGroups.has(id)&&!materialIds.has(id)))return;
 for(const key of materialGroups.get(id)||[id]){
  if(n===0)delete state.marks[key];else state.marks[key]=n;
 }
 persist();
 if(statusFilter!=='all'&&['books','courses','code'].includes(view)){repaint();return}
 const label=control.closest('.mark');
 label.dataset.state=n;
 label.querySelector('span').textContent=statusNames[n];
}
function vUrl(v){
 let s=sources[v.key];
 return s.n?'https://www.bilibili.com/video/'+s.id+'/'+(v.from>1?'?p='+v.from:''):'https://www.youtube.com/watch?v='+s.id+(v.from?'&t='+v.from+'s':'');
}
function marker(v){
 let s=sources[v.key];
 if(!s.n)return v.label||'全片';
 if(s.n===1)return Math.max(1,Math.round(v.dur/60))+' 分钟';
 return 'P'+v.from+(v.to!==v.from?'–'+v.to:'');
}
function short(c){
 let b=c.videos.find(v=>sources[v.key].n),y=c.videos.find(v=>!sources[v.key].n),r=c.reads[0];
 function quick(id,url,body,tip){
  const n=statusOf(id);
  return external(url,body,'mini mark-'+n,tip+' · '+statusNames[n]);
 }
 return '<div class="short">'+quick(videoId(b),vUrl(b),icon('bili',17)+'<span>B 站</span>','B 站 · '+sources[b.key].title+' · '+marker(b))+
 quick(videoId(y),vUrl(y),icon('yt',17)+'<span>YouTube</span>','YouTube · '+sources[y.key].title+' · '+marker(y))+
 quick(readingId(r),r.url,icon('book',16)+'<span>'+(books[r.book].label?'配套':{书:'教材',文档:'文档',讲义:'讲义'}[books[r.book].kind])+'</span>',books[r.book].title+' · '+r.chapter+' · '+(books[r.book].label||'在线阅读'))+'</div>';
}
function checkbox(c){
 const value=done(c),any=state.done[c.id]?.length;
 return '<button type="button" role="checkbox" aria-checked="'+(value?'true':any?'mixed':'false')+'" class="check'+(value?' checked':any?' partial':'')+'" data-check="'+c.id+'" aria-label="'+(value?'取消完成':'标为完成')+' '+esc(c.title)+'">'+icon('check',15)+'</button>';
}
function link(c,place=view){
 if(place==='path')return '#path/'+c.id;
 if(['saved','all'].includes(place))return '#'+place+'/'+c.id;
 return '#g/'+c.group+'/'+c.id;
}
function row(c,next=false){
 const tier=level(c.id),label=view==='path'?(next?'下一步':''):levels[tier];
 const points=c.id==='jd'?units.map(u=>c.points[u.step]):c.points;
 let selected=state.done[c.id]?.length||0;
 return '<article class="lesson'+(done(c)?' finished':'')+'">'+checkbox(c)+'<a class="subject" href="'+link(c)+'"><div class="lessonTitle">'+esc(c.title)+(label?'<span class="tag '+tier+'">'+label+'</span>':'')+(selected&&!done(c)?'<small>'+selected+'/'+c.points.length+'</small>':'')+'</div><div class="topics">'+points.map(esc).join('<b>·</b>')+'</div></a>'+short(c)+'<a href="'+link(c)+'" class="arrowlink" aria-label="查看 '+esc(c.title)+' 全部资源">'+icon('next',16)+'</a></article>';
}
function stageTask(u){
 return '<div class="assignment"><label><input type="checkbox" data-step="'+u.step+'" aria-label="完成'+esc(taskName(u))+'"'+(taskDone(u)?' checked':'')+'></label>'+
  '<a href="'+taskUrl(u)+'"><b>'+icon('terminal',16)+esc(taskName(u))+'</b><span>'+esc(u.goal)+'</span>'+icon('next',16)+'</a></div>';
}
const visible=complete=>filter==='all'||(filter==='done')===complete;
const matching=c=>(levelFilter==='all'||levelFilter===level(c.id))&&visible(done(c));
function section(key,title,cs){
 const list=cs.filter(matching);
 if(!list.length)return '';
 const scope=cs.filter(c=>levelFilter==='all'||levelFilter===level(c.id));
 return '<section class="stage"><h2><button data-stage="'+key+'" aria-expanded="'+!folded.has(key)+'"><span class="number">'+icon(sections[key].icon,19)+'</span><span>'+title+'</span><span class="count">'+nDone(scope)+' / '+scope.length+'</span>'+icon(folded.has(key)?'down':'up',17)+'</button></h2>'+(folded.has(key)?'':'<div class="rows">'+list.map(c=>row(c)).join('')+'</div>')+'</section>';
}
function empty(title,sub=''){return '<div class="empty">'+title+(sub?'<p>'+sub+'</p>':'')+'</div>'}
// 每组先学章节再做练习，允许从任意阶段进入。
function nextAction(stage){
 for(const u of stage.units){
  const lesson=u.ids.map(id=>byId[id]).find(c=>!done(c));
  if(lesson)return {lesson,url:link(lesson,'path'),text:lesson.title};
  if(!taskDone(u))return {url:taskUrl(u),text:taskName(u)};
 }
 return null;
}
function suggestedStage(){
 const i=path.findIndex(nextAction);
 return i===-1?path.length-1:i;
}
function planOverview(){
 const stages=path.map((s,i)=>{
  const cs=s.units.flatMap(u=>u.ids.map(id=>byId[id]));
  return '<a href="'+stageUrl(i)+'"><b>'+numbered(i+1)+'　'+esc(s.title)+'</b><span>'+esc(s.heading)+'</span><small>'+nDone(cs)+' / '+cs.length+' 章</small>'+icon('next',15)+'</a>';
 }).join('');
 return '<details class="overview"><summary>路线总览 '+icon('down',14)+'</summary><div>'+stages+
  '<p>从第 1 阶段就开始做项目。每阶段两次练习，遇到卡点再看“按需补充”。可以同步练习算法题。</p>'+
  '<p>当别人能复现项目，你能现场演示、独立改代码、解释评测结果和一次失败，就可以对照岗位要求开始试投。</p></div></details>';
}
function roadmapHeader(){
 return '<div class="road-head"><h1>AI 应用开发学习路线</h1><div class="road-progress"><div>主线进度 <strong>'+nDone(track)+' / '+track.length+' 章</strong></div>'+progress(track)+'</div>'+
 '<div class="road-intro"><p>分 '+path.length+' 个阶段，独立做出一个实习岗位分析助手。</p>'+planOverview()+'</div></div>'+
 '<nav class="steps" aria-label="学习阶段">'+path.map((s,i)=>{
  const complete=!nextAction(s);
  return '<a href="'+stageUrl(i)+'"'+(i===activeStage?' aria-current="step"':'')+(complete?' class="complete"':'')+'><span>'+(complete?icon('check',16):numbered(i+1))+'</span>'+esc(s.title)+'</a>';
 }).join('')+'</nav>';
}
function preview([file,...data]){
 return '<div class="sample"><div>'+icon('code',16)+'<code>'+esc(file)+'</code><small>产物示例</small></div><dl>'+
  data.map((v,i)=>i%2?'<dd>'+esc(v)+'</dd>':'<dt>'+esc(v)+'</dt>').join('')+'</dl></div>';
}
function stageCard(stage,action){
 const unit=stage.units.find(u=>!taskDone(u));
 const next=path.findIndex((s,i)=>i>activeStage&&nextAction(s));
 const other=next===-1?path.findIndex(nextAction):next;
 const label=action?(action.lesson?(state.done[action.lesson.id]?.length?'继续学习':'学习')+' · ':'去做')+action.text:
  other>=0?'进入阶段 '+numbered(other+1)+' · '+path[other].title:'复盘项目';
 const url=action?.url||(other>=0?stageUrl(other):'#path/jd');
 const secondary=action?.lesson&&unit?'<a href="'+taskUrl(unit)+'">直接做练习 '+icon('next',14)+'</a>':
  url!=='#path/jd'?'<a href="#path/jd">项目清单 '+icon('next',14)+'</a>':'';
 return '<section class="focus-card"><div><div class="eyebrow">阶段 '+numbered(activeStage+1)+' / '+numbered(path.length)+(action?'':' · 已完成')+'</div>'+
  '<h2>'+esc(stage.heading)+'</h2><p>'+esc(stage.goal)+'</p><div class="actions"><a class="primary" href="'+url+'">'+esc(label)+icon('arrow',16)+'</a>'+secondary+'</div></div>'+
  preview(stage.preview)+'</section>';
}
function stageNav(i,back){
 const stage=path[i];
 if(!stage)return back?'<a href="#all">'+icon('all',16)+' 全部知识点</a>':'<a href="#path/jd">项目清单 '+icon('arrow')+'</a>';
 return '<a href="'+stageUrl(i)+'">'+(back?icon('back'):'')+'<span>'+(back?'上一阶段':'下一阶段')+'<br><b>'+esc(stage.title)+'</b></span>'+(back?'':icon('arrow'))+'</a>';
}
function roadmap(){
 const stage=path[activeStage],action=nextAction(stage);
 const rows=stage.units.map(u=>{
  const lessons=u.ids.map(id=>byId[id]).filter(c=>visible(done(c))).map(c=>row(c,c===action?.lesson)).join('');
  const exercise=visible(taskDone(u))?stageTask(u):'';
  return (lessons||exercise)?'<section class="stage">'+lessons+exercise+'</section>':'';
 }).join('');
 const count=stage.extra.reduce((sum,[,ids])=>sum+ids.length,0);
 return roadmapHeader()+stageCard(stage,action)+
  '<div class="bar syllabus"><div><h2>本阶段清单</h2><p>按顺序学，掌握后勾选。已经会的可以直接做练习。</p></div>'+completionFilter()+'</div>'+
  (rows||empty(filter==='done'?'本阶段还没有已完成的内容':'本阶段已完成','切换到“全部”查看完整清单。'))+
  '<details class="supplement"><summary>'+icon('books')+'按需补充 <small>'+count+' 章 · 不计入主线</small>'+icon('down',16)+'</summary>'+
  stage.extra.map(([reason,ids])=>'<div><span>'+esc(reason)+'</span>'+refChips(ids.map(id=>byId[id]),'path')+'</div>').join('')+'</details>'+
  '<div class="adjacent">'+stageNav(activeStage-1,true)+stageNav(activeStage+1,false)+'</div>';
}
function completionFilter(){return chips({all:'全部',todo:'未完成',done:'已完成'},filter,'filter')}
function chips(items,chosen,attr){
 return '<div class="choices">'+Object.entries(items).map(([k,t])=>'<button data-'+attr+'="'+k+'" class="'+active(k===chosen)+'" aria-pressed="'+(chosen===k)+'">'+t+'</button>').join('')+'</div>';
}
function intro(title,desc){return '<div class="heading"><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>'}
function directory(){
 let h='',blocks=[],cs=chapters;
 if(view==='path')return roadmap();
 if(view==='all'){
   h=intro('全部知识点',groups.length+' 个分类 · '+chapters.length+' 章 · '+totalTopics(chapters)+' 个知识点（含选读）。先走实习主线，需要时再查补充与拓展。');
   blocks=groups.map(g=>[g,sections[g].title,inGroup(g)]);
 }else if(view==='saved'){
   cs=state.saved.map(id=>byId[id]).filter(Boolean);
   h=intro('我的收藏','已收藏 '+cs.length+' 章，最近收藏的排在前面。');
   if(!cs.length)return h+empty('还没有收藏','打开章节后点右上角的书签，就能在这里找到它。')+'<a class="subtle" href="#all">浏览全部知识点 '+icon('arrow')+'</a>';
 }else{
   cs=inGroup(group);
   h=intro(sections[group].title,cs.length+' 章 · '+totalTopics(cs)+' 个知识点（含选读） · '+cs.filter(c=>core.has(c.id)).length+' 章已列入实习主线');
 }
 const collapse=blocks.some(([key,,list])=>list.some(matching)&&!folded.has(key));
 const layers='<label class="chooser"><select id="level" aria-label="按学习层级筛选">'+Object.entries({all:'全部层级',...levels}).map(([id,title])=>'<option value="'+id+'"'+(levelFilter===id?' selected':'')+'>'+title+' · '+(id==='all'?cs.length:cs.filter(c=>level(c.id)===id).length)+'</option>').join('')+'</select>'+icon('down',15)+'</label>';
 h+='<div class="bar directory-bar">'+completionFilter()+'<div class="extras">'+layers+(blocks.length?'<button class="subtle" data-act="'+(collapse?'fold':'expand')+'">'+icon(collapse?'fold':'expand',15)+(collapse?'全部收起':'全部展开')+'</button>':'<span class="subtle">已完成 '+nDone(cs)+' / '+cs.length+'</span>')+'</div></div>';
 const rows=blocks.length?blocks.map(t=>section(...t)).join(''):cs.filter(matching).map(c=>row(c)).join('');
 return h+(rows||empty('没有符合筛选条件的章节','切换到“全部”和“全部层级”查看完整列表。'));
}
// 单集直达只负责导航。状态仍归属原有片段，避免升级时拆散历史标记。
function episodeLink(key,p){
 const [name,duration]=parts[key][p];
 const time=Math.floor(duration/60)+':'+numbered(duration%60);
 return external(vUrl({key,from:p}),'<b>P'+p+'</b><span>'+esc(name)+'</span><small>'+time+'</small>','episode',sources[key].title+' · P'+p+' · '+name);
}
function episodeList(key,vs){
 if(!parts?.[key])return '';
 const list=[...new Set(vs.flatMap(v=>Array.from({length:v.to-v.from+1},(_,i)=>v.from+i)))].sort((a,b)=>a-b);
 if(list.length<2)return '';
 return '<details class="episodes" data-pane="'+key+'"><summary>按分集直达 · '+list.length+' 集 '+icon('down',14)+'</summary><div>'+list.map(p=>episodeLink(key,p)).join('')+'</div></details>';
}
function clipList(c,bili){
 const ids=[...new Set(c.videos.filter(v=>Boolean(sources[v.key].n)===bili).map(v=>v.key))];
 return '<div class="resource"><h3>'+icon(bili?'bili':'yt',22)+(bili?'B 站':'YouTube')+'</h3>'+ids.map((k,i)=>{
  const vs=c.videos.filter(v=>v.key===k),s=sources[k];
  const times=vs.filter(v=>v.label||s.n>1||vs.length>1);
  const badge=s.unchecked?'原链接 · 待核验':i?'补充':'首选';
  const meta='<span><small class="priority'+(!i&&!s.unchecked?' first':'')+'">'+badge+'</small>'+esc(s.author)+(s.n===1?' · '+marker(vs[0]):'')+'</span>';
  const parts=times.map(v=>{
   const range=esc(marker(v)),tip=s.n?'从第 '+v.from+' 集开始 · 约 '+Math.ceil(v.dur/60)+' 分钟':'从 '+(v.label||'开头')+' 播放';
   const jump=external(vUrl(v),'<span>'+esc(v.name)+' <b>'+range+'</b></span>'+icon('out',13),'segment',(v.name||s.title)+' · '+tip);
   return '<div class="part">'+jump+statusPicker(videoId(v),s.title+' · '+(v.name||range))+'</div>';
  }).join('');
  const single=parts?'':statusPicker(videoId(vs[0]),s.title);
  return '<div class="entry"><div class="meta">'+meta+single+'</div>'+external(vUrl(vs[0]),esc(s.title)+icon('out',16),'exttitle')+(parts?'<div class="segments">'+parts+'</div>':'')+episodeList(k,vs)+'</div>';
 }).join('')+'</div>';
}
function readingRow(id,url,kind,title,subtitle,tip,first=false){
 const body='<span class="readic">'+icon(kind,19)+'</span><span class="readbody"><strong>'+(first?'<small class="priority first">首选</small>':'')+esc(title)+' '+icon('out',15)+'</strong><span>'+esc(subtitle)+'</span></span>';
 return '<div class="refrow">'+external(url,body,'reading',tip||title)+statusPicker(id,title+' · '+subtitle)+'</div>';
}
function codeRow(r,showChapters=false){
 const repo=repos[r.repo];
 const label='<span class="source-name">'+esc(repo.name)+' · '+repo.sha.slice(0,7)+'</span>'+
  '<strong>'+esc(r.symbol)+' '+icon('out',14)+'</strong>'+
  '<code>'+esc(codeLocation(r))+'</code><span class="hint">'+esc(r.hint)+'</span>';
 return '<article class="source-row"><div class="source-main">'+
  external(codeUrl(r),label,'source-link',codeTitle(r)+' · '+codeLocation(r)+' · '+r.hint)+
  (showChapters?refChips(r.chapters.map(id=>byId[id])):'')+'</div>'+
  statusPicker(codeId(r),codeTitle(r))+'</article>';
}
function codeMatches(r,terms){
 const haystack=normal([codeTitle(r),r.file,r.hint,...r.chapters.map(id=>byId[id].title)].join(' '));
 return terms.every(t=>haystack.includes(t));
}
function codeList(){
 const terms=codeQuery.split(/\s+/).map(normal).filter(Boolean);
 const visible=codes.filter(r=>(domain==='all'||r.chapters.some(id=>byId[id].group===domain))&&
  (repoFilter==='all'||r.repo===repoFilter)&&(statusFilter==='all'||statusOf(codeId(r))===Number(statusFilter))&&codeMatches(r,terms));
 return '<div class="totals" aria-live="polite">'+visible.length+' 处源码 · '+new Set(visible.map(r=>r.repo)).size+' 个仓库</div>'+
  (visible.map(r=>codeRow(r,true)).join('')||empty('没有匹配的源码','请检查搜索词和筛选条件。'));
}
function codeShelf(){
 const options=Object.entries(repos).sort((a,b)=>a[1].name.localeCompare(b[1].name)).map(([k,r])=>
  '<option value="'+k+'" '+(repoFilter===k?'selected':'')+'>'+esc(r.name)+'</option>').join('');
 return intro('GitHub 源码索引','每次追踪一个功能。点击函数或文件跳到固定版本的对应行，学习标记与章节同步。')+
  '<div class="code-bar"><label class="code-query">'+icon('search',17)+'<input type="search" id="code-query" aria-label="搜索源码" placeholder="仓库、文件、函数或功能" value="'+esc(codeQuery)+'"></label>'+
  '<label class="chooser"><select aria-label="按仓库筛选" id="repo-filter"><option value="all">全部仓库</option>'+options+'</select>'+icon('down',15)+'</label>'+
  select()+statusSelect()+'</div><div id="code-list">'+codeList()+'</div>';
}
function jobNotes(c){
 if(!c.jobs?.length)return '';
 return '<details class="jobs"><summary>对应岗位 <span>'+c.jobs.map(id=>esc(id+' '+jobs[id][0])).join(' · ')+'</span>'+icon('down',15)+'</summary>'+
 c.jobs.map(id=>{const [name,role,note]=jobs[id];return '<p><strong>'+id+'　'+esc(name)+' · '+esc(role)+'</strong>'+esc(note)+'</p>'}).join('')+
 '<div class="meta">摘自本地岗位记录，投递前请核实岗位条件。 '+external('JD收集归纳与总结.md','查看岗位原文 '+icon('out',13),'note-link')+'</div></details>';
}
function topicControl(c,point,i,extra=false){
 const checked=extra?state.more[c.id]?.includes(point):state.done[c.id]?.includes(i);
 return '<label><input type="checkbox" data-'+(extra?'extra':'point')+'="'+i+'"'+(checked?' checked':'')+'><span>'+
  (c.id==='jd'&&!extra?numbered(taskNumber(units.find(u=>u.step===i)))+'　':'')+esc(point)+'</span></label>';
}
function projectPlan(c){
 const content=path.map((s,i)=>{
  const steps=s.units.map(u=>{
   const next=units[taskNumber(u)];
   const nextLink=next?'<a class="after-task" href="'+link(byId[next.ids[0]],'path')+'">接着学 · '+esc(byId[next.ids[0]].title)+' '+icon('arrow',14)+'</a>':'';
   return '<article'+(pendingStep===u.step?' class="target-task"':'')+'>'+topicControl(c,c.points[u.step],u.step)+
    '<p>'+esc(u.goal)+'</p><p>'+esc(u.task)+'</p>'+refChips(u.refs.map(k=>byId[k]),'path')+(taskDone(u)?nextLink:'')+'</article>';
  }).join('');
  return '<h3><a href="'+stageUrl(i)+'">阶段 '+numbered(i+1)+' · '+esc(s.heading)+' '+icon('arrow',15)+'</a></h3>'+steps;
 }).join('');
 return '<p class="project-intro">每阶段完成两次练习，和学习路线共用勾选记录。使用脱敏样本，保留原始编号。</p>'+
 '<div class="project-links">'+external('JD收集归纳与总结.md','岗位样本 '+icon('out',13),'segment')+
 external('AI应用开发学习地图与GitHub源码索引.md','学习地图原文 '+icon('out',13),'segment')+'</div>'+
 '<div class="tasks">'+content+'</div>';
}
function studyEntry(c,index){
 const pick=entryPoints[c.id]?.[index];
 if(pick?.source){
  const r=codeByChapter.get(c.id).find(r=>r.symbol===pick.source);
  if(r)return external(codeUrl(r),icon('code',16)+'GitHub · '+esc(r.symbol)+icon('out',14),'first-link',codeTitle(r)+' · '+codeLocation(r)+' · '+r.hint);
 }
 if(typeof pick==='string'){
  const [key,part]=pick.split('/');
  if(sources[key].n){
   const ep=parts[key]?.[part];
   if(ep)return external(vUrl({key,from:+part}),icon('bili',17)+'B 站 P'+part+' · '+esc(ep[0].replace(/^.*?[-、]\d+[.、-]|^\d+(?:\.\d+)?[.、_\s-]\s*/,'').trim())+icon('out',14),'first-link',sources[key].title+' · P'+part+' '+ep[0]);
  }else{
   const v=c.videos.find(v=>v.key===key&&(!part||v.name===part));
   if(v)return external(vUrl(v),icon('yt',17)+'YouTube · '+esc(v.name||sources[key].title)+icon('out',14),'first-link');
  }
 }
 const read=pick?.chapter?byId[pick.chapter].reads[pick.read]:c.reads[pick]||c.reads.find(r=>!books[r.book].label)||c.reads[0];
 return external(read.url,icon('book',16)+(pick==null?'本章参考 · ':'')+esc(read.chapter)+icon('out',14),'first-link',books[read.book].title+' · '+read.chapter);
}
function following(c){
 const unit=units.find(u=>u.ids.includes(c.id));
 if(!unit)return null;
 const next=byId[unit.ids[unit.ids.indexOf(c.id)+1]];
 return next?{url:link(next,'path'),text:next.title}:{url:taskUrl(unit),text:taskName(unit)};
}
function guideTarget(c,i){
 if(i>=0)return studyEntry(c,i);
 const action=following(c);
 return '<a class="first-link" href="'+(action?.url||returnHref())+'">'+(action?esc(action.text):'返回目录')+icon('arrow',15)+'</a>';
}
function outlineGuide(c){
 const i=c.points.findIndex((_,i)=>!state.done[c.id]?.includes(i));
 const lead=i>=0?'下一项 · '+esc(c.points[i]):'本章已完成';
 if(!entryPoints[c.id])return '<div class="guide"><strong>'+lead+'</strong>'+guideTarget(c,i)+'</div>';
 const choices=(i<0?'<option value="-1" selected>本章已完成</option>':'')+c.points.map((p,j)=>{
  const label=j===i?'下一项':state.done[c.id]?.includes(j)?'回顾':'查看';
  return '<option value="'+j+'"'+(i===j?' selected':'')+'>'+label+' · '+esc(p)+'</option>';
 }).join('');
 return '<div class="guide"><label class="point-choice" title="选择任意知识点查找资料"><strong>'+lead+'</strong>'+icon('down',14)+
  '<select id="point-choice" aria-label="按知识点定位资料">'+choices+'</select></label>'+
  '<div id="point-target" aria-live="polite">'+guideTarget(c,i)+'</div></div>';
}
function outline(c){
 const main=state.done[c.id]||[],more=state.more[c.id]||[];
 const points=c.id==='jd'?'':c.points.map((p,i)=>topicControl(c,p,i)).join('');
 const extra=c.more.map((p,i)=>topicControl(c,p,i,true)).join('');
 return '<div class="outline"><div class="outhead"><h2>'+(c.id==='jd'?'项目步骤':'学习大纲')+' <small>'+main.length+' / '+c.points.length+'</small></h2>'+
  '<button class="subtle" data-check="'+c.id+'">'+(done(c)?'取消全部完成':'全部标为完成')+'</button></div>'+
  (c.id==='jd'?projectPlan(c):'<div class="topicsgrid">'+points+'</div>'+outlineGuide(c))+
  '<div class="extended"><h3>细分选读 <small>'+more.length+' / '+c.more.length+' · 不计入章节完成</small></h3><div class="topicsgrid">'+extra+'</div></div></div>';
}
function references(c){
 const reads=c.reads.map((r,i)=>{
  const b=books[r.book];
  return readingRow(readingId(r),r.url,b.kind==='书'?'book':'file',b.title,r.chapter+(b.label?' · '+b.label:''),b.title+' · '+b.author+' · '+r.chapter+'　'+b.summary,i===0);
 });
 if(c.extra)reads.push(readingRow(extraId(c),c.extra[1],'file',c.extra[0],new URL(c.extra[1]).hostname));
 return '<h2 class="subhead">教材与参考资料</h2><div class="refs">'+reads.slice(0,4).join('')+
  (reads.length>4?'<details class="more-refs"><summary>补充阅读 · '+(reads.length-4)+' 项 '+icon('down',15)+'</summary>'+reads.slice(4).join('')+'</details>':'')+'</div>';
}
function details(c){
 const onPath=view==='path',main=core.has(c.id),tier=level(c.id),stage=stageOf(c.id);
 const scope=onPath&&main?track:view==='g'?inGroup(c.group):view==='saved'?state.saved.map(id=>byId[id]):groups.flatMap(inGroup);
 const pos=scope.indexOf(c),prev=scope[pos-1],next=scope[pos+1],saved=state.saved.includes(c.id);
 const rows=codeByChapter.get(c.id);
 const context=stage>=0?'<a class="tag '+tier+'" href="'+stageUrl(stage)+'">'+levels[tier]+' · 阶段 '+numbered(stage+1)+' '+esc(path[stage].title)+' '+icon('next',13)+'</a>':'<span class="tag '+tier+'">'+levels[tier]+'</span>';
 const heading='<div class="detailtop"><div><a class="overline" href="#g/'+c.group+'">'+sections[c.group].title+'</a>'+context+'</div>'+
  '<button class="icon-btn bookmark'+active(saved)+'" data-act="save" aria-pressed="'+saved+'" title="'+(saved?'取消收藏':'收藏本章')+'" aria-label="'+(saved?'取消收藏':'收藏本章')+'">'+icon('save',21)+'</button></div>';
 const practice=units.find(u=>u.ids.includes(c.id));
 const practiceLink=practice?'<a href="'+taskUrl(practice)+'" title="'+esc(practice.goal)+'">'+icon('terminal',16)+esc(taskName(practice))+icon('next',14)+'</a>':'';
 const nav='<div class="section-links"><button data-jump="videos">'+icon('course',15)+' 视频</button><button data-jump="references">'+icon('book',15)+' 教材</button>'+
  (rows.length?'<button data-jump="source">'+icon('code',16)+' 源码 '+rows.length+'</button>':'')+practiceLink+'</div>';
 const forward=main||onPath?following(c):next&&{url:link(next),text:next.title};
 const back=onPath&&(!main||stageOf(prev?.id)!==stage)?null:prev;
 const adjacent='<div class="adjacent"><a href="'+(back?link(back):returnHref())+'">'+icon('back')+'<span>'+(back?'上一章<br><b>'+esc(back.title)+'</b>':onPath?'返回阶段清单':'返回目录')+'</span></a>'+
  (forward?'<a href="'+forward.url+'"><span>'+(main?'主线下一步':'下一步')+'<br><b>'+esc(forward.text)+'</b></span>'+icon('arrow')+'</a>':onPath?'<a href="#path">学习路线'+icon('arrow')+'</a>':'<a href="'+returnHref()+'">返回目录'+icon('arrow')+'</a>')+'</div>';
 return '<div class="detail">'+heading+'<h1>'+esc(c.title)+'</h1><p class="outcome"><b>掌握标准</b>'+esc(c.goal)+'</p>'+nav+outline(c)+jobNotes(c)+
  '<section id="videos" class="target" tabindex="-1"><h2 class="subhead">视频索引 <small>任选一门，按需查阅。资料标记与大纲勾选相互独立</small></h2><div class="vids">'+clipList(c,true)+clipList(c,false)+'</div></section>'+
  '<section id="references" class="target" tabindex="-1">'+references(c)+'</section>'+
  (rows.length?'<section id="source" class="target" tabindex="-1"><div class="outhead subhead"><h2>GitHub 源码</h2><a class="subtle" href="#code">全部源码 '+icon('next',14)+'</a></div><div class="refs">'+rows.map(r=>codeRow(r)).join('')+'</div></section>':'')+
  adjacent+'</div>';
}
function statusSelect(){
 return '<label class="chooser"><select aria-label="按学习状态筛选" id="status-filter"><option value="all">全部状态</option>'+statusOptions(Number(statusFilter))+'</select>'+icon('down',15)+'</label>';
}
function select(){
 return '<label class="chooser"><select aria-label="按学科筛选" id="domain"><option value="all">全部学科</option>'+groups.map(g=>'<option value="'+g+'" '+(domain===g?'selected':'')+'>'+sections[g].title+'</option>').join('')+'</select>'+icon('down',15)+'</label>';
}
function refChips(cs,place='g'){return '<div class="related">'+cs.map(c=>'<a href="'+link(c,place)+'">'+esc(c.title)+'</a>').join('')+'</div>'}
function resources(){
 const isBook=view==='books';
 const list=chapters.filter(c=>domain==='all'||c.group===domain),records=isBook?books:sources;
 const items=Object.keys(records).map(k=>{
  const cs=list.filter(c=>isBook?c.reads.some(r=>r.book===k):c.videos.some(v=>v.key===k));
  const typ=isBook?({书:'book',文档:'doc',讲义:'note'}[records[k].kind]):(records[k].n?'bili':'yt');
  return {k,cs,typ,id:(isBook?'book:':'course:')+k};
 }).filter(x=>x.cs.length&&(shelfFilter==='all'||shelfFilter===x.typ)&&(statusFilter==='all'||statusOf(x.id)===Number(statusFilter)));
 const title=isBook?'推荐书单':'课程索引';
 const picker=statusSelect();
 const h=intro(title,isBook?'这里的标记适用于该资料收录的全部内容。点章节名，可单独标记阅读进度。':'这里的标记适用于该课程收录的全部片段。点章节名，可单独标记分集和时间点。')+
 '<div class="bar shelfbar">'+chips(isBook?{all:'全部',book:'书籍',note:'讲义',doc:'文档'}:{all:'全部',bili:'B 站',yt:'YouTube'},shelfFilter,'shelf')+'<div class="selectors">'+picker+select()+'</div></div>';
 return h+'<div class="totals">共 '+items.length+(isBook?' 份资料':' 门课程与单集视频')+'</div>'+
 (items.map(({k,cs,typ,id})=>{
  const s=records[k],url=isBook?s.url:s.n?'https://www.bilibili.com/video/'+s.id+'/':'https://www.youtube.com/watch?v='+s.id;
  const head='<div class="shelftitle">'+external(url,esc(s.title)+icon('out',15),'exttitle')+statusPicker(id,s.title)+'</div>';
  return '<article class="shelfline"><div class="shelfic '+typ+'">'+icon(isBook?(typ==='book'?'book':'file'):typ,22)+'</div><div class="shelfmain">'+head+'<div class="meta">'+esc(s.author)+' · '+(isBook?s.kind+' · '+(s.label||'在线阅读'):(s.n?'B 站'+(s.n>1?' · '+s.n+' 集':''):'YouTube'+(s.unchecked?' · 原链接待核验':'')))+'</div>'+(isBook?'<p>'+esc(s.summary)+'</p>':'')+refChips(cs)+'</div></article>';
 }).join('')||empty('没有匹配的资料','试试其他学科、资料类型或学习状态。'));
}
function download(name,text,type){
 const a=document.createElement('a');
 a.download=name;a.href=URL.createObjectURL(new Blob([text],{type}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function returnHref(){
 if(view==='path'&&chapter)return stageUrl(activeStage);
 return '#'+view+(view==='g'?'/'+group:'');
}
function render(){
 nav();
 let name=view==='g'?sections[group].title:pages[view][1];
 document.title=(chapter?.title||name)+' · AI 学习手册';
 $('#crumb').innerHTML=(chapter?'<a href="'+returnHref()+'">'+icon('back',16)+name+'</a>'+icon('next',13)+'<span>'+esc(chapter.title)+'</span>':'<span>'+name+'</span>');
 $('#content').innerHTML=chapter?details(chapter):view==='code'?codeShelf():['books','courses'].includes(view)?resources():directory();
}
function sidebar(open){
 if(device.matches){
   document.body.classList.toggle('show-nav',open);
   $('#shade').hidden=!open;
   $('#page').inert=open;
   $('#sidebar').inert=!open;
 }else{
   document.body.classList.toggle('no-nav',!open);
   $('#sidebar').inert=!open;
 }
 $('#toggle').setAttribute('aria-expanded',String(open));
}
function routeTo(){
 if(oldURL)scrolls.set(oldURL,window.scrollY);
 const parts=location.hash.slice(1).split('/');
 route=parts[0]||'path';
 const oldView=view;
 view=route==='g'&&Object.hasOwn(sections,parts[1])?'g':Object.hasOwn(pages,route)?route:'path';
 group=view==='g'?parts[1]:null;
 let id=parts[view==='g'?2:1];
 chapter=Object.hasOwn(byId,id)?byId[id]:null;
 if(chapter&&(view==='g'&&group!==chapter.group||view==='saved'&&!state.saved.includes(id)||['books','courses','code'].includes(view)))chapter=null;
 const stage=Number(parts[2])-1;
 const explicit=view==='path'&&id==='stage'&&Number.isInteger(stage)&&!!path[stage];
 const task=view==='path'&&chapter?.id==='jd'?units[Number(parts[2])-1]:null;
 const owningStage=task?path.findIndex(s=>s.units.includes(task)):stageOf(chapter?.id);
 if(view==='path'){
  const target=explicit?stage:owningStage>=0?owningStage:suggestedStage();
  if(target!==activeStage)filter='all';
  activeStage=target;
 }
 pendingStep=task?.step??null;
 if(view!==oldView||view==='g'&&oldURL.split('/')[1]!==group){filter='all';levelFilter='all';shelfFilter='all';statusFilter='all';domain='all';repoFilter='all';codeQuery='';folded.clear()}
 if(view==='code'&&pendingCodeQuery){codeQuery=pendingCodeQuery;pendingCodeQuery=''}
 if(chapter){
   state.recent=chapter.id;persist();
   if(group)rail.add(group);
 }
 if(device.matches)sidebar(false);
 $$('dialog[open]').forEach(d=>d.close());
 const newURL=explicit?stageUrl(activeStage):task?taskUrl(task):chapter?link(chapter):returnHref();
 if(view!==route){try{history.replaceState(null,'',newURL)}catch{location.hash=newURL}}
 lastPage=newURL;
 put('last',newURL);
 render();
 const backToList=!chapter&&(oldURL.startsWith(newURL+'/')||explicit&&oldURL.startsWith('#path/')&&!oldURL.startsWith('#path/stage/'));
 oldURL=newURL;
 window.scrollTo(0,backToList?(scrolls.get(newURL)||0):0);
 $('#content').focus({preventScroll:true});
 if(chapter?.id==='jd'&&pendingStep!==null){
  const target=$('.tasks [data-point="'+pendingStep+'"]');
  target?.scrollIntoView({block:'center'});target?.focus({preventScroll:true});
 }
}
const normal=t=>String(t).normalize('NFKC').toLowerCase().replace(/[\s.·_\-/与和、]/g,'');
const alt={py:'python 编程 语言',git:'github 版本控制',llm:'LLM 语言模型',apps:'人工智能 LLM AI工程',js:'javascript 前端',ts:'typescript 前端',cnn:'计算机视觉 CV',nlp:'自然语言处理',os:'操作系统 OS',math:'ML 机器学习',deep:'DL 深度学习',algo:'DSA 算法',attention:'注意力 Attention',sql:'SQL database MySQL',oop:'OOP 面向对象',rl:'RL 强化学习',api:'接口 后端',net:'network 网络',embed:'embedding 向量库',shell:'terminal 终端 bash',detect:'CV 计算机视觉',web:'web 前端 后端',stream:'流式输出',agent:'智能体 agent',model:'接入 大模型API SDK',graphflow:'工作流 workflow',test:'单元测试 debug',deploy:'上线 服务器 运维',job:'找工作 求职 实习',dp:'DP 动态规划',kb:'本地知识库 RAG',project:'项目实战案例'};
const index=chapters.map(c=>{const bl=c.reads.map(r=>books[r.book]),vl=c.videos.map(v=>sources[v.key]);return {
 c,t:normal(c.title+' '+(alt[c.id]||'')),p:normal([...c.points,...c.more,c.goal,...(c.id==='jd'?units.flatMap(u=>[u.goal,u.task]):[]),...(c.jobs||[]).map(id=>id+' '+jobs[id].slice(0,2).join(' '))].join(' ')),g:normal(sections[c.group].title+' '+(alt[c.group]||'')),r:normal([...bl,...vl].map(r=>r.title+' '+r.author).join(' ')+' '+c.reads.map(r=>r.chapter).join(' ')+' '+c.videos.map(v=>v.name).join(' '))
}});
const episodeIndex=Object.entries(parts||{}).flatMap(([key,pages])=>
 Object.entries(pages).map(([p,[title]])=>({key,p,name:normal(title),course:normal(sources[key].title+' '+sources[key].author)})));
function results(){
 q=$('#query').value.trim();
 const terms=q.split(/\s+/).map(normal).filter(Boolean);
 let rows=index.map(r=>({...r,score:terms.map(t=>r.t.includes(t)?10:r.p.includes(t)?6:r.g.includes(t)?3:r.r.includes(t)?1:0)})).filter(r=>r.score.every(Boolean));
 rows.sort((a,b)=>b.score.reduce((s,v)=>s+v,0)-a.score.reduce((s,v)=>s+v,0)||Number(core.has(b.c.id))-Number(core.has(a.c.id)));
 let related=[];
 if(!q)rows=['syntax','git','api','llm','rag','agent','resume'].map(k=>({c:byId[k]}));
 else for(let [key,s] of [...Object.entries(books),...Object.entries(sources)]){
  if(terms.every(t=>normal(s.title+s.author).includes(t)))related.push(external(s.url||vUrl({key,from:s.n?1:0}),'<span>'+esc(s.title)+'<small>'+esc(s.author)+'</small></span>'+icon('out',16),'result'));
 }
 const matches=terms.length?codes.filter(r=>codeMatches(r,terms)):[];
 const sourceItems=matches.length?'<div class="resultcap">源码直达 · '+matches.length+'</div>'+matches.slice(0,4).map(r=>external(codeUrl(r),'<span>'+esc(codeTitle(r))+'<small>'+esc(codeLocation(r))+'</small></span>'+icon('out',16),'result')).join('')+
  (matches.length>4?'<button class="result" data-show-code>查看全部匹配源码 '+icon('arrow',16)+'</button>':''):'';
 const hits=terms.length?episodeIndex.filter(r=>terms.some(t=>r.name.includes(t)||'p'+r.p===t)&&terms.every(t=>r.name.includes(t)||r.course.includes(t)||'p'+r.p===t)).slice(0,6):[];
 const episodes=hits.length?'<div class="resultcap">B 站分集直达</div>'+hits.map(({key,p})=>external(vUrl({key,from:p}),'<span>'+esc(parts[key][p][0])+'<small>P'+p+' · '+esc(sources[key].title)+'</small></span>'+icon('out',16),'result')).join(''):'';
 function chapterItem({c}){
  const tags=[...c.points,...c.more],match=p=>terms.some(t=>normal(p).includes(t));
  tags.sort((a,b)=>Number(match(b))-Number(match(a)));
  return '<a class="result" href="'+link(c,core.has(c.id)?'path':'g')+'"><span>'+esc(c.title)+'<small>'+esc([levels[level(c.id)],sections[c.group].title,...tags.slice(0,5)].join(' · '))+'</small></span>'+icon('next',16)+'</a>';
 }
 const panel=$('#results');
 const first=q?4:7;
 panel.innerHTML=(rows.length?'<div class="resultcap">'+(q?'相关章节 · '+rows.length:'常用章节')+'</div>'+rows.slice(0,first).map(chapterItem).join(''):'')+
  sourceItems+episodes+(related.length?'<div class="resultcap">资料直达 · '+related.length+'</div>'+related.join(''):'')+
  (rows.length>first?'<div class="resultcap">更多章节</div>'+rows.slice(first).map(chapterItem).join(''):'')||empty('没有找到对应资料','试试 Python、数据库、RAG 或李沐');
 panel.scrollTop=0;searchIndex=-1;
}
function search(){if($('dialog[open]'))return;$('#query').value='';results();$('#search').showModal();$('#query').focus()}
function mergeBackup(raw){
 if(raw.format!==1||!raw.done||!Array.isArray(raw.saved))throw Error();
 const incoming=validRecords(raw);
 if(raw.theme==='dark'||raw.theme==='light'){
  state.theme=raw.theme;document.documentElement.dataset.theme=raw.theme;try{localStorage.setItem('handbook.theme',raw.theme)}catch{}updateTheme();
 }
 for(const key of ['done','more']){
  for(const [id,values] of Object.entries(incoming[key]))state[key][id]=[...new Set([...(state[key][id]||[]),...values])];
 }
 for(const [key,n] of Object.entries(incoming.marks))state.marks[key]=Math.max(n,state.marks[key]||0);
 state.saved=[...new Set([...state.saved,...incoming.saved])];
 if(!state.recent)state.recent=incoming.recent;
 persist();$('#settings').close();repaint();
 toast(memory?'学习记录已合并':'已合并，仅本页暂存，请及时导出');
}
function records(){
 const rec=byId[state.recent],m=$('#settings');
 m.innerHTML='<div class="outhead"><h2>学习记录</h2><button class="icon-btn" aria-label="关闭" data-act="close">'+icon('x')+'</button></div>'+
 '<p>实习主线　'+nDone(track)+' / '+track.length+' 章</p>'+progress(track)+
 '<p>全部学科　'+nDone(chapters)+' / '+chapters.length+' 章</p>'+progress(chapters)+
 '<p>岗位助手项目　'+(state.done.jd?.length||0)+' / '+units.length+' 步</p>'+
 '<p>源码已看并理解　'+codes.filter(r=>statusOf(codeId(r))===2).length+' / '+codes.length+' 处</p>'+
 (rec?'<a class="reading" href="'+link(rec,core.has(rec.id)?'path':'g')+'">最近学习 · '+esc(rec.title)+icon('arrow')+'</a>':'')+
 '<p class="meta">'+(memory?'学习进度、标记和收藏仅保存在当前浏览器，可随时导出 JSON 备份。':'浏览器禁用了本地存储，本次进度仅在当前页面保留，请及时导出备份。')+'</p>'+
 '<div class="recordactions"><button data-act="export" class="segment">导出记录</button><button data-act="import" class="segment">导入记录</button><input type="file" id="restore" accept=".json,application/json" hidden></div>';
 if(!m.open)m.showModal();
}
function repaint(){
 const pane=el=>el.dataset.pane||el.className;
 const old=scrollY,opened=$$('#content details[open]').map(pane);
 render();
 $$('#content details').forEach(el=>{if(opened.includes(pane(el)))el.open=true});
 window.scrollTo(0,old);
}
// 同一手册在多个标签页打开时，使用最新记录，避免用旧状态覆盖其他页面的标记。
function syncRecords(){
 const raw=get('records',null);
 if(!raw?.done||!Array.isArray(raw.saved))return;
 const current=validRecords(raw);
 if(JSON.stringify(current)===JSON.stringify(state))return;
 state=current;
 document.documentElement.dataset.theme=state.theme;updateTheme();
 if(view==='saved'&&chapter&&!state.saved.includes(chapter.id)){
  goTo('saved');
 }else repaint();
}
window.addEventListener('storage',e=>{if(e.key==='handbook.records')syncRecords()});
window.addEventListener('pageshow',e=>{if(e.persisted)syncRecords()});
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a){
   if(a.getAttribute('href')==='#content'){e.preventDefault();$('#content').focus();return}
   if(a.hash===location.hash&&a.getAttribute('href').startsWith('#')&&!e.defaultPrevented){
    $$('dialog[open]').forEach(d=>d.close());
    const overview=$('.overview[open]');
    if(overview)overview.open=false;
    if(device.matches)sidebar(false);
    window.scrollTo(0,0);
   }
   if(a.target==='_blank'&&a.closest('.lesson')){state.recent=a.closest('.lesson').querySelector('[data-check]').dataset.check;persist()}
   return;
 }
 const btn=e.target.closest('button,[data-act]');
 if(!btn)return;
 const d=btn.dataset;
 if(d.jump){
  const el=document.getElementById(d.jump);
  el?.scrollIntoView({block:'start'});el?.focus({preventScroll:true});return;
 }
 if(btn.hasAttribute('data-show-code')){
  $('#search').close();
  repoFilter=domain=statusFilter='all';
  if(view==='code'){codeQuery=q;repaint();window.scrollTo(0,0)}
  else{pendingCodeQuery=q;goTo('code')}
  return;
 }
 if(d.fold){rail.has(d.fold)?rail.delete(d.fold):rail.add(d.fold);nav();return}
 if(d.stage){folded.has(d.stage)?folded.delete(d.stage):folded.add(d.stage);repaint();return}
 if(d.shelf){shelfFilter=d.shelf;repaint();return}
 if(d.filter){filter=d.filter;folded.clear();repaint();return}
 if(d.check){
   let c=byId[d.check];state.done[c.id]=done(c)?[]:c.points.map((_,i)=>i);persist();repaint();return;
 }
 switch(d.act){
  case 'sidebar': sidebar(device.matches?!document.body.classList.contains('show-nav'):document.body.classList.contains('no-nav')); break;
  case 'save': {
   const id=chapter.id,saved=state.saved.includes(id);
   state.saved=saved?state.saved.filter(s=>s!==id):[id,...state.saved];persist();
   if(saved&&view==='saved')goTo('saved');else repaint();toast(saved?'已移出收藏':'已收藏本章');break;
  }
  case 'theme':{
   const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;
   state.theme=t;persist();try{localStorage.setItem('handbook.theme',t)}catch{}updateTheme();break;
  }
  case 'find': search();break;
  case 'close':btn.closest('dialog').close();break;
  case 'fold':folded=new Set(groups);repaint();break;
  case 'expand':folded.clear();repaint();break;
  case 'record':if(device.matches)sidebar(false);records();break;
  case 'export':download('AI学习手册-学习记录.json',JSON.stringify(exportData(),null,2),'application/json');break;
  case 'import':$('#restore').click();break;
 }
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.hasAttribute('data-mark')){changeStatus(t);return}
 if(t.id==='status-filter'){statusFilter=t.value;repaint();return}
 if(t.id==='repo-filter'){repoFilter=t.value;repaint();return}
 if(t.id==='domain'){domain=t.value;repaint()}
 if(t.id==='level'){levelFilter=t.value;folded.clear();repaint();return}
 if(t.id==='point-choice'){
  $('.point-choice strong').textContent=t.selectedOptions[0].textContent;
  $('#point-target').innerHTML=guideTarget(chapter,Number(t.value));
  return;
 }
 if(t.matches('[data-point],[data-step],[data-extra]')){
  const type=t.hasAttribute('data-step')?'step':t.hasAttribute('data-extra')?'extra':'point';
  const c=type==='step'?byId.jd:chapter,i=Number(t.dataset[type]);
  const list=type==='extra'?state.more:state.done,key=type==='extra'?c.more[i]:i;
  const arr=new Set(list[c.id]||[]);
  if(t.checked)arr.add(key);else arr.delete(key);
  list[c.id]=[...arr];persist();repaint();
  $('[data-'+type+'="'+i+'"]')?.focus({preventScroll:true});
 }
 if(t.id==='restore'&&t.files.length){
  try{
   mergeBackup(JSON.parse(await t.files[0].text()));
  }catch{$('#settings').close();toast('请导入本手册导出的有效记录文件')}
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='code-query'){codeQuery=e.target.value;$('#code-list').innerHTML=codeList()}
});
$('#query').addEventListener('input',results);
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'&&$('dialog[open]')){e.preventDefault();$('dialog[open]').close();return}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'||(e.key==='/'&&!$('dialog[open]')&&!e.target.matches('input,textarea,select')&&!e.metaKey&&!e.ctrlKey)){e.preventDefault();search();return}
 if(e.key==='Escape'&&device.matches&&!$('dialog[open]'))sidebar(false);
 if(!$('#search').open||e.target!==$('#query'))return;
 const items=$$('.result');if(!items.length)return;
 if(e.key==='Enter'){e.preventDefault();items[Math.max(0,searchIndex)].click()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();items[searchIndex]?.classList.remove('selected');
  searchIndex=e.key==='ArrowUp'?(searchIndex<=0?items.length-1:searchIndex-1):(searchIndex+1)%items.length;
  items[searchIndex].classList.add('selected');items[searchIndex].scrollIntoView({block:'nearest'});
 }
});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d&&e.clientX>=0){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
function layout(){document.body.classList.remove('no-nav','show-nav');$('#page').inert=false;$('#shade').hidden=true;sidebar(!device.matches)}
device.addEventListener('change',layout);
if(!/Mac|iPhone|iPad/.test(navigator.platform))$('kbd').textContent='Ctrl K';
const resume=typeof lastPage==='string'&&/^#[a-z0-9/-]+$/.test(lastPage)?lastPage:'#path';
if(!location.hash){
 try{history.replaceState(null,'',resume)}catch{location.hash=resume}
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',routeTo);
layout();updateTheme();routeTo();
})();
