/* =====================================================================
   교재 제작기 — 편집 화면
   왼쪽: 교재/섹션/블록 입력 (글·수식은 MathNote 입력기, 그림은 GeoCan·GeoCan i 또는 파일)
   오른쪽: A4 / 1920×1080 미리보기 → PDF · PNG 내보내기
   ===================================================================== */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const uid = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const APPS = { geocan: '../apps/geocan/index.html', geocani: '../apps/geocani/index.html' };
  const clone = o => JSON.parse(JSON.stringify(o));
  function h(tag, attrs, kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'text') e.textContent = v; else e.setAttribute(k, v === true ? '' : v); }
    if (kids != null) (Array.isArray(kids) ? kids : [kids]).forEach(k => { if (k == null || k === false) return; e.append(k instanceof Node ? k : document.createTextNode(String(k))); });
    return e;
  }
  const plain = j => (Array.isArray(j) ? j : []).map(x => typeof x === 'string' ? x : x && x.t === 'tx' ? x.x : x && x.t === 'math' ? '[수식]' : x && x.t === 'img' ? '[그림]' : '').join('').replace(/\s+/g, ' ').trim();

  /* ---------- 입력 항목 정의 ---------- */
  const F = (key, label, type, extra) => Object.assign({ key, label, type }, extra || {});
  const FIG = F('figPos', '그림 위치', 'select', { options: [['below', '글 아래'], ['right', '글 오른쪽']] });
  const SEC = {
    common: [F('chapterNo', '대단원 번호', 'text', { ph: 'Ⅰ', half: 1 }), F('chapterName', '대단원 이름', 'text', { ph: '다항식', half: 1 }), F('unitNo', '중단원 번호', 'text', { ph: '01', half: 1 }), F('unitName', '중단원 이름', 'text', { ph: '다항식의 연산', half: 1 })],
    concept: [F('lessonTitle', '소단원 제목', 'text', { ph: '다항식의 곱셈' }), F('goals', '오늘의 학습 목표 (한 줄에 하나)', 'lines')],
    type: [F('startNo', '유형 시작 번호', 'num', { half: 1 }), F('continuous', '유형마다 새 쪽에서 시작하지 않기', 'check')],
    practice: [],
    exam: [F('range', '범위', 'text', { ph: '비우면 중단원 이름', half: 1 }), F('time', '시간', 'text', { ph: '30분', half: 1 }), F('note', '안내 문구', 'text')]
  };
  const BT = {
    concept: { name: '개념', fields: [F('title', '개념 제목', 'text'), F('note', '강조 문구', 'text', { ph: '예: 시험에 꼭 나오는 공식!' }), F('color', '번호표 색', 'select', { options: [['blue', '파랑'], ['orange', '주황 (중요)']] }), F('body', '설명', 'rich'), F('formula', '공식 상자 (하늘색)', 'rich'), F('example', '예', 'rich'), F('ref', '참고', 'rich'), F('tip', '선생님 Tip', 'rich'), FIG] },
    plus: { name: '개념 Plus', fields: [F('title', '제목', 'text'), F('body', '내용', 'rich'), FIG] },
    check: { name: '개념 Check', fields: [F('answerRef', '정답과 해설 쪽', 'text', { ph: '2쪽' })], problems: [F('body', '문제', 'rich'), FIG] },
    type: { name: '유형', fields: [F('title', '유형 제목', 'text'), F('importance', '중요도', 'stars', { half: 1 }), F('pageRef', '유형편 쪽', 'text', { ph: '유형편 4쪽', half: 1 }), F('point', '공략 Point', 'rich'), F('example', '필수 예제', 'rich'), F('solution', '풀이', 'rich'), F('answerRef', '확인 문제 정답 쪽', 'text', { ph: '2쪽' }), FIG], problems: [F('body', '확인 문제', 'rich'), F('levelUp', 'Level UP 표시', 'check'), FIG] },
    practice: { name: '문제', fields: [F('difficulty', '난이도', 'stars', { half: 1 }), F('tag', '꼬리표', 'text', { ph: '교육청 · 서술형', half: 1 }), F('body', '문제', 'rich'), F('bogi', '<보기> (한 줄에 하나, ㄱ·ㄴ·ㄷ 자동)', 'rich', { lines: 1 }), F('choices', '선택지 (한 줄에 하나, ①~⑤ 자동)', 'rich', { lines: 1 }), F('essay', '풀이 칸 넣기 (서술형)', 'check'), FIG] },
    exam: { name: '문제', fields: [F('source', '출처', 'text', { ph: '2025 고1 3월', half: 1 }), F('points', '배점', 'num', { half: 1 }), F('body', '문제', 'rich'), F('bogi', '<보기> (한 줄에 하나)', 'rich', { lines: 1 }), F('choices', '선택지 (한 줄에 하나, ①~⑤ 자동)', 'rich', { lines: 1 }), F('essay', '서술형 (풀이 칸)', 'check'), FIG] }
  };
  const ADDABLE = { concept: ['concept', 'plus', 'check'], type: ['type'], practice: ['practice'], exam: ['exam'] };
  const blockType = (sec, b) => (sec.kind === 'practice' || sec.kind === 'exam') ? sec.kind : b.type;
  function newBlock(t) {
    const b = { id: uid() };
    if (t === 'concept' || t === 'plus' || t === 'check' || t === 'type') b.type = t;
    if (t === 'concept') b.color = 'blue';
    if (t === 'type') { b.importance = 2; b.problems = []; }
    if (t === 'check') b.problems = [];
    if (t === 'practice') b.difficulty = 1;
    return b;
  }
  function newSection(kind, prev) {
    const s = { id: uid(), kind, blocks: [] };
    ['chapterNo', 'chapterName', 'unitNo', 'unitName'].forEach(k => { s[k] = prev ? prev[k] || '' : ''; });
    if (kind === 'exam') s.time = '30분';
    return s;
  }
  const emptyBook = () => ({ version: 1, meta: { subject: '', title: '', startPage: 1 }, sections: [newSection('concept')] });

  /* ---------- 상태 · 저장 ---------- */
  let book, fmt = localStorage.getItem('tb:fmt') || 'a4', sel = { sec: null, blk: null };
  const IDB = {
    db: null,
    open() { return this.db || (this.db = new Promise((ok, no) => { const r = indexedDB.open('textbook-maker', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); })); },
    async get(k) { const db = await this.open(); return new Promise(ok => { const r = db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); },
    async set(k, v) { const db = await this.open(); return new Promise(ok => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }
  };
  let saveT = null, lastSaved = '';
  function changed(opts) {
    clearTimeout(saveT);
    saveT = setTimeout(() => { IDB.set('book', book).then(() => { $('#saved').textContent = '자동 저장됨 ' + new Date().toLocaleTimeString().replace(/:\d\d$/, ''); }); }, 600);
    if (!opts || !opts.noPreview) schedulePreview();
    if (!opts || !opts.noHistory) histTouch(opts && opts.list);
    if (opts && opts.list) renderSide();
  }

  /* ---------- 앱 전체 되돌리기 (Ctrl+Z / Ctrl+Y) ----------
     교재 전체 상태를 단계별로 보관한다. 글 입력은 잠깐 멈출 때마다 한 단계,
     블록·섹션 추가/삭제/이동 등은 바로 한 단계. 각 단계에는 바뀐 곳(선택 위치)을 함께 저장. */
  const HMAX = 300;
  let hist = [], hi = -1, histT = null;
  const eds = new Set(); // 화면에 있는 수식 입력칸 (툴바 ↶↷ 상태 갱신용)
  // 그림(data: 주소)은 단계마다 복사하지 않고 한 곳(pool)에 한 번만 보관한다
  let pool = [], poolIx = new Map();
  const IMGK = '\u0000img:';
  const enc = o => JSON.stringify(o, (k, v) => {
    if (typeof v === 'string' && v.length > 200 && v.startsWith('data:')) { let i = poolIx.get(v); if (i == null) { i = pool.length; pool.push(v); poolIx.set(v, i); } return IMGK + i; }
    return v;
  });
  const dec = j => JSON.parse(j, (k, v) => typeof v === 'string' && v.startsWith(IMGK) ? pool[+v.slice(IMGK.length)] : v);
  // 기록을 브라우저(IndexedDB)에 저장 → 새로고침·다음 날에도 Ctrl+Z 가능
  let histSaveT = null;
  function histSave() {
    clearTimeout(histSaveT);
    histSaveT = setTimeout(() => {
      const used = new Set(); hist.forEach(e => { e.j.replace(/\\u0000img:(\d+)/g, (m, n) => used.add(+n)); });
      const keep = pool.map((u, i) => used.has(i) ? u : null); // 더 이상 안 쓰는 그림은 빼고 저장
      IDB.set('hist', { v: 1, hist, hi, pool: keep }).catch(() => {});
    }, 400);
  }
  function histReset() { clearTimeout(histT); histT = null; pool = []; poolIx = new Map(); hist = [{ j: enc(book), sel: Object.assign({}, sel) }]; hi = 0; histUI(); histSave(); }
  async function histLoad() {
    let h = null; try { h = await IDB.get('hist'); } catch (e) { /* 없음 */ }
    if (!h || h.v !== 1 || !Array.isArray(h.hist) || !h.hist.length || !(h.hi >= 0 && h.hi < h.hist.length)) { histReset(); return; }
    pool = h.pool || []; poolIx = new Map(); pool.forEach((u, i) => { if (u) poolIx.set(u, i); });
    hist = h.hist; hi = h.hi;
    if (hist[hi].j !== enc(book)) { hist.splice(hi + 1); hist.push({ j: enc(book), sel: Object.assign({}, sel) }); if (hist.length > HMAX) hist.shift(); hi = hist.length - 1; histSave(); }
    histUI();
  }
  function histCommit() {
    clearTimeout(histT); histT = null;
    const j = enc(book);
    if (hi >= 0 && hist[hi].j === j) return;
    hist.splice(hi + 1); hist.push({ j, sel: Object.assign({}, sel) });
    if (hist.length > HMAX) hist.shift();
    hi = hist.length - 1; histUI(); histSave();
  }
  function histTouch(now) { if (now) histCommit(); else { clearTimeout(histT); histT = setTimeout(histCommit, 700); histUI(true); } }
  function histGo(d) {
    if (histT) histCommit();
    const to = hi + d; if (to < 0 || to >= hist.length) return;
    const where = (d < 0 ? hist[hi] : hist[to]).sel; // 되돌릴 때는 방금 바뀐 곳, 다시 할 때는 다시 바뀌는 곳
    hi = to; book = dec(hist[hi].j); histSave();
    const secOk = book.sections.find(s => s.id === where.sec);
    sel = secOk ? { sec: where.sec, blk: (secOk.blocks || []).some(b => b.id === where.blk) ? where.blk : null } : { sec: (book.sections[0] || {}).id || null, blk: null };
    changed({ list: true, noHistory: true }); histUI();
    setTimeout(() => focusPreview(sel.blk || sel.sec), 350);
  }
  const canUndo = p => hi > 0 || !!p, canRedo = p => hi < hist.length - 1 && !p;
  function histUI(pending) {
    const p = pending || !!histT;
    $('#bUndo').disabled = !canUndo(p); $('#bRedo').disabled = !canRedo(p);
    eds.forEach(me => { if (!me.el.isConnected) { eds.delete(me); return; } me._ub(); });
  }
  function hookEditor(me) {
    me.undo = () => histGo(-1); me.redo = () => histGo(1);
    me._ub = () => { const f = me._fb; if (!f || !f.undo) return; f.undo.disabled = !canUndo(!!histT); f.redo.disabled = !canRedo(!!histT); };
    eds.add(me); me._ub();
  }
  // 어디에 커서가 있든 Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z 는 앱 전체 기록을 쓴다
  window.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = (e.key || '').toLowerCase(); if (k !== 'z' && k !== 'y') return;
    if (e.isComposing) return;
    e.preventDefault(); e.stopImmediatePropagation();
    histGo(k === 'y' || e.shiftKey ? 1 : -1);
  }, true);
  $('#bUndo').onclick = () => histGo(-1);
  $('#bRedo').onclick = () => histGo(1);
  const curSec = () => book.sections.find(s => s.id === sel.sec) || null;
  const curBlk = () => { const s = curSec(); return s && (s.blocks || []).find(b => b.id === sel.blk) || null; };

  /* ---------- 입력 칸 ---------- */
  function fieldEl(obj, f, onChange) {
    const lab = h(f.type === 'rich' ? 'div' : 'label', { class: 'fld' + (f.half ? ' half' : '') + (f.type === 'check' ? ' chk' : '') });
    const fire = () => { onChange && onChange(); changed(); };
    if (f.type === 'check') {
      const c = h('input', { type: 'checkbox' }); c.checked = !!obj[f.key];
      c.onchange = () => { obj[f.key] = c.checked; fire(); };
      lab.append(c, h('span', null, f.label)); return lab;
    }
    lab.append(h('span', { class: 'fl' }, f.label));
    if (f.type === 'text' || f.type === 'num') {
      const i = h('input', { type: f.type === 'num' ? 'number' : 'text', placeholder: f.ph || '' }); i.value = obj[f.key] == null ? '' : obj[f.key];
      i.oninput = () => { obj[f.key] = f.type === 'num' ? (i.value === '' ? '' : +i.value) : i.value; fire(); };
      lab.append(i);
    } else if (f.type === 'lines') {
      const t = h('textarea', { rows: 3 }); t.value = obj[f.key] || '';
      t.oninput = () => { obj[f.key] = t.value; fire(); }; lab.append(t);
    } else if (f.type === 'select') {
      const s = h('select', null, f.options.map(([v, l]) => h('option', { value: v }, l))); s.value = obj[f.key] || f.options[0][0];
      s.onchange = () => { obj[f.key] = s.value; fire(); }; lab.append(s);
    } else if (f.type === 'stars') {
      const s = h('select', null, [[0, '표시 안 함'], [1, '★☆☆'], [2, '★★☆'], [3, '★★★']].map(([v, l]) => h('option', { value: v }, l))); s.value = obj[f.key] || 0;
      s.onchange = () => { obj[f.key] = +s.value; fire(); }; lab.append(s);
    } else if (f.type === 'rich') {
      lab.classList.add('rich');
      const host = h('div', { class: 'rich-host' }), ed = h('div');
      host.append(ed); lab.append(host);
      queueMicrotask(() => {
        const me = new MathEditor(ed, { toolbar: true, value: clone(obj[f.key] || []), apps: APPS, placeholder: f.lines ? '한 줄에 하나씩 입력 (Enter 로 줄 바꿈)' : '글을 쓰고, 위 버튼으로 수식·그림을 넣으세요' });
        hookEditor(me);
        me.on('change', () => { obj[f.key] = me.getJSON(); onChange && onChange(); changed(); });
        host.addEventListener('focusin', () => { document.querySelectorAll('.rich-host.on').forEach(x => x !== host && x.classList.remove('on')); host.classList.add('on'); });
      });
    }
    return lab;
  }

  /* ---------- 왼쪽 패널 ---------- */
  function renderSide() {
    const side = $('#side'); const keep = side.scrollTop; side.textContent = '';
    // 교재 정보
    const meta = h('section', { class: 'card' }, h('h3', null, '교재 정보'));
    const mrow = h('div', { class: 'grid' });
    [F('subject', '과목', 'text', { ph: '공통수학1', half: 1 }), F('title', '교재 이름', 'text', { ph: '수학 교재명', half: 1 }), F('startPage', '시작 쪽 번호', 'num', { half: 1 })].forEach(f => mrow.append(fieldEl(book.meta, f)));
    meta.append(mrow); side.append(meta);

    // 섹션 목록
    const secs = h('section', { class: 'card' }, h('h3', null, ['섹션 ', h('small', null, '한 섹션 = 템플릿 하나 (새 쪽에서 시작)')]));
    const list = h('div', { class: 'list' });
    book.sections.forEach((s, i) => {
      const it = h('div', { class: 'li' + (s.id === sel.sec ? ' on' : ''), onclick: () => { sel = { sec: s.id, blk: null }; renderSide(); focusPreview(s.id); } }, [
        h('span', { class: 'k k-' + s.kind }, TB.KIND[s.kind]), h('span', { class: 'tx' }, [s.unitNo, s.unitName].filter(Boolean).join(' ') || '(단원 이름 없음)'), h('span', { class: 'n' }, (s.blocks || []).length + '개'),
        tools(book.sections, i, () => { if (sel.sec === s.id) sel = { sec: null, blk: null }; })
      ]);
      list.append(it);
    });
    secs.append(list);
    secs.append(h('div', { class: 'adds' }, [h('span', null, '섹션 추가')].concat(['concept', 'type', 'practice', 'exam'].map(k => h('button', { type: 'button', onclick: () => { const s = newSection(k, curSec() || book.sections[book.sections.length - 1]); book.sections.push(s); sel = { sec: s.id, blk: null }; changed({ list: true }); } }, '+ ' + TB.KIND[k])))));
    side.append(secs);

    const s = curSec();
    if (s) {
      const sc = h('section', { class: 'card' }, h('h3', null, [h('span', { class: 'k k-' + s.kind }, TB.KIND[s.kind]), ' 섹션 설정']));
      const g = h('div', { class: 'grid' });
      SEC.common.concat(SEC[s.kind]).forEach(f => g.append(fieldEl(s, f, () => { if (/^(unit|chapter)/.test(f.key)) updateListLabels(); })));
      sc.append(g); side.append(sc);

      const bc = h('section', { class: 'card' }, h('h3', null, '블록'));
      const bl = h('div', { class: 'list' });
      (s.blocks || []).forEach((b, i) => {
        const t = blockType(s, b);
        const label = (BT[t] || {}).name || t;
        const summary = b.title || plain(b.body) || plain(b.example) || plain(b.formula) || (b.problems ? '문제 ' + b.problems.length + '개' : '') || '(비어 있음)';
        bl.append(h('div', { class: 'li' + (b.id === sel.blk ? ' on' : ''), onclick: () => { sel.blk = b.id; renderSide(); focusPreview(b.id); } }, [
          h('span', { class: 'k sub' }, (s.kind === 'practice' || s.kind === 'exam') ? String(i + 1).padStart(2, '0') : label), h('span', { class: 'tx' }, summary.slice(0, 48)),
          tools(s.blocks, i, () => { if (sel.blk === b.id) sel.blk = null; })
        ]));
      });
      bc.append(bl);
      bc.append(h('div', { class: 'adds' }, [h('span', null, '블록 추가')].concat(ADDABLE[s.kind].map(t => h('button', { type: 'button', onclick: () => { const nb = newBlock(t); s.blocks.push(nb); sel.blk = nb.id; changed({ list: true }); } }, '+ ' + BT[t].name)))));
      side.append(bc);

      const b = curBlk();
      if (b) {
        const t = blockType(s, b), spec = BT[t];
        const ec = h('section', { class: 'card edit' }, h('h3', null, [spec.name + ' 편집', h('button', { type: 'button', class: 'mini', onclick: () => { sel.blk = null; renderSide(); } }, '닫기')]));
        const g2 = h('div', { class: 'grid' });
        spec.fields.forEach(f => g2.append(fieldEl(b, f)));
        ec.append(g2);
        if (spec.problems) {
          b.problems = b.problems || [];
          const pw = h('div', { class: 'probs' });
          b.problems.forEach((p, i) => {
            const pc = h('div', { class: 'prob' }, h('div', { class: 'ph' }, [h('b', null, (t === 'type' ? '확인 문제 ' : '문제 ') + (i + 1)), tools(b.problems, i)]));
            const g3 = h('div', { class: 'grid' }); spec.problems.forEach(f => g3.append(fieldEl(p, f))); pc.append(g3); pw.append(pc);
          });
          pw.append(h('button', { type: 'button', class: 'addp', onclick: () => { b.problems.push({ body: [] }); changed({ list: true }); } }, '+ 문제 추가'));
          ec.append(pw);
        }
        side.append(ec);
      }
    }
    side.scrollTop = keep;
  }
  function updateListLabels() { /* 섹션 이름이 바뀌면 목록만 다시 */ clearTimeout(updateListLabels.t); updateListLabels.t = setTimeout(() => { const a = document.activeElement, id = a && a.closest('.fld') && Array.from(document.querySelectorAll('#side input')).indexOf(a); renderSide(); if (id >= 0) { const n = document.querySelectorAll('#side input')[id]; if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } } }, 700); }
  /* 위·아래·복제·삭제 버튼 */
  function tools(arr, i, onDel) {
    const stop = f => e => { e.stopPropagation(); f(); };
    return h('span', { class: 'tools' }, [
      h('button', { type: 'button', title: '위로', onclick: stop(() => { if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; changed({ list: true }); } }) }, '↑'),
      h('button', { type: 'button', title: '아래로', onclick: stop(() => { if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; changed({ list: true }); } }) }, '↓'),
      h('button', { type: 'button', title: '복제', onclick: stop(() => { const c = clone(arr[i]); if (c.id) c.id = uid(); (c.blocks || []).forEach(x => { x.id = uid(); }); arr.splice(i + 1, 0, c); changed({ list: true }); }) }, '⧉'),
      h('button', { type: 'button', title: '삭제', class: 'del', onclick: stop(() => { if (!confirm('삭제할까요?')) return; arr.splice(i, 1); onDel && onDel(); changed({ list: true }); }) }, '✕')
    ]);
  }

  /* ---------- 미리보기 ---------- */
  let pvT = null, pvBusy = false, pvAgain = false, pages = [];
  function schedulePreview() { clearTimeout(pvT); pvT = setTimeout(renderPreview, 450); }
  async function renderPreview() {
    if (pvBusy) { pvAgain = true; return; }
    pvBusy = true;
    try {
      const work = $('#work'); work.className = 'work';
      pages = await TB.layout(book, fmt, work);
      const pv = $('#pages'), keep = $('#preview').scrollTop;
      pv.textContent = '';
      const F0 = TB.FORMATS[fmt];
      pages.forEach(p => { const w = h('div', { class: 'pv-pg', 'data-n': p.dataset.page }); w.append(p); pv.append(w); });
      fitZoom();
      $('#preview').scrollTop = keep;
      $('#pcount').textContent = pages.length + '쪽 · ' + F0.label;
      $('#over').hidden = !document.querySelector('#pages .tb-over');
      markSel();
    } catch (e) { console.error(e); $('#pcount').textContent = '미리보기 오류: ' + e.message; }
    pvBusy = false;
    if (pvAgain) { pvAgain = false; renderPreview(); }
  }
  function fitZoom() {
    const F0 = TB.FORMATS[fmt], avail = $('#preview').clientWidth - 48;
    const z = Math.min(1.2, Math.max(.2, avail / F0.pxW));
    document.querySelectorAll('.pv-pg').forEach(w => { w.style.zoom = z; });
  }
  function markSel() {
    document.querySelectorAll('#pages .sel').forEach(e => e.classList.remove('sel'));
    const id = sel.blk || sel.sec; if (!id) return;
    document.querySelectorAll('#pages [data-bid="' + id + '"]').forEach(e => e.classList.add('sel'));
  }
  function focusPreview(id) { markSel(); const e = document.querySelector('#pages [data-bid="' + id + '"]'); if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  $('#pages').addEventListener('click', e => {
    const t = e.target.closest('[data-bid]'); if (!t) return;
    const id = t.dataset.bid;
    for (const s of book.sections) {
      if (s.id === id) { sel = { sec: s.id, blk: null }; break; }
      if ((s.blocks || []).some(b => b.id === id)) { sel = { sec: s.id, blk: id }; break; }
    }
    renderSide(); markSel();
  });
  window.addEventListener('resize', fitZoom);

  /* ---------- 형식 · 파일 ---------- */
  function setFmt(f) { fmt = f; localStorage.setItem('tb:fmt', f); document.querySelectorAll('#fmt button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f))); renderPreview(); }
  document.querySelectorAll('#fmt button').forEach(b => { b.onclick = () => setFmt(b.dataset.f); });

  function download(name, blob) { const u = URL.createObjectURL(blob); const a = h('a', { href: u, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
  const fileBase = () => (book.meta.title || '교재').replace(/[\\/:*?"<>|]/g, '_') + '_' + (fmt === 'a4' ? 'A4' : '1920x1080');
  $('#bSave').onclick = () => download((book.meta.title || '교재').replace(/[\\/:*?"<>|]/g, '_') + '.textbook.json', new Blob([JSON.stringify(book, null, 1)], { type: 'application/json' }));
  $('#bOpen').onclick = () => $('#file').click();
  $('#file').onchange = async () => {
    const f = $('#file').files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!j.sections) throw new Error('교재 파일이 아니에요'); book = j; book.meta = book.meta || {}; sel = { sec: (book.sections[0] || {}).id, blk: null }; changed({ list: true }); }
    catch (e) { alert('열 수 없어요: ' + e.message); }
    $('#file').value = '';
  };
  $('#bSample').onclick = () => { if (!confirm('지금 내용을 예시 교재로 바꿀까요? (먼저 [저장]으로 파일을 받아 두면 안전해요)')) return; book = TBSample.sample(); sel = { sec: book.sections[0].id, blk: null }; changed({ list: true }); };
  $('#bNew').onclick = () => { if (!confirm('새 교재를 시작할까요? 지금 내용은 지워져요. (먼저 [저장] 권장)')) return; book = emptyBook(); sel = { sec: book.sections[0].id, blk: null }; changed({ list: true }); };

  /* PDF: 브라우저 인쇄 → 'PDF로 저장' */
  $('#bPdf').onclick = async () => {
    await renderPreview();
    const F0 = TB.FORMATS[fmt];
    let st = $('#pageSize'); if (!st) { st = h('style', { id: 'pageSize' }); document.head.append(st); }
    st.textContent = '@page{size:' + F0.w + ' ' + F0.h + ';margin:0}';
    const t = document.title; document.title = fileBase();
    window.print();
    document.title = t;
  };

  /* PNG: 쪽마다 그림으로 (여러 쪽이면 ZIP) */
  $('#bPng').onclick = async () => {
    const btn = $('#bPng'); btn.disabled = true; const old = btn.textContent;
    try {
      await renderPreview();
      const ratio = fmt === 'a4' ? 2.5 : 1, files = [];
      for (let i = 0; i < pages.length; i++) {
        btn.textContent = '그림 만드는 중 ' + (i + 1) + '/' + pages.length;
        const p = pages[i], wrap = p.parentElement, z = wrap.style.zoom; wrap.style.zoom = 1;
        p.querySelectorAll('.sel').forEach(e => e.classList.remove('sel'));
        try {
          const blob = await htmlToImage.toBlob(p, { pixelRatio: ratio, backgroundColor: '#fff', cacheBust: false });
          files.push({ name: fileBase() + '_' + String(p.dataset.page).padStart(3, '0') + '.png', data: new Uint8Array(await blob.arrayBuffer()) });
        } finally { wrap.style.zoom = z; }
      }
      if (files.length === 1) download(files[0].name, new Blob([files[0].data], { type: 'image/png' }));
      else download(fileBase() + '_PNG.zip', zipStore(files));
      markSel();
    } catch (e) { console.error(e); alert('그림으로 만들지 못했어요: ' + (e && e.message || e)); }
    btn.disabled = false; btn.textContent = old;
  };

  /* 압축하지 않는 ZIP */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zipStore(files) {
    const enc = new TextEncoder(), parts = [], cent = []; let off = 0;
    files.forEach(f => {
      const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(lh.buffer), nm, f.data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
      cent.push(new Uint8Array(ch.buffer), nm);
      off += 30 + nm.length + sz;
    });
    const csz = cent.reduce((a, b) => a + b.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csz, true); end.setUint32(16, off, true);
    return new Blob(parts.concat(cent, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  }

  /* ---------- 시작 ---------- */
  (async () => {
    let saved = null; try { saved = await IDB.get('book'); } catch (e) { /* 저장소 없음 */ }
    book = saved && saved.sections ? saved : TBSample.sample();
    sel = { sec: (book.sections[0] || {}).id || null, blk: null };
    await histLoad();
    document.querySelectorAll('#fmt button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === fmt)));
    renderSide();
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    renderPreview();
  })();
  window.TBApp = { get book() { return book; }, renderPreview, get history() { return { index: hi, steps: hist.length, pending: !!histT }; } };
})();
