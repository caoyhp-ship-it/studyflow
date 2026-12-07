import React, {useEffect,useMemo,useRef,useState} from 'react';
import {BookOpen,Brain,CalendarDays,Check,Clock3,Flame,GraduationCap,LayoutDashboard,ListChecks,Pause,Play,Plus,RotateCcw,Sparkles,SquareCheckBig,Target,TrendingUp,FileText,Highlighter,Minus,Type,MessageSquareText,ChevronRight,Save} from 'lucide-react';

const starter=[
 {id:'english',name:'Daily English',note:'语言 · 每日积累',color:'blue'},
 {id:'history',name:'中国历史与文化',note:'人文 · 建立知识体系',color:'gold'},
 {id:'coding',name:'AI & Coding',note:'技术 · 动手实践',color:'purple'},
 {id:'finance',name:'金融与投资研究',note:'研究 · 独立判断',color:'green'}
];
const day=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const load=()=>{try{return JSON.parse(localStorage.getItem('studyflow-data'))||{}}catch{return {}}};

export default function App(){
 const [data,setData]=useState(load);
 const [subject,setSubject]=useState('english');
 const [seconds,setSeconds]=useState(0);
 const [running,setRunning]=useState(false);
 const [taskText,setTaskText]=useState('');
 const [adding,setAdding]=useState(false);
 const [page,setPage]=useState('overview');
 const [contentDate,setContentDate]=useState(day());
 const [fontSize,setFontSize]=useState(data.contentFontSize||18);
 const editorRef=useRef(null);

 const subjects=data.subjects||starter;
 const sessions=data.sessions||[];
 const tasks=data.tasks||[];
 const contentEntries=data.contentEntries||{};
 const today=day();
 const todayTasks=tasks.filter(t=>t.date===today);
 const minutes=sessions.filter(s=>s.date===today).reduce((a,s)=>a+s.minutes,0)+Math.floor(seconds/60);
 const done=todayTasks.filter(t=>t.done).length;
 const week=sessions.filter(s=>Date.now()-new Date(s.date).getTime()<604800000).reduce((a,s)=>a+s.minutes,0)+Math.floor(seconds/60);
 const current=subjects.find(s=>s.id===subject)||subjects[0];
 const selectedContent=contentEntries[contentDate]||{title:'',html:'',annotations:[]};
 const contentDates=Object.keys(contentEntries).filter(k=>contentEntries[k]?.title||contentEntries[k]?.html||contentEntries[k]?.annotations?.length).sort((a,b)=>b.localeCompare(a));

 useEffect(()=>localStorage.setItem('studyflow-data',JSON.stringify(data)),[data]);
 useEffect(()=>{if(!running)return;const id=setInterval(()=>setSeconds(s=>s+1),1000);return()=>clearInterval(id)},[running]);
 useEffect(()=>{if(page==='content'&&editorRef.current)editorRef.current.innerHTML=selectedContent.html||''},[contentDate,page]);
 useEffect(()=>{setFontSize(data.contentFontSize||18)},[data.contentFontSize]);

 const update=x=>setData(old=>({...old,...x}));
 const saveDailyContent=patch=>setData(old=>{
   const entries=old.contentEntries||{};
   const existing=entries[contentDate]||{title:'',html:'',annotations:[]};
   return {...old,contentEntries:{...entries,[contentDate]:{...existing,...patch}}};
 });
 const addTask=e=>{e.preventDefault();if(!taskText.trim())return;update({tasks:[...tasks,{id:crypto.randomUUID(),title:taskText.trim(),subject,date:today,done:false}]});setTaskText('');setAdding(false)};
 const toggle=id=>update({tasks:tasks.map(t=>t.id===id?{...t,done:!t.done}:t)});
 const finish=()=>{update({sessions:[...sessions,{id:crypto.randomUUID(),subject,date:today,minutes:Math.max(1,Math.round(seconds/60))}]});setSeconds(0);setRunning(false)};
 const fmt=n=>[Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
 const days=useMemo(()=>Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return{key,label:new Intl.DateTimeFormat('zh-CN',{weekday:'short'}).format(d),mins:sessions.filter(s=>s.date===key).reduce((a,s)=>a+s.minutes,0)}}),[sessions]);
 const streak=()=>{const set=new Set(sessions.map(s=>s.date));let n=0,d=new Date();if(!set.has(day()))d.setDate(d.getDate()-1);while(set.has([d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'))){n++;d.setDate(d.getDate()-1)}return n};
 const changeFont=delta=>{const next=Math.min(28,Math.max(14,fontSize+delta));setFontSize(next);update({contentFontSize:next})};
 const highlightSelection=()=>{if(!editorRef.current)return;editorRef.current.focus();document.execCommand('hiliteColor',false,'#fff0a8');saveDailyContent({html:editorRef.current.innerHTML})};
 const addAnnotation=()=>{
   const selected=window.getSelection()?.toString().trim();
   if(!selected){window.alert('请先在正文中选中一段文字，再点击“添加批注”。');return}
   const note=window.prompt('为这段重点添加批注：');
   if(note===null||!note.trim())return;
   const annotations=[...(selectedContent.annotations||[]),{id:crypto.randomUUID(),text:selected,note:note.trim()}];
   saveDailyContent({annotations});
   window.getSelection()?.removeAllRanges();
 };
 const removeAnnotation=id=>saveDailyContent({annotations:(selectedContent.annotations||[]).filter(a=>a.id!==id)});
 const dateLabel=value=>value?new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'long',day:'numeric'}).format(new Date(value+'T00:00:00')):'选择日期';

 return <div className="shell">
  <aside className="sidebar">
   <div className="brand"><div className="brand-icon"><GraduationCap/></div><div><b>知学</b><small>STUDYFLOW</small></div></div>
   <label className="side-label">学习空间</label>
   <nav>
    <button className={page==='overview'?'active':''} onClick={()=>setPage('overview')}><LayoutDashboard/>总览</button>
    <button className={page==='tasks'?'active':''} onClick={()=>setPage('tasks')}><ListChecks/>每日任务</button>
    <button className={page==='content'?'active':''} onClick={()=>setPage('content')}><FileText/>每日内容</button>
    <button className={page==='reports'?'active':''} onClick={()=>setPage('reports')}><TrendingUp/>学习报告</button>
   </nav>
   <div className="rule"/><label className="side-label">我的学习主题</label>
   {subjects.map(s=><button key={s.id} className={'subject '+(subject===s.id?'chosen':'')} onClick={()=>setSubject(s.id)}><i className={'dot '+s.color}/>{s.name}</button>)}
   <div className="side-bottom"><span className="saved-dot"/>本地数据已保存</div>
  </aside>
  <main>
   <header><div className="mobile-brand"><GraduationCap/> 知学</div><span>我的学习空间　/　{page==='overview'?'总览':page==='tasks'?'每日任务':page==='content'?'每日内容':'学习报告'}</span><div className="date"><CalendarDays/>{new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date())}</div></header>
   <div className="content">
    <section className="welcome"><div><label>YOUR PERSONAL LEARNING COMPANION</label><h1>让每天的进步，<em>看得见。</em></h1><p>今天也给自己一点专注的时间。积少成多，终有所获。</p></div><div className="welcome-icon"><BookOpen/><Sparkles/></div></section>
    <section className="stats">
     <Stat icon={<Clock3/>} label="今日学习" value={minutes} unit="分钟" tone="blue"/>
     <Stat icon={<SquareCheckBig/>} label="任务完成" value={done+'/'+todayTasks.length} unit="项" tone="green"/>
     <Stat icon={<Flame/>} label="连续学习" value={streak()} unit="天" tone="orange"/>
     <Stat icon={<Target/>} label="本周累计" value={Math.floor(week/60)+'h '+week%60+'m'} unit="" tone="purple"/>
    </section>

    {page==='overview'?<div className="grid">
     <section className="panel focus"><PanelTitle eyebrow="FOCUS SESSION" title="专注时刻"/>
      <div className={'timer '+(running?'running':'')}><div><small>FOCUS TIME</small><strong>{fmt(seconds)}</strong><span>{current.name}</span></div></div>
      <div className="controls"><button className="primary" onClick={()=>setRunning(!running)}>{running?<Pause/>:<Play/>}{running?'暂停':seconds?'继续专注':'开始专注'}</button><button className="reset" onClick={()=>{setRunning(false);setSeconds(0)}}><RotateCcw/></button>{seconds>0&&<button className="finish" onClick={finish}>完成本次</button>}</div>
      <div className="select-row"><span>正在学习</span><select value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></div>
     </section>
     <section className="panel"><PanelTitle eyebrow="TODAY'S PLAN" title="今日学习任务"/>
      <div className="progress-label"><span>今日进度</span><b>{done} / {todayTasks.length}</b></div><div className="progress"><i style={{width:(todayTasks.length?done/todayTasks.length*100:0)+'%'}}/></div>
      <div className="tasks">{todayTasks.slice(0,6).map(t=><Task key={t.id} task={t} toggle={()=>toggle(t.id)}/>)}{!todayTasks.length&&<div className="empty"><ListChecks/><b>今天还没有安排</b><span>写下一个小目标，开始你的学习。</span></div>}</div>
      <button className="add" onClick={()=>setAdding(true)}><Plus/>添加今日任务</button>
     </section>
     <section className="panel"><PanelTitle eyebrow="DAILY READING" title="每日学习内容"/>
      <p className="home-content-desc">把当天的课程、英语练习、历史笔记或投资研究整理在这里，随时完整回看。</p>
      <div className="home-content-meta"><span><FileText/> 已保存 {contentDates.length} 天内容</span><span>{contentEntries[today]?.title?'今日已有内容':'今日尚未记录'}</span></div>
      <button className="primary content-entry" onClick={()=>{setContentDate(today);setPage('content')}}><BookOpen/>打开今日完整内容<ChevronRight/></button>
      <button className="text-link" onClick={()=>setPage('content')}>查看历史每日内容</button>
     </section>
     <section className="panel"><PanelTitle eyebrow="YOUR CONSISTENCY" title="最近七天"/><div className="chart">{days.map(d=><div className="bar-col" key={d.key}><small>{d.mins||''}</small><div className="bar"><i style={{height:(d.mins/Math.max(60,...days.map(x=>x.mins))*100)+'%'}}/></div><span>{d.label}</span></div>)}</div></section>
     <section className="panel"><PanelTitle eyebrow="A LITTLE INSIGHT" title="本周学习观察"/><div className="insight"><Sparkles/><p>{week?'本周已经积累了 '+week+' 分钟的学习时间。持续记录，你会更清楚自己的节奏。':'每一次记录，都是了解自己的开始。先完成今天的第一段专注时间吧。'}</p></div><small className="muted">AI 学习总结将在后续版本开放</small></section>
    </div>:page==='tasks'?<section className="panel wide"><PanelTitle eyebrow="PLAN & COMPLETE" title="每日学习任务"/><button className="primary add-top" onClick={()=>setAdding(true)}><Plus/>添加任务</button>{todayTasks.map(t=><Task key={t.id} task={t} toggle={()=>toggle(t.id)}/>)}{!todayTasks.length&&<div className="empty">今天还没有任务，添加一个小目标吧。</div>}</section>:page==='content'?<div className="content-layout">
      <section className="panel content-editor-panel">
       <div className="content-heading"><div><PanelTitle eyebrow="DAILY LEARNING NOTES" title="每日完整内容"/><p className="muted intro">记录当天学到的知识，标出重点，留下自己的理解。</p></div><span className="autosave"><Save/>自动保存</span></div>
       <div className="content-date-row"><label>学习日期</label><input type="date" value={contentDate} onChange={e=>setContentDate(e.target.value)}/><span>{dateLabel(contentDate)}</span></div>
       <label className="field-label" htmlFor="daily-title">内容标题</label>
       <input id="daily-title" className="content-title-input" value={selectedContent.title||''} onChange={e=>saveDailyContent({title:e.target.value})} placeholder="例如：Daily English · Week 1 / 魏晋南北朝课程"/>
       <div className="reader-toolbar">
        <div className="font-tools"><span><Type/>字号</span><button aria-label="缩小字体" onClick={()=>changeFont(-2)} disabled={fontSize<=14}><Minus/></button><b>{fontSize}px</b><button aria-label="放大字体" onClick={()=>changeFont(2)} disabled={fontSize>=28}><Plus/></button></div>
        <div className="mark-tools"><button onMouseDown={e=>e.preventDefault()} onClick={highlightSelection}><Highlighter/>标记重点</button><button onMouseDown={e=>e.preventDefault()} onClick={addAnnotation}><MessageSquareText/>添加批注</button></div>
       </div>
       <div ref={editorRef} className="daily-rich-editor" contentEditable suppressContentEditableWarning data-placeholder="在这里粘贴或撰写今天的完整学习内容……&#10;&#10;可以整理课程正文、英语练习、历史知识、投资研究和自己的思考。选中正文中的文字后，使用上方工具栏标记重点或添加批注。" style={{fontSize:fontSize+'px'}} onInput={e=>saveDailyContent({html:e.currentTarget.innerHTML})}/>
       <div className="editor-footnote">提示：先用鼠标选中正文中的文字，再点击“标记重点”或“添加批注”。内容和标注会保存在当前浏览器中。</div>
       {(selectedContent.annotations||[]).length>0&&<div className="annotations"><div className="annotation-heading"><MessageSquareText/>我的重点批注 <span>{selectedContent.annotations.length}</span></div>
        {selectedContent.annotations.map(a=><div className="annotation-item" key={a.id}><div><b>“{a.text}”</b><p>{a.note}</p></div><button onClick={()=>removeAnnotation(a.id)} aria-label="删除批注">×</button></div>)}
       </div>}
      </section>
      <aside className="panel history-panel"><PanelTitle eyebrow="YOUR ARCHIVE" title="历史每日内容"/><p className="history-hint">选择日期，继续阅读或补充当天内容。</p>
       <button className={'history-date '+(contentDate===today?'selected':'')} onClick={()=>setContentDate(today)}><CalendarDays/><span><b>今天</b><small>{dateLabel(today)}</small></span><ChevronRight/></button>
       {contentDates.filter(d=>d!==today).map(d=><button key={d} className={'history-date '+(contentDate===d?'selected':'')} onClick={()=>setContentDate(d)}><FileText/><span><b>{contentEntries[d].title||'未命名学习内容'}</b><small>{dateLabel(d)}</small></span><ChevronRight/></button>)}
       {!contentDates.length&&<div className="history-empty">还没有历史内容。写下今天的第一篇学习记录吧。</div>}
      </aside>
     </div>:<div className="reports">
      <section className="panel"><PanelTitle eyebrow="WEEKLY OVERVIEW" title="本周学习时长"/><h2 className="big-number">{Math.floor(week/60)}<small>小时</small> {week%60}<small>分钟</small></h2><div className="chart">{days.map(d=><div className="bar-col" key={d.key}><small>{d.mins||''}</small><div className="bar"><i style={{height:(d.mins/Math.max(60,...days.map(x=>x.mins))*100)+'%'}}/></div><span>{d.label}</span></div>)}</div></section>
      <section className="panel"><PanelTitle eyebrow="SUBJECT BREAKDOWN" title="主题学习分布"/>{subjects.map(s=>{const m=sessions.filter(x=>x.subject===s.id).reduce((a,x)=>a+x.minutes,0);return <div className="breakdown" key={s.id}><div><i className={'dot '+s.color}/>{s.name}<b>{m} 分钟</b></div><div className="progress"><i style={{width:(week?m/week*100:0)+'%'}}/></div></div>})}</section>
     </div>}
    <footer>知学 StudyFlow　·　把长期主义，落实到每一天</footer>
   </div>
  </main>
  {adding&&<div className="overlay" onClick={()=>setAdding(false)}><form className="modal" onSubmit={addTask} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setAdding(false)}>×</button><label>ADD A SMALL STEP</label><h2>添加学习任务</h2><span>任务内容</span><input autoFocus value={taskText} onChange={e=>setTaskText(e.target.value)} placeholder="例如：完成 15 分钟英语听力练习"/><span>所属主题</span><select value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><button className="primary submit">保存任务</button></form></div>}
 </div>;
}

function Stat({icon,label,value,unit,tone}){return <div className="stat"><div className={'stat-icon '+tone}>{icon}</div><span>{label}</span><strong>{value}<small>{unit}</small></strong><p>持续积累，终有所获</p></div>}
function PanelTitle({eyebrow,title}){return <div className="panel-title"><label>{eyebrow}</label><h2>{title}</h2></div>}
function Task({task,toggle}){const names={english:'英语',history:'历史文化',coding:'AI & Coding',finance:'投资研究'};return <div className={'task '+(task.done?'done':'')}><button onClick={toggle}>{task.done&&<Check/>}</button><span>{task.title}</span><small>{names[task.subject]||'学习'}</small></div>}
