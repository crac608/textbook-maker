/* =====================================================================
   교재 배치 엔진
   TB.layout(book, format, host) → 페이지(.tb-page) 요소 배열
   - book: 교재 JSON (README 의 "교재 파일 형식" 참고)
   - format: 'a4' | 'wide'(1920×1080)
   - 글/수식은 MathNote(MathEditor) JSON 을 그대로 렌더하고, 블록 단위로 쪽을 나눈다.
   ===================================================================== */
(function (root) {
  'use strict';
  const KIND = { concept: '개념', type: '유형', practice: '연습문제', exam: '실전 기출' };
  const FORMATS = {
    a4: { label: 'A4', w: '210mm', h: '297mm', pxW: 794, pxH: 1123 },
    wide: { label: '1920×1080', w: '1920px', h: '1080px', pxW: 1920, pxH: 1080 }
  };

  /* ---------- 작은 도우미 ---------- */
  function h(tag, cls, kids) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (kids != null) (Array.isArray(kids) ? kids : [kids]).forEach(k => { if (k == null || k === false) return; e.append(k instanceof Node ? k : document.createTextNode(String(k))); });
    return e;
  }
  const two = n => String(n).padStart(2, '0');
  const stars = n => '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n));

  /* MathEditor JSON 이 비었는지 */
  function isEmpty(j) {
    if (!Array.isArray(j) || !j.length) return true;
    return j.every(x => typeof x === 'string' ? !x.trim() : (x && x.t === 'tx' ? !String(x.x || '').trim() : false));
  }
  /* MathEditor JSON 을 줄 단위로 나눔 (선택지·보기 입력용) */
  function splitLines(j) {
    const lines = [[]];
    (Array.isArray(j) ? j : []).forEach(x => {
      if (typeof x === 'string' || (x && x.t === 'tx')) {
        const s = typeof x === 'string' ? x : String(x.x || '');
        s.split('\n').forEach((part, k) => {
          if (k > 0) lines.push([]);
          if (part) lines[lines.length - 1].push(typeof x === 'string' ? part : Object.assign({}, x, { x: part }));
        });
      } else if (x && x.t === 'img' && !x.inline) {
        /* 줄 나눔 대상에서 떠 있는 그림은 제외 */
      } else lines[lines.length - 1].push(x);
    });
    return lines.filter(l => !isEmpty(l));
  }
  /* 맨 앞의 번호표시(①, ㄱ., 1) 등)는 엔진이 다시 붙이므로 지움 */
  function stripLead(line, re) {
    if (typeof line[0] === 'string') { const s = line[0].replace(re, ''); return s ? [s].concat(line.slice(1)) : line.slice(1); }
    return line;
  }

  /* 리치 텍스트 렌더: 떠 있는 그림은 본문 아래(또는 오른쪽)로 정리해서 배치 */
  function rich(j, opt) {
    opt = opt || {};
    const data = Array.isArray(j) ? j : [];
    const floating = data.filter(x => x && x.t === 'img' && !x.inline);
    const rest = data.filter(x => !(x && x.t === 'img' && !x.inline));
    const wrap = h('div', 'tb-fr');
    const r = h('div', 'tb-rich');
    if (root.MathEditor) root.MathEditor.render(r, rest); else r.textContent = rest.map(x => typeof x === 'string' ? x : (x.x || '')).join('');
    const ly = r.querySelector(':scope>.mx-ly'); if (ly && !ly.children.length) ly.remove();
    if (opt.prefix) r.prepend(...opt.prefix);
    if (opt.suffix) r.append(...opt.suffix);
    wrap.append(r);
    if (floating.length) {
      const figs = h('div', 'tb-figs' + (opt.figPos === 'right' ? ' right' : ''));
      floating.forEach(x => { const im = new Image(); im.src = x.src; im.alt = ''; im.style.width = ((x.w || 240) / 18).toFixed(2) + 'em'; figs.append(im); });
      if (opt.figPos === 'right') wrap.prepend(figs); else wrap.append(figs);
    }
    return wrap;
  }

  /* ---------- 섹션별 블록 만들기 ---------- */
  function secHead(lbl, lblCls, title, sub, right) {
    return h('div', 'tb-sechd', [h('span', 'tb-lbl' + (lblCls ? ' ' + lblCls : ''), lbl), title ? h('span', 't', title) : null, sub ? h('span', 's', sub) : null, right ? h('span', 'r', right) : null]);
  }
  function chapterText(sec) { return (sec.chapterNo ? sec.chapterNo + '. ' : '') + (sec.chapterName || ''); }
  function unitText(sec) { return [sec.unitNo, sec.unitName].filter(Boolean).join(' '); }

  function choicesEl(j) {
    const lines = splitLines(j).slice(0, 5).map(l => stripLead(l, /^\s*[①②③④⑤]\s*/));
    if (!lines.length) return null;
    const g = h('div', 'tb-ch c5');
    lines.forEach((l, i) => g.append(h('div', null, [h('b', null, '①②③④⑤'[i]), rich(l)])));
    g.dataset.fit = '1';
    return g;
  }
  function bogiEl(j) {
    const lines = splitLines(j).map(l => stripLead(l, /^\s*[ㄱㄴㄷㄹㅁ]\s*[.)]?\s*/));
    if (!lines.length) return null;
    const b = h('div', 'tb-bogi', h('div', 'h', '< 보 기 >'));
    lines.forEach((l, i) => b.append(h('div', 'ln', [h('b', null, 'ㄱㄴㄷㄹㅁ'[i] + '.'), rich(l)])));
    return b;
  }
  function problemEl(p, no, kind) {
    const pre = [];
    if (kind === 'practice') { if (p.difficulty) pre.push(h('span', 'stars', stars(+p.difficulty))); }
    if (kind === 'exam' && p.source) pre.push(h('span', 'tag', p.source));
    if (p.tag) pre.push(h('span', 'tag' + (/서술/.test(p.tag) ? ' o' : ''), p.tag));
    const suf = (kind === 'exam' && p.points) ? [h('span', 'pts', '  [' + p.points + '점]')] : null;
    const q = h('div', 'tb-q', h('div', 'qh', [h('span', 'tb-qn', two(no)), h('div', 'qb', rich(p.body, { prefix: pre, suffix: suf, figPos: p.figPos }))]));
    const bg = bogiEl(p.bogi); if (bg) q.append(bg);
    const ch = choicesEl(p.choices); if (ch) q.append(ch);
    if (p.essay) q.append(h('div', 'tb-essay', h('div', 'h', '풀이')));
    return q;
  }

  function buildSection(sec, book) {
    const items = []; // {el, col, newPage, bid}
    const add = (el, o) => items.push(Object.assign({ el }, o || {}));
    const kind = sec.kind;
    if (kind === 'concept') {
      const u = h('div', 'tb-unit', [
        h('div', 'l', h('div', 'badge', [h('span', 'k', 'CHAPTER'), h('span', 'n', sec.chapterNo || '')])),
        h('div', 'r', [h('div', 'meta', [h('span', 'tb-chip', unitText(sec)), h('span', 'kind', '개념 학습'), h('span', 'date', '학습일 :      월      일    □ 1회독  □ 2회독')]), h('div', 'ttl', sec.lessonTitle || sec.unitName || '')])
      ]);
      add(u, { newPage: true, bid: sec.id });
      const goals = String(sec.goals || '').split('\n').map(s => s.trim()).filter(Boolean);
      if (goals.length) add(h('div', 'tb-goal', [h('div', 'h', ["TODAY'S GOAL", h('span', null, '오늘의 학습 목표')]), h('ul', null, goals.map(g => h('li', null, g)))]), { bid: sec.id });
      let cn = 0;
      (sec.blocks || []).forEach(b => {
        if (b.type === 'concept') {
          cn++;
          const e = h('div', 'tb-cpt', secHead('개념 ' + cn, b.color === 'orange' ? 'orange' : '', b.title, b.note));
          if (!isEmpty(b.body)) e.append(h('div', 'tb-cbody', rich(b.body, { figPos: b.figPos })));
          if (!isEmpty(b.formula)) e.append(h('div', 'tb-fbox', rich(b.formula)));
          const hasEx = !isEmpty(b.example) || !isEmpty(b.ref), hasTip = !isEmpty(b.tip);
          if (hasEx || hasTip) {
            const main = h('div', 'main');
            if (!isEmpty(b.example)) main.append(h('div', 'tb-ex', [h('span', 'k', '예'), rich(b.example)]));
            if (!isEmpty(b.ref)) main.append(h('div', 'tb-ex', [h('span', 'k ref', '참고'), rich(b.ref)]));
            const row = h('div', 'tb-crow', main);
            if (hasTip) row.append(h('div', 'tip', [h('div', 'h', '✎ 선생님 Tip'), rich(b.tip)]));
            e.append(row);
          }
          add(e, { bid: b.id });
        } else if (b.type === 'plus') {
          add(h('div', null, [secHead('PLUS', '', '개념 Plus', b.title ? '·  ' + b.title : ''), h('div', 'tb-plus', rich(b.body, { figPos: b.figPos }))]), { bid: b.id });
        } else if (b.type === 'check') {
          add(secHead('CHECK', 'orange', '개념 Check', null, b.answerRef ? '정답과 해설 ' + b.answerRef : ''), { bid: b.id });
          (b.problems || []).forEach((p, i) => add(h('div', 'tb-q', h('div', 'qh', [h('span', 'tb-qn', two(i + 1)), h('div', 'qb', rich(p.body, { figPos: p.figPos }))])), { col: true, bid: b.id }));
        }
      });
    } else if (kind === 'type') {
      let tn = +(sec.startNo || 1) - 1;
      (sec.blocks || []).forEach((b, bi) => {
        tn++;
        const meta = h('div', 'meta', [h('span', null, chapterText(sec) + '  ›  ' + unitText(sec)), h('span', 'imp', '중요도 ' + stars(+(b.importance || 0))), b.pageRef ? h('span', 'ref', '✎ ' + b.pageRef) : null]);
        add(h('div', 'tb-type', [h('div', 'l', [h('span', 'k', '유형'), h('span', 'n', two(tn))]), h('div', 'r', [meta, h('div', 'ttl', b.title || '')])]), { newPage: bi === 0 || !sec.continuous, bid: b.id });
        const hasPt = !isEmpty(b.point), hasEx = !isEmpty(b.example);
        if (hasPt || hasEx) {
          const row = h('div', 'tb-pe');
          if (hasPt) row.append(h('div', 'pt', [h('div', 'k1', '공략'), h('div', 'k2', 'Point'), h('div', 'tx', rich(b.point))]));
          if (hasEx) row.append(h('div', 'ex', [h('span', 'tb-lbl navy', '필수 예제'), rich(b.example, { figPos: b.figPos })]));
          add(row, { bid: b.id });
        }
        if (!isEmpty(b.solution)) add(h('div', 'tb-sol', [h('span', 'tb-lbl', '풀이'), h('div', 'box', rich(b.solution))]), { bid: b.id });
        const probs = b.problems || [];
        if (probs.length) {
          add(secHead('확인 문제', '', null, '유제로 실력 다지기', b.answerRef ? '정답과 해설 ' + b.answerRef : ''), { bid: b.id });
          probs.forEach((p, i) => add(h('div', 'tb-sub', [h('span', 'no', two(tn) + '-' + (i + 1)), h('div', 'qb', rich(p.body, { prefix: p.levelUp ? [h('span', 'lv', 'Level UP')] : null, figPos: p.figPos }))]), { bid: b.id }));
        }
      });
      if (!(sec.blocks || []).length) add(h('div', 'tb-note', '유형 블록을 추가하세요.'), { newPage: true, bid: sec.id });
    } else if (kind === 'practice') {
      add(h('div', 'tb-prac', [h('div', 'l', [h('span', 'k', 'PRACTICE'), h('span', 't', '연습문제')]), h('div', 'r', [h('span', 'tb-chip', chapterText(sec)), h('span', null, unitText(sec))])]), { newPage: true, bid: sec.id });
      add(h('div', 'tb-legend', ['난이도', h('b', null, '★☆☆'), ' 기본', h('b', null, '★★☆'), ' 발전', h('b', null, '★★★'), ' 심화']), { bid: sec.id });
      (sec.blocks || []).forEach((p, i) => add(problemEl(p, i + 1, 'practice'), { col: true, bid: p.id }));
    } else if (kind === 'exam') {
      add(h('div', 'tb-exam', [h('div', 't', ['실전 기출', h('span', null, 'FINAL CHECK')]), h('div', 's', chapterText(sec) + '   ·   ' + unitText(sec))]), { newPage: true, bid: sec.id });
      add(h('div', 'tb-info', [h('div', null, [h('b', null, '범위'), sec.range || unitText(sec)]), h('div', null, [h('b', null, '시간'), sec.time || '30분']), h('div', 'grow', h('b', null, '이름')), h('div', null, [h('b', null, '점수'), '        / 100'])]), { bid: sec.id });
      if (sec.note) add(h('div', 'tb-note', sec.note), { bid: sec.id });
      let essayShown = false;
      (sec.blocks || []).forEach((p, i) => {
        if (p.essay && !essayShown) { essayShown = true; add(secHead('서술형', 'orange', null, '부분 점수 있음'), { col: true, bid: p.id }); }
        add(problemEl(p, i + 1, 'exam'), { col: true, bid: p.id });
      });
    }
    return items;
  }

  /* ---------- 쪽 틀 ---------- */
  function makePage(fmt, sec, book, pageNo, first) {
    const odd = pageNo % 2 === 1;
    const pg = h('div', 'tb-page ' + fmt + (odd ? ' odd' : ' even'));
    pg.dataset.page = pageNo;
    const kindTx = KIND[sec.kind] || '';
    if (first && fmt === 'a4') {
      if (sec.kind === 'exam') pg.append(h('div', 'tb-deco c3'), h('div', 'tb-deco c4'));
      else pg.append(h('div', 'tb-deco c1'), h('div', 'tb-deco c2'));
    }
    pg.append(h('div', 'tb-hd', [h('b', null, chapterText(sec)), h('span', null, unitText(sec) + ' · ' + kindTx), h('span', 'grow')]));
    pg.append(h('div', 'tb-ft', [h('span', 'tb-pg', pageNo), h('span', null, [book.meta && book.meta.subject || '', h('span', 'sep', '  |  '), book.meta && book.meta.title || '']), h('span', 'grow'), h('span', null, chapterText(sec))]));
    const tab = h('div', 'tb-tab', h('span', 'no', sec.chapterNo || ''));
    Array.from(sec.chapterName || '').slice(0, 6).forEach(c => tab.append(h('span', null, c)));
    pg.append(tab);
    pg.append(h('div', 'tb-bar', [h('span', 'ch', chapterText(sec)), h('span', null, unitText(sec)), h('span', null, '· ' + kindTx), h('span', 'grow'), h('span', null, book.meta && book.meta.title || ''), h('span', 'pg', pageNo)]));
    const body = h('div', 'tb-body'), flow = h('div', 'tb-flow');
    body.append(flow); pg.append(body);
    return { el: pg, flow, body };
  }

  /* 선택지 칸 수 고르기: 5 → 3 → 2 → 1 칸 */
  function fitChoices(el) {
    el.querySelectorAll('.tb-ch[data-fit]').forEach(g => {
      // 각 선택지의 '줄바꿈 없는' 폭을 재어, 칸에 들어가는 가장 많은 칸 수를 고른다
      const cells = Array.from(g.children);
      g.className = 'tb-ch c1';
      const need = cells.map(x => {
        const fr = x.querySelector('.tb-fr'); if (!fr) return 0;
        fr.style.width = 'max-content';
        const w = fr.getBoundingClientRect().width + x.firstChild.getBoundingClientRect().width;
        fr.style.width = '';
        return w * 1.04 + 4;
      });
      const total = g.clientWidth, gap = parseFloat(getComputedStyle(g).columnGap) || 0;
      let pick = 1;
      for (const c of [5, 3, 2]) { const cw = (total - gap * (c - 1)) / c; if (need.every(w => w <= cw)) { pick = c; break; } }
      g.className = 'tb-ch c' + pick;
    });
  }

  async function waitAssets(scope) {
    try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* ignore */ }
    const imgs = Array.from(scope.querySelectorAll('img'));
    await Promise.all(imgs.map(im => (im.complete ? Promise.resolve() : new Promise(ok => { im.onload = im.onerror = ok; }))));
  }

  /* ---------- 배치 ---------- */
  async function layout(book, fmt, host) {
    fmt = FORMATS[fmt] ? fmt : 'a4';
    host.textContent = '';
    const secs = (book.sections || []);
    // 재기 위한 숨은 쪽
    const probe = makePage(fmt, secs[0] || { kind: 'concept' }, book, 1, false);
    probe.el.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden';
    const pc = h('div', 'tb-cols'), pc1 = h('div', 'tb-col'), pc2 = h('div', 'tb-col');
    pc.append(pc1, pc2);
    probe.flow.append(h('div', 'tb-mfull'), pc);
    const mFull = probe.flow.firstChild;
    host.append(probe.el);

    const all = [];
    secs.forEach(sec => buildSection(sec, book).forEach(it => { it.sec = sec; all.push(it); }));
    const holder = h('div'); all.forEach(it => holder.append(it.el)); mFull.append(holder);
    await waitAssets(holder);
    const H = probe.body.clientHeight;
    const measure = (it, col) => {
      const box = h('div', 'tb-it'); box.style.display = 'flow-root'; box.append(it.el);
      (col ? pc1 : mFull).append(box);
      fitChoices(box);
      const v = box.getBoundingClientRect().height;
      box.remove(); it.box = box;
      return v / (probe.el.getBoundingClientRect().height / probe.el.offsetHeight || 1);
    };

    const pages = [];
    let pageNo = +((book.meta && book.meta.startPage) || 1);
    let cur = null, y = 0, curSec = null;
    const newPage = sec => {
      cur = makePage(fmt, sec, book, pageNo++, sec !== curSec);
      curSec = sec; pages.push(cur.el); host.append(cur.el); y = 0;
    };
    let i = 0;
    while (i < all.length) {
      const it = all[i];
      if (!cur || it.sec !== curSec || (it.newPage && y > 0)) newPage(it.sec);
      if (!it.col) {
        const hh = measure(it, false);
        if (y > 0 && y + hh > H + 0.5) newPage(it.sec);
        if (it.bid) it.box.dataset.bid = it.bid;
        if (hh > H + 0.5) it.box.classList.add('tb-over');
        cur.flow.append(it.box); y += hh; i++;
        continue;
      }
      // 두 단 구간
      let region = null, cols = null, c = 0, cy = 0, maxY = 0;
      const openRegion = () => { region = h('div', 'tb-cols rule'); cols = [h('div', 'tb-col'), h('div', 'tb-col')]; region.append(...cols); cur.flow.append(region); c = 0; cy = 0; maxY = 0; };
      openRegion();
      let avail = H - y;
      while (i < all.length && all[i].col && all[i].sec === curSec) {
        const ci = all[i]; const hh = measure(ci, true);
        if (cy > 0 && cy + hh > avail + 0.5) {
          c++; cy = 0;
          if (c > 1) { newPage(ci.sec); openRegion(); avail = H; }
        } else if (cy === 0 && hh > avail + 0.5 && avail < H) {
          c++; if (c > 1) { newPage(ci.sec); openRegion(); avail = H; }
        }
        if (ci.bid) ci.box.dataset.bid = ci.bid;
        if (hh > H + 0.5) ci.box.classList.add('tb-over');
        cols[c].append(ci.box); ci.h = hh; cy += hh; maxY = Math.max(maxY, c === 0 ? cy : avail);
        i++;
      }
      // 마지막 구간이 왼쪽 단만 채웠으면 두 단으로 고르게 나눔
      if (c === 0 && cols[0].children.length > 1) {
        const boxes = Array.from(cols[0].children), hs = boxes.map(b => all.find(a => a.box === b).h), tot = hs.reduce((a, b) => a + b, 0);
        let best = boxes.length, bestH = tot, acc = 0;
        for (let k = 1; k < boxes.length; k++) { acc += hs[k - 1]; const m = Math.max(acc, tot - acc); if (m < bestH) { bestH = m; best = k; } }
        boxes.slice(best).forEach(b => cols[1].append(b));
        maxY = bestH;
      }
      y += maxY;
    }
    probe.el.remove();
    return pages;
  }

  root.TB = { layout, FORMATS, KIND, isEmpty, splitLines, rich };
})(typeof window !== 'undefined' ? window : globalThis);
