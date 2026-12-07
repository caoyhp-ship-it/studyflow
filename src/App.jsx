import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CalendarDays, ChevronLeft, ChevronRight, GraduationCap, LayoutDashboard, Highlighter, MessageSquareText, Minus, Plus, Type, Check, FileText } from 'lucide-react';

const starter = [
  { id: 'english', name: 'Daily English', note: '语言 · 每日积累', color: 'blue' },
  { id: 'history', name: '中国历史与文化', note: '人文 · 建立知识体系', color: 'gold' },
  { id: 'coding', name: 'AI & Coding', note: '技术 · 动手实践', color: 'purple' },
  { id: 'finance', name: '金融与投资研究', note: '研究 · 独立判断', color: 'green' }
];
const pad = n => String(n).padStart(2, '0');
const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => keyOf(new Date());
const blankBox = () => ({ html: '', annotations: [] });
const load = () => { try { return JSON.parse(localStorage.getItem('studyflow-data')) || {}; } catch { return {}; } };
const plainText = html => (html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim();

export default function App() {
  const [data, setData] = useState(load);
  const [page, setPage] = useState('overview');
  const [subjectId, setSubjectId] = useState('english');
  const [selectedDate, setSelectedDate] = useState(today());
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [fontSize, setFontSize] = useState(data.noteFontSize || 16);
  const editorRefs = useRef({});

  const subjects = data.subjects || starter;
  const notes = data.studyNotes || {};
  const currentSubject = subjects.find(s => s.id === subjectId) || subjects[0];
  const dayNotes = notes[selectedDate] || {};
  const currentNotes = dayNotes[subjectId] || { boxes: [blankBox(), blankBox()] };
  const boxes = [0, 1].map(i => currentNotes.boxes?.[i] || blankBox());

  useEffect(() => { localStorage.setItem('studyflow-data', JSON.stringify(data)); }, [data]);
  useEffect(() => {
    [0, 1].forEach(i => {
      const el = editorRefs.current[i];
      if (el) el.innerHTML = boxes[i].html || '';
    });
  }, [selectedDate, subjectId]);

  const saveBox = (boxIndex, patch) => {
    setData(old => {
      const all = old.studyNotes || {};
      const dateData = all[selectedDate] || {};
      const subjectData = dateData[subjectId] || { boxes: [blankBox(), blankBox()] };
      const nextBoxes = [0, 1].map(i => subjectData.boxes?.[i] || blankBox());
      nextBoxes[boxIndex] = { ...nextBoxes[boxIndex], ...patch };
      return { ...old, studyNotes: { ...all, [selectedDate]: { ...dateData, [subjectId]: { ...subjectData, boxes: nextBoxes } } } };
    });
  };

  const saveEditor = index => {
    const el = editorRefs.current[index];
    if (el) saveBox(index, { html: el.innerHTML });
  };

  const changeFont = delta => {
    const next = Math.max(14, Math.min(26, fontSize + delta));
    setFontSize(next);
    setData(old => ({ ...old, noteFontSize: next }));
  };

  const highlight = index => {
    const el = editorRefs.current[index];
    if (!el) return;
    el.focus();
    document.execCommand('hiliteColor', false, '#fff0a8');
    saveEditor(index);
  };

  const annotate = index => {
    const selected = window.getSelection()?.toString().trim();
    if (!selected) {
      window.alert('请先在内容框中选中一段文字，再点击添加批注。');
      return;
    }
    const note = window.prompt('写下你对这段内容的补充、疑问或理解：');
    if (!note || !note.trim()) return;
    const annotations = [...(boxes[index].annotations || []), { id: Date.now() + '-' + Math.random(), text: selected, note: note.trim() }];
    saveBox(index, { annotations });
    saveEditor(index);
    window.getSelection()?.removeAllRanges();
  };

  const completedSubjects = date => subjects.filter(s => {
    const subjectData = notes[date]?.[s.id];
    return (subjectData?.boxes || []).some(b => plainText(b?.html).length > 0);
  });
  const monthTitle = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long' }).format(month);
  const calendarDays = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();
    const first = new Date(year, m, 1);
    const offset = (first.getDay() + 6) % 7;
    const count = new Date(year, m + 1, 0).getDate();
    return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => keyOf(new Date(year, m, i + 1)))];
  }, [month]);

  const openSubject = id => {
    setSubjectId(id);
    setPage('subject');
  };
  const goMonth = delta => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  const selectedCompleted = completedSubjects(selectedDate);
  const selectedTotal = selectedCompleted.length;
  const monthRecordDays = calendarDays.filter(d => d && completedSubjects(d).length > 0).length;

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><GraduationCap /></div><div><b>知学</b><small>STUDYFLOW</small></div></div>
      <label className="side-label">学习空间</label>
      <nav>
        <button className={page === 'overview' ? 'active' : ''} onClick={() => setPage('overview')}><LayoutDashboard />总览</button>
      </nav>
      <div className="rule" />
      <label className="side-label">我的学习主题</label>
      {subjects.map(s => <button key={s.id} className={'subject ' + (page === 'subject' && subjectId === s.id ? 'chosen' : '')} onClick={() => openSubject(s.id)}><i className={'dot ' + s.color} />{s.name}</button>)}
      <div className="side-bottom"><span className="saved-dot" />学习记录自动保存在本机</div>
    </aside>

    <main>
      <header>
        <div className="mobile-brand"><GraduationCap /> 知学</div>
        <span>我的学习空间　/　{page === 'overview' ? '总览' : currentSubject.name}</span>
        <div className="date"><CalendarDays />{new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())}</div>
      </header>

      <div className="content">
        {page === 'overview' ? <>
          <section className="welcome">
            <div><label>YOUR PERSONAL LEARNING COMPANION</label><h1>让每天的进步，<em>看得见。</em></h1><p>四个主题持续积累，在日历中回看每天学过的知识。</p></div>
            <div className="welcome-icon"><BookOpen /></div>
          </section>

          <section className="overview-summary">
            <div className="summary-intro"><div><span className="eyebrow">DAILY LEARNING TRACKER</span><h2>每日学习总览</h2><p>在任意主题中记录当天内容，系统会自动完成该主题的当日打卡。</p></div><div className="summary-count"><strong>{selectedTotal}<small>/ 4</small></strong><span>{selectedDate === today() ? '今日已完成主题' : '所选日期完成主题'}</span></div></div>
            <div className="subject-progress-grid">
              {subjects.map(s => {
                const done = completedSubjects(selectedDate).some(x => x.id === s.id);
                const detail = notes[selectedDate]?.[s.id]?.boxes || [];
                const excerpt = detail.map(b => plainText(b?.html)).filter(Boolean)[0];
                return <div className="subject-progress-card" key={s.id}>
                  <div className="subject-card-top"><i className={'dot ' + s.color} /><b>{s.name}</b><span className={done ? 'status-done' : 'status-empty'}>{done ? <><Check />已打卡</> : '待记录'}</span></div>
                  <p>{excerpt ? excerpt.slice(0, 62) + (excerpt.length > 62 ? '…' : '') : '今天还没有学习内容'}</p>
                  <button onClick={() => openSubject(s.id)}>{done ? '查看 / 补充内容' : '记录今天的学习'}<ChevronRight /></button>
                </div>;
              })}
            </div>
          </section>

          <section className="panel calendar-panel">
            <div className="calendar-heading">
              <div><span className="eyebrow">YOUR LEARNING HISTORY</span><h2>学习打卡日历</h2><p>点击任意日期，查看当天四个主题的学习记录。</p></div>
              <div className="month-switch"><button onClick={() => goMonth(-1)} aria-label="上个月"><ChevronLeft /></button><b>{monthTitle}</b><button onClick={() => goMonth(1)} aria-label="下个月"><ChevronRight /></button></div>
            </div>
            <div className="calendar-weekdays">{['一', '二', '三', '四', '五', '六', '日'].map(x => <span key={x}>周{x}</span>)}</div>
            <div className="calendar-grid">
              {calendarDays.map((d, i) => {
                if (!d) return <div className="calendar-cell blank" key={'blank-' + i} />;
                const done = completedSubjects(d);
                return <button key={d} className={'calendar-cell ' + (selectedDate === d ? 'selected' : '') + (d === today() ? ' today' : '')} onClick={() => setSelectedDate(d)}>
                  <span className="day-number">{Number(d.slice(-2))}</span>
                  <span className="day-dots">{subjects.map(s => <i key={s.id} className={done.some(x => x.id === s.id) ? s.color : ''} />)}</span>
                  <small>{done.length ? done.length + '/4' : ' '}</small>
                </button>;
              })}
            </div>
            <div className="calendar-legend">{subjects.map(s => <span key={s.id}><i className={'dot ' + s.color} />{s.name}</span>)}</div>
          </section>

          <section className="panel selected-day-panel">
            <div className="selected-day-heading"><div><span className="eyebrow">SELECTED DAY</span><h2>{new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(selectedDate + 'T00:00:00'))}</h2><p>{selectedTotal === 4 ? '四个主题全部完成，做得很好。' : '已完成 ' + selectedTotal + ' 个主题，还可以继续补充学习记录。'}</p></div><span className="day-total">{selectedTotal} / 4</span></div>
            <div className="selected-day-list">
              {subjects.map(s => {
                const bs = notes[selectedDate]?.[s.id]?.boxes || [];
                const has = bs.some(b => plainText(b?.html));
                return <div className="selected-day-row" key={s.id}><i className={'dot ' + s.color} /><b>{s.name}</b><span>{has ? '已记录学习内容' : '暂无记录'}</span><button onClick={() => openSubject(s.id)}>{has ? '打开内容' : '去记录'}<ChevronRight /></button></div>;
              })}
            </div>
          </section>
        </> : <>
          <section className="subject-page-heading">
            <button className="back-overview" onClick={() => setPage('overview')}><ChevronLeft />返回总览</button>
            <span className="eyebrow">SUBJECT NOTEBOOK</span>
            <h1><i className={'dot ' + currentSubject.color} />{currentSubject.name}</h1>
            <p>{currentSubject.note}。每天两个独立记录框，可分别整理课程正文、知识摘要、练习或个人思考。</p>
          </section>

          <section className="panel subject-date-panel">
            <div className="subject-date-left"><CalendarDays /><div><b>当前记录日期</b><small>{new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date(selectedDate + 'T00:00:00'))}</small></div></div>
            <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
            <span className={boxes.some(b => plainText(b.html)) ? 'status-done' : 'status-empty'}>{boxes.some(b => plainText(b.html)) ? <><Check />已完成当日打卡</> : '填写内容后自动打卡'}</span>
          </section>

          <div className="notes-toolbar panel">
            <div className="font-tools"><span><Type />正文字号</span><button onClick={() => changeFont(-1)} disabled={fontSize <= 14}><Minus /></button><b>{fontSize}px</b><button onClick={() => changeFont(1)} disabled={fontSize >= 26}><Plus /></button></div>
            <span className="toolbar-tip">先选中记录框中的文字，再使用该记录框下方的标注工具</span>
          </div>

          <section className="two-notes-grid">
            {[0, 1].map(i => <article className="panel note-box" key={i}>
              <div className="note-box-heading"><div><span className="eyebrow">LEARNING NOTE 0{i + 1}</span><h2>{i === 0 ? '学习内容 / 原始资料' : '知识整理 / 思考与总结'}</h2></div><span className="note-box-state">{plainText(boxes[i].html) ? '已保存' : '待填写'}</span></div>
              <div className="note-editor" ref={el => { editorRefs.current[i] = el; }} contentEditable suppressContentEditableWarning data-placeholder={i === 0 ? '在这里输入或粘贴今天学习的原始内容、课程笔记、英语练习或资料……' : '在这里整理知识要点、自己的理解、疑问、案例和后续行动……'} style={{ fontSize: fontSize + 'px' }} onInput={() => saveEditor(i)} />
              <div className="note-tools"><button onMouseDown={e => e.preventDefault()} onClick={() => highlight(i)}><Highlighter />标记重点</button><button onMouseDown={e => e.preventDefault()} onClick={() => annotate(i)}><MessageSquareText />添加批注</button><span>自动保存</span></div>
              {(boxes[i].annotations || []).length > 0 && <div className="note-annotations"><b>本框批注（{boxes[i].annotations.length}）</b>{boxes[i].annotations.map(a => <div className="note-annotation" key={a.id}><div><strong>“{a.text}”</strong><p>{a.note}</p></div><button onClick={() => saveBox(i, { annotations: boxes[i].annotations.filter(x => x.id !== a.id) })}>删除</button></div>)}</div>}
            </article>)}
          </section>
          <p className="storage-hint"><FileText />当天两个记录框的内容、字号和批注会自动保存。返回总览后，日历会自动更新该主题的打卡状态。</p>
        </>}
        <footer>知学 StudyFlow　·　把长期主义，落实到每一天</footer>
      </div>
    </main>
  </div>;
}
