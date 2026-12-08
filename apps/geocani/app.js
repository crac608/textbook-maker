'use strict';
/* GeoCan i — 교구 캔버스, 라이브러리, 수업 묶기, 풀이 리포트 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (p = '') => p + Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clone = o => JSON.parse(JSON.stringify(o));
const norm = a => ((a % 360) + 360) % 360;
const N = v => Number(v) || 0;
const rad = d => d * Math.PI / 180;
const r1 = v => Math.round(v * 10) / 10;

const C = { amber: '#f2b134', orange: '#f08a3c', red: '#e2574c', pink: '#e56aa0', violet: '#8a63d2', blue: '#3d7dd8', teal: '#22a3a3', green: '#3fa66b', lime: '#9bc53d', brown: '#a9744f', gray: '#8b95a1', tan: '#d9b88a' };
const SWATCH = [C.amber, C.orange, C.red, C.pink, C.violet, C.blue, C.teal, C.green, C.lime, C.brown, C.gray];
const BAND = [C.red, C.blue, C.green, C.violet, C.orange];
/* 색 막대: 넘버블럭스 색에 맞춘 1~10 (1 빨강, 2 주황, 3 노랑, 4 초록, 5 하늘, 6 보라, 7 무지개, 8 분홍, 9 회색, 10 흰 칸에 빨간 테두리) */
const ROD = ['#e8312f', '#f59a1b', '#ffd23a', '#3eaf4a', '#33b4e6', '#3f4fb8', 'rainbow', '#e5368f', '#9aa1a8', 'ten'];
const ROD7 = ['#e8312f', '#f59a1b', '#ffd23a', '#3eaf4a', '#33b4e6', '#3f4fb8', '#8a4fc7'];
const GRADES = ['초1', '초2', '초3', '초4', '초5', '초6', '중1', '중2', '중3', '고등', '기타'];

/* ---------- geometry helpers ---------- */
const box = (w, h) => ({ x0: -w / 2, y0: -h / 2, x1: w / 2, y1: h / 2 });
function ptsBB(pts) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of pts) { x0 = Math.min(x0, N(p[0])); y0 = Math.min(y0, N(p[1])); x1 = Math.max(x1, N(p[0])); y1 = Math.max(y1, N(p[1])); }
  return pts.length ? { x0, y0, x1, y1 } : box(40, 40);
}
function cellsInfo(cells) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const c of cells) { x0 = Math.min(x0, N(c[0])); y0 = Math.min(y0, N(c[1])); x1 = Math.max(x1, N(c[0])); y1 = Math.max(y1, N(c[1])); }
  return { mx: (x0 + x1 + 1) / 2, my: (y0 + y1 + 1) / 2, w: (x1 - x0 + 1) * 30, h: (y1 - y0 + 1) * 30 };
}
const regPts = (n, R) => Array.from({ length: n }, (_, i) => [r1(R * Math.cos(rad(-90 + i * 360 / n))), r1(R * Math.sin(rad(-90 + i * 360 / n)))]);
const ptStr = pts => pts.map(p => N(p[0]) + ',' + N(p[1])).join(' ');
/* 수 표시를 교구가 돌아가도 똑바로, 화면에서 교구 바로 아래에 그린다.
   shape: 교구 모양의 영역 {x0,y0,x1,y1} 또는 {r}(원). content는 (0, 0)을 교구 아랫변으로 보고 그린다 */
function uprightLabel(it, shape, content) {
  const r = N(it.r), a = rad(r), sn = Math.sin(a), cs = Math.cos(a), f = it.f ? -1 : 1;
  let hb;
  if (shape.r != null) hb = shape.r;
  else hb = Math.max(...[[shape.x0, shape.y0], [shape.x1, shape.y0], [shape.x0, shape.y1], [shape.x1, shape.y1]].map(([x, y]) => f * x * sn + y * cs));
  return `<g transform="${it.f ? 'scale(-1,1) ' : ''}rotate(${-r}) translate(0,${r1(hb)})">${content}</g>`;
}
const isRot = it => Math.round(((N(it.r) % 360) + 360) % 360) !== 0;
function fracLabel(k, n, x, y) {
  return `<text class="lbl" x="${x}" y="${y}" text-anchor="middle">${k}</text><line class="fl" x1="${x - 11}" x2="${x + 11}" y1="${y + 6}" y2="${y + 6}"/><text class="lbl" x="${x}" y="${y + 23}" text-anchor="middle">${n}</text>`;
}
const B = (cmd, label, title) => `<button type="button" data-cmd="${cmd}"${title ? ` title="${title}"` : ''}>${label}</button>`;
const tog = (cmd, label, on) => `<button type="button" data-cmd="${cmd}" aria-pressed="${on ? 'true' : 'false'}">${on ? '✓ ' : ''}${label}</button>`;
const stepper = (label, v, a, b) => `<span>${label}</span>${B(a, '−')}${v === '' ? '<b class="v"></b>' : `<input type="text" class="v stepin" data-sa="${a}" data-sb="${b}" value="${v}" inputmode="decimal" autocomplete="off" aria-label="${label}">`}${B(b, '+')}`;

/* ---------- manipulative types ---------- */
const TYPES = {};
/* 수 모형: 낱개(1칸) 행×열 묶음. 오른쪽 아래 손잡이를 끌어 행·열을 바꾸고, 한 칸 크기(모눈)도 바꿀 수 있다 */
/* ---------- 입체 수 모형(천·백·십·일)과 자리값 판 ----------
   한 칸(낱개) = 10. 비스듬히 본 정육면체(깊이 = 실제 길이의 0.3배를 오른쪽 위로). 자리값 판에 넣으면 0.45배로 작아져 그 칸에 차례로 정렬된다 */
const B3 = { 1000: { w: 100, h: 100, d: 100, c: ['#f2954d', '#f8b47d', '#d9772f'], name: '천 모형' }, 100: { w: 100, h: 100, d: 10, c: ['#a8e63c', '#c4f07a', '#86c21f'], name: '백 모형' }, 10: { w: 10, h: 100, d: 10, c: ['#5cc8f2', '#93dcf7', '#35a6d4'], name: '십 모형' }, 1: { w: 10, h: 10, d: 10, c: ['#f0607e', '#f597ab', '#cf3f5e'], name: '일 모형' } };
const B3K = .3, MAT_SC = .45, PV = [[1000, '1000', '#f2954d'], [100, '100', '#a8e63c'], [10, '10', '#5cc8f2'], [1, '1', '#f0607e']];
const b3v = it => B3[it.v] ? +it.v : 1;
const b3docked = it => { const m = it.mat && byId(it.mat); return m && m.t === 'pvmat' ? m : null; };
/* 판 안 모형의 자리(0 천, 1 백, 2 십, 3 일). 예전 저장(col = 보이는 칸 번호)도 읽는다 */
const b3pc = (b, m) => b.pc != null ? clamp(b.pc | 0, 0, 3) : clamp((b.col | 0) + 4 - TYPES.pvmat.geo(m).n, 0, 3);
const b3hidden = b => { const m = b3docked(b); return !!m && b3pc(b, m) < 4 - TYPES.pvmat.geo(m).n; };
TYPES.b3d = {
  name: '입체 수 모형', rot: false, multi: true, unit: '개',
  geo(it) { const b = B3[b3v(it)], k = b3docked(it) ? MAT_SC : 1, p = b.d * B3K * k; return { b, k, w: b.w * k, h: b.h * k, p }; },
  bb(it) { if (b3hidden(it)) return { x0: 0, y0: 0, x1: 0, y1: 0 }; const g = this.geo(it); return { x0: -g.w / 2, y0: -g.h / 2 - g.p, x1: g.w / 2 + g.p, y1: g.h / 2 }; },
  draw(it) {
    if (b3hidden(it)) return ''; /* 감춘 자리의 모형은 보이지 않게 */
    const { b, k, w, h, p } = this.geo(it), u = 10 * k, x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2, nd = Math.round(b.d / 10), sw = r1(Math.max(.35, .7 * k));
    let s = `<polygon class="pc" points="${r1(x0)},${r1(y0)} ${r1(x1)},${r1(y0)} ${r1(x1 + p)},${r1(y0 - p)} ${r1(x0 + p)},${r1(y0 - p)}" fill="${b.c[1]}"/>`
      + `<polygon class="pc" points="${r1(x1)},${r1(y0)} ${r1(x1 + p)},${r1(y0 - p)} ${r1(x1 + p)},${r1(y1 - p)} ${r1(x1)},${r1(y1)}" fill="${b.c[2]}"/>`
      + `<rect class="pc" x="${r1(x0)}" y="${r1(y0)}" width="${r1(w)}" height="${r1(h)}" fill="${b.c[0]}"/>`;
    let ln = '';
    for (let i = 1; i < b.w / 10; i++) { const x = x0 + i * u; ln += `M${r1(x)},${r1(y0)}V${r1(y1)}M${r1(x)},${r1(y0)}l${r1(p)},${r1(-p)}`; }
    for (let i = 1; i < b.h / 10; i++) { const y = y0 + i * u; ln += `M${r1(x0)},${r1(y)}H${r1(x1)}M${r1(x1)},${r1(y)}l${r1(p)},${r1(-p)}`; }
    for (let i = 1; i < nd; i++) { const q = p * i / nd; ln += `M${r1(x0 + q)},${r1(y0 - q)}H${r1(x1 + q)}M${r1(x1 + q)},${r1(y0 - q)}V${r1(y1 - q)}`; }
    s += `<path d="${ln}" stroke="rgba(0,0,0,.28)" stroke-width="${sw}" fill="none" pointer-events="none"/>`;
    s += `<path d="M${r1(x0)},${r1(y0)}H${r1(x1)}V${r1(y1)}H${r1(x0)}Z M${r1(x0)},${r1(y0)}l${r1(p)},${r1(-p)}H${r1(x1 + p)}V${r1(y1 - p)}L${r1(x1)},${r1(y1)} M${r1(x1)},${r1(y0)}l${r1(p)},${r1(-p)}" stroke="#3a2a20" stroke-opacity=".55" stroke-width="${r1(Math.max(.5, 1.1 * k))}" fill="none" stroke-linejoin="round" pointer-events="none"/>`;
    return s;
  },
  ctl: it => (sel.length > 1 ? B('b3merge', '합치기') + '<span class="hint">고른 모형을 가장 적은 개수의 천·백·십·일 모형으로 합칩니다.</span>' : (b3v(it) > 1 ? `<span>나누기</span><span class="segbtn">${[100, 10, 1].filter(v => v < b3v(it)).map(v => `<button type="button" data-cmd="b3v" data-v="${v}">${B3[v].name}</button>`).join('')}</span>` : '<span class="hint">일 모형은 더 나눌 수 없습니다.</span>')) + (b3docked(it) ? '<span class="hint">자릿수 판에서 꺼내려면 판 밖으로 끌어 놓으세요.</span>' : ''),
  /* 더 작은 모형을 고르면 그만큼으로 나눈다(천 → 백 10개, 백 → 십 10개, 십 → 일 10개). 더 큰 모형을 고르면 종류만 바뀐다 */
  cmd(it, c, v) {
    if (c !== 'b3v' || !B3[v] || +v >= b3v(it)) return;
    const split = (val, x, y) => {
      if (val === +v) return [[x, y]];
      const nv = val / 10, out = [];
      for (let i = 9; i >= 0; i--) { /* 뒤(나중에 가려지는 것)부터 그려지도록 */
        const [dx, dy] = val === 1000 ? [(i - 4.5) * 8, -(i - 4.5) * 8] : val === 100 ? [(i - 4.5) * 12, 0] : [0, (i - 4.5) * 12];
        out.push(...split(nv, x + dx, y + dy));
      }
      return out;
    };
    const m = b3docked(it), pcOf = { 1000: 0, 100: 1, 10: 2, 1: 3 }, base = Date.now(), at = S.items.indexOf(it);
    const kids = split(b3v(it), it.x, it.y).map(([x, y], q) => { const k = { id: uid(), t: 'b3d', v: +v, x: r1(x), y: r1(y) }; if (m) { k.mat = m.id; k.pc = pcOf[+v]; k.ord = base + q / 1000; } return k; });
    S.items.splice(at, 1, ...kids); sel = kids.map(k => k.id); if (m) layoutMats();
    return '수 모형 나누기';
  }
};
TYPES.pvmat = {
  name: '자릿수 판', rot: false,
  geo(it) { const n = clamp(N(it.cols) | 0 || 4, 2, 4), cw = 140, W = n * cw, H = Math.max(220, N(it.h) || 220); return { n, cw, W, H, hd: 20, heads: PV.slice(4 - n) }; },
  bb(it) { const g = this.geo(it); return box(g.W, g.H); },
  colAt(it, x, y) { const g = this.geo(it), lx = x - it.x, ly = y - it.y; if (lx < -g.W / 2 || lx > g.W / 2 || ly < -g.H / 2 || ly > g.H / 2) return -1; return clamp(Math.floor((lx + g.W / 2) / g.cw), 0, g.n - 1); },
  draw(it, o) {
    const g = this.geo(it), x0 = -g.W / 2, y0 = -g.H / 2; let s = `<rect class="pc" x="${x0}" y="${y0}" width="${g.W}" height="${g.H}" rx="5" fill="#eef7fd"/>`;
    /* 왼쪽 가장자리 화살표 손잡이: 왼쪽으로 끌면 백·천의 자리가 나타나고, 오른쪽으로 끌면 감춰진다(일의 자리 쪽은 제자리) */
    if (o && o.sel) s += `<g class="fszh nlh" data-drag="pvL" transform="translate(${x0 - 20},0)"><title>자리 보이기·감추기</title><circle r="12"/><path d="M-5.6,0 L5.6,0 M-2.4,-3.4 L-6,0 L-2.4,3.4 M2.4,-3.4 L6,0 L2.4,3.4"/></g>`;
    g.heads.forEach(([v, l, c], i) => { s += `<rect x="${x0 + i * g.cw}" y="${y0}" width="${g.cw}" height="${g.hd}" fill="${c}"/><text class="lbl" x="${x0 + i * g.cw + g.cw / 2}" y="${y0 + g.hd / 2}" text-anchor="middle" dominant-baseline="central" style="font-size:12px;font-weight:800">${l}</text>`; if (i) s += `<line x1="${x0 + i * g.cw}" x2="${x0 + i * g.cw}" y1="${y0}" y2="${-y0}" stroke="#b9c7cf" stroke-width="1"/>`; });
    s += `<rect x="${x0}" y="${y0}" width="${g.W}" height="${g.H}" rx="5" fill="none" stroke="#2b3437" stroke-width="2.2" pointer-events="none"/>`;
    if (it.sum) { const t = S.items.filter(b => b.t === 'b3d' && b.mat === it.id && b3pc(b, it) >= 4 - g.n).reduce((a, b) => a + b3v(b), 0); s += `<text class="lbl" x="0" y="${-y0 + 22}" text-anchor="middle" dominant-baseline="central" style="font-size:20px;font-weight:700">${t}</text>`; }
    return s;
  },
  ctl: it => tog('sum', '합계 표시', it.sum) + B('pvclr', '판 비우기') + '<span class="hint">입체 수 모형을 판 위에 끌어 놓으면 작아져서 자기 자리(1000·100·10·1) 칸에 차례로 놓입니다. 왼쪽 화살표 손잡이를 끌면 백·천의 자리를 보이거나 감출 수 있습니다.</span>',
  cmd(it, c, v) {
    if (c === 'sum') { it.sum = !it.sum; return '합계 표시 바꾸기'; }
    if (c === 'pvclr') { const ids = new Set(S.items.filter(b => b.t === 'b3d' && b.mat === it.id).map(b => b.id)); if (!ids.size) return; S.items = S.items.filter(b => !ids.has(b.id)); return '판 비우기'; }
  }
};
/* 합치기: 고른 입체 수 모형의 합을 가장 적은 개수(천·백·십·일)로. 고른 모형들 자리의 왼쪽 아래부터 큰 모형 순서로 놓는다 */
function b3merge(its) {
  its = its.filter(i => i.t === 'b3d' && !b3hidden(i)); if (its.length < 2) return;
  let tot = its.reduce((a, b) => a + b3v(b), 0); const cnt = [1000, 100, 10, 1].map(v => { const n = Math.floor(tot / v); tot -= n * v; return [v, n]; });
  if (cnt.reduce((a, [, n]) => a + n, 0) >= its.length) return; /* 이미 가장 적은 개수 */
  const m = its.map(b3docked).find(Boolean), bs = its.map(wbox), x0 = Math.min(...bs.map(b => b.x0)), y1 = Math.max(...bs.map(b => b.y1));
  const ids = new Set(its.map(i => i.id)), at = S.items.findIndex(i => ids.has(i.id)), kids = [], base = Date.now(); let x = x0;
  cnt.forEach(([v, n]) => { for (let q = 0; q < n; q++) { const k = { id: uid(), t: 'b3d', v }; if (m) { k.mat = m.id; k.pc = { 1000: 0, 100: 1, 10: 2, 1: 3 }[v]; k.ord = base + kids.length / 1000; } const g = B3[v], p = g.d * B3K; k.x = r1(x + g.w / 2); k.y = r1(y1 - g.h / 2); x += g.w + p + 4; kids.push(k); } x += 12; });
  S.items = S.items.filter(i => !ids.has(i.id)); S.items.splice(Math.max(0, Math.min(at, S.items.length)), 0, ...kids); sel = kids.map(k => k.id);
  if (m) layoutMats();
  return '수 모형 합치기';
}
/* 입체 수 모형끼리 붙이기: 앞면 가장자리가 가까우면(10 이내) 옆에 붙거나 위·아래로 쌓이게 맞춘다 */
function b3Snap(it) {
  if (it.t !== 'b3d' || b3docked(it)) return false;
  const fr = b => { const g = B3[b3v(b)]; return { x0: b.x - g.w / 2, x1: b.x + g.w / 2, y0: b.y - g.h / 2, y1: b.y + g.h / 2 }; }, A = fr(it), T = 10;
  const pick = ds => ds.filter(d => Math.abs(d) <= T).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  let best = null;
  S.items.forEach(o => {
    if (o === it || o.t !== 'b3d' || b3docked(o)) return; const Bf = fr(o);
    const ovY = A.y1 > Bf.y0 + 1 && A.y0 < Bf.y1 - 1, ovX = A.x1 > Bf.x0 + 1 && A.x0 < Bf.x1 - 1;
    /* 옆에 붙이기: 좌우로 맞닿고, 위·아래 가장자리는 가까우면 맞춘다 */
    const sx = ovY ? pick([Bf.x1 - A.x0, Bf.x0 - A.x1]) : undefined;
    if (sx !== undefined) { const dy = pick([Bf.y0 - A.y0, Bf.y1 - A.y1]) || 0; const c = { dx: sx, dy, s: Math.abs(sx) + Math.abs(dy) }; if (!best || c.s < best.s) best = c; }
    /* 쌓기: 위·아래로 맞닿고, 좌우 가장자리는 가까우면 맞춘다 */
    const sy = ovX ? pick([Bf.y0 - A.y1, Bf.y1 - A.y0]) : undefined;
    if (sy !== undefined) { const dx = pick([Bf.x0 - A.x0, Bf.x1 - A.x1]) || 0; const c = { dx, dy: sy, s: Math.abs(dx) + Math.abs(sy) }; if (!best || c.s < best.s) best = c; }
  });
  if (!best) return false;
  it.x += best.dx; it.y += best.dy; return true;
}
/* 판 안 모형 정렬: 칸마다 넣은 차례대로 왼쪽→오른쪽, 줄을 바꿔 가며. skip: 끌고 있는 모형은 건드리지 않음 */
/* 예전 저장(col)을 자리(pc)로 바꿔 둔다: 판의 칸 수가 바뀌어도 모형이 제자리에 남도록 */
function b3migrate() { S.items.forEach(b => { if (b.t === 'b3d' && b.pc == null && b.col != null) { const m = b3docked(b); if (m) { b.pc = b3pc(b, m); delete b.col; } } }); }
function layoutMats(skip) {
  const sk = new Set(skip || []);
  S.items.filter(m => m.t === 'pvmat').forEach(m => {
    const g = TYPES.pvmat.geo(m), pad = 7, gap = 6; let need = 0;
    for (let c = 0; c < g.n; c++) {
      const pc = c + 4 - g.n, its = S.items.filter(b => b.t === 'b3d' && b.mat === m.id && b3pc(b, m) === pc && !sk.has(b.id)).sort((a, b) => N(a.ord) - N(b.ord));
      let x = m.x - g.W / 2 + c * g.cw + pad, y = m.y - g.H / 2 + g.hd + pad, rowH = 0; const xr = m.x - g.W / 2 + (c + 1) * g.cw - pad;
      its.forEach(b => { const bb = TYPES.b3d.bb(b), w = bb.x1 - bb.x0, h = bb.y1 - bb.y0; if (x + w > xr && x > m.x - g.W / 2 + c * g.cw + pad + .1) { x = m.x - g.W / 2 + c * g.cw + pad; y += rowH + gap; rowH = 0; } b.x = x - bb.x0; b.y = y - bb.y0; x += w + gap; rowH = Math.max(rowH, h); });
      need = Math.max(need, y + rowH + pad - (m.y - g.H / 2));
    }
    /* 모형이 많아 넘치면 판을 아래로 늘리고, 줄면 다시 줄인다(위쪽 가장자리는 제자리) */
    const nh = Math.max(220, Math.ceil(need / 20) * 20);
    if (nh !== g.H) { m.y += (nh - g.H) / 2; m.h = nh; S.items.filter(b => b.t === 'b3d' && b.mat === m.id && !sk.has(b.id)).forEach(b => { b.y -= 0; }); layoutMats(skip); }
  });
}
/* 놓을 때: 판의 칸 위면 그 판에 넣고, 아니면 판에서 꺼낸다 */
function dockB3(ids, pt) {
  const mats = S.items.filter(m => m.t === 'pvmat'); let ch = false;
  ids.map(byId).filter(b => b && b.t === 'b3d').forEach(b => {
    const was = b.mat; let hit = null;
    /* 놓은 자리: 마우스가 판 위면 마우스 위치, 아니면 모형 가운데. 큰 천 모형도 마우스를 판 칸에 대고 놓으면 들어간다 */
    const bb = wbox(b), probes = (pt ? [[pt.x, pt.y]] : []).concat([[(bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2]]);
    outer: for (const [px, py] of probes) for (let i = mats.length - 1; i >= 0; i--) { const c = TYPES.pvmat.colAt(mats[i], px, py); if (c >= 0) { hit = [mats[i], c]; break outer; } }
    /* 판 위 어디에 놓아도 자기 크기의 칸(1000·100·10·1)으로 들어간다. 그 칸이 감춰져 있으면 판을 넓혀 보이게 한다 */
    if (hit) { const pc = { 1000: 0, 100: 1, 10: 2, 1: 3 }[b3v(b)], g0 = TYPES.pvmat.geo(hit[0]); if (pc < 4 - g0.n) { const R = hit[0].x + g0.W / 2; hit[0].cols = 4 - pc; hit[0].x = R - (4 - pc) * g0.cw / 2; } if (b.mat !== hit[0].id || b3pc(b, hit[0]) !== pc) { b.mat = hit[0].id; b.pc = pc; delete b.col; b.ord = Date.now() + Math.random(); } }
    else if (was) { const bb0 = wbox(b), cx = (bb0.x0 + bb0.x1) / 2, cy = (bb0.y0 + bb0.y1) / 2; delete b.mat; delete b.col; delete b.pc; const bb1 = wbox(b); b.x += cx - (bb1.x0 + bb1.x1) / 2; b.y += cy - (bb1.y0 + bb1.y1) / 2; }
    ch = ch || was !== b.mat;
  });
  /* 판 안 모형은 판보다 위에 그려지도록 맨 뒤로 */
  const inMat = i => i.t === 'b3d' && b3docked(i); S.items = S.items.filter(i => !inMat(i)).concat(S.items.filter(inMat));
  layoutMats(); return ch;
}
/* ---------- 수 세기 모형: 공룡·동물·과일(그림 문자)과 도형(직접 그림). 한 개 = 모눈 2×2칸 ---------- */
const CNT = {
  dino: [['🦖', '티라노', 0], ['🦖', '파란 티라노', 170], ['🦖', '보라 티라노', 230], ['🦖', '주황 티라노', 300], ['🦕', '긴목 공룡', 0], ['🦕', '분홍 긴목 공룡', 250], ['🦕', '노랑 긴목 공룡', 300], ['🥚', '공룡 알', 0]],
  animal: [['🐶', '강아지'], ['🐱', '고양이'], ['🐰', '토끼'], ['🐻', '곰'], ['🐷', '돼지'], ['🐸', '개구리'], ['🐥', '병아리'], ['🐟', '물고기'], ['🐘', '코끼리'], ['🦁', '사자'], ['🐧', '펭귄'], ['🐢', '거북']],
  fruit: [['🍎', '사과'], ['🍇', '포도'], ['🍌', '바나나'], ['🍓', '딸기'], ['🍊', '귤'], ['🍉', '수박'], ['🍒', '체리'], ['🍐', '배'], ['🍑', '복숭아'], ['🍋', '레몬'], ['🥝', '키위'], ['🍍', '파인애플']],
  shape: [['circle', '원', '#f28a2e'], ['tri', '삼각형', '#ee4b5a'], ['sq', '사각형', '#35c3e8'], ['star', '별', '#f6c624'], ['heart', '하트', '#ef5ba1'], ['dia', '마름모', '#7ed957'], ['hex', '육각형', '#8a63d2'], ['ring', '고리', '#f28a2e']]
};
const CNT_SHAPE = {
  circle: c => `<circle r="15" fill="${c}"/>`, ring: c => `<circle r="12.5" fill="none" stroke="${c}" stroke-width="5"/>`,
  tri: c => `<polygon points="0,-15 15,12 -15,12" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`, sq: c => `<rect x="-13" y="-13" width="26" height="26" rx="3" fill="${c}"/>`,
  star: c => `<polygon points="${Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 7 : 16, a = rad(-90 + i * 36); return `${r1(r * Math.cos(a))},${r1(r * Math.sin(a) + 1)}`; }).join(' ')}" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`,
  heart: c => `<path d="M0,13 C-20,0 -14,-16 0,-7 C14,-16 20,0 0,13Z" fill="${c}"/>`, dia: c => `<polygon points="0,-16 13,0 0,16 -13,0" fill="${c}"/>`,
  hex: c => `<polygon points="${Array.from({ length: 6 }, (_, i) => { const a = rad(-90 + i * 60); return `${r1(15 * Math.cos(a))},${r1(15 * Math.sin(a))}`; }).join(' ')}" fill="${c}"/>`
};
/* 수 세기 모형 동물: 둥근 얼굴·작은 몸·발그레한 볼의 귀여운 그림. 100칸 그림판(가운데 0,0)에 그려 0.36배로 줄여 모눈 2×2칸 안에 넣는다 */
const AOL = '#4a3328';
function chibi(o) {
  const ol = `stroke="${AOL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const B = o.body, H = o.head || o.body, L = o.light || '#fff8ee';
  let s = '';
  /* 꼬리 */
  if (o.tail === 'curl') s += `<path d="M24,34 C44,36 46,14 34,14 C27,14 28,24 34,22" fill="none" ${ol} stroke-width="5"/><path d="M24,34 C44,36 46,14 34,14 C27,14 28,24 34,22" fill="none" stroke="${B}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (o.tail === 'long') s += `<path d="M22,40 C46,44 48,18 40,8" fill="none" stroke="${AOL}" stroke-width="7" stroke-linecap="round"/><path d="M22,40 C46,44 48,18 40,8" fill="none" stroke="${o.tailc || B}" stroke-width="3.6" stroke-linecap="round"/>`;
  if (o.tail === 'puff') s += `<circle cx="27" cy="38" r="8" fill="${L}" ${ol}/>`;
  /* 몸 */
  s += `<ellipse cx="0" cy="30" rx="25" ry="21" fill="${B}" ${ol}/>`;
  if (o.belly) s += `<ellipse cx="0" cy="34" rx="14" ry="13" fill="${o.belly}"/>`;
  if (o.stripes) s += `<path d="M-23,24 l7,3 M23,24 l-7,3 M-21,36 l7,2 M21,36 l-7,2" stroke="${AOL}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<ellipse cx="-11" cy="49" rx="8.5" ry="5.5" fill="${o.feet || B}" ${ol}/><ellipse cx="11" cy="49" rx="8.5" ry="5.5" fill="${o.feet || B}" ${ol}/>`;
  /* 귀(머리 뒤) */
  const e = o.ear, ei = o.earIn || '#f7b8c0';
  if (e === 'pointy') s += `<path d="M-30,-22 L-27,-50 L-8,-34 Z" fill="${H}" ${ol}/><path d="M30,-22 L27,-50 L8,-34 Z" fill="${H}" ${ol}/><path d="M-25,-29 L-24,-42 L-15,-34 Z" fill="${ei}"/><path d="M25,-29 L24,-42 L15,-34 Z" fill="${ei}"/>`;
  if (e === 'round') s += `<circle cx="-25" cy="-33" r="11" fill="${o.earc || H}" ${ol}/><circle cx="25" cy="-33" r="11" fill="${o.earc || H}" ${ol}/><circle cx="-25" cy="-33" r="5.5" fill="${ei}"/><circle cx="25" cy="-33" r="5.5" fill="${ei}"/>`;
  if (e === 'big') s += `<circle cx="-27" cy="-30" r="16" fill="${H}" ${ol}/><circle cx="27" cy="-30" r="16" fill="${H}" ${ol}/><circle cx="-27" cy="-30" r="10" fill="${ei}"/><circle cx="27" cy="-30" r="10" fill="${ei}"/>`;
  if (e === 'long') s += `<ellipse cx="-12" cy="-50" rx="8" ry="22" fill="${H}" ${ol} transform="rotate(-10 -12 -50)"/><ellipse cx="12" cy="-50" rx="8" ry="22" fill="${H}" ${ol} transform="rotate(10 12 -50)"/><ellipse cx="-12" cy="-48" rx="3.8" ry="15" fill="${ei}" transform="rotate(-10 -12 -48)"/><ellipse cx="12" cy="-48" rx="3.8" ry="15" fill="${ei}" transform="rotate(10 12 -48)"/>`;
  if (e === 'pig') s += `<path d="M-28,-24 L-26,-44 L-10,-32 Z" fill="${H}" ${ol}/><path d="M28,-24 L26,-44 L10,-32 Z" fill="${H}" ${ol}/>`;
  if (e === 'side') s += `<ellipse cx="-34" cy="-10" rx="9" ry="6" fill="${o.earc || H}" ${ol} transform="rotate(-25 -34 -10)"/><ellipse cx="34" cy="-10" rx="9" ry="6" fill="${o.earc || H}" ${ol} transform="rotate(25 34 -10)"/>`;
  if (e === 'monkey') s += `<circle cx="-33" cy="-8" r="10" fill="${H}" ${ol}/><circle cx="33" cy="-8" r="10" fill="${H}" ${ol}/><circle cx="-33" cy="-8" r="5" fill="${L}"/><circle cx="33" cy="-8" r="5" fill="${L}"/>`;
  if (e === 'frog') s += `<circle cx="-16" cy="-32" r="12" fill="${H}" ${ol}/><circle cx="16" cy="-32" r="12" fill="${H}" ${ol}/>`;
  /* 머리 */
  if (o.wool) { s += `<g fill="${o.wool}" ${ol}>${[[-26, -24], [-10, -34], [8, -34], [24, -24], [32, -6], [-32, -6], [-28, 10], [28, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12"/>`).join('')}</g>`; }
  s += `<ellipse cx="0" cy="-8" rx="${o.hw || 32}" ry="27" fill="${H}" ${ol}/>`;
  if (o.wool) s += `<g fill="${o.wool}">${[[-16, -30], [0, -34], [16, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</g><path d="M-26,-28 Q0,-46 26,-28" fill="none" ${ol}/>`;
  if (o.cap) s += o.cap;
  if (o.face) s += `<path d="${o.face}" fill="${L}"/>`;
  if (o.muzzle) s += `<ellipse cx="0" cy="4" rx="13" ry="9.5" fill="${o.muzzle}"/>`;
  if (o.patch) s += `<ellipse cx="-12" cy="-8" rx="8" ry="9" fill="${o.patch}" transform="rotate(20 -12 -8)"/><ellipse cx="12" cy="-8" rx="8" ry="9" fill="${o.patch}" transform="rotate(-20 12 -8)"/>`;
  if (o.hstripes) s += `<path d="M0,-34 v8 M-9,-33 l2,6 M9,-33 l-2,6 M-31,-10 h7 M31,-10 h-7 M-30,-2 h6 M30,-2 h-6" stroke="${AOL}" stroke-width="3" stroke-linecap="round"/>`;
  if (o.spot) s += `<ellipse cx="14" cy="-16" rx="10" ry="8" fill="${o.spot}"/>`;
  /* 눈 */
  const ey = o.ey ?? -7, ex = o.ex ?? 12, eyeW = o.patch ? '#fff' : '#2a1e18';
  if (e === 'frog') s += `<circle cx="-16" cy="-32" r="5.5" fill="#2a1e18"/><circle cx="16" cy="-32" r="5.5" fill="#2a1e18"/><circle cx="-14.5" cy="-34" r="1.8" fill="#fff"/><circle cx="17.5" cy="-34" r="1.8" fill="#fff"/>`;
  else s += `<ellipse cx="${-ex}" cy="${ey}" rx="4.2" ry="5" fill="#2a1e18"/><ellipse cx="${ex}" cy="${ey}" rx="4.2" ry="5" fill="#2a1e18"/><circle cx="${-ex + 1.5}" cy="${ey - 2}" r="1.7" fill="#fff"/><circle cx="${ex + 1.5}" cy="${ey - 2}" r="1.7" fill="#fff"/>`;
  /* 볼 */
  s += `<ellipse cx="-21" cy="5" rx="6" ry="3.6" fill="#ff8fa3" opacity=".55"/><ellipse cx="21" cy="5" rx="6" ry="3.6" fill="#ff8fa3" opacity=".55"/>`;
  /* 코·입 */
  if (o.snout) s += `<ellipse cx="0" cy="5" rx="9" ry="6.5" fill="${o.snout}" ${ol} stroke-width="2.2"/><ellipse cx="-3" cy="5" rx="1.6" ry="2.2" fill="${AOL}"/><ellipse cx="3" cy="5" rx="1.6" ry="2.2" fill="${AOL}"/>`;
  else if (o.beak) s += `<path d="M-6,1 L6,1 L0,9 Z" fill="${o.beak}" ${ol} stroke-width="2"/>`;
  else { s += `<ellipse cx="0" cy="0" rx="3.4" ry="2.4" fill="${o.nose || AOL}"/>`; s += `<path d="M-5,4 Q-2.5,7.5 0,4 Q2.5,7.5 5,4" fill="none" stroke="${AOL}" stroke-width="2" stroke-linecap="round"/>`; }
  if (o.tongue) s += `<path d="M-2.5,6 Q0,12 2.5,6 Z" fill="#ff7a8c"/>`;
  if (o.whisk) s += `<path d="M-15,3 l-11,-2 M-15,6 l-11,2 M15,3 l11,-2 M15,6 l11,2" stroke="${AOL}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
  if (o.tuft) s += `<path d="M-3,-34 Q-2,-44 4,-42 Q1,-38 3,-34" fill="${H}" ${ol} stroke-width="2.4"/>`;
  return `<g transform="scale(.36)">${s}</g>`;
}
const ANIMALS = {
  corgi: ['코기', { body: '#f2a54a', head: '#f2a54a', belly: '#fff8ee', ear: 'pointy', earIn: '#fff1df', face: 'M0,-26 C-6,-12 -18,0 -18,10 C-10,18 10,18 18,10 C18,0 6,-12 0,-26Z', light: '#fff8ee', tongue: 1, tail: 'puff', feet: '#fff8ee' }],
  cat: ['고양이', { body: '#fffaf3', ear: 'pointy', whisk: 1, nose: '#f39aa8', tail: 'long', feet: '#fffaf3' }],
  dog: ['강아지', { body: '#fffaf3', ear: 'side', earc: '#b9773e', spot: '#d99556', tongue: 1, tail: 'puff', light: '#fffaf3', feet: '#fffaf3', cap: '<ellipse cx="-32" cy="-4" rx="9" ry="16" fill="#b9773e" stroke="#4a3328" stroke-width="3" transform="rotate(18 -32 -4)"/><ellipse cx="32" cy="-4" rx="9" ry="16" fill="#b9773e" stroke="#4a3328" stroke-width="3" transform="rotate(-18 32 -4)"/>' }],
  rabbit: ['토끼', { body: '#ffffff', ear: 'long', nose: '#f39aa8', tail: 'puff', light: '#ffffff' }],
  bear: ['곰', { body: '#b7794a', ear: 'round', earIn: '#e7b98a', muzzle: '#f1d4b0', belly: '#e7c39a', tail: '' }],
  panda: ['판다', { body: '#3a3433', head: '#ffffff', ear: 'round', earc: '#3a3433', earIn: '#3a3433', patch: '#3a3433', feet: '#3a3433' }],
  pig: ['돼지', { body: '#f9b9c4', ear: 'pig', snout: '#f39aab', tail: 'curl' }],
  sheep: ['양', { body: '#fffaf3', head: '#e9ddd0', wool: '#fffdf7', ear: 'side', earc: '#d6c6b4', feet: '#8f7f74', hw: 24 }],
  monkey: ['원숭이', { body: '#a8683c', ear: 'monkey', light: '#f3d2ae', face: 'M0,-20 C-8,-30 -24,-22 -22,-6 C-22,10 -10,16 0,16 C10,16 22,10 22,-6 C24,-22 8,-30 0,-20Z', belly: '#f3d2ae', tail: 'long', tailc: '#a8683c' }],
  tiger: ['호랑이', { body: '#f59a2f', ear: 'round', earIn: '#fff1df', muzzle: '#fff8ee', hstripes: 1, stripes: 1, belly: '#fff8ee', tail: 'long', tailc: '#f59a2f' }],
  mouse: ['쥐', { body: '#c9c5c8', ear: 'big', nose: '#f39aa8', whisk: 1, belly: '#efedee', tail: 'long', tailc: '#f3b0bc' }],
  chick: ['병아리', { body: '#ffd84a', ear: '', beak: '#f59a2f', tuft: 1, feet: '#f59a2f' }],
  frog: ['개구리', { body: '#8fd16a', ear: 'frog', belly: '#d9f3b8', ey: -32 }],
  lion: ['사자', { body: '#f5b74a', ear: 'round', earIn: '#fff1df', muzzle: '#fff1df', tail: 'long', tailc: '#f5b74a', cap: '' }]
};
ANIMALS.lion[1].wool = '#c97a2c';

TYPES.cnt = {
  name: '수 세기 모형', rs: 15, multi: true, unit: '개',
  bb: () => box(40, 40),
  draw(it) {
    let s = `<rect class="hit" x="-20" y="-20" width="40" height="40"/>`;
    if (CNT_SHAPE[it.k]) return s + `<g class="pc">${CNT_SHAPE[it.k](esc(it.c || '#f28a2e'))}</g>`;
    if (ANIMALS[it.a]) return s + `<g pointer-events="none" transform="translate(0,-2)">${chibi(ANIMALS[it.a][1])}</g>`;
        return s + `<text x="0" y="1" text-anchor="middle" dominant-baseline="central" style="font-size:31px;font-family:'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif${N(it.hue) ? `;filter:hue-rotate(${N(it.hue)}deg)` : ''}" pointer-events="none">${esc(it.e || '⭐')}</text>`;
  },
  ctl: it => (sel.length > 1 ? B('cline', '10개씩 줄 세우기') + '<span class="hint">고른 모형을 한 줄에 10개씩 틀 안에 가지런히 세웁니다.</span>' : '') + (CNT_SHAPE[it.k] ? `<span class="sep"></span>` + ['#f28a2e', '#ee4b5a', '#35c3e8', '#f6c624', '#ef5ba1', '#7ed957', '#8a63d2', '#2b3437'].map(c => `<button type="button" class="sw" data-cmd="color" data-v="${c}" style="background:${c}" aria-label="색"></button>`).join('') : ''),
  cmd() {}
};
/* 세기 틀: 안에 든 수 세기 모형의 개수를 아래에 표시. 틀을 옮기면 안의 모형도 함께 */
TYPES.cframe = {
  name: '세기 틀', rot: false,
  bb: it => box(N(it.w) || 412, N(it.h) || 52),
  inside(it) { const w = (N(it.w) || 412) / 2, h = (N(it.h) || 52) / 2; return S.items.filter(i => i.t === 'cnt' && Math.abs(i.x - it.x) < w && Math.abs(i.y - it.y) < h); },
  draw(it) {
    const W = N(it.w) || 412, H = N(it.h) || 52;
    let s = `<rect class="pc" x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="6" fill="#e3f2fb" stroke="#2b3437" stroke-width="2.2"/>`;
    if (it.lab) s += `<text class="lbl" x="0" y="${H / 2 + 22}" text-anchor="middle" dominant-baseline="central" style="font-size:22px;font-weight:800">${this.inside(it).length}</text>`;
    return s;
  },
  ctl: it => tog('lab', '개수 표시', it.lab),
  cmd(it, c) { if (c === 'lab') { it.lab = !it.lab; return '개수 표시 바꾸기'; } }
};
/* 10개씩 줄 세우기: 고른 수 세기 모형을 위→아래, 왼→오른 순서대로 한 줄 10칸에 놓고 틀을 두른다 */
/* 틀을 옮기면 틀 안의 수 세기 모형도 함께 */
function withFramed(ids) { const out = new Set(ids); ids.map(byId).filter(f => f && f.t === 'cframe').forEach(f => TYPES.cframe.inside(f).forEach(i => out.add(i.id))); return [...out]; }
function cntLine(its) {
  its = its.filter(i => i.t === 'cnt').sort((a, b) => (Math.round(a.y / 20) - Math.round(b.y / 20)) || (a.x - b.x)); if (its.length < 2) return;
  const bs = its.map(wbox), x0 = Math.round(Math.min(...bs.map(b => b.x0)) / 20) * 20, y0 = Math.round(Math.min(...bs.map(b => b.y0)) / 20) * 20;
  its.forEach((it, i) => { it.x = x0 + 26 + (i % 10) * 40; it.y = y0 + 26 + Math.floor(i / 10) * 40; it.r = 0; });
  const cols = Math.min(10, its.length), rows = Math.ceil(its.length / 10), W = cols * 40 + 12, H = rows * 40 + 12;
  const ids = new Set(its.map(i => i.id)), old = S.items.filter(f => f.t === 'cframe' && TYPES.cframe.inside(f).some(i => ids.has(i.id)) && TYPES.cframe.inside(f).every(i => ids.has(i.id)));
  const lab = old.some(f => f.lab); const oldIds = new Set(old.map(f => f.id));
  const fr = { id: uid(), t: 'cframe', w: W, h: H, x: x0 + W / 2, y: y0 + H / 2, lab: lab || true };
  const rest = S.items.filter(i => !ids.has(i.id) && !oldIds.has(i.id)); S.items = rest.concat([fr], its); sel = its.map(i => i.id);
  return '10개씩 줄 세우기';
}
const b10Sel = { id: null, set: new Set() };
/* 수직선에서 고른 점/영역(저장하지 않음)과 끌어서 만드는 중인 영역 */
const nlSel = { id: null, kind: null, i: -1 }, nlDrag = { id: null, i0: -1, i1: -1 };
/* 끌며 칠하기/고르기: 처음 누른 칸이 바뀐 상태(켜기 또는 끄기)를 지나가는 칸에 똑같이 적용한다 */
function paintCell(D, i) {
  const it = byId(D.id); if (!it || isNaN(i)) return;
  const isB = it.t === 'b10', d = TYPES[it.t].dims(it), n = d.n;
  if (!isB) { if (!Array.isArray(it.on)) it.on = []; it.on.length = n; for (let q = 0; q < n; q++) it.on[q] = !!it.on[q]; }
  else if (b10Sel.id !== it.id) { b10Sel.id = it.id; b10Sel.set = new Set(); }
  const has = q => isB ? b10Sel.set.has(q) : it.on[q], put = (q, v) => { if (isB) v ? b10Sel.set.add(q) : b10Sel.set.delete(q); else it.on[q] = v; };
  if (D.mode === null) { D.mode = !has(i); D.i0 = i; D.base = Array.from({ length: n }, (_, q) => has(q)); D.last = -1; }
  if (i === D.last) return; D.last = i;
  const grid = isB || d.shape === 'rect';
  /* 직사각형 모양: 처음 칸과 지금 칸을 꼭짓점으로 하는 직사각형 영역 전체. 원·정다각형: 지나간 칸 */
  if (grid) {
    const cols = d.cols, r0 = Math.min(Math.floor(D.i0 / cols), Math.floor(i / cols)), r1 = Math.max(Math.floor(D.i0 / cols), Math.floor(i / cols)), c0 = Math.min(D.i0 % cols, i % cols), c1 = Math.max(D.i0 % cols, i % cols);
    for (let q = 0; q < n; q++) { const r = Math.floor(q / cols), c = q % cols; put(q, r >= r0 && r <= r1 && c >= c0 && c <= c1 ? D.mode : D.base[q]); }
  } else { if (D.mode === has(i)) return; put(i, D.mode); }
  if (!isB) D.changed = it.on.some((v, q) => v !== D.base[q]);
  render(); if (isB) updateCtx();
}
TYPES.b10 = {
  name: '수 모형', rs: 90,
  dims(it) {
    let rows = N(it.rows) | 0, cols = N(it.cols) | 0;
    if (!rows || !cols) { const v = N(it.v) || 1; [rows, cols] = v === 100 ? [10, 10] : v === 10 ? [10, 1] : [1, 1]; }
    rows = clamp(rows, 1, 20); cols = clamp(cols, 1, 20);
    const cw = clamp(Math.round((N(it.cw) || 1) * 2) / 2, 0.5, 10), ch = clamp(Math.round((N(it.ch) || 1) * 2) / 2, 0.5, 10);
    return { rows, cols, cw, ch, n: rows * cols };
  },
  rectWH(d) { return { W: d.cols * d.cw * 20, H: d.rows * d.ch * 20 }; },
  colsFromW(d, w) { return Math.round(w / (20 * d.cw)); },
  rowsFromH(d, h) { return Math.round(h / (20 * d.ch)); },
  remap(it, d, rows, cols) { const cc = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cc.push(r < d.rows && c < d.cols && it.cc ? it.cc[r * d.cols + c] || null : null); it.cc = cc; it.rows = rows; it.cols = cols; it.v = rows * cols; if (b10Sel.id === it.id) b10Sel.set.clear(); },
  /* 칸 누르기: 칸을 고르거나 고르기를 푼다(저장되지 않는 선택). 고른 칸에 넘버블럭스 색을 칠한다 */
  act(it, a, i) { if (b10Sel.id !== it.id) { b10Sel.id = it.id; b10Sel.set = new Set(); } b10Sel.set.has(i) ? b10Sel.set.delete(i) : b10Sel.set.add(i); render(); updateCtx(); },
  bb(it) { const { W, H } = this.rectWH(this.dims(it)); return { x0: -W / 2, y0: -H / 2, x1: W / 2, y1: H / 2 + (it.lab && !isRot(it) ? 36 : 0) }; },
  draw(it, o) {
    const d = this.dims(it), { W, H } = this.rectWH(d), cw = W / d.cols, ch = H / d.rows;
    const col = d.n === 1 ? C.amber : (d.rows === 1 || d.cols === 1) ? C.green : C.blue;
    let s = `<rect class="pc" x="${r1(-W / 2)}" y="${r1(-H / 2)}" width="${r1(W)}" height="${r1(H)}" fill="${col}"/>`;
    const cc = Array.isArray(it.cc) ? it.cc : [], tid = String(it.id || 'x').replace(/[^\w-]/g, ''), selSet = b10Sel.id === it.id ? b10Sel.set : null;
    if (cc.includes('rainbow')) s += `<defs><linearGradient id="rb-${tid}" x1="0" y1="0" x2="1" y2="0">${ROD7.map((c, q) => `<stop offset="${r1(q / 6)}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
    for (let i = 0; i < d.n; i++) {
      const x = r1(-W / 2 + (i % d.cols) * cw), y = r1(-H / 2 + Math.floor(i / d.cols) * ch), k = cc[i];
      const f = k === 'rainbow' ? `url(#rb-${tid})` : k === 'ten' ? '#ffffff' : k || 'transparent';
      s += `<rect data-act="c" data-i="${i}" x="${x}" y="${y}" width="${r1(cw)}" height="${r1(ch)}" fill="${f}"${k === 'ten' ? ` stroke="#e8312f" stroke-width="2.2"` : ''} style="cursor:pointer"/>`;
    }
    for (let i = 1; i < d.rows; i++) s += `<line class="ln" x1="${r1(-W / 2)}" x2="${r1(W / 2)}" y1="${r1(-H / 2 + i * ch)}" y2="${r1(-H / 2 + i * ch)}"/>`;
    for (let i = 1; i < d.cols; i++) s += `<line class="ln" y1="${r1(-H / 2)}" y2="${r1(H / 2)}" x1="${r1(-W / 2 + i * cw)}" x2="${r1(-W / 2 + i * cw)}"/>`;
    if (it.lab) s += uprightLabel(it, { x0: -W / 2, y0: -H / 2, x1: W / 2, y1: H / 2 }, `<text class="lbl" x="0" y="26" text-anchor="middle" style="font-size:${N(it.lfs) || 22}px;font-weight:700" fill="#17262b">${d.n}</text>`);
    if (selSet) selSet.forEach(i => { if (i < d.n) s += `<rect x="${r1(-W / 2 + (i % d.cols) * cw)}" y="${r1(-H / 2 + Math.floor(i / d.cols) * ch)}" width="${r1(cw)}" height="${r1(ch)}" fill="#ffffff" fill-opacity=".55" stroke="none" pointer-events="none"/>`; });
    if (o && o.sel) s += `<g class="fszh" data-drag="fsz" transform="translate(${r1(W / 2 + 3)},${r1(H / 2 + 3)}) scale(.75)"><circle r="12"/><path d="M-4.4,-4.4 L4.4,4.4 M-4.8,0.4 L-4.8,-4.8 L0.4,-4.8 M4.8,-0.4 L4.8,4.8 L-0.4,4.8"/></g>`;
    return s;
  },
  ctl(it) {
    const d = this.dims(it);
    return stepper('행', d.rows, 'r-', 'r+') + stepper('열', d.cols, 'c-', 'c+') + `<span class="hint">${d.rows} × ${d.cols} = <b>${d.n}</b></span>` + tog('lab', '수 표시', it.lab) + `<span class="sep"></span>` + `<span>한 칸 크기(모눈)</span>` + stepper('가로', d.cw, 'cw-', 'cw+') + stepper('세로', d.ch, 'ch-', 'ch+') + '<span class="hint">오른쪽 아래 손잡이를 끌어 행과 열을 바꿀 수 있습니다.</span><span class="sep"></span>'
      + `<span>칸 색</span>` + ROD.map(c => c === 'rainbow' ? '#8a4fc7' : c).map((c, q) => `<button type="button" class="sw nbsw" data-cmd="cc" data-v="${c}" title="넘버블럭스 ${q + 1}" aria-label="${q + 1}의 색" style="${c === 'rainbow' ? `background:linear-gradient(90deg,${ROD7.join(',')})` : c === 'ten' ? 'background:#fff;border:2px solid #e8312f' : `background:${c}`}"><i>${q + 1}</i></button>`).join('')
      + B('cc', '기본색') + B('csel', '모든 칸 고르기') + B('cnone', '고르기 풀기')
      + `<span class="hint">${b10Sel.id === it.id && b10Sel.set.size ? `고른 칸 ${b10Sel.set.size}개` : '칸을 눌러 고른 뒤 색을 누르세요. 고른 칸이 없으면 모든 칸에 칠합니다.'}</span>`;
  },
  cmd(it, c, v) {
    const d = this.dims(it);
    if (c === 'lab') { it.lab = !it.lab; return '수 표시 바꾸기'; }
    if (c === 'csel') { b10Sel.id = it.id; b10Sel.set = new Set(Array.from({ length: d.n }, (_, i) => i)); render(); updateCtx(); return; }
    if (c === 'cnone') { b10Sel.set = new Set(); render(); updateCtx(); return; }
    if (c === 'cc') { const tg = b10Sel.id === it.id && b10Sel.set.size ? [...b10Sel.set] : Array.from({ length: d.n }, (_, i) => i); const cc = Array.from({ length: d.n }, (_, i) => (it.cc && it.cc[i]) || null); tg.forEach(i => { if (i < d.n) cc[i] = v || null; }); it.cc = cc; return '수 모형 칸 색 칠하기'; }
    if (/^c[wh][+-]$/.test(c)) { const key = c.slice(0, 2), nv = clamp(d[key] + (c.endsWith('+') ? .5 : -.5), .5, 10); if (nv === d[key]) return; const anchor = rectAnchor(it); it[key] = nv; fracResize(it, d.rows, d.cols, anchor); return '수 모형 칸 크기 바꾸기'; }
    if (/^[rc][+-]$/.test(c)) { const rows = clamp(d.rows + (c === 'r+' ? 1 : c === 'r-' ? -1 : 0), 1, 20), cols = clamp(d.cols + (c === 'c+' ? 1 : c === 'c-' ? -1 : 0), 1, 20); if (rows === d.rows && cols === d.cols) return; fracResize(it, rows, cols); return '수 모형 크기 바꾸기'; }
  }
};
/* 분수 모형: 직사각형(행×열 = 분모), 원(부채꼴 n개), 정다각형(중심에서 나눈 삼각형 n개) */
/* 직사각형 분수 모형 크기 바꾸기: 왼쪽 위 모서리는 그대로 두고 행·열을 바꾼다 */
/* 직사각형 교구(분수 모형, 수 모형)의 왼쪽 위 모서리 위치 */
function rectAnchor(it) { const T = TYPES[it.t], o = T.rectWH(T.dims(it)), a = rad(N(it.r)), c = Math.cos(a), s = Math.sin(a), f = it.f ? -1 : 1, lx = -o.W / 2 * f, ly = -o.H / 2; return [it.x + lx * c - ly * s, it.y + lx * s + ly * c]; }
function fracResize(it, rows, cols, anchor) {
  const T = TYPES[it.t], d = T.dims(it), a = rad(N(it.r)), c = Math.cos(a), s = Math.sin(a), f = it.f ? -1 : 1;
  if (!anchor) { const o = T.rectWH(d), lx = -o.W / 2 * f, ly = -o.H / 2; anchor = [it.x + lx * c - ly * s, it.y + lx * s + ly * c]; }
  T.remap(it, d, rows, cols); const n = T.rectWH(T.dims(it)), hx = n.W / 2 * f, hy = n.H / 2;
  it.x = anchor[0] + hx * c - hy * s; it.y = anchor[1] + hx * s + hy * c;
}
const FRAC_R = 40; /* 분수 모형 원·정다각형 반지름: 지름 = 모눈 4칸 */
/* 테마(skin): 기본, 피자(원), 비스킷(직사각형), 김밥(막대형 직사각형 1줄) */
const FSKIN = { plain: '기본', pizza: '피자', biscuit: '비스킷', gimbap: '김밥' };
/* 분수 값(칠한 조각 k / 전체 n)을 유지하며 새 분모로 옮긴다 */
function fracCarry(it, n0, n1) {
  const on = Array.isArray(it.on) ? it.on.slice(0, n0) : [], k = on.filter(Boolean).length;
  if (n1 === n0) return Array.from({ length: n1 }, (_, i) => !!on[i]);
  const k1 = Math.round(k * n1 / n0); return Array.from({ length: n1 }, (_, i) => i < k1);
}
/* 분모 n이 m 이하가 되도록: 그대로 → 약분한 분모의 배수 중 m 이하 가장 큰 것 → m */
function fracDen(n, k, m) {
  if (n <= m) return n; const g = gcdN(k || n, n), d = n / g; if (d <= m) return Math.floor(m / d) * d; return m;
}
/* 분모 n을 직사각형 행×열(각 20 이하)로: 가로로 긴 모양을 먼저 */
function fracGrid(n) {
  if (n <= 20) return [1, n];
  for (let r = 2; r <= 20; r++) if (n % r === 0 && n / r <= 20) return [r, n / r];
  return null;
}
TYPES.frac = {
  name: '분수 모형', rs: 15, col: true,
  dims(it) {
    const shape = it.shape === 'circle' ? 'circle' : it.shape === 'poly' ? 'poly' : 'rect';
    let skin = FSKIN[it.skin] ? it.skin : 'plain';
    if ((skin === 'pizza' && shape !== 'circle') || ((skin === 'biscuit' || skin === 'gimbap') && shape !== 'rect')) skin = 'plain';
    if (shape === 'rect') {
      const rows = clamp(N(it.rows) | 0 || 1, 1, 20), cols = clamp(N(it.cols) | 0 || N(it.n) | 0 || 4, 1, 20);
      const cw = clamp(Math.round((N(it.cw) || 1) * 2) / 2, 0.5, 10), ch = clamp(Math.round((N(it.ch) || 1) * 2) / 2, 0.5, 10);
      return { shape, skin, rows, cols, cw, ch, n: rows * cols };
    }
    return { shape, skin, n: clamp(N(it.n) | 0, shape === 'poly' ? 3 : 1, 400) };
  },
  /* 직사각형 조각 하나 = 모눈 cw×ch칸(처음 1×1). 오른쪽 아래 손잡이를 끌어 칸 단위로 늘리고 줄인다 */
  rectWH(d) { if (d.skin === 'gimbap') { const g = this.gim(d); return { W: g.span + (d.cols - 1) * d.cw * 20, H: d.rows * d.ch * 20 }; } return { W: d.cols * d.cw * 20, H: d.rows * d.ch * 20 }; },
  /* 김밥 한 조각: 단면 높이 = 한 칸 세로, 조각 사이 간격(중심 거리) = 한 칸 가로. 맨 왼쪽 끝이 모눈에 맞도록 너비를 계산 */
  gim(d) { const ry = d.ch * 10, rx = ry * .74, dep = d.cw * 20 * .6; return { ry, rx, dep, span: dep + 2 * rx }; }, /* 조각 하나 = 원기둥 폭 0.6 + 간격 0.4 (한 칸 가로 1일 때) */
  colsFromW(d, w) { return d.skin === 'gimbap' ? Math.round((w - this.gim(d).span) / (20 * d.cw)) + 1 : Math.round(w / (20 * d.cw)); },
  /* 행·열이 바뀌어도 칠한 조각은 같은 자리(행, 열)에 남긴다 */
  remap(it, d, rows, cols) { const on = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) on.push(r < d.rows && c < d.cols ? !!(it.on && it.on[r * d.cols + c]) : false); it.shape = 'rect'; it.rows = rows; it.cols = cols; it.on = on; },
  bb(it) {
    const d = this.dims(it), L = it.lab && !isRot(it) ? 52 : 0;
    if (d.shape === 'rect') { const { W, H } = this.rectWH(d); return { x0: -W / 2, y0: -H / 2, x1: W / 2, y1: H / 2 + L }; }
    const R = FRAC_R; return { x0: -R, y0: -R, x1: R, y1: R + L }; /* 원과 정다각형은 같은 크기: 지름 모눈 4칸 */
  },
  draw(it, o) {
    const d = this.dims(it), n = d.n, col = esc(it.c || C.teal); let s = '', k = 0, bottom = 0;
    const isOn = i => { const v = !!(it.on && it.on[i]); if (v) k++; return v; };
    const fillOf = i => isOn(i) ? `class="pc" fill="${col}"` : 'class="pc blank"';
    /* 테마 조각: 음식 그림 위에 칠한 조각은 색을 겹치고 테두리를 굵게 */
    /* 테마 조각: 누르는 자리(보이지 않음). 분모만큼은 반투명(50%), 칠한(분자) 조각은 또렷하게(100%) 그린다 */
    const mark = (i, shape) => { isOn(i); return `<${shape} data-act="p" data-i="${i}" fill="#000" fill-opacity="0" style="cursor:pointer"/>`; };
    const onv = i => !!(it.on && it.on[i]), tid = String(it.id || 'x').replace(/[^\w-]/g, '');
    const twoTone = (art, shapes, key) => `<g opacity=".5">${art}</g>` + (shapes.length ? `<defs><clipPath id="${key}-${tid}">${shapes.join('')}</clipPath></defs><g clip-path="url(#${key}-${tid})">${art}</g>` : '');
    if (d.shape === 'rect') {
      const { W, H } = this.rectWH(d), cw = W / d.cols, ch = H / d.rows; bottom = H / 2;
      const cell = i => { const r = Math.floor(i / d.cols), c = i % d.cols; return [r1(-W / 2 + c * cw), r1(-H / 2 + r * ch), r, c]; };
      if (d.skin === 'biscuit') {
        /* 큰 비스킷 한 장을 분모만큼 점선으로 나눈 모양 */
        const rx = r1(clamp(Math.min(W, H) * .1, 3, 12)), cid = 'bk-' + String(it.id || 'x').replace(/[^\w-]/g, '');
        s += `<defs><clipPath id="${cid}"><rect x="${r1(-W / 2)}" y="${r1(-H / 2)}" width="${r1(W)}" height="${r1(H)}" rx="${rx}"/></clipPath></defs>`;
        let A = '';
        A += `<rect x="${r1(-W / 2)}" y="${r1(-H / 2)}" width="${r1(W)}" height="${r1(H)}" rx="${rx}" fill="#e3ad5c" stroke="#c48a3e" stroke-width="1.2"/>`;
        const ins = clamp(Math.min(W, H) * .045, 1.5, 4);
        A += `<rect x="${r1(-W / 2 + ins)}" y="${r1(-H / 2 + ins)}" width="${r1(W - ins * 2)}" height="${r1(H - ins * 2)}" rx="${r1(Math.max(rx - ins, 1))}" fill="#f0c779"/>`;
        /* 구멍: 비스킷 전체에 고르게 */
        const sp = clamp(Math.min(W, H) / 4.5, 9, 18), nx = Math.max(1, Math.round((W - ins * 4) / sp)), ny = Math.max(1, Math.round((H - ins * 4) / sp)), hr = clamp(sp * .07, .7, 1.3);
        for (let a = 0; a < nx; a++) for (let b2 = 0; b2 < ny; b2++) A += `<circle cx="${r1(-W / 2 + W * (a + .5) / nx)}" cy="${r1(-H / 2 + H * (b2 + .5) / ny)}" r="${r1(hr)}" fill="#a4692b" opacity=".85"/>`;
        const dash = `stroke="#8f5a1f" stroke-width="1.3" stroke-dasharray="3.2 2.6" stroke-linecap="round" pointer-events="none"`;
        for (let c = 1; c < d.cols; c++) { const x = r1(-W / 2 + c * cw); A += `<line x1="${x}" x2="${x}" y1="${r1(-H / 2 + ins)}" y2="${r1(H / 2 - ins)}" ${dash}/>`; }
        for (let r = 1; r < d.rows; r++) { const y = r1(-H / 2 + r * ch); A += `<line y1="${y}" y2="${y}" x1="${r1(-W / 2 + ins)}" x2="${r1(W / 2 - ins)}" ${dash}/>`; }
        const onS = []; for (let i = 0; i < n; i++) if (onv(i)) { const [x, y] = cell(i); onS.push(`<rect x="${x}" y="${y}" width="${r1(cw)}" height="${r1(ch)}"/>`); }
        s += twoTone(A, onS, 'bko');
        s += `<g clip-path="url(#${cid})">`; for (let i = 0; i < n; i++) { const [x, y] = cell(i); s += mark(i, `rect x="${x}" y="${y}" width="${r1(cw)}" height="${r1(ch)}"`); } s += `</g>`;
      } else if (d.skin === 'gimbap') {
        /* 김밥: 두툼한 원기둥 조각이 비스듬히 겹쳐 줄지어 선 모양. 김 옆면에 깨, 단면에 밥과 속재료 */
        const gid = 'gb-' + String(it.id || 'x').replace(/[^\w-]/g, '');
        s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4535"/><stop offset=".35" stop-color="#151b14"/><stop offset=".8" stop-color="#0c100b"/><stop offset="1" stop-color="#232c20"/></linearGradient></defs>`;
        const G = this.gim(d), ry = G.ry - .4, rx = G.rx, dep = G.dep, u = ry, pitch = d.cw * 20;
        const P = (cx, cy, fx, fy) => [r1(cx + fx * rx), r1(cy + fy * ry)];
        const frx = rx * .82, fry = ry * .83, BIG = ry * 3;
        s += `<defs><clipPath id="${gid}c"><ellipse cx="0" cy="0" rx="${r1(frx)}" ry="${r1(fry)}"/></clipPath></defs>`;
        const wedge = (a0, a1, c) => { const pts = ['0,0']; for (let a = a0; a <= a1 + .01; a += (a1 - a0) / 4) pts.push(`${r1(BIG * Math.cos(rad(a)))},${r1(BIG * Math.sin(rad(a)))}`); return `<polygon points="${pts.join(' ')}" fill="${c}" stroke="rgba(0,0,0,.14)" stroke-width=".5"/>`; };
        /* 속재료: 참조 그림처럼 시금치(왼쪽 위), 당근채(위), 달걀·단무지(가운데·오른쪽), 햄(왼쪽), 우엉·콩(왼쪽 아래), 불고기(오른쪽 아래). 빈틈은 양념색으로 채운다 */
        const X = v => r1(v * frx), Y = v => r1(v * fry);
        const blk = (x0, y0, x1, y1, c, st, rot = 0) => `<rect x="${X(x0)}" y="${Y(y0)}" width="${r1((x1 - x0) * frx)}" height="${r1((y1 - y0) * fry)}" rx="${r1(u * .04)}" fill="${c}" stroke="${st}" stroke-width=".7" transform="rotate(${rot} ${X((x0 + x1) / 2)} ${Y((y0 + y1) / 2)})"/>`;
        let GF = `<rect x="${X(-1.1)}" y="${Y(-1.1)}" width="${r1(frx * 2.2)}" height="${r1(fry * 2.2)}" fill="#5e3820"/>`;
        /* 불고기 */
        GF += `<path d="M${X(.05)},${Y(.15)} L${X(1.1)},${Y(.05)} L${X(1.1)},${Y(1.1)} L${X(.0)},${Y(1.1)} Z" fill="#4a2817"/>`;
        [[.15, .35, .8, .25], [.1, .6, .9, .5], [.2, .85, .75, .75], [.45, .25, .6, .95]].forEach(([a, b2, c2, e]) => { GF += `<path d="M${X(a)},${Y(b2)} Q${X((a + c2) / 2)},${Y((b2 + e) / 2 + .12)} ${X(c2)},${Y(e)}" stroke="#7b4a2b" stroke-width="${r1(u * .07)}" fill="none" stroke-linecap="round"/>`; });
        /* 우엉·콩 */
        [[-.62, .42, .17], [-.32, .5, .16], [-.5, .74, .17], [-.18, .8, .15], [-.8, .7, .13], [-.05, .45, .12]].forEach(([a, b2, rr]) => { GF += `<ellipse cx="${X(a)}" cy="${Y(b2)}" rx="${r1(rr * frx)}" ry="${r1(rr * fry * .9)}" fill="#8a5a2e" stroke="#4e2c15" stroke-width=".6"/><ellipse cx="${X(a - rr * .3)}" cy="${Y(b2 - rr * .35)}" rx="${r1(rr * frx * .35)}" ry="${r1(rr * fry * .2)}" fill="#b98550" opacity=".8"/>`; });
        /* 시금치 */
        GF += `<path d="M${X(-1.1)},${Y(-.15)} Q${X(-.9)},${Y(-1.1)} ${X(-.05)},${Y(-1.1)} L${X(-.1)},${Y(-.35)} Q${X(-.5)},${Y(-.3)} ${X(-.75)},${Y(-.05)} Z" fill="#2d6f26"/>`;
        [[-.85, -.25, -.35, -.8], [-.7, -.4, -.15, -.7], [-.95, -.5, -.55, -.95]].forEach(([a, b2, c2, e]) => { GF += `<path d="M${X(a)},${Y(b2)} Q${X((a + c2) / 2 - .1)},${Y((b2 + e) / 2 - .1)} ${X(c2)},${Y(e)}" stroke="#5aa83a" stroke-width="${r1(u * .06)}" fill="none" stroke-linecap="round"/>`; });
        /* 당근채 */
        GF += `<path d="M${X(-.08)},${Y(-1.1)} L${X(.85)},${Y(-1.1)} L${X(.6)},${Y(-.42)} L${X(-.08)},${Y(-.38)} Z" fill="#e96f18"/>`;
        [[-.02, -.48, .45, -1], [.1, -.44, .6, -.98], [.24, -.42, .72, -.9], [.38, -.44, .8, -.78], [-.04, -.7, .25, -1]].forEach(([a, b2, c2, e], q) => { GF += `<line x1="${X(a)}" y1="${Y(b2)}" x2="${X(c2)}" y2="${Y(e)}" stroke="${q % 2 ? '#ffab55' : '#c9520c'}" stroke-width="${r1(u * .05)}" stroke-linecap="round"/>`; });
        /* 햄, 달걀, 단무지 */
        GF += blk(-1.0, -.32, -.42, .22, '#e9727f', '#c4505d', -6) + blk(-.4, -.34, .16, .2, '#f7d455', '#d9ad2c', 4) + blk(.3, -.5, .95, .06, '#f3c23a', '#d39a1c', -8);
        GF += `<line x1="${X(-.95)}" y1="${Y(-.22)}" x2="${X(-.5)}" y2="${Y(-.27)}" stroke="#f6a3ab" stroke-width="${r1(u * .04)}"/><line x1="${X(-.34)}" y1="${Y(-.26)}" x2="${X(.08)}" y2="${Y(-.24)}" stroke="#fde68a" stroke-width="${r1(u * .04)}"/>`;
        for (let i = 0; i < n; i++) {
          const r = Math.floor(i / d.cols), c = i % d.cols, cx = -W / 2 + dep + rx + c * pitch, cy = -H / 2 + (r + .5) * d.ch * 20, s0 = s.length;
          /* 옆면(김) */
          s += `<path d="M${r1(cx)},${r1(cy - ry)} L${r1(cx - dep)},${r1(cy - ry)} A${r1(rx)},${r1(ry)} 0 0 0 ${r1(cx - dep)},${r1(cy + ry)} L${r1(cx)},${r1(cy + ry)} Z" fill="url(#${gid})" stroke="#060805" stroke-width=".6"/>`;
          [[-.55, -.55], [-.85, -.1], [-.7, .45], [-1.05, .7], [-1.15, -.6], [-.45, .15]].forEach(([a, b2], q) => { const px = cx - dep * .5 + a * rx * .45, py = cy + b2 * ry * .8; s += `<ellipse cx="${r1(px)}" cy="${r1(py)}" rx="${r1(u * .035)}" ry="${r1(u * .018)}" transform="rotate(${q * 37 % 90 - 40} ${r1(px)} ${r1(py)})" fill="#efe6cc"/>`; });
          /* 단면: 김 테두리 → 밥(바깥 20%) → 속재료(안쪽 80%, 빈틈없이) */
          s += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="#11160f" stroke="#060805" stroke-width=".7"/>`;
          s += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx * .91)}" ry="${r1(ry * .92)}" fill="#fbf8f0"/>`;
          [[-.78, -.3], [-.55, -.68], [.1, -.85], [.6, -.62], [.82, .05], [.62, .6], [0, .86], [-.62, .6], [-.84, .2]].forEach(([a, b2], q) => { const [px, py] = P(cx, cy, a, b2); s += `<ellipse cx="${px}" cy="${py}" rx="${r1(u * .045)}" ry="${r1(u * .025)}" transform="rotate(${q * 40} ${px} ${py})" fill="#e3dccb"/>`; });
          s += `<g transform="translate(${r1(cx)},${r1(cy)})"><g clip-path="url(#${gid}c)">${GF}</g></g>`;
          if (!onv(i)) { const art = s.slice(s0); s = s.slice(0, s0) + `<path d="M${r1(cx)},${r1(cy - ry)} L${r1(cx - dep)},${r1(cy - ry)} A${r1(rx)},${r1(ry)} 0 0 0 ${r1(cx - dep)},${r1(cy + ry)} L${r1(cx)},${r1(cy + ry)} Z" fill="#fbfbf7"/><ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx + .4)}" ry="${r1(ry + .4)}" fill="#fbfbf7"/><g opacity=".5">${art}</g>`; }
          s += mark(i, `ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}"`);
        }
      } else for (let i = 0; i < n; i++) { const [x, y] = cell(i); s += `<rect ${fillOf(i)} data-act="p" data-i="${i}" x="${x}" y="${y}" width="${r1(cw)}" height="${r1(ch)}"/>`; }
    } else if (d.shape === 'circle') {
      bottom = FRAC_R; const R = FRAC_R, sect = (i, r0) => { const a0 = rad(-90 + i * 360 / n), a1 = rad(-90 + (i + 1) * 360 / n); return `M0,0 L${r1(r0 * Math.cos(a0))},${r1(r0 * Math.sin(a0))} A${r0},${r0} 0 ${360 / n > 180 ? 1 : 0} 1 ${r1(r0 * Math.cos(a1))},${r1(r0 * Math.sin(a1))} Z`; };
      if (d.skin === 'pizza') {
        let A = '';
        A += `<circle r="${R + 1}" fill="#c9852f"/><circle r="${R - 4}" fill="#f5c542"/><circle r="${R - 6}" fill="#f8d35e"/>`;
        const pr = clamp(16 / Math.sqrt(n), 1.6, 5.5);
        for (let i = 0; i < n; i++) {
          const m = rad(-90 + (i + .5) * 360 / n), q = n === 1 ? 0 : .58;
          A += `<circle cx="${r1(R * q * Math.cos(m))}" cy="${r1(R * q * Math.sin(m))}" r="${r1(pr)}" fill="#c33a2a"/><circle cx="${r1(R * (q * .55 + .3) * Math.cos(m + .5 / Math.max(n, 2) * 2))}" cy="${r1(R * (q * .55 + .3) * Math.sin(m + .5 / Math.max(n, 2) * 2))}" r="${r1(pr * .45)}" fill="#3f7d34"/>`;
        }
        if (n > 1) for (let i = 0; i < n; i++) { const a = rad(-90 + i * 360 / n); A += `<line x1="0" y1="0" x2="${r1((R + 1) * Math.cos(a))}" y2="${r1((R + 1) * Math.sin(a))}" stroke="#8a5a1e" stroke-width="1.1"/>`; }
        const onS = []; for (let i = 0; i < n; i++) if (onv(i)) onS.push(n === 1 ? `<circle r="${R + 1.5}"/>` : `<path d="${sect(i, R + 1.5)}"/>`);
        s += twoTone(A, onS, 'pzo');
        for (let i = 0; i < n; i++) s += n === 1 ? mark(0, `circle r="${R}"`) : mark(i, `path d="${sect(i, R)}"`);
      } else for (let i = 0; i < n; i++) {
        if (n === 1) { s += `<circle ${fillOf(0)} r="${R}" data-act="p" data-i="0"/>`; break; }
        s += `<path ${fillOf(i)} data-act="p" data-i="${i}" d="${sect(i, R)}"/>`;
      }
    } else {
      const P = regPts(n, FRAC_R); bottom = Math.max(...P.map(p => p[1]));
      for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; s += `<polygon ${fillOf(i)} data-act="p" data-i="${i}" points="0,0 ${a[0]},${a[1]} ${b[0]},${b[1]}"/>`; }
    }
    if (it.lab) { const lb = d.shape === 'rect' ? (({ W, H }) => ({ x0: -W / 2, y0: -H / 2, x1: W / 2, y1: H / 2 }))(this.rectWH(d)) : d.shape === 'circle' ? { r: FRAC_R } : (P => ({ x0: Math.min(...P.map(p => p[0])), y0: Math.min(...P.map(p => p[1])), x1: Math.max(...P.map(p => p[0])), y1: Math.max(...P.map(p => p[1])) }))(regPts(n, FRAC_R)); s += uprightLabel(it, lb, fracLabel(k, n, 0, 22)); }
    if (o && o.sel && d.shape === 'rect') { const { W, H } = this.rectWH(d); s += `<g class="fszh" data-drag="fsz" transform="translate(${W / 2 + 3},${H / 2 + 3}) scale(.75)"><circle r="12"/><path d="M-4.4,-4.4 L4.4,4.4 M-4.8,0.4 L-4.8,-4.8 L0.4,-4.8 M4.8,-0.4 L4.8,4.8 L-0.4,4.8"/></g>`; }
    return s;
  },
  act(it, a, i) { const n = this.dims(it).n; if (!Array.isArray(it.on)) it.on = []; it.on.length = n; it.on[i] = !it.on[i]; return '조각 칠하기'; },
  fit(it) { const n = this.dims(it).n; it.on = Array.from({ length: n }, (_, i) => !!(it.on && it.on[i])); if (it.shape !== 'rect') it.n = n; },
  /* 모양 바꾸기: 칠한 비율(분수 값)을 그대로 유지한다 */
  reshape(it, shape) {
    const d = this.dims(it), k = (it.on || []).slice(0, d.n).filter(Boolean).length;
    if (shape === 'rect') {
      let n = d.n, g = fracGrid(n);
      if (!g) { const q = Q(k, n); n = q.d; for (let m = Math.floor(400 / q.d) * q.d; m >= q.d; m -= q.d) if (fracGrid(m) && m <= d.n) { n = m; break; } g = fracGrid(n) || [1, 20]; n = g[0] * g[1]; }
      it.on = fracCarry(it, d.n, n); it.shape = 'rect'; it.rows = g[0]; it.cols = g[1];
    } else { const n = Math.max(shape === 'poly' ? 3 : 1, fracDen(d.n, k, 24)); const m = shape === 'poly' && n < 3 ? n * Math.ceil(3 / n) : n; it.on = fracCarry(it, d.n, m); it.shape = shape; it.n = m; }
  },
  ctl(it) {
    const d = this.dims(it), sh = (v, l) => `<button type="button" data-cmd="shape" data-v="${v}" aria-pressed="${d.shape === v && d.skin === 'plain'}">${l}</button>`;
    let h = `<span class="segbtn three">${sh('rect', '직사각형')}${sh('circle', '원')}${sh('poly', '정다각형')}</span>`;
    h += `<span class="segbtn three">${['pizza', 'biscuit', 'gimbap'].map(v => `<button type="button" data-cmd="skin" data-v="${v}" aria-pressed="${d.skin === v}">${FSKIN[v]}</button>`).join('')}</span><span class="sep"></span>`;
    if (d.shape === 'rect') h += stepper('행', d.rows, 'r-', 'r+') + stepper('열', d.cols, 'c-', 'c+') + `<span class="hint">분모 ${d.rows} × ${d.cols} = <b>${d.n}</b></span><span class="sep"></span>` + `<span>한 칸 크기(모눈)</span>` + stepper('가로', d.cw, 'cw-', 'cw+') + stepper('세로', d.ch, 'ch-', 'ch+');
    else h += stepper(d.shape === 'poly' ? '분모 (변의 수)' : '분모', d.n, 'n-', 'n+');
    return h + '<span class="sep"></span>' + tog('lab', '분수 표시', it.lab) + B('clear', '모두 비우기') + (d.shape === 'rect' ? '<span class="hint">오른쪽 아래 손잡이를 끌어 행과 열을 바꿀 수 있습니다.</span>' : '');
  },
  cmd(it, c, v) {
    const d = this.dims(it);
    if (c === 'shape') { if (v === d.shape && d.skin === 'plain') return; if (v !== d.shape) this.reshape(it, v); it.skin = 'plain'; return '분수 모형 모양 바꾸기'; }
    if (c === 'skin') {
      if (v === d.skin) return; const want = v === 'pizza' ? 'circle' : 'rect';
      if (want !== d.shape) this.reshape(it, want);
      if (v === 'gimbap' && this.dims(it).rows > 1) { const e = this.dims(it), k = (it.on || []).filter(Boolean).length, n = e.n <= 20 ? e.n : fracDen(e.n, k, 20); it.on = fracCarry(it, e.n, n); it.rows = 1; it.cols = n; }
      if (v === 'gimbap' && !N(it.cw)) { it.cw = 1; it.ch = 2; }
      it.skin = v; return '분수 모형 테마 바꾸기';
    }
    if (/^c[wh][+-]$/.test(c) && d.shape === 'rect') {
      const key = c.slice(0, 2), nv = clamp(d[key] + (c.endsWith('+') ? .5 : -.5), .5, 10); if (nv === d[key]) return;
      const o = this.rectWH(d), a = rad(N(it.r)), cs = Math.cos(a), sn = Math.sin(a), f = it.f ? -1 : 1, lx = -o.W / 2 * f, ly = -o.H / 2, anchor = [it.x + lx * cs - ly * sn, it.y + lx * sn + ly * cs];
      it[key] = nv; fracResize(it, d.rows, d.cols, anchor); return '조각 크기 바꾸기';
    }
    else if (/^[rc][+-]$/.test(c) && d.shape === 'rect') { const rows = clamp(d.rows + (c === 'r+' ? 1 : c === 'r-' ? -1 : 0), 1, 20), cols = clamp(d.cols + (c === 'c+' ? 1 : c === 'c-' ? -1 : 0), 1, 20); if (rows === d.rows && cols === d.cols) return; fracResize(it, rows, cols); return '분수 모형 크기 바꾸기'; }
    else if (c === 'n-' && d.n > (d.shape === 'poly' ? 3 : 1)) it.n = Math.min(d.n, 25) - 1;
    else if (c === 'n+' && d.n < 24) it.n = d.n + 1;
    else if (c === 'lab') { it.lab = !it.lab; return '분수 표시 바꾸기'; }
    else if (c === 'clear') { it.on = (it.on || []).map(() => false); return '조각 비우기'; }
    else return;
    this.fit(it); return '분수 모형 바꾸기';
  }
};

/* ---------- 유리수(분수) 계산: 수직선 값은 모두 분수로 정확하게 계산한다 ---------- */
const gcdN = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcdN(n, d); return { n: n / g, d: d / g }; };
const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qSub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qMul = (a, b) => Q(a.n * b.n, a.d * b.d), qDiv = (a, b) => Q(a.n * b.d, a.d * b.n);
const qCmp = (a, b) => a.n * b.d - b.n * a.d, qNum = a => a.n / a.d, lcmN = (a, b) => a / gcdN(a, b) * b;
/* 입력 해석: 정수(3), 소수(0.25), 분수(1/4), 대분수(1 1/2). 음수는 - 또는 − */
function parseVal(str) {
  const t = String(str ?? '').replace(/[−–]/g, '-').trim(); let m;
  if ((m = t.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/)) && +m[4] > 0) { const q = Q(+m[2] * +m[4] + +m[3], +m[4]); return { ...Q(m[1] ? -q.n : q.n, q.d), mode: 'frac', mixed: true, dp: 0 }; }
  if ((m = t.match(/^(-?\d+)\s*\/\s*(-?\d+)$/)) && +m[2] !== 0) return { ...Q(+m[1], +m[2]), mode: 'frac', mixed: false, dp: 0 };
  if ((m = t.match(/^(-?)(\d*)\.(\d+)$/)) || (m = t.match(/^(-?)(\d+)$/))) { const dp = m[3] ? m[3].length : 0, q = Q(+(m[2] || 0) * 10 ** dp + (m[3] ? +m[3] : 0), 10 ** dp); return { ...Q(m[1] ? -q.n : q.n, q.d), mode: dp ? 'dec' : 'int', mixed: false, dp }; }
  return null;
}
/* 값을 입력 칸 글자로: style = 'frac' | 'mixed' | 'dec' | 'int' */
function fmtInput(q, style, dp) {
  const sg = q.n < 0 ? '-' : '', a = Math.abs(q.n);
  if (q.d === 1) return sg + a;
  if (style === 'dec' || style === 'int') { let d = q.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; if (d === 1) return String(+(q.n / q.d).toFixed(Math.max(dp || 0, 10))).replace(/^(-?)0\./, '$10.'); }
  if (style === 'mixed' && a > q.d) return `${sg}${Math.floor(a / q.d)} ${a % q.d}/${q.d}`;
  return `${sg}${a}/${q.d}`;
}
/* ---------- 수직선 ---------- */
TYPES.nline = {
  name: '수직선', rs: 90, /* 큰 눈금 높이 = 모눈 1.5칸(30), 작은 눈금 = 0.8칸 */
  /* 저장된 값 읽기 (예전 형식 min/max/den도 읽는다) */
  raw(it) {
    if (it.S === undefined && it.min !== undefined) { const den = N(it.den) || 1; return { S: String(N(it.min)), E: String(N(it.max)), big: '1', small: den === 10 ? '0.1' : '1/' + (den > 1 ? den : 2), bigOn: true, smallOn: den > 1 }; }
    return { S: String(it.S ?? '-5'), E: String(it.E ?? '5'), big: String(it.big ?? '1'), small: String(it.small ?? '1/2'), bigOn: it.bigOn !== false, smallOn: !!it.smallOn };
  },
  geo(it) {
    const r = this.raw(it), S = parseVal(r.S) || Q(-5), B = parseVal(r.big), Sm = parseVal(r.small);
    const bigOn = r.bigOn && !!B && B.n > 0, smallOn = r.smallOn && !!Sm && Sm.n > 0;
    let E = parseVal(r.E) || Q(5); if (qCmp(E, S) <= 0) E = qAdd(S, bigOn ? B : Q(1));
    const used = [parseVal(r.S), bigOn && B, smallOn && Sm].filter(Boolean);
    const style = used.some(p => p.mode === 'frac') ? (used.some(p => p.mixed) ? 'mixed' : 'frac') : used.some(p => p.mode === 'dec') ? 'dec' : 'int';
    const dp = Math.max(0, ...used.map(p => p.dp || 0)), den = [S, bigOn ? B : smallOn ? Sm : null].filter(Boolean).reduce((a, p) => lcmN(a, p.d), 1); /* 숫자는 큰 눈금에 붙으므로 시작과 큰 눈금 간격의 분모로 맞춘다 */
    let PU = 60, k = 0;
    if (bigOn) { k = smallOn ? qNum(qDiv(B, Sm)) : 1; const ki = Math.round(k), bigPx = smallOn && Math.abs(k - ki) < 1e-9 && ki >= 3 ? clamp(20 * ki, 60, 400) : 60; PU = bigPx / qNum(B); }
    else if (smallOn) PU = 40 / qNum(Sm);
    const step = bigOn ? B : smallOn ? Sm : Q(1), L = Math.min(8000, qNum(qSub(E, S)) * PU), ts = smallOn ? Sm : bigOn ? B : null, ticks = [];
    const X = v => r1(-L / 2 + qNum(qSub(v, S)) * PU);
    if (ts) for (let v = S, i = 0; qCmp(v, E) <= 0 && i < 600; v = qAdd(v, ts), i++) ticks.push({ v, x: X(v), big: bigOn ? qDiv(qSub(v, S), B).d === 1 : false });
    else ticks.push({ v: S, x: X(S), big: true }, { v: E, x: X(E), big: true });
    if (!bigOn) ticks.forEach(t => { t.lab = true; });
    ticks.forEach(t => { if (t.big) t.lab = true; });
    return { S, E, B, Sm, bigOn, smallOn, style, dp, den, PU, L, step, ticks, raw: r };
  },
  /* 눈금 숫자: 분수는 공통 분모로(정수는 정수로), 소수는 소수로 */
  labelSVG(v, g, x) {
    if (v.d === 1 || g.style === 'int') return `<text class="lbl" x="${x}" y="38" text-anchor="middle">${v.d === 1 ? String(v.n).replace('-', '−') : String(+qNum(v).toFixed(4)).replace('-', '−')}</text>`;
    if (g.style === 'dec') { const t = fmtInput(v, 'dec', g.dp); if (!t.includes('/')) return `<text class="lbl" x="${x}" y="38" text-anchor="middle">${t.replace('-', '−')}</text>`; }
    const num = Math.round(v.n * g.den / v.d), a = Math.abs(num), sg = num < 0 ? '−' : '';
    let whole = '', nn = a; if (g.style === 'mixed' && a > g.den) { whole = String(Math.floor(a / g.den)); nn = a % g.den; }
    const w = Math.max(String(nn).length, String(g.den).length) * 7 + 6, lead = sg + whole, lx = x + (lead ? lead.length * 4.5 : 0);
    return (lead ? `<text class="lbl" x="${r1(lx - w / 2 - 3)}" y="42" text-anchor="end" style="font-size:15px">${lead}</text>` : '') + `<text class="lbl" x="${r1(lx)}" y="34" text-anchor="middle" style="font-size:13px">${nn}</text><line class="fl" x1="${r1(lx - w / 2)}" x2="${r1(lx + w / 2)}" y1="38" y2="38" style="stroke-width:1.3"/><text class="lbl" x="${r1(lx)}" y="51" text-anchor="middle" style="font-size:13px">${g.den}</text>`;
  },
  /* 화살표(덧셈·뺄셈 이동): 위쪽은 영역 위로, 아래쪽은 눈금 숫자 아래로 한 단씩 쌓는다 */
  arrLayout(it) {
    const nR = Array.isArray(it.rg) ? it.rg.length : 0, ars = Array.isArray(it.ar) ? it.ar : []; let up = 0, dn = 0;
    return ars.map(a => a.pos === 'dn' ? 76 + 48 * dn++ : -(30 + nR * 10 + 48 * up++));
  },
  bb(it) {
    const g = this.geo(it), n = Array.isArray(it.rg) ? it.rg.length : 0, ys = this.arrLayout(it), ars = Array.isArray(it.ar) ? it.ar : [];
    const top = Math.min(-30, -16 - n * 10, ...ys.map((y, k) => y - (ars[k].lab && ars[k].pos !== 'dn' ? 40 : 12))), bot = Math.max(58, ...ys.map((y, k) => y + (ars[k].lab && ars[k].pos === 'dn' ? 40 : 12)));
    return { x0: -g.L / 2 - 46, y0: top, x1: g.L / 2 + 46, y1: bot };
  },
  draw(it, o) {
    const g = this.geo(it), L = g.L, sel = o && o.sel;
    let s = `<rect class="hit" x="${r1(-L / 2 - 26)}" y="-30" width="${r1(L + 52)}" height="88"/><path class="ax" d="M${r1(-L / 2 - 18)},0H${r1(L / 2 + 18)}M${r1(-L / 2 - 18)},0l9,-6M${r1(-L / 2 - 18)},0l9,6M${r1(L / 2 + 18)},0l-9,-6M${r1(L / 2 + 18)},0l-9,6"/>`;
    const skip = sel ? this.boxVals(g).map(b => b && b.v) : [];
    for (const t of g.ticks) {
      s += `<line class="ax" x1="${t.x}" x2="${t.x}" y1="${t.big ? -10 : -5}" y2="${t.big ? 10 : 5}"/>`;
      if (t.lab && !skip.some(v => v && qCmp(v, t.v) === 0)) s += this.labelSVG(t.v, g, t.x);
    }
    /* 부등식 영역: 끝점에서 위로 올라가 영역 쪽으로 꺾인 선. 포함(이상·이하)은 ●, 불포함(초과·미만)은 ○ */
    const X = v => r1(clamp(-L / 2 + qNum(qSub(v, g.S)) * g.PU, -L / 2 - 18, L / 2 + 18)), qv = p => Q(N(p[0]), N(p[1]) || 1);
    const rgs = (Array.isArray(it.rg) ? it.rg : []).slice(); if (nlDrag.id === it.id && nlDrag.i1 >= 0 && nlDrag.i1 !== nlDrag.i0) { const a = g.ticks[Math.min(nlDrag.i0, nlDrag.i1)], b = g.ticks[Math.max(nlDrag.i0, nlDrag.i1)]; if (a && b) rgs.push({ a: [a.v.n, a.v.d], b: [b.v.n, b.v.d], ai: true, bi: true, prev: true }); }
    let dots = '', hits = '';
    rgs.forEach((r, k) => {
      const h = 20 + k * 10, on = r.prev || (nlSel.id === it.id && nlSel.kind === 'rg' && nlSel.i === k), col = on ? '#e8622c' : '#1f2a2e';
      const xa = r.a ? X(qv(r.a)) : r1(-L / 2 - 18), xb = r.b ? X(qv(r.b)) : r1(L / 2 + 18);
      const d = (r.a ? `M${xa},0 L${xa},${-h}` : `M${xa},${-h}`) + ` L${xb},${-h}` + (r.b ? ` L${xb},0` : '');
      s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="miter"${r.prev ? ' stroke-dasharray="5 3"' : ''} pointer-events="none"/>`;
      if (!r.prev) hits += `<path data-act="rg" data-i="${k}" d="${d}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="12" style="cursor:pointer"/>`;
      [[r.a, r.ai], [r.b, r.bi]].forEach(([p, inc]) => { if (p) dots += `<circle cx="${X(qv(p))}" cy="0" r="5.5" fill="${inc ? col : '#ffffff'}" stroke="${col}" stroke-width="2" pointer-events="none"/>`; });
    });
    let ptHits = ''; /* 찍은 점은 눈금 위가 아니어도 누를 수 있게: 눈금보다 위에 누르는 자리 */
    for (const [j, p] of (it.pts || []).entries()) { const v = Array.isArray(p) ? Q(N(p[0]), N(p[1]) || 1) : null; if (v && qCmp(v, g.S) >= 0 && qCmp(v, g.E) <= 0) { const cx = r1(-L / 2 + qNum(qSub(v, g.S)) * g.PU); s += `<circle class="pc" cx="${cx}" cy="0" r="8" fill="${C.red}"/>`; ptHits += `<circle data-act="pt" data-i="${j}" cx="${cx}" cy="0" r="11" fill="#000" fill-opacity="0" style="cursor:pointer"/>`; if (nlSel.id === it.id && nlSel.kind === 'pt' && nlSel.i === j) s += `<circle cx="${cx}" cy="0" r="12.5" fill="none" stroke="#e8622c" stroke-width="2.4" stroke-dasharray="4 2.5" pointer-events="none"/>`; } }
    const gap = g.ticks.length > 1 ? Math.max(10, g.ticks[1].x - g.ticks[0].x) : 40;
    g.ticks.forEach((t, i) => { s += `<rect class="hit" data-act="t" data-i="${i}" x="${r1(t.x - gap / 2)}" y="-18" width="${r1(gap)}" height="36"/>`; });
    /* 화살표 */
    const ays = this.arrLayout(it);
    (Array.isArray(it.ar) ? it.ar : []).forEach((A, k) => {
      const y = ays[k], f = qv(A.from), t = qv(A.to), x1 = +X(f), x2 = +X(t), dir = x2 >= x1 ? 1 : -1, on = nlSel.id === it.id && nlSel.kind === 'ar' && nlSel.i === k, col = esc(A.c || '#3d8fd6');
      s += `<path d="M${x1},0 L${x1},${y} M${x2},0 L${x2},${y}" stroke="#5b6468" stroke-width="1.1" stroke-dasharray="4 3" fill="none" pointer-events="none"/>`;
      const hx = x2 - dir * 11;
      s += `<path d="M${x1},${y} L${r1(hx)},${y}" stroke="${col}" stroke-width="6" fill="none" pointer-events="none"/><polygon points="${x2},${y} ${r1(hx)},${y - 8} ${r1(hx)},${y + 8}" fill="${col}" pointer-events="none"/>`;
      if (on) s += `<rect x="${Math.min(x1, x2) - 6}" y="${y - 12}" width="${Math.abs(x2 - x1) + 12}" height="24" rx="6" fill="none" stroke="#e8622c" stroke-width="2" stroke-dasharray="4 3" pointer-events="none"/>`;
      if (A.lab) {
        const ly = A.pos === 'dn' ? y + 24 : y - 24, mx = r1((x1 + x2) / 2);
        if (A.lab === 'box') s += `<rect x="${r1(mx - 24)}" y="${ly - 12}" width="48" height="24" fill="#ffffff" stroke="#2b3437" stroke-width="1.3" pointer-events="none"/>`;
        else { const d = qSub(t, f), txt = (d.n > 0 ? '+' : d.n < 0 ? '−' : '') + fmtInput(Q(Math.abs(d.n), d.d), 'frac'); s += `<text class="lbl" x="${mx}" y="${ly}" text-anchor="middle" dominant-baseline="central" style="font-size:17px">${txt}</text>`; }
      }
      hits += `<path data-act="ar" data-i="${k}" d="M${x1},${y} L${x2},${y}" stroke="#000" stroke-opacity="0" stroke-width="18" fill="none" style="cursor:pointer"/>`;
    });
    s += dots + hits + ptHits;
    if (sel) {
      const ar = '<path d="M-5.6,0 L5.6,0 M-2.4,-3.4 L-6,0 L-2.4,3.4 M2.4,-3.4 L6,0 L2.4,3.4"/>';
      s += `<g class="fszh nlh" data-drag="nlL" transform="translate(${r1(-L / 2 - 34)},0)"><circle r="12"/>${ar}</g><g class="fszh nlh" data-drag="nlR" transform="translate(${r1(L / 2 + 34)},0)"><circle r="12"/>${ar}</g>`;
    }
    return s;
  },
  /* 수직선 위 세 칸: ① 시작 ② 첫 작은 눈금 ③ 첫 큰 눈금 */
  boxVals(g) {
    const b1 = { v: g.S }, b2 = null; /* 작은 눈금 칸(②)은 없앰: 작은 눈금은 속성 줄의 '등분'으로 정한다 */
    const b3 = g.bigOn && qCmp(qAdd(g.S, g.B), g.E) <= 0 ? { v: qAdd(g.S, g.B) } : null;
    if (b2 && b3 && qCmp(b2.v, b3.v) === 0) return [b1, null, b3];
    return [b1, b2, b3];
  },
  act(it, a, i) {
    if (a === 'pt') { if (!Array.isArray(it.pts) || !it.pts[i]) return; const same = nlSel.id === it.id && nlSel.kind === 'pt' && nlSel.i === i; Object.assign(nlSel, same ? { id: null, kind: null, i: -1 } : { id: it.id, kind: 'pt', i }); render(); updateCtx(); return; }
    if (a === 'ar') { const same = nlSel.id === it.id && nlSel.kind === 'ar' && nlSel.i === i; Object.assign(nlSel, same ? { id: null, kind: null, i: -1 } : { id: it.id, kind: 'ar', i }); render(); updateCtx(); return; }
    if (a === 'rg') { const same = nlSel.id === it.id && nlSel.kind === 'rg' && nlSel.i === i; Object.assign(nlSel, same ? { id: null, kind: null, i: -1 } : { id: it.id, kind: 'rg', i }); render(); updateCtx(); return; }
    const g = this.geo(it), t = g.ticks[i]; if (!t) return; if (!Array.isArray(it.pts)) it.pts = [];
    it.pts = it.pts.filter(p => Array.isArray(p));
    const j = it.pts.findIndex(p => qCmp(Q(N(p[0]), N(p[1]) || 1), t.v) === 0);
    /* 점이 없으면 찍고 고른다. 있는 점을 누르면 고른다(고른 점을 다시 누르면 고르기를 푼다) */
    if (j >= 0) { const same = nlSel.id === it.id && nlSel.kind === 'pt' && nlSel.i === j; Object.assign(nlSel, same ? { id: null, kind: null, i: -1 } : { id: it.id, kind: 'pt', i: j }); render(); updateCtx(); return; }
    it.pts.push([t.v.n, t.v.d]); Object.assign(nlSel, { id: it.id, kind: 'pt', i: it.pts.length - 1 }); return '수직선에 점 찍기';
  },
  ctl(it) {
    const r = this.raw(it), inp = (nf, v, l) => `<input type="text" class="mathin" data-nf="${nf}" value="${esc(v)}" aria-label="${l}" autocomplete="off">`;
    return `<label>시작</label>${inp('S', r.S, '시작 값')}<label>끝</label>${inp('E', r.E, '끝 값')}<span class="sep"></span>`
      + tog('bigOn', '큰 눈금', r.bigOn) + (r.bigOn ? inp('big', r.big, '큰 눈금 간격') : '')
      + tog('smallOn', '작은 눈금', r.smallOn) + (r.smallOn ? (k => stepper('', k, 'sd-', 'sd+').replace('<span></span>', '') + `<span>등분</span>` + [5, 10].map(v => `<button type="button" data-cmd="sd${v}" aria-pressed="${k === v}">${v}등분</button>`).join(''))(this.divs(it)) : '')
      + this.ineqCtl(it) + this.arCtl(it)
      + '<span class="sep"></span>' + B('clear', '점·영역·화살표 모두 지우기') + `<span class="hint">수직선의 점을 누르면 고를 수 있고, 고른 점에 이상·이하·초과·미만 영역을 그릴 수 있습니다. 수직선 위를 끌면 두 점 사이 영역이 생기고, 그 영역을 화살표로 바꿀 수 있습니다. 값 칸을 누르면 수식 편집기가 열립니다. 소수(0.5)나 분수(1/4)로 입력하면 그대로 표시됩니다. 수직선 위 두 칸으로 시작 값과 큰 눈금 간격을 정할 수 있습니다.</span>`;
  },
  /* 부등식: 고른 점 → 이상·이하·초과·미만, 고른 영역 → 양 끝 포함 여부 */
  ineqCtl(it) {
    if (nlSel.id !== it.id) return '';
    const seg = (cmd, opts, cur) => `<span class="segbtn">${opts.map(([v, l]) => `<button type="button" data-cmd="${cmd}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</span>`;
    if (nlSel.kind === 'pt' && it.pts && it.pts[nlSel.i]) return '<span class="sep"></span><span>고른 점</span>' + seg('iq', [['ge', '이상 (≥)'], ['gt', '초과 (>)'], ['le', '이하 (≤)'], ['lt', '미만 (<)']], '') + B('pdel', '점 지우기');
    const r = nlSel.kind === 'rg' && Array.isArray(it.rg) && it.rg[nlSel.i]; if (!r) return '';
    let h = '<span class="sep"></span><span>고른 영역</span>';
    if (r.a) h += `<span>${fmtInput(Q(N(r.a[0]), N(r.a[1]) || 1), 'frac').replace('-', '−')}</span>` + seg('ra', [['in', '이상'], ['ex', '초과']], r.ai ? 'in' : 'ex');
    if (r.b) h += `<span>${fmtInput(Q(N(r.b[0]), N(r.b[1]) || 1), 'frac').replace('-', '−')}</span>` + seg('rb', [['in', '이하'], ['ex', '미만']], r.bi ? 'in' : 'ex');
    if (r.a && r.b) h += B('r2ar', '화살표로 바꾸기');
    return h + B('rdel', '영역 지우기');
  },
  arCtl(it) {
    const A = nlSel.id === it.id && nlSel.kind === 'ar' && Array.isArray(it.ar) && it.ar[nlSel.i]; if (!A) return '';
    const seg = (cmd, opts, cur) => `<span class="segbtn">${opts.map(([v, l]) => `<button type="button" data-cmd="${cmd}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</span>`;
    const f = v => fmtInput(Q(N(v[0]), N(v[1]) || 1), 'frac').replace('-', '−');
    return `<span class="sep"></span><span>화살표 ${f(A.from)} → ${f(A.to)}</span>` + B('arflip', '방향 바꾸기') + seg('arpos', [['up', '위'], ['dn', '아래']], A.pos === 'dn' ? 'dn' : 'up')
      + seg('arlab', [['', '표시 없음'], ['num', '변화량'], ['box', '빈 칸']], A.lab || '')
      + ['#3d8fd6', '#e8505b', '#f08a24', '#3aa55a', '#8a4fc7'].map(c => `<button type="button" class="sw" data-cmd="arcol" data-v="${c}" style="background:${c}" aria-label="화살표 색" aria-pressed="${A.c === c}"></button>`).join('') + B('ar2rg', '영역으로 바꾸기') + B('ardel', '화살표 지우기');
  },
  /* 작은 눈금: 큰 눈금 한 칸을 몇 등분하는지(큰 눈금이 꺼져 있으면 1을 몇 등분) */
  divs(it) { const g = this.geo(it), base = g.bigOn ? g.B : Q(1); return g.Sm && g.Sm.n > 0 ? Math.max(1, Math.round(qNum(qDiv(base, g.Sm)))) : 2; },
  setDivs(it, k) { const g = this.geo(it), base = g.bigOn ? g.B : Q(1), q = qDiv(base, Q(k)), dec = String(g.raw.big).includes('.') && [2, 4, 5, 10].includes(k); it.small = fmtInput(q, dec ? 'dec' : 'frac'); },
  cmd(it, c, v) {
    this.own(it); const g = this.geo(it);
    if (c === 'iq' && nlSel.id === it.id && nlSel.kind === 'pt' && it.pts && it.pts[nlSel.i]) {
      const p = it.pts[nlSel.i].slice(), r = v === 'ge' || v === 'gt' ? { a: p, ai: v === 'ge', b: null, bi: false } : { a: null, ai: false, b: p, bi: v === 'le' };
      it.pts.splice(nlSel.i, 1); if (!Array.isArray(it.rg)) it.rg = []; it.rg.push(r); Object.assign(nlSel, { kind: 'rg', i: it.rg.length - 1 }); return '부등식 영역 그리기';
    }
    const R = nlSel.id === it.id && nlSel.kind === 'rg' && Array.isArray(it.rg) ? it.rg[nlSel.i] : null;
    if (R && c === 'ra') { R.ai = v === 'in'; return '영역 끝 바꾸기'; }
    if (R && c === 'rb') { R.bi = v === 'in'; return '영역 끝 바꾸기'; }
    if (R && c === 'r2ar' && R.a && R.b) {
      const up = R.dir !== -1, A = { from: (up ? R.a : R.b).slice(), to: (up ? R.b : R.a).slice(), c: ['#3d8fd6', '#e8505b', '#f08a24', '#3aa55a'][(it.ar || []).length % 4], lab: 'num', pos: 'up' };
      it.rg.splice(nlSel.i, 1); if (!Array.isArray(it.ar)) it.ar = []; it.ar.push(A); Object.assign(nlSel, { kind: 'ar', i: it.ar.length - 1 }); return '화살표 만들기';
    }
    const AR = nlSel.id === it.id && nlSel.kind === 'ar' && Array.isArray(it.ar) ? it.ar[nlSel.i] : null;
    if (AR && c === 'arflip') { [AR.from, AR.to] = [AR.to, AR.from]; return '화살표 방향 바꾸기'; }
    if (AR && c === 'arpos') { AR.pos = v === 'dn' ? 'dn' : 'up'; return '화살표 위치 바꾸기'; }
    if (AR && c === 'arlab') { AR.lab = v === 'num' || v === 'box' ? v : ''; return '화살표 표시 바꾸기'; }
    if (AR && c === 'arcol') { AR.c = v; return '화살표 색 바꾸기'; }
    if (AR && c === 'ar2rg') {
      const f = Q(N(AR.from[0]), N(AR.from[1]) || 1), t = Q(N(AR.to[0]), N(AR.to[1]) || 1), up = qCmp(f, t) <= 0;
      it.ar.splice(nlSel.i, 1); if (!Array.isArray(it.rg)) it.rg = []; it.rg.push({ a: (up ? AR.from : AR.to).slice(), ai: true, b: (up ? AR.to : AR.from).slice(), bi: true, dir: up ? 1 : -1 }); Object.assign(nlSel, { kind: 'rg', i: it.rg.length - 1 }); return '영역으로 바꾸기';
    }
    if (AR && c === 'ardel') { it.ar.splice(nlSel.i, 1); Object.assign(nlSel, { id: null, kind: null, i: -1 }); return '화살표 지우기'; }
    if (R && c === 'rdel') { it.rg.splice(nlSel.i, 1); Object.assign(nlSel, { id: null, kind: null, i: -1 }); return '영역 지우기'; }
    if (c === 'pdel' && nlSel.id === it.id && nlSel.kind === 'pt') { it.pts.splice(nlSel.i, 1); Object.assign(nlSel, { id: null, kind: null, i: -1 }); return '점 지우기'; }
    if (/^sd/.test(c)) { const k0 = this.divs(it), k = c === 'sd+' ? Math.min(10, k0 + 1) : c === 'sd-' ? Math.max(2, k0 - 1) : c === 'sd5' ? 5 : 10; if (k === k0) return; this.setDivs(it, k); return '작은 눈금 바꾸기'; }
    if (c === 'bigOn') it.bigOn = !g.raw.bigOn;
    else if (c === 'smallOn') { it.smallOn = !g.raw.smallOn; if (it.smallOn && !(parseVal(it.small) || {}).n) it.small = g.bigOn ? fmtInput(qDiv(g.B, Q(2)), 'frac') : '1/2'; }
    else if (c === 'clear') { it.pts = []; it.rg = []; it.ar = []; Object.assign(nlSel, { id: null, kind: null, i: -1 }); }
    else return;
    return '수직선 바꾸기';
  },
  /* 예전 형식이면 새 형식으로 옮겨 적는다 */
  own(it) { if (it.S === undefined) { const r = this.raw(it); Object.assign(it, { S: r.S, E: r.E, big: r.big, small: r.small, bigOn: r.bigOn, smallOn: r.smallOn }); delete it.min; delete it.max; delete it.den; if (!Array.isArray(it.pts) || it.pts.some(p => !Array.isArray(p))) it.pts = []; } },
  fix() {}
};
/* 수직선 값 바꾸기 (상단 칸, 수직선 위 세 칸 모두 여기로) */
function applyNf(it, kind, str) {
  const T = TYPES.nline; T.own(it); const before = JSON.stringify(it), g = T.geo(it), v = parseVal(str), clean = String(str).replace(/[−–]/g, '-').trim().replace(/\s+/g, ' ');
  const fail = msg => { Object.assign(it, JSON.parse(before)); toast(msg); updateCtx(); render(); return false; };
  if (!v) return fail('숫자, 소수(0.5), 분수(1/4), 대분수(1 1/2) 중 하나로 입력해 주세요.');
  const styleOf = q => v.mode === 'frac' ? (v.mixed ? 'mixed' : 'frac') : 'dec';
  const count = (step) => Math.max(1, Math.round(qNum(qDiv(qSub(g.E, g.S), step))));
  if (kind === 'S' || kind === 'b1') { it.S = clean; it.E = fmtInput(qAdd(v, qSub(g.E, g.S)), g.style === 'int' ? styleOf(v) : g.style, g.dp); }
  else if (kind === 'E') { if (qCmp(v, g.S) <= 0) return fail('끝 값은 시작 값보다 커야 합니다.'); it.E = clean; }
  else if (kind === 'big' || kind === 'b3') {
    const k0 = g.smallOn && g.bigOn ? T.divs(it) : 0, nb = kind === 'b3' ? qSub(v, g.S) : v; if (nb.n <= 0) return fail(kind === 'b3' ? '③ 칸에는 ①보다 큰 값을 넣어 주세요.' : '큰 눈금 간격은 0보다 커야 합니다.');
    /* ③ 칸으로 정하면 칸 수를 그대로 두고(0, 10 → 0~100), 상단 칸으로 정하면 시작·끝을 그대로 둔다 */
    it.big = kind === 'b3' ? fmtInput(nb, styleOf(v), v.dp) : clean; it.bigOn = true; if (kind === 'b3') it.E = fmtInput(qAdd(g.S, qMul(nb, Q(count(g.step)))), styleOf(v), v.dp);
    if (k0 >= 2) T.setDivs(it, k0); /* 큰 눈금이 바뀌어도 몇 등분인지는 그대로 */
  }
  else if (kind === 'small' || kind === 'b2') {
    const ns = kind === 'b2' ? qSub(v, g.S) : v; if (ns.n <= 0) return fail(kind === 'b2' ? '② 칸에는 ①보다 큰 값을 넣어 주세요.' : '작은 눈금 간격은 0보다 커야 합니다.');
    it.small = kind === 'b2' ? fmtInput(ns, styleOf(v), v.dp) : clean; it.smallOn = true;
    if (!g.bigOn && kind === 'b2') it.E = fmtInput(qAdd(g.S, qMul(ns, Q(count(g.step)))), styleOf(v), v.dp);
  } else return false;
  const ng = T.geo(it); if (ng.L >= 8000 || ng.ticks.length >= 600) return fail('수직선이 너무 길어집니다. 간격을 크게 하거나 끝 값을 줄여 주세요.');
  commit('수직선 값 바꾸기'); return true;
}

/* 대수 막대: x의 길이 = 모눈 xv칸(처음 5칸), 1의 길이 = 1칸 (x 막대의 폭도 1칸) */
const algX = it => clamp(N(it.xv) || 5, 1, 20);
TYPES.alg = {
  name: '대수 막대', rs: 90, multi: true, unit: '개',
  bb: it => { const X = algX(it) * 20; return it.k === 'x2' ? box(X, X) : it.k === 'x' ? box(X, 20) : box(20, 20); },
  draw(it) {
    const b = this.bb(it), col = it.neg ? C.red : it.k === 'x2' ? C.blue : it.k === 'x' ? C.green : C.amber;
    const t = (it.neg ? '−' : '') + (it.k === 'x2' ? 'x²' : it.k === 'x' ? 'x' : '1');
    /* 글자는 막대를 돌려도 똑바로 */
    return `<rect class="pc" x="${b.x0}" y="${b.y0}" width="${b.x1 - b.x0}" height="${b.y1 - b.y0}" fill="${col}"/><g transform="${it.f ? 'scale(-1,1) ' : ''}rotate(${-N(it.r)})"><text class="plbl" y="0" dominant-baseline="central" text-anchor="middle" style="font-size:${it.k === 'x2' ? 17 : 13}px">${t}</text></g>`;
  },
  ctl: it => B('neg', '부호 바꾸기') + (it.k === '1' ? '' : stepper('x의 길이(모눈)', algX(it), 'xv-', 'xv+')),
  cmd(it, c) {
    if (c === 'neg') { it.neg = !it.neg; return '부호 바꾸기'; }
    if (c === 'xv+' || c === 'xv-') { const o = algX(it), n = clamp(o + (c === 'xv+' ? 1 : -1), 1, 20); if (n === o) return; it.xv = n; return 'x의 길이 바꾸기'; }
  }
};
TYPES.scale = {
  name: '접시저울', rot: false,
  bb: () => ({ x0: -190, y0: -120, x1: 190, y1: 165 }),
  draw(it) {
    const L = N(it.L), R = N(it.R), a = clamp((R - L) * 2.5, -14, 14), ca = Math.cos(rad(a)), sa = Math.sin(rad(a));
    const ex = r1(130 * ca), ey = r1(130 * sa);
    const pan = (x, y, v) => `<path class="ax" d="M${x},${y} L${x - 42},${y + 62} M${x},${y} L${x + 42},${y + 62}"/><path class="pan" d="M${x - 50},${y + 62} H${x + 50} Q${x + 44},${y + 86} ${x},${y + 88} Q${x - 44},${y + 86} ${x - 50},${y + 62} Z"/><text class="lbl" x="${x}" y="${y + 54}" text-anchor="middle" font-size="24">${v}</text>`;
    const btn = (x, act, t) => `<circle class="sbtn" data-act="${act}" cx="${x}" cy="142" r="15"/><text class="sbt" x="${x}" y="148" text-anchor="middle">${t}</text>`;
    return `<rect class="hit" x="-190" y="-120" width="380" height="285"/>
<path class="metal" d="M-60,112 H60 L48,98 H-48 Z"/><rect class="metal" x="-6" y="-62" width="12" height="162"/>
<line class="ax" x1="${-ex}" y1="${-62 - ey}" x2="${ex}" y2="${-62 + ey}" stroke-width="5"/><circle class="metal" cx="0" cy="-62" r="8"/>
${pan(-ex, -62 - ey, L)}${pan(ex, -62 + ey, R)}
<text class="lbl" x="0" y="-88" text-anchor="middle" font-size="26">${L < R ? '&lt;' : L > R ? '&gt;' : '='}</text>
${btn(-150, 'L-', '−')}${btn(-110, 'L+', '+')}${btn(110, 'R-', '−')}${btn(150, 'R+', '+')}`;
  },
  act(it, a) { const k = a[0], d = a[1] === '+' ? 1 : -1; it[k] = clamp(N(it[k]) + d, 0, 999); return '저울에 올리기'; },
  ctl: it => `<label for="f-L">왼쪽</label><input id="f-L" type="number" min="0" data-f="L" value="${N(it.L)}"><label for="f-R">오른쪽</label><input id="f-R" type="number" min="0" data-f="R" value="${N(it.R)}">` + B('zero', '비우기'),
  cmd(it, c) { if (c === 'zero') { it.L = 0; it.R = 0; return '저울 비우기'; } }
};
/* 한 칸 크기(모눈): 가로 cw, 세로 ch (0.5칸 단위, 0.5~10). 바꿀 때 왼쪽 위 모서리는 제자리 */
const cellWH = it => { const d = (TYPES[it.t] && TYPES[it.t].cell) || [1, 1]; return { cw: clamp(Math.round((N(it.cw) || d[0]) * 2) / 2, 0.5, 20), ch: clamp(Math.round((N(it.ch) || d[1]) * 2) / 2, 0.5, 20) }; };
const cellCtl = it => { const { cw, ch } = cellWH(it); return `<span class="sep"></span><span>한 칸 크기(모눈)</span>` + stepper('가로', cw, 'cw-', 'cw+') + stepper('세로', ch, 'ch-', 'ch+'); };
function cellCmd(it, c) {
  if (!/^c[wh][+-]$/.test(c)) return;
  const key = c.slice(0, 2), cur = cellWH(it)[key], nv = clamp(cur + (c.endsWith('+') ? .5 : -.5), .5, TYPES[it.t].cell ? 20 : 10); if (nv === cur) return null;
  const T = TYPES[it.t], corner = it2 => { const b = T.bb(it2), a = rad(N(it2.r)), cs = Math.cos(a), sn = Math.sin(a), lx = it2.f ? -b.x1 : b.x0, ly = b.y0; return [it2.x + lx * cs - ly * sn, it2.y + lx * sn + ly * cs]; };
  const p0 = corner(it); it[key] = nv; const p1 = corner(it); it.x += p0[0] - p1[0]; it.y += p0[1] - p1[1];
  return '한 칸 크기 바꾸기';
}
/* 수 카드 종류: 숫자(글자), 점(도트) 0~10, 로마 숫자 I~X, 한자 숫자 零·一~十 */
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], HANJA = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const DOTS = { 0: [], 1: [[.5, .5]], 2: [[.3, .3], [.7, .7]], 3: [[.27, .27], [.5, .5], [.73, .73]], 4: [[.3, .3], [.7, .3], [.3, .7], [.7, .7]], 5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]],
  6: [[.3, .25], [.7, .25], [.3, .5], [.7, .5], [.3, .75], [.7, .75]], 7: [[.27, .24], [.73, .24], [.27, .5], [.5, .5], [.73, .5], [.27, .76], [.73, .76]],
  8: [[.25, .25], [.5, .25], [.75, .25], [.36, .5], [.64, .5], [.25, .75], [.5, .75], [.75, .75]], 9: [[.25, .25], [.5, .25], [.75, .25], [.25, .5], [.5, .5], [.75, .5], [.25, .75], [.5, .75], [.75, .75]],
  10: [[.2, .22], [.4, .22], [.6, .22], [.8, .22], [.33, .5], [.67, .5], [.2, .78], [.4, .78], [.6, .78], [.8, .78]] };
const CARDK = { num: '숫자', dot: '점', roman: '로마 숫자', hanja: '한자' };
TYPES.card = {
  name: '수 카드', rs: 15,
  /* 카드 크기 = 가로 cw칸 × 세로 ch칸(숫자 카드 처음 2×3, 점·로마·한자 카드 처음 2×2). 글자·점 크기는 카드 크기에 맞춰 함께 바뀐다 */
  cell: [2, 3],
  kind: it => CARDK[it.kind] ? it.kind : 'num',
  val(it) { const k = this.kind(it); return clamp(Math.round(N(it.v)), k === 'roman' ? 1 : 0, 10); },
  bb: it => { const { cw, ch } = cellWH(it); return box(20 * cw, 20 * ch); },
  draw(it) {
    const { cw, ch } = cellWH(it), W = 20 * cw, H = 20 * ch, k = this.kind(it);
    let s = `<rect class="pc" x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="${r1(6 * Math.min(1.5, Math.min(cw / 2, ch / 3) * 1.4))}" fill="#ffffff"/>`;
    if (k === 'num') { const sc = Math.min(cw / 2, ch / 3), t = String(it.txt ?? ''), n = [...t].length, fs = (n <= 1 ? 34 : n === 2 ? 17 : n === 3 ? 13 : 10) * sc; return s + `<text class="plbl" x="0" y="0" text-anchor="middle" dominant-baseline="central" style="font-size:${r1(fs)}px">${esc(t)}</text>`; }
    const v = this.val(it), m = Math.min(W, H);
    if (k === 'dot') { const sq = m * .9; (DOTS[v] || []).forEach(([x, y]) => { s += `<circle cx="${r1(-sq / 2 + x * sq)}" cy="${r1(-sq / 2 + y * sq)}" r="${r1(m * (v >= 8 ? .062 : .075))}" fill="#17262b"/>`; }); return s; }
    const t = k === 'roman' ? ROMAN[v] : HANJA[v], n = t.length, fs = m * (k === 'hanja' ? .62 : n <= 1 ? .62 : n === 2 ? .5 : n === 3 ? .4 : .32);
    return s + `<text class="plbl" x="0" y="0" text-anchor="middle" dominant-baseline="central" style="font-size:${r1(fs)}px;font-weight:800${k === 'hanja' ? ";font-family:'Noto Serif KR','Batang',serif" : ''}">${t}</text>`;
  },
  ctl(it) {
    const k = this.kind(it), seg = `<span class="segbtn">${Object.entries(CARDK).map(([v, l]) => `<button type="button" data-cmd="ck" data-v="${v}" aria-pressed="${k === v}">${l}</button>`).join('')}</span>`;
    return seg + (k === 'num' ? `<label for="f-txt">카드 글자</label><input id="f-txt" type="text" maxlength="6" data-f="txt" value="${esc(it.txt)}">` : stepper('수', this.val(it), 'cv-', 'cv+')) + cellCtl(it);
  },
  cmd(it, c, v) {
    const k = this.kind(it);
    if (c === 'ck') { if (v === k || !CARDK[v]) return; if (k === 'num') { const n = parseInt(it.txt, 10); it.v = isNaN(n) ? 1 : n; } else if (v === 'num') it.txt = String(this.val(it)); it.kind = v; it.v = this.val(it); return '카드 종류 바꾸기'; }
    if (c === 'cv+' || c === 'cv-') { const o = this.val(it); it.v = o + (c === 'cv+' ? 1 : -1); const n = this.val(it); if (n === o) return; it.v = n; return '카드 수 바꾸기'; }
    return cellCmd(it, c) || undefined;
  }
};
/* 수 구슬: 한 줄(10개)이 교구 하나. 줄끼리 위아래로 붙어 쌓인다. */
/* 수 구슬 색: 단색 10가지, 2가지 색 조합 프리셋 */
const BTONE = { red: ['빨강', '#e23a55'], pink: ['핑크', '#f28db2'], orange: ['주황', '#f08a3c'], yellow: ['노랑', '#f2c230'], lime: ['연두', '#9bd14a'], green: ['초록', '#2e9e5b'], sky: ['하늘', '#5ec4f0'], blue: ['파랑', '#2f6fd8'], purple: ['보라', '#8a5cd6'], white: ['흰색', '#f4e4e8'] };
BTONE.lavender = ['연보라', '#c4a6ee'];
const BMONO = ['red', 'pink', 'orange', 'yellow', 'lime', 'green', 'sky', 'blue', 'purple', 'white'];
const BDUO = [['red', 'white'], ['red', 'pink'], ['green', 'lime'], ['blue', 'sky'], ['purple', 'lavender'], ['orange', 'yellow']];
const bduoName = d => BTONE[d[0]][0] + '·' + BTONE[d[1]][0];
const hexOk = h => /^#[0-9a-f]{6}$/i.test(String(h || ''));
const cmix = (h, t, a) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], m = t === 'w' ? 255 : 0; return '#' + c.map(v => Math.round(v + (m - v) * a).toString(16).padStart(2, '0')).join(''); };
/* 직접 고른 색(컬러피커)도 입체 구슬로 보이도록 그 색의 그라데이션을 만들어 둔다 */
function beadGrad(hex) {
  hex = hexOk(hex) ? hex.toLowerCase() : '#e23a55'; const id = 'gC-' + hex.slice(1);
  if (!document.getElementById(id)) { const defs = document.querySelector('svg defs'); if (defs) defs.insertAdjacentHTML('beforeend', `<radialGradient id="${id}" cx="38%" cy="30%" r="72%"><stop offset="0" stop-color="${cmix(hex, 'w', .55)}"/><stop offset=".42" stop-color="${hex}"/><stop offset=".82" stop-color="${cmix(hex, 'b', .28)}"/><stop offset="1" stop-color="${cmix(hex, 'b', .42)}"/></radialGradient>`); }
  return id;
}
(function makeBeadGradients() {
  const mix = cmix;
  const defs = document.querySelector('svg defs'); if (!defs) return;
  defs.insertAdjacentHTML('beforeend', Object.keys(BTONE).map(k => { const c = BTONE[k][1], w = k === 'white'; return `<radialGradient id="gT-${k}" cx="38%" cy="30%" r="72%"><stop offset="0" stop-color="${mix(c, 'w', w ? 1 : .5)}"/><stop offset=".42" stop-color="${w ? '#f9e6ea' : c}"/><stop offset=".82" stop-color="${mix(c, 'b', w ? .12 : .3)}"/><stop offset="1" stop-color="${mix(c, 'b', w ? .2 : .45)}"/></radialGradient>`; }).join(''));
})();
/* 수 표시 글자 속성: 크기·색·굵기. 행은 각 줄에, 묶음은 묶음의 모든 줄에 같은 값을 저장한다 */
const LBL_DEF = { row: 22.5, group: 33 };
function lblStyle(fs, c, b) { return `font-size:${fs}px;font-weight:${b ? 800 : 600}${hexOk(c) ? ';fill:' + c : ''}`; }
const rowFs = it => clamp(N(it.lfs) || LBL_DEF.row, 10, 90);
const grpFs = g => clamp(N((g.find(i => N(i.gfs)) || {}).gfs) || LBL_DEF.group, 10, 120);
/* 모눈 한 칸 20: 한 줄 = 가로 14칸 × 세로 1칸 (280×20). 기둥 두께 5, 구슬 지름 18 */
const BW = 140, BPOST = 5, BD = 18, BX = BW - BPOST - BD / 2 - 1, BPITCH = 20;
TYPES.bead = {
  name: '수 구슬', rot: false, multi: true,
  /* 구슬 색: 그라데이션 id 두 개 (앞 5개, 뒤 5개) */
  tones(it) {
    if (it.cm === 'mono') { const t = BTONE[it.mono] ? it.mono : 'red'; return ['gT-' + t, 'gT-' + t]; }
    if (it.duo === 'custom') return [beadGrad(it.c1), beadGrad(it.c2 || '#ffffff')];
    const d = BDUO[clamp(N(it.duo) | 0, 0, BDUO.length - 1)]; return ['gT-' + d[0], 'gT-' + d[1]];
  },
  pl: j => -BX + j * BD, pr: j => BX - (9 - j) * BD,
  ps(it) {
    if (Array.isArray(it.p) && it.p.length === 10) { const p = it.p.map((v, j) => clamp(N(v), this.pl(j), this.pr(j))); for (let j = 1; j < 10; j++) p[j] = Math.max(p[j], p[j - 1] + BD); return p; }
    const L = clamp(N(Array.isArray(it.L) ? it.L[0] : 0) | 0, 0, 10); return Array.from({ length: 10 }, (_, j) => j < L ? this.pl(j) : this.pr(j));
  },
  count(it) { return this.ps(it).filter((x, j) => x < (2 * j - 9) * BD / 2).length; },
  total(it) { return this.count(it); },
  bb: it => ({ x0: -BW, y0: -BPITCH / 2, x1: it.lab ? BW + 10 + rowFs(it) * 1.4 : BW, y1: Math.max(BPITCH / 2, it.lab ? rowFs(it) * .6 : 0) }),
  draw(it) {
    const p = this.ps(it);
    const h = BPITCH / 2; let s = `<rect class="hit" x="${-BW}" y="${-h}" width="${2 * BW}" height="${BPITCH}"/><line class="bwire" x1="${-BW + BPOST}" x2="${BW - BPOST}" y1="0" y2="0"/><rect class="bpost" x="${-BW}" y="${-h}" width="${BPOST}" height="${BPITCH}" rx="1.5"/><rect class="bpost" x="${BW - BPOST}" y="${-h}" width="${BPOST}" height="${BPITCH}" rx="1.5"/>`;
    const tn = this.tones(it); p.forEach((x, j) => { s += `<circle class="bead" data-drag="bead" data-i="${j}" cx="${r1(x)}" cy="0" r="${BD / 2}" fill="url(#${j < 5 ? tn[0] : tn[1]})"/>`; });
    if (it.lab) { const fs = rowFs(it); s += `<text class="lbl" data-lbl="row" x="${r1(BW + 10 + fs * .7)}" y="${r1(fs * .35)}" text-anchor="middle" style="${lblStyle(fs, it.lc, it.lb)}">${this.count(it)}</text>`; }
    return s;
  },
  /* 누르기: 오른쪽 구슬이면 그 구슬까지 왼쪽으로, 왼쪽에 붙은 구슬이면 그 구슬부터 오른쪽으로 */
  act(it, a, j) {
    const p = this.ps(it);
    if (p[j] <= this.pl(j) + 1) for (let k = j; k < 10; k++) p[k] = this.pr(k);
    else { for (let k = 0; k <= j; k++) p[k] = this.pl(k); for (let k = j + 1; k < 10; k++) p[k] = Math.max(p[k], p[k - 1] + BD); }
    it.p = p; delete it.L; delete it.rows; return '구슬 옮기기';
  },
  /* 끌기: 잡은 구슬을 옮기고 앞뒤 구슬은 밀려난다 */
  drag(it, j, x) {
    const p = this.ps(it); p[j] = Math.round(clamp(x, this.pl(j), this.pr(j)));
    for (let k = j + 1; k < 10; k++) p[k] = Math.max(p[k], p[k - 1] + BD);
    for (let k = j - 1; k >= 0; k--) p[k] = Math.min(p[k], p[k + 1] - BD);
    it.p = p; delete it.L; delete it.rows;
  },
  ctl(it) {
    const mono = it.cm === 'mono', ball = (id, x) => `<circle cx="${x}" cy="11" r="8.5" fill="url(#${id})" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`;
    const c1 = hexOk(it.c1) ? it.c1 : '#2f6fd8', c2 = hexOk(it.c2) ? it.c2 : '#f2c230', custom = it.duo === 'custom';
    const sw = mono ? BMONO.map(k => `<button type="button" class="bsw${it.mono === k || (!BTONE[it.mono] && k === 'red') ? ' on' : ''}" data-cmd="mono" data-v="${k}" title="${BTONE[k][0]}" aria-label="${BTONE[k][0]}"><svg viewBox="0 0 22 22" width="22" height="22">${ball('gT-' + k, 11)}</svg></button>`).join('')
      : `<span class="bsw duo cpick${custom ? ' on' : ''}" title="두 가지 색을 직접 고르기"><input type="color" data-f="bc1" value="${c1}" aria-label="앞 5개 구슬 색 고르기"><input type="color" data-f="bc2" value="${c2}" aria-label="뒤 5개 구슬 색 고르기"></span>`
        + BDUO.map((d, i) => `<button type="button" class="bsw duo${!custom && (N(it.duo) | 0) === i ? ' on' : ''}" data-cmd="duo" data-v="${i}" title="${bduoName(d)}" aria-label="${bduoName(d)}"><svg viewBox="0 0 38 22" width="38" height="22" aria-hidden="true">${ball('gT-' + d[0], 10)}${ball('gT-' + d[1], 28)}</svg></button>`).join('');
    return `<span class="segbtn"><button type="button" data-cmd="cm" data-v="mono" aria-pressed="${mono}">단색</button><button type="button" data-cmd="cm" data-v="duo" aria-pressed="${!mono}">2가지 색</button></span>` + sw + '<span class="sep"></span>' + B('left', '모두 왼쪽으로') + B('clear', '모두 오른쪽으로') + tog('lab', '수 표시(행)', it.lab) + tog('glab', '수 표시(묶음)', it.glab) + `<span class="hint">구슬을 누르거나 끌어서 옮깁니다. 줄의 빈 곳을 잡고 끌어 다른 줄에 가까이 대면 위아래로 붙습니다. 마우스 오른쪽 단추로 누르면 옵션 창이 열립니다.</span>`;
  },
  cmd(it, c, v) {
    if (c === 'cm') { it.cm = v === 'mono' ? 'mono' : 'duo'; return '구슬 색 바꾸기'; }
    if (c === 'glab') { it.glab = !it.glab; return '묶음 수 표시 바꾸기'; }
    if (c === 'mono') { if (BTONE[v]) { it.cm = 'mono'; it.mono = v; } return '구슬 색 바꾸기'; }
    if (c === 'duo') { it.cm = 'duo'; it.duo = clamp(N(v) | 0, 0, BDUO.length - 1); return '구슬 색 바꾸기'; }
    if (c === 'left') it.p = Array.from({ length: 10 }, (_, j) => this.pl(j)); else if (c === 'clear') it.p = Array.from({ length: 10 }, (_, j) => this.pr(j)); else if (c === 'lab') it.lab = !it.lab; else return;
    delete it.L; delete it.rows; return '수 구슬 바꾸기';
  }
};
/* 위아래로 붙어 쌓인 수 구슬 줄 묶음 찾기 */
function beadStacks(items) {
  const rows = items.filter(i => i.t === 'bead').slice().sort((a, b) => a.x - b.x || a.y - b.y), out = [];
  for (const r of rows) { const st = out.find(g => Math.abs(g[0].x - r.x) < 1 && Math.abs(g[g.length - 1].y + BPITCH - r.y) < 1); if (st) st.push(r); else out.push([r]); }
  return out;
}
function stackLabels(items) {
  return beadStacks(items).filter(g => g.some(i => i.glab)).map(g => { const k = g.find(i => i.gc || i.gb !== undefined) || g[0]; return `<text class="lbl glabt" data-glbl="${esc(g[0].id)}" x="${r1(g[0].x)}" y="${r1(g[0].y - BPITCH / 2 - 8)}" text-anchor="middle" style="${lblStyle(grpFs(g), k.gc, k.gb)}">${g.reduce((a, i) => a + TYPES.bead.count(i), 0)}</text>`; }).join('');
}
function beadSnap(it) {
  if (it.t !== 'bead' || norm(N(it.r)) % 180 !== 0) return;
  let best = null, bd = 1e9;
  for (const o of S.items) {
    if (o === it || o.t !== 'bead' || norm(N(o.r)) % 180 !== 0 || Math.abs(it.x - o.x) > 70) continue;
    for (const d of [-1, 1]) {
      const ty = o.y + d * BPITCH, dist = Math.hypot(it.x - o.x, it.y - ty);
      /* 끌고 있는 줄의 가장자리가 붙을 줄에서 모눈 한 칸(20) 안으로 들어왔을 때만 붙는다 */
      if (Math.abs(it.y - ty) >= 20 || dist >= bd) continue;
      if (S.items.some(q => q !== it && q.t === 'bead' && Math.abs(q.x - o.x) < 2 && Math.abs(q.y - ty) < 2)) continue;
      best = [o.x, ty]; bd = dist;
    }
  }
  if (best) { it.x = best[0]; it.y = best[1]; return true; }
  return false;
}
TYPES.tenf = {
  name: '십 배열판', rs: 90, col: true,
  /* 한 칸 = 모눈 1칸(20). 판 전체 = 가로 5칸 × 세로 2칸 */
  bb: it => { const { cw, ch } = cellWH(it); return box(100 * cw, 40 * ch); },
  draw(it) {
    let s = ''; const { cw, ch } = cellWH(it), w = 20 * cw, h = 20 * ch;
    for (let i = 0; i < 10; i++) {
      const x = -50 * cw + (i % 5) * w, y = -20 * ch + Math.floor(i / 5) * h;
      s += `<rect class="pc blank" data-act="c" data-i="${i}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
      if (it.on && it.on[i]) s += `<circle class="pc" pointer-events="none" cx="${x + w / 2}" cy="${y + h / 2}" r="${r1(7 * Math.min(cw, ch))}" fill="${esc(it.c || C.red)}"/>`;
    }
    return s;
  },
  act(it, a, i) { it.on[i] = !it.on[i]; return '바둑돌 놓기'; },
  ctl: it => `<b class="v">${it.on.filter(Boolean).length}개</b>` + B('clear', '모두 비우기') + B('fill', '모두 채우기') + cellCtl(it),
  cmd(it, c) { const cc = cellCmd(it, c); if (cc !== undefined) return cc || undefined; if (c === 'clear') it.on = it.on.map(() => false); else if (c === 'fill') it.on = it.on.map(() => true); else return; return '십 배열판 바꾸기'; }
};
TYPES.rod = {
  name: '색 막대', rs: 90,
  bb: it => { const { cw, ch } = cellWH(it); return box(clamp(N(it.n), 1, 10) * 20 * cw, 20 * ch); },
  draw(it) {
    const { cw, ch } = cellWH(it), u = 20 * cw, h = 20 * ch, n = clamp(N(it.n) | 0, 1, 10), w = n * u, k = ROD[n - 1]; let s = '';
    if (k === 'rainbow') for (let i = 0; i < n; i++) s += `<rect class="pc" x="${-w / 2 + i * u}" y="${-h / 2}" width="${u}" height="${h}" fill="${ROD7[i]}"/>`;
    else if (k === 'ten') { for (let i = 0; i < n; i++) s += `<rect x="${-w / 2 + i * u}" y="${-h / 2}" width="${u}" height="${h}" fill="#ffffff" stroke="#e8312f" stroke-width="1.6"/>`; s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#e8312f" stroke-width="2.6"/>`; }
    else { s = `<rect class="pc" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${k}"/>`; for (let i = 1; i < n; i++) s += `<line class="ln" x1="${-w / 2 + i * u}" x2="${-w / 2 + i * u}" y1="${-h / 2}" y2="${h / 2}"/>`; }
    if (it.lab) s += `<text class="plbl" y="0" dominant-baseline="central" text-anchor="middle" style="font-size:${r1(13 * Math.min(cw, ch))}px${n === 6 ? ';fill:#fff' : ''}">${n}</text>`;
    return s;
  },
  ctl: it => stepper('길이', it.n, 'n-', 'n+') + tog('lab', '숫자 표시', it.lab) + cellCtl(it),
  /* 길이를 바꿀 때 왼쪽 끝은 그대로 두고 오른쪽으로 한 칸씩 늘리거나 줄인다 */
  cmd(it, c) {
    const d = c === 'n+' && it.n < 10 ? 1 : c === 'n-' && it.n > 1 ? -1 : 0;
    if (d) { const a = rad(N(it.r)), f = it.f ? -1 : 1, hw = 10 * cellWH(it).cw; it.n += d; it.x += Math.cos(a) * hw * d * f; it.y += Math.sin(a) * hw * d * f; return '색 막대 바꾸기'; }
    const cc = cellCmd(it, c); if (cc !== undefined) return cc || undefined;
    if (c === 'lab') { it.lab = !it.lab; return '색 막대 바꾸기'; }
  }
};
TYPES.pc = {
  name: '도형 조각', flip: true, col: true,
  bb: it => it.cells ? (i => box(i.w, i.h))(cellsInfo(it.cells)) : ptsBB(it.pts || []),
  draw(it) {
    const col = esc(it.c || C.blue);
    if (it.cells) { const b = cellsInfo(it.cells); return it.cells.map(c => `<rect class="pc" x="${(N(c[0]) - b.mx) * 30}" y="${(N(c[1]) - b.my) * 30}" width="30" height="30" fill="${col}"/>`).join(''); }
    return `<polygon class="pc" points="${ptStr(it.pts || [])}" fill="${col}"/>`;
  }
};
TYPES.geo = {
  name: '도형판', rot: false,
  /* 판 크기 = 못 개수와 같은 모눈 칸 수 (5×5 도형판 = 모눈 5×5칸). 못은 각 칸의 가운데, 못 사이 = 모눈 1칸 */
  bb: it => { const s = clamp(N(it.n), 3, 11) * 20; return box(s, s); },
  xy(it, i) { const n = clamp(N(it.n), 3, 11), o = -(n - 1) * 10; return [o + (i % n) * 20, o + Math.floor(i / n) * 20]; },
  draw(it) {
    const n = clamp(N(it.n) | 0, 3, 11), b = this.bb(it);
    let s = `<rect class="board" x="${b.x0}" y="${b.y0}" width="${b.x1 - b.x0}" height="${b.y1 - b.y0}" rx="4"/>`, top = '';
    for (const bd of it.bands || []) {
      const pts = (bd.p || []).filter(i => i >= 0 && i < n * n).map(i => this.xy(it, i)), col = esc(bd.c || C.red);
      if (!pts.length) continue;
      if (bd.closed) {
        s += `<polygon points="${ptStr(pts)}" fill="${col}" fill-opacity=".25" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`;
        if (it.lab) {
          let A = 0, cx = 0, cy = 0;
          pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; cx += p[0]; cy += p[1]; });
          top += `<text class="lbl" x="${r1(cx / pts.length)}" y="${r1(cy / pts.length) + 3}" text-anchor="middle" style="font-size:9px">넓이 ${r1(Math.abs(A) / 2 / 400)}</text>`;
        }
      } else {
        s += `<polyline points="${ptStr(pts)}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
        if (!bd.done) s += `<circle cx="${pts[0][0]}" cy="${pts[0][1]}" r="5" fill="none" stroke="${col}" stroke-width="1.6"/>`;
      }
    }
    for (let i = 0; i < n * n; i++) { const [x, y] = this.xy(it, i); s += `<circle class="peg" cx="${x}" cy="${y}" r="2.2"/>`; top += `<circle class="hit" data-act="g" data-i="${i}" cx="${x}" cy="${y}" r="9"/>`; }
    return s + top;
  },
  act(it, a, i) {
    const b = it.bands[it.bands.length - 1];
    if (!b || b.done) { it.bands.push({ c: BAND[it.bands.length % BAND.length], p: [i], done: false, closed: false }); return '고무줄 걸기'; }
    if (b.p.length >= 3 && i === b.p[0]) { b.closed = true; b.done = true; return '도형 완성'; }
    if (i === b.p[b.p.length - 1]) { if (b.p.length >= 2) b.done = true; else it.bands.pop(); return '고무줄 끝내기'; }
    b.p.push(i); return '고무줄 걸기';
  },
  ctl: it => B('n', `못 ${it.n}×${it.n}`, '못의 개수를 바꿉니다 (고무줄은 지워집니다)') + B('undo1', '마지막 고무줄 지우기') + B('clear', '고무줄 모두 지우기') + tog('lab', '넓이 표시', it.lab) + `<span class="hint">못을 차례로 누르고 처음 못을 다시 누르면 도형이 완성됩니다.</span>`,
  cmd(it, c) {
    if (c === 'n') { const L = [5, 7, 10]; it.n = L[(L.indexOf(N(it.n)) + 1) % L.length]; it.bands = []; }
    else if (c === 'undo1') it.bands.pop(); else if (c === 'clear') it.bands = []; else if (c === 'lab') it.lab = !it.lab; else return;
    return '도형판 바꾸기';
  }
};
/* 정다각형: 높이(모눈 칸)를 기준으로 그린다. 처음 높이는 모눈 4칸(80). 밑변이 가로로 놓이게 그린다 */
TYPES.rpoly = {
  name: '정다각형', rs: 15, col: true,
  unit(n) { const a0 = 90 + 180 / n; return Array.from({ length: n }, (_, i) => [Math.cos(rad(a0 + i * 360 / n)), Math.sin(rad(a0 + i * 360 / n))]); },
  geo(it) {
    const n = clamp(N(it.n) | 0, 3, 12), U = this.unit(n), ys = U.map(p => p[1]), xs = U.map(p => p[0]), h1 = Math.max(...ys) - Math.min(...ys);
    const H = clamp(N(it.h) || (N(it.R) ? N(it.R) * h1 : 80), 40, 400), R = H / h1, cy = (Math.max(...ys) + Math.min(...ys)) / 2, cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    return { n, H, W: (Math.max(...xs) - Math.min(...xs)) * R, P: U.map(p => [r1((p[0] - cx) * R), r1((p[1] - cy) * R)]) };
  },
  bb(it) { const g = this.geo(it); return box(g.W, g.H); },
  draw(it) { return `<polygon class="pc" points="${ptStr(this.geo(it).P)}" fill="${esc(it.c || C.violet)}"/>`; },
  ctl: it => stepper('변', clamp(N(it.n) | 0, 3, 12), 'n-', 'n+') + stepper('높이(칸)', r1(TYPES.rpoly.geo(it).H / 20), 's-', 's+'),
  cmd(it, c) {
    const g = this.geo(it); it.h = g.H; delete it.R;
    if (c === 'n-' && g.n > 3) it.n = g.n - 1; else if (c === 'n+' && g.n < 12) it.n = g.n + 1;
    else if (c === 's-') it.h = Math.max(40, g.H - 20); else if (c === 's+') it.h = Math.min(400, g.H + 20); else return;
    return '정다각형 바꾸기';
  }
};

TYPES.fpoly = {
  name: '다각형', rs: 15, col: true,
  bb: it => ptsBB(it.pts || []),
  draw(it, o) {
    const P = (it.pts || []).map(p => [N(p[0]), N(p[1])]), n = P.length;
    let s = `<polygon class="pc" points="${ptStr(P)}" fill="${esc(it.c || C.lime)}" fill-opacity=".85"/>`;
    if (n < 3) return s;
    const cx = P.reduce((a, p) => a + p[0], 0) / n, cy = P.reduce((a, p) => a + p[1], 0) / n;
    let area = 0; P.forEach((p, i) => { const q = P[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; });
    P.forEach((b, i) => {
      const a = P[(i + n - 1) % n], c = P[(i + 1) % n];
      if (it.ang) {
        const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]], l1 = Math.hypot(...v1) || 1, l2 = Math.hypot(...v2) || 1;
        let g = Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / l1 / l2, -1, 1)) * 180 / Math.PI;
        const cross = v2[0] * v1[1] - v2[1] * v1[0];
        if ((cross < 0) === (area > 0)) g = 360 - g;
        let bx = v1[0] / l1 + v2[0] / l2, by = v1[1] / l1 + v2[1] / l2; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl; if (g > 180) { bx = -bx; by = -by; }
        s += `<text class="plbl" x="${r1(b[0] + bx * 16)}" y="${r1(b[1] + by * 16 + 3)}" text-anchor="middle" style="font-size:8px">${Math.round(g)}°</text>`;
      }
      if (it.len) {
        const mx = (b[0] + c[0]) / 2, my = (b[1] + c[1]) / 2, d = Math.hypot(mx - cx, my - cy) || 1;
        s += `<text class="lbl" x="${r1(mx + (mx - cx) / d * 9)}" y="${r1(my + (my - cy) / d * 9 + 3)}" text-anchor="middle" style="font-size:9px">${r1(Math.hypot(c[0] - b[0], c[1] - b[1]) / 20)}</text>`;
      }
    });
    if (o && o.sel) P.forEach((p, i) => { s += `<circle class="hdl" data-drag="v" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="8"/>`; });
    return s;
  },
  ctl: it => B('addv', '꼭짓점 추가') + B('delv', '꼭짓점 빼기') + tog('ang', '각 크기', it.ang) + tog('len', '변 길이', it.len) + `<span class="hint">꼭짓점을 끌어 모양을 바꿉니다. 길이는 모눈 한 칸이 1입니다.</span>`,
  cmd(it, c) {
    const P = it.pts;
    if (c === 'addv' && P.length < 12) { let bi = 0, bl = -1; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > bl) { bl = l; bi = i; } }); const p = P[bi], q = P[(bi + 1) % P.length]; P.splice(bi + 1, 0, [Math.round((p[0] + q[0]) / 2), Math.round((p[1] + q[1]) / 2)]); }
    else if (c === 'delv' && P.length > 3) P.pop(); else if (c === 'ang') it.ang = !it.ang; else if (c === 'len') it.len = !it.len; else return;
    return '다각형 바꾸기';
  }
};
TYPES.sector = {
  name: '원과 부채꼴', rs: 15, col: true,
  bb: it => box(N(it.R) * 2, N(it.R) * 2),
  draw(it, o) {
    const R = N(it.R), a = clamp(N(it.a), 1, 360), col = esc(it.c || C.orange), ex = r1(R * Math.cos(rad(a))), ey = r1(-R * Math.sin(rad(a)));
    let s = a >= 360 ? `<circle class="pc" r="${R}" fill="${col}"/><line class="ln" x1="0" y1="0" x2="${R}" y2="0"/>` : `<path class="pc" fill="${col}" d="M0,0 L${R},0 A${R},${R} 0 ${a > 180 ? 1 : 0} 0 ${ex},${ey} Z"/>`;
    s += `<circle r="2.5" fill="#14222a"/>`;
    if (it.lab && a < 360) { const m = rad(a / 2); s += `<text class="plbl" x="${r1(Math.cos(m) * Math.min(42, R * .58))}" y="${r1(-Math.sin(m) * Math.min(42, R * .58) + 5)}" text-anchor="middle" style="font-size:${r1(clamp(R * .28, 9, 17))}px">${a}°</text>`; }
    if (o && o.sel) s += `<circle class="hdl" data-drag="ang" cx="${a >= 360 ? R : ex}" cy="${a >= 360 ? 0 : ey}" r="8"/>`;
    return s;
  },
  ctl: it => `<label for="f-a">중심각</label><input id="f-a" type="number" min="1" max="360" data-f="a" value="${N(it.a)}">` + stepper('크기', '', 's-', 's+') + tog('lab', '각 표시', it.lab) + B('full', '원으로') + `<span class="hint">둥근 손잡이를 끌어 중심각을 바꿉니다.</span>`,
  cmd(it, c) { if (c === 's-') it.R = Math.max(20, it.R - 10); else if (c === 's+') it.R = Math.min(200, it.R + 10); else if (c === 'lab') it.lab = !it.lab; else if (c === 'full') it.a = 360; else return; return '부채꼴 바꾸기'; }
};
/* 선분: 두 점을 차례로 눌러 그린다. 길이는 모눈 한 칸을 1로 표시 */
const fmtLen = v => String(Math.round(v * 100) / 100);
TYPES.seg = {
  name: '선분', rs: 15, col: true,
  bb: it => { const b = ptsBB(it.pts || []); return { x0: b.x0 - 8, y0: b.y0 - 8, x1: b.x1 + 8, y1: b.y1 + 8 }; },
  draw(it, o) {
    const P = (it.pts || []).slice(0, 2).map(p => [N(p[0]), N(p[1])]); if (P.length < 2) return '';
    const [a, b] = P, col = esc(it.c || '#17262b'), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let s = `<line class="hitl" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
    s += P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${col}"/>`).join('');
    if (it.lab && len > 0) {
      let nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len; if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
      const lx = r1((a[0] + b[0]) / 2 + nx * 16), ly = r1((a[1] + b[1]) / 2 + ny * 16);
      s += `<text class="lbl seglen" transform="translate(${lx},${ly}) rotate(${-N(it.r)})${it.f ? ' scale(-1,1)' : ''}" y="5" text-anchor="middle">${fmtLen(len / 20)}</text>`;
    }
    if (o && o.sel) P.forEach((p, i) => { s += `<circle class="hdl" data-drag="v" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="8"/>`; });
    return s;
  },
  ctl: it => tog('lab', '길이 표시', it.lab) + `<span class="hint">끝점을 끌어 길이와 방향을 바꿉니다. 길이는 모눈 한 칸이 1입니다.</span>`,
  cmd(it, c) { if (c === 'lab') { it.lab = !it.lab; return '길이 표시 바꾸기'; } }
};
let segStart = null, segCur = null;
/* 선분 끝점 맞춤: 다른 선분·다각형의 꼭짓점 → 격자 교차점 순서 */
function segSnap(w, skip) {
  let best = null, bd = 12 / V.k;
  for (const o of S.items) {
    if (o.id === skip || !(o.t === 'seg' || o.t === 'fpoly')) continue;
    for (const q of worldPts(o)) { const d = Math.hypot(q[0] - w.x, q[1] - w.y); if (d < bd) { bd = d; best = { x: q[0], y: q[1] }; } }
  }
  if (best) return best;
  return snapOn ? { x: Math.round(w.x / 20) * 20, y: Math.round(w.y / 20) * 20 } : { x: Math.round(w.x), y: Math.round(w.y) };
}
function addSegment(a, b) {
  if (Math.hypot(b.x - a.x, b.y - a.y) < 4) return false;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  S.items.push({ id: uid('i'), t: 'seg', x: mx, y: my, r: 0, c: '#17262b', lab: true, pts: [[a.x - mx, a.y - my], [b.x - mx, b.y - my]] });
  commit('선분 그리기', { keepCtx: true }); return true;
}
/* 글상자: 캔버스 위에서 바로 글을 쓰는 텍스트 상자. 여러 줄 가능 */
let textEditId = null;
const textW = (t, fs) => [...t].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 1 : .58), 0) * fs;
TYPES.text = {
  name: '글상자', rs: 15,
  lines: it => String(it.txt ?? '').split('\n'),
  bb(it) { const fs = N(it.fs) || 22, L = this.lines(it); return box(Math.max(it.bd ? 120 : 40, Math.max(...L.map(l => textW(l, fs))) + 26), L.length * fs * 1.35 + 16); },
  draw(it) {
    const b = this.bb(it), fs = N(it.fs) || 22, L = this.lines(it), left = !!it.bd, x = left ? b.x0 + 13 : 0;
    let s = it.bd ? `<rect class="tbox" x="${r1(b.x0)}" y="${r1(b.y0)}" width="${r1(b.x1 - b.x0)}" height="${r1(b.y1 - b.y0)}" rx="6"/>` : `<rect class="hit" x="${r1(b.x0)}" y="${r1(b.y0)}" width="${r1(b.x1 - b.x0)}" height="${r1(b.y1 - b.y0)}"/>`;
    if (it.id === textEditId) return s;
    const y0 = r1(b.y0 + 8 + fs * 1.0);
    s += `<text class="lbl" font-size="${fs}" text-anchor="${left ? 'start' : 'middle'}" xml:space="preserve">${L.map((l, k) => `<tspan x="${r1(x)}" y="${r1(y0 + k * fs * 1.35)}">${esc(l) || ' '}</tspan>`).join('')}</text>`;
    return s;
  },
  ctl: it => B('edit', '글 고치기', '글상자를 두 번 눌러도 고칠 수 있습니다') + stepper('글자 크기', N(it.fs) || 22, 's-', 's+') + tog('bd', '테두리', it.bd) + `<span class="hint">글상자를 두 번 누르면 바로 글을 쓸 수 있습니다. Enter는 줄 바꿈, 바깥을 누르거나 Esc를 누르면 끝납니다.</span>`,
  cmd(it, c) {
    if (c === 'edit') { setTimeout(() => openTextEditor(it.id), 0); return; }
    if (c === 's-') it.fs = Math.max(12, (N(it.fs) || 22) - 2); else if (c === 's+') it.fs = Math.min(60, (N(it.fs) || 22) + 2); else if (c === 'bd') it.bd = !it.bd; else return; return '글상자 바꾸기';
  }
};

/* ---------- palette definitions ---------- */
function tangram(only) {
  /* 칠교판 한 벌 = 모눈 6×6칸 정사각형(120×120): 한 단위 u = 30 */
  const u = 30, P = [
    ['큰 삼각형', C.red, [[0, 0], [4, 0], [2, 2]]], ['큰 삼각형', C.blue, [[0, 0], [0, 4], [2, 2]]], ['중간 삼각형', C.green, [[4, 2], [4, 4], [2, 4]]],
    ['작은 삼각형', C.amber, [[4, 0], [4, 2], [3, 1]]], ['작은 삼각형', C.violet, [[2, 2], [3, 3], [1, 3]]], ['정사각형', C.orange, [[2, 2], [3, 1], [4, 2], [3, 3]]], ['평행사변형', C.teal, [[0, 4], [1, 3], [3, 3], [2, 4]]]];
  const out = P.map(([nm, c, pts]) => { const a = pts.map(p => [p[0] * u, p[1] * u]), b = ptsBB(a), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; return { nm, t: 'pc', c, rs: 45, pts: a.map(p => [p[0] - cx, p[1] - cy]), dx: cx - 2 * u, dy: cy - 2 * u }; });
  if (only == null) return out.map(({ nm, ...r }) => r);
  const { nm, dx, dy, ...r } = out[only]; return [r];
}
const H = 43.3;
/* 패턴블록: 한 변 = 모눈 2칸(40). 정사각형 기준으로 다른 블록도 같은 변 길이 */
const PATTERN = [
  ['정육각형', C.amber, regPts(6, 50).map(p => [p[1], p[0]])], ['사다리꼴', C.red, [[-50, H / 2], [50, H / 2], [25, -H / 2], [-25, -H / 2]]],
  ['마름모', C.blue, [[-37.5, H / 2], [12.5, H / 2], [37.5, -H / 2], [-12.5, -H / 2]]], ['정삼각형', C.green, [[0, -H / 2], [25, H / 2], [-25, H / 2]]],
  ['정사각형', C.orange, [[-25, -25], [25, -25], [25, 25], [-25, 25]]], ['가는 마름모', C.tan, [[-46.65, 12.5], [3.35, 12.5], [46.65, -12.5], [-3.35, -12.5]]]].map(([l, c, pts]) => [l, c, pts.map(([x, y]) => [r1(x * .8), r1(y * .8)])]);
const PENT = { F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], I: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], L: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], N: [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]], P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], T: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], U: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], V: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], W: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]], X: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]], Z: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]] };
const pent = (k, i) => ({ t: 'pc', c: SWATCH[i % SWATCH.length], rs: 90, cells: PENT[k] });
const PAL = [
  { cat: '수·연산', tools: [
    { k: 'b10', name: '수 모형', vars: [['낱개 1', () => [{ t: 'b10', v: 1 }]], ['십 막대 10', () => [{ t: 'b10', v: 10 }]], ['백 판 100', () => [{ t: 'b10', v: 100 }]]] },
    { k: 'b3d', sub: 'b10', name: '입체 수 모형', vars: [['천 1000', () => [{ t: 'b3d', v: 1000 }]], ['백 100', () => [{ t: 'b3d', v: 100 }]], ['십 10', () => [{ t: 'b3d', v: 10 }]], ['일 1', () => [{ t: 'b3d', v: 1 }]], ['자릿수 판', () => [{ t: 'pvmat', cols: 4 }]]] },
    { k: 'bead', name: '수 구슬', vars: [1, 2, 5, 10].map(n => [`${n * 10}개`, () => Array.from({ length: n }, (_, k) => ({ t: 'bead', lab: false, dy: (k - (n - 1) / 2) * BPITCH }))]) },
    { k: 'frac', name: '분수 모형', vars: [['직사각형', () => [{ t: 'frac', shape: 'rect', rows: 2, cols: 2, on: [true, false, false, false], lab: true }]], ['원', () => [{ t: 'frac', shape: 'circle', n: 4, on: [true, false, false, false], lab: true }]], ['정다각형', () => [{ t: 'frac', shape: 'poly', n: 6, on: [true, false, false, false, false, false], lab: true }]], ['피자', () => [{ t: 'frac', shape: 'circle', skin: 'pizza', n: 8, on: [true, false, false, false, false, false, false, false], lab: true }]], ['비스킷', () => [{ t: 'frac', shape: 'rect', skin: 'biscuit', rows: 2, cols: 2, cw: 3, ch: 3, on: [true, false, false, false], lab: true }]], ['김밥', () => [{ t: 'frac', shape: 'rect', skin: 'gimbap', rows: 1, cols: 8, cw: 1, ch: 2, on: [true, false, false, false, false, false, false, false], lab: true }]]] },
    { k: 'nline', name: '수직선', direct: true, vars: [['수직선', () => [{ t: 'nline', S: '-5', E: '5', big: '1', small: '1/2', bigOn: true, smallOn: false, pts: [] }]]] },
    { k: 'alg', name: '대수 막대', vars: [['x²', 'x2', 0], ['x', 'x', 0], ['1', '1', 0], ['−x²', 'x2', 1], ['−x', 'x', 1], ['−1', '1', 1]].map(([l, k, n]) => [l, () => [{ t: 'alg', k, neg: !!n }]]) },
    { k: 'scale', name: '접시저울', vars: [['저울', () => [{ t: 'scale', L: 3, R: 3 }]]] },
    { k: 'cnt', name: '수 세기 모형', vars: [] },
    { k: 'canim', sub: 'cnt', name: '동물', vars: CNT.animal.map(([e, l]) => [e, () => [{ t: 'cnt', e, nm: l }], l]) },
    { k: 'cfruit', sub: 'cnt', name: '과일', vars: CNT.fruit.map(([e, l]) => [e, () => [{ t: 'cnt', e, nm: l }], l]) },
    { k: 'cshape', sub: 'cnt', name: '도형', vars: CNT.shape.map(([k, l, c]) => [l, () => [{ t: 'cnt', k, c }]]) },
    { k: 'card', name: '수 카드', vars: [...'0123456789+−×÷='].map(ch => [ch, () => [{ t: 'card', txt: ch }]]) },
    { k: 'cdot', sub: 'card', name: '도트', vars: [...Array.from({ length: 11 }, (_, v) => [String(v), () => [{ t: 'card', kind: 'dot', v, cw: 2, ch: 2 }]]), ['모두 꺼내기', () => Array.from({ length: 11 }, (_, v) => ({ t: 'card', kind: 'dot', v, cw: 2, ch: 2, dx: (v % 6) * 60, dy: Math.floor(v / 6) * 60 }))]] },
    { k: 'crom', sub: 'card', name: '로마자', vars: [...Array.from({ length: 10 }, (_, q) => [ROMAN[q + 1], () => [{ t: 'card', kind: 'roman', v: q + 1, cw: 2, ch: 2 }]]), ['모두 꺼내기', () => Array.from({ length: 10 }, (_, q) => ({ t: 'card', kind: 'roman', v: q + 1, cw: 2, ch: 2, dx: (q % 5) * 60, dy: Math.floor(q / 5) * 60 }))]] },
    { k: 'chan', sub: 'card', name: '한자', vars: [...Array.from({ length: 11 }, (_, v) => [HANJA[v], () => [{ t: 'card', kind: 'hanja', v, cw: 2, ch: 2 }]]), ['모두 꺼내기', () => Array.from({ length: 11 }, (_, v) => ({ t: 'card', kind: 'hanja', v, cw: 2, ch: 2, dx: (v % 6) * 60, dy: Math.floor(v / 6) * 60 }))]] },
    { k: 'tenf', name: '십 배열판', vars: [['빈 판', () => [{ t: 'tenf', on: Array(10).fill(false) }]], ['5개 채움', () => [{ t: 'tenf', on: Array(10).fill(false).map((_, i) => i < 5) }]]] },
    { k: 'rod', name: '색 막대', vars: Array.from({ length: 10 }, (_, i) => [String(i + 1), () => [{ t: 'rod', n: i + 1, lab: true }]]) }] },
  { cat: '도형', tools: [
    { k: 'tan', name: '칠교판', vars: [['한 벌', () => tangram()], ['큰 삼각형', () => tangram(0)], ['중간 삼각형', () => tangram(2)], ['작은 삼각형', () => tangram(3)], ['정사각형', () => tangram(5)], ['평행사변형', () => tangram(6)]] },
    { k: 'pat', name: '패턴블록', vars: PATTERN.map(([l, c, pts]) => [l, () => [{ t: 'pc', c, rs: 15, pts: clone(pts) }]]) },
    { k: 'pent', name: '펜토미노', vars: [['한 벌', () => Object.keys(PENT).map((k, i) => ({ ...pent(k, i), dx: (i % 4 - 1.5) * 130, dy: (Math.floor(i / 4) - 1) * 140 }))], ...Object.keys(PENT).map((k, i) => [k, () => [pent(k, i)]])] },
    { k: 'geo', name: '도형판', vars: [5, 7, 10].map(n => [`${n}×${n}`, () => [{ t: 'geo', n, bands: [], lab: true }]]) },
    { k: 'rpoly', name: '정다각형', vars: [[3, '정삼각형'], [4, '정사각형'], [5, '정오각형'], [6, '정육각형'], [8, '정팔각형']].map(([n, l]) => [l, () => [{ t: 'rpoly', n, h: 80, c: C.violet }]]) },
    { k: 'fpoly', name: '다각형', vars: [['삼각형', [[0, -40], [40, 40], [-40, 40]]], ['사각형', [[-40, -40], [40, -40], [60, 40], [-20, 40]]], ['오각형', [[0, -40], [40, -10], [20, 40], [-20, 40], [-40, -10]]]].map(([l, pts]) => [l, () => [{ t: 'fpoly', pts: clone(pts), c: C.lime, ang: true }]]) },
    { k: 'sector', name: '원과 부채꼴', vars: [['원', 360], ['반원', 180], ['부채꼴 90°', 90], ['부채꼴 60°', 60]].map(([l, a]) => [l, () => [{ t: 'sector', R: 40, a, c: C.orange, lab: true }]]) }] },
  { cat: '기타', tools: [{ k: 'text', name: '글상자', vars: [['글상자', () => [{ t: 'text', txt: '', fs: 22, bd: true }]], ['테두리 없는 글', () => [{ t: 'text', txt: '', fs: 22, bd: false }]]] }] }
];
function realize(protos, x, y) { return protos.map(p => { const { dx = 0, dy = 0, ...r } = p; return { id: uid('i'), x: x + dx, y: y + dy, r: 0, ...clone(r) }; }); }

/* ---------- examples ---------- */
function examples() {
  const v = (k, i) => PAL.flatMap(c => c.tools).find(t => t.k === k).vars[i][1]();
  const one = (p, x, y, extra) => ({ ...realize(p, x, y)[0], ...extra });
  const txt = (t, x, y) => one([{ t: 'text', txt: t, fs: 22 }], x, y);
  return [
    { id: 'ex-frac', ex: true, title: '분수 막대로 크기 비교하기', grade: '초3', unit: '분수', bg: 'grid', strokes: [], items: [txt('1/2 과 2/4 는 크기가 같을까요?', 0, -150), one(v('frac', 0), 0, -70, { rows: 1, cols: 2, on: [true, false] }), one(v('frac', 0), 0, 50, { rows: 1, cols: 4, on: [true, true, false, false] })] },
    { id: 'ex-b10', ex: true, title: '수 모형으로 234 만들기', grade: '초2', unit: '세 자리 수', bg: 'grid', strokes: [], items: [txt('수 모형으로 234를 나타내 보세요', 0, -150), one(v('b10', 2), -220, 0), one(v('b10', 2), 0, 0), ...[0, 1, 2].map(i => one(v('b10', 1), 140 + i * 30, 0)), ...[0, 1, 2, 3].map(i => one(v('b10', 0), 260, -90 + i * 30))] },
    { id: 'ex-tan', ex: true, title: '칠교판 일곱 조각', grade: '초2', unit: '여러 가지 도형', bg: 'dots', strokes: [], items: [txt('일곱 조각으로 집 모양을 만들어 보세요', 0, -170), ...realize(tangram(), 0, 0)] },
    { id: 'ex-alg', ex: true, title: 'x² + 3x + 2 를 직사각형으로', grade: '중3', unit: '인수분해', bg: 'grid', strokes: [], items: [txt('가로와 세로의 길이는 각각 얼마일까요?', 30, -110), one(v('alg', 0), 0, 0), one(v('alg', 1), 65, 0, { r: 90 }), one(v('alg', 1), 95, 0, { r: 90 }), one(v('alg', 1), 0, 65), one(v('alg', 2), 65, 65), one(v('alg', 2), 95, 65)] },
    { id: 'ex-geo', ex: true, title: '도형판에서 삼각형의 넓이', grade: '초5', unit: '다각형의 넓이', bg: 'none', strokes: [], items: [txt('넓이가 8인 다른 삼각형을 만들어 보세요', 0, -150), one(v('geo', 0), 0, 0, { bands: [{ c: C.red, p: [20, 24, 0], done: true, closed: true }] })] },
    { id: 'ex-scale', ex: true, title: '저울로 수의 크기 비교', grade: '초1', unit: '수의 크기 비교', bg: 'grid', strokes: [], items: [txt('양쪽이 같아지려면 몇을 더 올려야 할까요?', 0, -170), one(v('scale', 0), 0, 0, { L: 7, R: 4 })] }
  ];
}

/* ---------- scene rendering ---------- */
function itemSVG(it, o) {
  const T = TYPES[it.t]; if (!T) return '';
  const sel = o.sel && o.sel.has(it.id), single = sel && o.sel.size === 1;
  let s = `<g data-id="${esc(it.id)}" transform="translate(${N(it.x)},${N(it.y)}) rotate(${N(it.r)})${it.f ? ' scale(-1,1)' : ''}">` + T.draw(it, { sel: single });
  if (sel) {
    const b = T.bb(it); s += `<rect class="selbox" x="${b.x0 - 6}" y="${b.y0 - 6}" width="${b.x1 - b.x0 + 12}" height="${b.y1 - b.y0 + 12}" rx="5"/>`;
    if (single) {
      /* 위쪽 가운데: 회전 손잡이(왼쪽)와 이동 손잡이(오른쪽). 크기 손잡이와 같은 둥근 어두운 단추 */
      const cx = (b.x0 + b.x1) / 2, cy = b.y0 - 24, rot = T.rot !== false && T.rotHandle !== false, f = it.f ? ' scale(-1,1)' : '';
      if (rot) s += `<g class="fszh rh" data-drag="rot" transform="translate(${r1(cx - 13)},${r1(cy)})${f} scale(.75)"><title>돌리기</title><circle r="12"/><path d="M0.4,-5.6 A5.6,5.6 0 1 1 -5.1,-2.3" style="stroke-width:2.7"/><polygon points="-3.4,-5.6 1.1,-9 1.1,-2.2" style="fill:#fff;stroke:#fff;stroke-width:.8;stroke-linejoin:round"/></g>`;
      s += `<g class="fszh mh" data-drag="mv" transform="translate(${r1(rot ? cx + 13 : cx)},${r1(cy)}) scale(.75)"><title>옮기기</title><circle r="12"/><g transform="rotate(0)"><path d="M0,-2.6 L0,-4.4" style="stroke-width:2.3;stroke-linecap:round"/><polygon points="0,-8.2 -2.9,-4.4 2.9,-4.4" style="fill:#fff;stroke:#fff;stroke-width:.9;stroke-linejoin:round"/></g><g transform="rotate(90)"><path d="M0,-2.6 L0,-4.4" style="stroke-width:2.3;stroke-linecap:round"/><polygon points="0,-8.2 -2.9,-4.4 2.9,-4.4" style="fill:#fff;stroke:#fff;stroke-width:.9;stroke-linejoin:round"/></g><g transform="rotate(180)"><path d="M0,-2.6 L0,-4.4" style="stroke-width:2.3;stroke-linecap:round"/><polygon points="0,-8.2 -2.9,-4.4 2.9,-4.4" style="fill:#fff;stroke:#fff;stroke-width:.9;stroke-linejoin:round"/></g><g transform="rotate(270)"><path d="M0,-2.6 L0,-4.4" style="stroke-width:2.3;stroke-linecap:round"/><polygon points="0,-8.2 -2.9,-4.4 2.9,-4.4" style="fill:#fff;stroke:#fff;stroke-width:.9;stroke-linejoin:round"/></g></g>`;
    }
  }
  return s + '</g>';
}
const strokesSVG = st => (st || []).map((k, i) => `<polyline class="stk" data-sk="${i}" points="${ptStr(k.pts || [])}" stroke="${esc(k.c || '#17262b')}" stroke-width="${N(k.w) || 3}"/>`).join('');
function wbox(it) {
  const T = TYPES[it.t]; if (!T) return { x0: 0, y0: 0, x1: 0, y1: 0 };
  const b = T.bb(it), c = Math.cos(rad(N(it.r))), s = Math.sin(rad(N(it.r))), f = it.f ? -1 : 1;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [px, py] of [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]]) { const lx = px * f, x = N(it.x) + lx * c - py * s, y = N(it.y) + lx * s + py * c; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}
function sceneBounds(scs, pad = 30) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const sc of [].concat(scs)) {
    for (const it of sc.items || []) { const b = wbox(it); x0 = Math.min(x0, b.x0); y0 = Math.min(y0, b.y0); x1 = Math.max(x1, b.x1); y1 = Math.max(y1, b.y1); }
    for (const k of sc.strokes || []) for (const p of k.pts || []) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  }
  if (x0 > x1) return { x0: -200, y0: -150, x1: 200, y1: 150 };
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}
function sceneView(sc, b) {
  b = b || sceneBounds(sc);
  return `<svg viewBox="${r1(b.x0)} ${r1(b.y0)} ${r1(b.x1 - b.x0)} ${r1(b.y1 - b.y0)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${(sc.items || []).map(i => itemSVG(i, {})).join('')}${stackLabels(sc.items || [])}${strokesSVG(sc.strokes)}</svg>`;
}
/* shared data is untrusted: strip markup characters from everything except free text */
function san(o, key) {
  if (Array.isArray(o)) return o.map(v => san(v));
  if (o && typeof o === 'object') { const r = {}; for (const k of Object.keys(o)) if (/^[\w-]{1,40}$/.test(k)) r[k] = san(o[k], k); return r; }
  if (typeof o === 'string' && ['S', 'E', 'big', 'small'].includes(key)) return o.replace(/[^0-9./\- ]/g, '').slice(0, 30);
  if (typeof o === 'string') return key === 'txt' || key === 'title' || key === 'prompt' || key === 'unit' || key === 'grade' || key === 'a' ? o.slice(0, key === 'txt' ? 600 : 200) : o.replace(/[^\w#,.()%\- ]/g, '').slice(0, 4000);
  return o;
}
const cleanScene = sc => { const s = san(sc || {}); return { items: Array.isArray(s.items) ? s.items.filter(i => i && TYPES[i.t] && typeof i.id === 'string') : [], strokes: Array.isArray(s.strokes) ? s.strokes : [], bg: ['grid', 'dots', 'none'].includes(s.bg) ? s.bg : 'grid' }; };

/* ---------- storage ---------- */
const withTimeout = (p, ms = 10000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
const Store = {
  db: null, user: null, uid: 'me', admin: true, shared: false, mem: {},
  async init() {
    try {
      if (window.claude && typeof window.claude.use === 'function') {
        const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
        if (db) {
          this.db = db; this.user = user; this.shared = true;
          if (user) { try { this.uid = (await user.id()) || 'me'; this.admin = !!(await user.canEdit()); } catch (e) { /* keep defaults */ } }
        }
      }
    } catch (e) { /* local mode */ }
  },
  lsRead(c) { try { const v = localStorage.getItem('gci:' + c); if (v) return JSON.parse(v); } catch (e) { /* fall through */ } return this.mem[c] || {}; },
  lsWrite(c, o) { this.mem[c] = o; try { localStorage.setItem('gci:' + c, JSON.stringify(o)); } catch (e) { /* memory only */ } },
  async list(c) {
    if (this.db) { const q = await withTimeout(this.db.collection(c).get()); return q.docs.map(d => ({ ...clone(d.data() || {}), id: d.id })); }
    const o = this.lsRead(c); return Object.keys(o).map(id => ({ ...o[id], id }));
  },
  async get(c, id) {
    if (this.db) { const d = await withTimeout(this.db.collection(c).doc(id).get()); return d.exists ? { ...clone(d.data()), id } : null; }
    const o = this.lsRead(c); return o[id] ? { ...o[id], id } : null;
  },
  async set(c, id, data) {
    if (this.db) { await withTimeout(this.db.collection(c).doc(id).set(data)); return; }
    const o = this.lsRead(c); o[id] = data; this.lsWrite(c, o);
  },
  async del(c, id) {
    if (this.db) { await withTimeout(this.db.collection(c).doc(id).delete()); return; }
    const o = this.lsRead(c); delete o[id]; this.lsWrite(c, o);
  }
};
const saveErr = e => toast(e && e.code === 'quota_exceeded' ? '저장 공간이 가득 찼습니다. 쓰지 않는 자료를 지운 뒤 다시 저장해 주세요.' : e && e.code === 'invalid_argument' ? '저장할 권한이 없거나 자료가 너무 큽니다.' : '저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.');

/* ---------- editor state ---------- */
let S = { items: [], strokes: [], bg: 'grid' };
let E = { title: '', libId: null, grade: '', unit: '' };
/* 배율 100%일 때 실제로는 2.1배로 그린다 (모눈 한 칸과 모든 교구가 함께 1.4배, 교구:모눈 비율은 그대로). 화면의 % 표시는 이 값을 100%로 본다. */
const ZBASE = 2.1;
let sel = [], tool = 'select', V = { x: 0, y: 0, k: ZBASE }, snapOn = true, pen = { c: '#17262b', w: 3 };
let hist = [], hi = 0, D = null, raf = 0, spaceDown = false, needFit = true;
let play = null, P = null, editStash = null;
const stage = $('#stage'), world = $('#world'), sceneG = $('#scene'), ovG = $('#ov');
const PT = new Map();
const snapState = () => JSON.stringify({ items: S.items, strokes: S.strokes, bg: S.bg });
const selItems = () => S.items.filter(i => sel.includes(i.id));
const byId = id => S.items.find(i => i.id === id);

/* 여러 개를 함께 골랐을 때: 고른 것 전체의 위쪽 가운데에 이동 손잡이 */
function groupHandle() {
  if (tool !== 'select' || sel.length < 2) return '';
  const bs = sel.map(byId).filter(Boolean).map(wbox); if (bs.length < 2) return '';
  const x0 = Math.min(...bs.map(b => b.x0)), x1 = Math.max(...bs.map(b => b.x1)), y0 = Math.min(...bs.map(b => b.y0));
  return `<g class="fszh mh" data-drag="gmv" transform="translate(${r1((x0 + x1) / 2)},${r1(y0 - 24)}) scale(.75)"><title>함께 옮기기</title><circle r="12"/>${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><path d="M0,-2.6 L0,-4.4" style="stroke-width:2.3;stroke-linecap:round"/><polygon points="0,-8.2 -2.9,-4.4 2.9,-4.4" style="fill:#fff;stroke:#fff;stroke-width:.9;stroke-linejoin:round"/></g>`).join('')}</g>`;
}
function render() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }
function draw() {
  const o = { sel: new Set(sel) };
  sceneG.innerHTML = S.items.map(i => itemSVG(i, o)).join('') + stackLabels(S.items) + strokesSVG(S.strokes) + groupHandle();
  if (tool === 'seg' && segStart) { const a = segStart, b = segCur || segStart, L = Math.hypot(b.x - a.x, b.y - a.y); ovG.innerHTML = `<line class="segpv" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/><circle class="segdot" cx="${a.x}" cy="${a.y}" r="5"/><circle class="segdot" cx="${b.x}" cy="${b.y}" r="5"/>` + (L > 0 ? `<text class="lbl" x="${r1((a.x + b.x) / 2)}" y="${r1((a.y + b.y) / 2 - 14)}" text-anchor="middle">${fmtLen(L / 20)}</text>` : ''); }
  else ovG.innerHTML = D && D.kind === 'marq' ? `<rect class="marq" x="${Math.min(D.start.x, D.cur.x)}" y="${Math.min(D.start.y, D.cur.y)}" width="${Math.abs(D.cur.x - D.start.x)}" height="${Math.abs(D.cur.y - D.start.y)}"/>` : '';
  stage.setAttribute('class', `t-${spaceDown ? 'pan' : tool} bg-${S.bg}`);
  const parts = [], b10 = S.items.filter(i => i.t === 'b10').reduce((a, i) => a + N(i.v), 0) + S.items.filter(i => i.t === 'b3d').reduce((a, i) => a + b3v(i), 0), rods = S.items.filter(i => i.t === 'rod').reduce((a, i) => a + N(i.n), 0);
  if (b10) parts.push(`수 모형 합계 ${b10}`);
  const nc = S.items.filter(i => i.t === 'cnt').length; if (nc) parts.push(`수 세기 ${nc}개`);
  if (rods) parts.push(`색 막대 합계 ${rods}`);
  const beads = S.items.filter(i => i.t === 'bead' && sel.includes(i.id)); if (beads.length) parts.push(`수 구슬 합계 ${beads.reduce((a, i) => a + TYPES.bead.total(i), 0)}`);
  const al = S.items.filter(i => i.t === 'alg');
  if (al.length) {
    const co = { x2: 0, x: 0, 1: 0 }; al.forEach(i => { co[i.k] += i.neg ? -1 : 1; });
    const terms = [['x2', 'x²'], ['x', 'x'], ['1', '']].filter(([k]) => co[k]).map(([k, s], j) => { const c = co[k], a = Math.abs(c); return (c < 0 ? (j ? ' − ' : '−') : (j ? ' + ' : '')) + (s ? (a === 1 ? '' : a) + s : a); });
    parts.push('대수 막대 ' + (terms.join('') || '0'));
  }
  const sb = $('#sumBox'); sb.hidden = !parts.length; sb.textContent = parts.join('  ·  ');
  if (typeof placeNlBoxes === 'function') try { placeNlBoxes(); } catch (e) { /* not ready yet */ }
}
function applyView() { placeTextEditor(); try { placeNlBoxes(); } catch (e) { /* not ready yet */ } world.setAttribute('transform', `translate(${r1(V.x)},${r1(V.y)}) scale(${V.k})`); const zl = $('#zLabel'); if (document.activeElement !== zl) zl.value = Math.round(V.k / ZBASE * 100) + '%'; }
/* 기본 배율은 100%: 처음 열 때와 캔버스를 불러올 때는 배율 100%로 가운데에 맞춘다. '화면 맞춤' 단추만 배율을 바꾼다. */
function fitView(fit) {
  const r = stage.getBoundingClientRect(); if (!r.width) { needFit = true; return; } needFit = false;
  const b = sceneBounds(S, 50), k = fit === true ? clamp(Math.min(r.width / (b.x1 - b.x0), r.height / (b.y1 - b.y0)), .25 * ZBASE, 1.25 * ZBASE) : ZBASE;
  V = { k, x: r.width / 2 - k * (b.x0 + b.x1) / 2, y: r.height / 2 - k * (b.y0 + b.y1) / 2 }; applyView();
}
function zoomAt(cx, cy, f) { const k = clamp(V.k * f, .25 * ZBASE, 3 * ZBASE); V.x = cx - (cx - V.x) * k / V.k; V.y = cy - (cy - V.y) * k / V.k; V.k = k; applyView(); }
const toWorld = e => { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left - V.x) / V.k, y: (e.clientY - r.top - V.y) / V.k }; };
function toLocal(it, w) { const dx = w.x - it.x, dy = w.y - it.y, a = rad(N(it.r)), c = Math.cos(a), s = Math.sin(a); let lx = dx * c + dy * s; const ly = -dx * s + dy * c; if (it.f) lx = -lx; return { x: lx, y: ly }; }
function worldPts(it) { const a = rad(N(it.r)), c = Math.cos(a), s = Math.sin(a), f = it.f ? -1 : 1; return (it.pts || []).map(p => [it.x + p[0] * f * c - p[1] * s, it.y + p[0] * f * s + p[1] * c]); }
function snapItem(it) {
  if (snapOn && it.t === 'nline' && norm(N(it.r)) % 180 === 0) { const L = TYPES.nline.geo(it).L, xs = it.x + (norm(N(it.r)) === 180 ? L / 2 : -L / 2); it.x += Math.round(xs / 20) * 20 - xs; it.y = Math.round(it.y / 20) * 20; return; }
  if (snapOn && it.t === 'seg') { const p = worldPts(it)[0]; if (p) { it.x += Math.round(p[0] / 20) * 20 - p[0]; it.y += Math.round(p[1] / 20) * 20 - p[1]; } return; }
  if (!snapOn || norm(N(it.r)) % 90 !== 0 || ((it.t === 'pc' && it.pts) || it.t === 'fpoly' || it.t === 'seg')) return;
  const g = ['bead', 'geo', 'frac', 'card', 'tenf', 'b10', 'cnt', 'cframe'].includes(it.t) || (it.t === 'sector' && N(it.R) % 20 === 0) ? 20 : 10, b = wbox(it); it.x += Math.round(b.x0 / g) * g - b.x0; it.y += Math.round(b.y0 / g) * g - b.y0;
}
/* 여러 개를 함께 옮길 때: 첫 교구의 테두리를 격자에 맞추고 나머지는 같은 만큼 옮긴다 */
function snapGroup(its) {
  if (!snapOn) return; const f = its.find(i => i.t === 'bead') || its.find(i => norm(N(i.r)) % 90 === 0 && !(i.pts));
  if (!f) { const tans = its.filter(isTan), d = tans.length && gridVertexDelta(tans); if (d) its.forEach(i => { i.x += d[0]; i.y += d[1]; }); return; }
  const g = f.t === 'bead' || f.t === 'geo' ? 20 : 10, b = wbox(f), ax = Math.round(b.x0 / g) * g - b.x0, ay = Math.round(b.y0 / g) * g - b.y0;
  its.forEach(i => { i.x += ax; i.y += ay; });
}
function vertexSnap(it) {
  if (it.t !== 'pc' || !it.pts) return;
  let best = null, bd = 14 / V.k; const mine = worldPts(it);
  for (const o of S.items) { if (o.id === it.id || o.t !== 'pc' || !o.pts) continue; for (const q of worldPts(o)) for (const p of mine) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = [q[0] - p[0], q[1] - p[1]]; } } }
  if (best) { it.x += best[0]; it.y += best[1]; return true; }
  return false;
}
/* 칠교 조각: 칠교판으로 놓은 다각형 조각(돌리기 45° 단위) */
const isTan = it => it && it.t === 'pc' && Array.isArray(it.pts) && N(it.rs) === 45;
/* 격자 맞춤: 조각의 꼭짓점 중 격자 교차점(모눈 한 칸 20)에 가장 가까운 것을 교차점에 붙인다 */
function gridVertexDelta(its) {
  let best = null, bd = 1e9;
  for (const it of its) for (const p of worldPts(it)) { const dx = Math.round(p[0] / 20) * 20 - p[0], dy = Math.round(p[1] / 20) * 20 - p[1], d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = [dx, dy]; } }
  return best;
}
/* 칠교 조각 맞춤: 다른 조각의 꼭짓점에 붙는 것이 먼저, 붙을 곳이 없으면 격자에 맞춘다 */
function tanSnap(it) {
  if (vertexSnap(it)) return;
  if (!snapOn) return; const d = gridVertexDelta([it]); if (d) { it.x += d[0]; it.y += d[1]; }
}

/* ---------- history and recording ---------- */
function resetHist() { hist = [snapState()]; hi = 0; updateBar(); }
function commit(label, o = {}) {
  const s = snapState();
  if (hist[hi] !== s) { hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > 120) hist.shift(); hi = hist.length - 1; record(label); }
  render(); if (!o.keepCtx) updateCtx(); updateBar();
}
function loadState(js) { const o = JSON.parse(js); S.items = o.items; S.strokes = o.strokes; S.bg = o.bg; sel = sel.filter(id => byId(id)); $('#bgSel').value = S.bg; render(); updateCtx(); updateBar(); }
function undo() { if (hi > 0) { hi--; loadState(hist[hi]); record('되돌리기'); } }
function redo() { if (hi < hist.length - 1) { hi++; loadState(hist[hi]); record('다시 하기'); } }
function updateBar() { $('#btnUndo').disabled = hi <= 0; $('#btnRedo').disabled = hi >= hist.length - 1; }
const pNow = () => P.elapsed + Date.now() - P.resume;
function record(label) {
  if (!P) return;
  const cur = JSON.parse(snapState()), prev = P.last, pm = new Map(prev.items.map(i => [i.id, JSON.stringify(i)])), ch = {}; let any = false;
  for (const it of cur.items) { if (pm.get(it.id) !== JSON.stringify(it)) { ch[it.id] = it; any = true; } pm.delete(it.id); }
  for (const id of pm.keys()) { ch[id] = null; any = true; }
  const e = { t: pNow(), a: label }; if (any) e.c = ch;
  const ord = cur.items.map(i => i.id).join(','); if (ord !== prev.items.map(i => i.id).join(',')) e.o = ord;
  if (JSON.stringify(cur.strokes) !== JSON.stringify(prev.strokes)) e.s = cur.strokes;
  P.log.push(e); P.last = cur; if (label === '되돌리기') P.undo++;
}
function replayStates(start, log) {
  let cur = clone(start); const out = [cur];
  for (const e of log) {
    const m = new Map(cur.items.map(i => [i.id, i]));
    if (e.c) for (const id of Object.keys(e.c)) { if (e.c[id] === null) m.delete(id); else m.set(id, e.c[id]); }
    const ids = e.o ? String(e.o).split(',').filter(id => m.has(id)) : cur.items.map(i => i.id).filter(id => m.has(id));
    for (const id of m.keys()) if (!ids.includes(id)) ids.push(id);
    cur = { items: ids.map(id => m.get(id)), strokes: e.s || cur.strokes, bg: cur.bg }; out.push(cur);
  }
  return out;
}

/* ---------- context bar ---------- */
function updateCtx() {
  const el = $('#ctx'), its = selItems(); let h = '';
  if (nlSel.id && !(sel.length === 1 && sel[0] === nlSel.id)) { Object.assign(nlSel, { id: null, kind: null, i: -1 }); render(); }
  if (b10Sel.id && !(sel.length === 1 && sel[0] === b10Sel.id)) { b10Sel.id = null; b10Sel.set = new Set(); render(); }
  if (tool === 'seg') h = `<b class="tn">선분</b><span class="hint">${segStart ? '끝점을 누르세요. 길이가 함께 표시됩니다.' : '시작점을 누르세요. 격자 교차점이나 다른 선분의 끝점에 맞춰집니다.'}</span>` + B('segdone', '그리기 마치기');
  else if (tool === 'pen') h = `<b class="tn">펜</b>` + ['#17262b', C.red, C.blue, C.green].map(c => `<button type="button" class="sw${pen.c === c ? ' on' : ''}" data-pen="${c}" style="background:${c}" aria-label="펜 색"></button>`).join('') + `<span class="sep"></span>` + [2, 4, 8].map(w => `<button type="button" data-penw="${w}" aria-pressed="${pen.w === w}">${w === 2 ? '가늘게' : w === 4 ? '보통' : '굵게'}</button>`).join('');
  else if (tool === 'eraser') h = `<span class="hint">지울 펜 선을 누르거나 문지르세요. 교구는 선택한 뒤 지우기를 누릅니다.</span>`;
  else if (!its.length) h = `<span class="hint">왼쪽에서 교구를 눌러 놓고, 놓인 교구를 누르면 여기에서 모양을 바꿀 수 있습니다.</span>`;
  else {
    if (its.length === 1) {
      const it = its[0], T = TYPES[it.t]; h += `<b class="tn">${T.name}</b>`;
      if (T.ctl) h += T.ctl(it) + `<span class="sep"></span>`;
      if (T.rot !== false) h += B('rl', '⟲ 돌리기') + B('rr', '⟳ 돌리기');
      if (T.flip) h += B('flip', '뒤집기');
      if (T.col) h += SWATCH.map(c => `<button type="button" class="sw${it.c === c ? ' on' : ''}" data-cmd="color" data-v="${c}" style="background:${c}" aria-label="색 바꾸기"></button>`).join('');
      h += `<span class="sep"></span>`;
    } else if (TYPES[its[0].t].multi && its.every(i => i.t === its[0].t)) h += `<b class="tn">${TYPES[its[0].t].name} ${its.length}${TYPES[its[0].t].unit || '줄'}</b>` + TYPES[its[0].t].ctl(its[0]) + `<span class="sep"></span>`;
    else h += `<b class="tn">${its.length}개 선택</b>`;
    h += B('dup', '복제') + B('front', '맨 앞으로') + B('back', '맨 뒤로') + `<button type="button" class="danger" data-cmd="del">지우기</button>`;
  }
  /* 긴 안내 문장은 속성 줄 아래 따로 한 줄에 */
  const tips = []; h = h.replace(/<span class="hint">([\s\S]*?)<\/span>/g, (m, t) => /니다|세요/.test(t) ? (tips.push(t), '') : m);
  el.innerHTML = h; $('#ctxHint').innerHTML = tips.join(' ');
  if (objPopOn) refreshObjPop();
}
function runCmd(c, v) {
  const its = selItems(); if (!its.length) return; let label;
  if (c === 'del') { S.items = S.items.filter(i => !sel.includes(i.id)); sel = []; label = '지우기'; }
  else if (c === 'dup') { const n = its.map(i => ({ ...clone(i), id: uid('i'), x: i.x + 20, y: i.y + 20 })); S.items.push(...n); sel = n.map(i => i.id); label = '복제'; }
  else if (c === 'front') { S.items = S.items.filter(i => !sel.includes(i.id)).concat(its); label = '순서 바꾸기'; }
  else if (c === 'back') { S.items = its.concat(S.items.filter(i => !sel.includes(i.id))); label = '순서 바꾸기'; }
  else if (c === 'rl' || c === 'rr') { its.forEach(i => { const st = N(i.rs) || TYPES[i.t].rs || 15; i.r = norm(N(i.r) + (c === 'rr' ? st : -st)); }); label = '돌리기'; }
  else if (c === 'flip') { its.forEach(i => { i.f = !i.f; }); label = '뒤집기'; }
  else if (c === 'color') { its.forEach(i => { i.c = v; }); label = '색 바꾸기'; }
  else if (c === 'b3merge') label = b3merge(its);
  else if (c === 'cline') label = cntLine(its);
  else { const T = TYPES[its[0].t]; if (its.length > 1 && T.multi && its.every(i => i.t === its[0].t)) { const on = c === 'lab' || c === 'glab' ? !its[0][c] : null; its.forEach(i => { if (on !== null) i[c] = !on; label = T.cmd(i, c, v) || label; }); } else label = T.cmd && T.cmd(its[0], c, v); if (!label) return; }
  commit(label);
}
function setField(it, f, v, live) {
  if (f === 'txt') it.txt = String(v).slice(0, it.t === 'card' ? 6 : 600);
  else if (f === 'L' || f === 'R') it[f] = clamp(Math.round(N(v)), 0, 999);
  else if (f === 'a') it.a = clamp(Math.round(N(v)), 1, 360);
  else if (f === 'min' || f === 'max') { if (live) return; it[f] = clamp(Math.round(N(v)), -999, 999); TYPES.nline.fix(it); it.pts = []; }
}

/* ---------- pointer interaction ---------- */
function cancelDrag() {
  if (!D) return;
  if (D.kind === 'nlr') { Object.assign(nlDrag, { id: null, i0: -1, i1: -1 }); D = null; render(); return; }
  if (D.kind === 'paint') { const it = byId(D.id); D = null; if (it && it.t === 'frac') commit('조각 칠하기'); else { render(); updateCtx(); } return; }
  if (D.kind === 'pen') S.strokes.pop();
  if (D.kind === 'move' && D.moved) for (const id of D.ids) { const it = byId(id); if (it) { it.x = D.orig[id].x; it.y = D.orig[id].y; } }
  D = null; render();
}
function eraseAt(x, y) { const el = document.elementFromPoint(x, y), k = el && el.closest && el.closest('[data-sk]'); if (k && stage.contains(k)) { S.strokes.splice(+k.dataset.sk, 1); draw(); return true; } return false; }
stage.addEventListener('pointerdown', e => {
  if (e.button === 2) return;
  if (document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) document.activeElement.blur();
  /* 손을 뗀 신호를 놓친 포인터가 남아 있으면 다음 끌기가 두 손가락 확대로 잘못 인식된다.
     새 동작의 첫 포인터(마우스 포함)이면 남은 기록을 지우고, 무대가 손을 뗀 신호를 꼭 받도록 붙잡는다 */
  if (e.isPrimary || e.pointerType !== 'touch') PT.clear();
  try { stage.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
  PT.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (PT.size === 2 && e.pointerType === 'touch') { cancelDrag(); const [a, b] = [...PT.values()], r = stage.getBoundingClientRect(); D = { kind: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, k0: V.k, mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top, vx: V.x, vy: V.y }; return; }
  if (PT.size > 2) return;
  e.preventDefault();
  const w = toWorld(e);
  if (tool === 'pan' || spaceDown || e.button === 1) { D = { kind: 'pan', sx: e.clientX, sy: e.clientY, vx: V.x, vy: V.y }; return; }
  if (tool === 'pen') { const st = { c: pen.c, w: pen.w, pts: [[Math.round(w.x), Math.round(w.y)]] }; S.strokes.push(st); D = { kind: 'pen', st }; return; }
  if (tool === 'eraser') { D = { kind: 'erase', n: eraseAt(e.clientX, e.clientY) ? 1 : 0 }; return; }
  if (tool === 'seg') { const p = segSnap(w); if (!segStart) { segStart = p; segCur = p; } else if (addSegment(segStart, p)) { segStart = null; segCur = null; } render(); updateCtx(); return; }
  const h = e.target.closest('[data-drag]'), g = e.target.closest('[data-id]');
  if (h && (g || h.dataset.drag === 'gmv') && (h.dataset.drag === 'mv' || h.dataset.drag === 'gmv')) {
    const mids = withFramed(sel), orig = {}; mids.forEach(i => { const it = byId(i); if (it) orig[i] = { x: it.x, y: it.y }; });
    D = { kind: 'move', ids: mids, start: w, sx: e.clientX, sy: e.clientY, orig, moved: false, act: null }; return;
  }
  if (h && g) {
    D = { kind: 'handle', h: h.dataset.drag, id: g.dataset.id, i: +h.dataset.i || 0, sx: e.clientX, sy: e.clientY };
    if (D.h === 'pvL') { b3migrate(); const it = byId(D.id); D.R = it.x + TYPES.pvmat.geo(it).W / 2; D.n0 = TYPES.pvmat.geo(it).n; }
    if (D.h === 'nlL' || D.h === 'nlR') { const it = byId(D.id), g = TYPES.nline.geo(it), a = rad(N(it.r)), dir = [Math.cos(a), Math.sin(a)], half = g.L / 2; TYPES.nline.own(it); D.dir = dir; D.anchor = D.h === 'nlR' ? [it.x - dir[0] * half, it.y - dir[1] * half] : [it.x + dir[0] * half, it.y + dir[1] * half]; }
    if (D.h === 'fsz') D.anchor = rectAnchor(byId(D.id));
    if (D.h === 'rot') { const it = byId(D.id); D.r0 = N(it.r); D.a0 = Math.atan2(w.y - it.y, w.x - it.x) * 180 / Math.PI; }
    if (D.h === 'bead') { const it = byId(D.id); D.off = toLocal(it, w).x - TYPES.bead.ps(it)[D.i]; D.wasSel = sel.includes(D.id); if (!D.wasSel) { sel = [D.id]; const orig = { [D.id]: { x: it.x, y: it.y } }; D = { kind: 'move', ids: sel.slice(), start: w, sx: e.clientX, sy: e.clientY, orig, moved: false, act: null }; render(); updateCtx(); } }
    return;
  }
  if (g) {
    const id = g.dataset.id, now = Date.now(), tapIt = byId(id);
    if (tapIt && tapIt.t === 'text' && !e.shiftKey && lastTap.id === id && now - lastTap.t < 450) { lastTap = { t: 0, id: null }; e.preventDefault(); openTextEditor(id); return; }
    lastTap = { t: now, id };
    /* 이미 고른 수 모형·분수 모형 위에서 끌면: 지나간 칸을 고르거나(수 모형) 칠한다(분수 모형) */
    const pa = e.target.closest('[data-act]');
    if (!e.shiftKey && pa && pa.dataset.act === 't' && sel.length === 1 && sel[0] === id && tapIt && tapIt.t === 'nline') {
      Object.assign(nlDrag, { id, i0: +pa.dataset.i, i1: +pa.dataset.i }); D = { kind: 'nlr', id, i0: +pa.dataset.i }; return;
    }
    if (!e.shiftKey && pa && sel.length === 1 && sel[0] === id && tapIt && (tapIt.t === 'b10' || tapIt.t === 'frac')) {
      D = { kind: 'paint', id, moved: false, sx: e.clientX, sy: e.clientY, changed: false, mode: null }; paintCell(D, +pa.dataset.i); return;
    }
    const wasSel = sel.length === 1 && sel[0] === id && !e.shiftKey;
    if (e.shiftKey) { sel = sel.includes(id) ? sel.filter(x => x !== id) : sel.concat(id); }
    else if (!sel.includes(id)) sel = [id];
    const a = wasSel ? e.target.closest('[data-act]') : null, orig = {}, mids = withFramed(sel); mids.forEach(i => { const it = byId(i); if (it) orig[i] = { x: it.x, y: it.y }; });
    D = { kind: 'move', ids: mids, start: w, sx: e.clientX, sy: e.clientY, orig, moved: false, act: a && !e.shiftKey ? { id, a: a.dataset.act, i: +a.dataset.i || 0 } : null };
    render(); updateCtx(); return;
  }
  if (!e.shiftKey) sel = [];
  D = { kind: 'marq', start: w, cur: w }; render(); updateCtx();
});
window.addEventListener('pointermove', e => {
  if (PT.has(e.pointerId)) PT.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (chipDrag) { chipMove(e); if (!D) return; }
  if (!D && tool === 'seg' && segStart && e.target.closest && e.target.closest('#stage')) { segCur = segSnap(toWorld(e)); render(); return; }
  if (!D) return;
  if (D.kind === 'pinch') {
    if (PT.size < 2) return; const [a, b] = [...PT.values()], r = stage.getBoundingClientRect(), k = clamp(D.k0 * Math.hypot(a.x - b.x, a.y - b.y) / D.d0, .25 * ZBASE, 3 * ZBASE);
    V.k = k; V.x = (a.x + b.x) / 2 - r.left - (D.mx - D.vx) / D.k0 * k; V.y = (a.y + b.y) / 2 - r.top - (D.my - D.vy) / D.k0 * k; applyView(); return;
  }
  if (D.kind === 'nlr') { const el = document.elementFromPoint(e.clientX, e.clientY), a = el && el.closest('[data-act="t"]'), g = a && a.closest('[data-id]'); if (g && g.dataset.id === D.id && +a.dataset.i !== nlDrag.i1) { nlDrag.i1 = +a.dataset.i; render(); } return; }
  if (D.kind === 'paint') { const el = document.elementFromPoint(e.clientX, e.clientY), a = el && el.closest('[data-act]'), g = a && a.closest('[data-id]'); if (g && g.dataset.id === D.id) paintCell(D, +a.dataset.i); return; }
  const w = toWorld(e);
  if (D.kind === 'pan') { V.x = D.vx + e.clientX - D.sx; V.y = D.vy + e.clientY - D.sy; applyView(); }
  else if (D.kind === 'pen') { const l = D.st.pts[D.st.pts.length - 1]; if (Math.hypot(w.x - l[0], w.y - l[1]) > 2.5 / V.k) { D.st.pts.push([Math.round(w.x), Math.round(w.y)]); render(); } }
  else if (D.kind === 'erase') { if (eraseAt(e.clientX, e.clientY)) D.n++; }
  else if (D.kind === 'marq') { D.cur = w; render(); }
  else if (D.kind === 'move') {
    if (!D.moved && Math.hypot(e.clientX - D.sx, e.clientY - D.sy) < 5) return;
    D.moved = true; let dx = w.x - D.start.x, dy = w.y - D.start.y;
    for (const id of D.ids) { const it = byId(id); if (!it) continue; it.x = D.orig[id].x + dx; it.y = D.orig[id].y + dy; if (D.ids.length === 1) { if (isTan(it)) tanSnap(it); else if (!beadSnap(it)) { snapItem(it); b3Snap(it); } } }
    if (D.ids.length > 1) snapGroup(D.ids.map(byId).filter(Boolean));
    if (S.items.some(i => i.t === 'pvmat')) layoutMats(D.ids);
    render();
  } else if (D.kind === 'handle') {
    const it = byId(D.id); if (!it) return;
    if (D.h === 'pvL') { const g = TYPES.pvmat.geo(it), n = clamp(Math.round((D.R - w.x - 20) / g.cw), 2, 4); if (n !== g.n) { it.cols = n; it.x = D.R - n * g.cw / 2; layoutMats(); render(); } return; }
    if (D.h === 'nlL' || D.h === 'nlR') {
      /* 작은 눈금이 켜져 있으면 작은 눈금 한 칸씩, 아니면 큰 눈금 한 칸씩 늘리고 줄인다 */
      const T = TYPES.nline, g = T.geo(it), u = g.smallOn ? g.Sm : g.step, stepPx = qNum(u) * g.PU, proj = (w.x - D.anchor[0]) * D.dir[0] + (w.y - D.anchor[1]) * D.dir[1], pl = D.h === 'nlR' ? proj : -proj;
      if (D.p0 === undefined) { D.p0 = pl; D.len0 = g.L; }
      const n = clamp(Math.round((D.len0 + pl - D.p0) / stepPx), 1, Math.max(1, Math.floor(7900 / stepPx)));
      const cur = Math.round(qNum(qDiv(qSub(g.E, g.S), u)));
      if (n !== cur) {
        const sty = g.style === 'int' && u.d > 1 ? 'frac' : g.style;
        if (D.h === 'nlR') it.E = fmtInput(qAdd(g.S, qMul(u, Q(n))), sty, g.dp); else it.S = fmtInput(qSub(g.E, qMul(u, Q(n))), sty, g.dp);
        const L = T.geo(it).L, sg = D.h === 'nlR' ? 1 : -1; it.x = D.anchor[0] + sg * D.dir[0] * L / 2; it.y = D.anchor[1] + sg * D.dir[1] * L / 2; D.moved = true; render(); updateCtx();
      }
      return;
    }
    if (D.h === 'fsz') { const a = rad(N(it.r)), dx = w.x - D.anchor[0], dy = w.y - D.anchor[1], lx = (dx * Math.cos(a) + dy * Math.sin(a)) * (it.f ? -1 : 1), ly = -dx * Math.sin(a) + dy * Math.cos(a); const T = TYPES[it.t], d = T.dims(it), cols = clamp(T.colsFromW(d, lx), 1, 20), rows = clamp(Math.round(ly / (20 * d.ch)), 1, 20); if (cols !== d.cols || rows !== d.rows) { fracResize(it, rows, cols, D.anchor); D.moved = true; render(); } return; }
    if (D.h === 'bead') { if (!D.moved && Math.hypot(e.clientX - D.sx, e.clientY - D.sy) < 4) return; TYPES.bead.drag(it, D.i, toLocal(it, w).x - D.off); D.moved = true; render(); return; }
    if (D.h === 'rot') { const st = e.shiftKey ? 1 : (N(it.rs) || TYPES[it.t].rs || 15); it.r = norm(Math.round((D.r0 + Math.atan2(w.y - it.y, w.x - it.x) * 180 / Math.PI - D.a0) / st) * st); }
    else if (D.h === 'v' && it.t === 'seg') { const q = toLocal(it, segSnap(w, it.id)); it.pts[D.i] = [Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10]; }
    else { const l = toLocal(it, w); if (D.h === 'v') it.pts[D.i] = snapOn ? [Math.round(l.x / 10) * 10, Math.round(l.y / 10) * 10] : [Math.round(l.x), Math.round(l.y)]; else if (D.h === 'ang') { let a = Math.round(norm(Math.atan2(-l.y, l.x) * 180 / Math.PI)); const n15 = Math.round(a / 15) * 15; if (Math.abs(a - n15) <= 3) a = n15; it.a = a <= 0 ? 360 : a; } }
    D.moved = true; render();
  }
});
function endPointer(e) {
  PT.delete(e.pointerId);
  if (chipDrag && !chipDrag.started) { const cd = chipDrag; chipDrag = null; if (e.type === 'pointerup') addFromPalette(cd.make); return; }
  const cd = chipDrag; chipDrag = null;
  if (!D) return; const d = D; D = null;
  if (d.kind === 'pinch') return;
  if (d.kind === 'nlr') {
    const it = byId(d.id), T = TYPES.nline, i0 = nlDrag.i0, i1 = nlDrag.i1; Object.assign(nlDrag, { id: null, i0: -1, i1: -1 });
    if (!it) return;
    if (i1 === i0 || i1 < 0) { const lab = T.act(it, 't', i0); if (lab) commit(lab); else render(); return; }
    const g = T.geo(it), a = g.ticks[Math.min(i0, i1)], b = g.ticks[Math.max(i0, i1)];
    if (!Array.isArray(it.rg)) it.rg = []; it.rg.push({ a: [a.v.n, a.v.d], ai: true, b: [b.v.n, b.v.d], bi: true, dir: i1 > i0 ? 1 : -1 }); Object.assign(nlSel, { id: it.id, kind: 'rg', i: it.rg.length - 1 }); commit('부등식 영역 그리기'); return;
  }
  if (d.kind === 'paint') { const it = byId(d.id); if (it && it.t === 'frac' && d.changed) commit('조각 칠하기'); else { render(); updateCtx(); } return; }
  if (d.kind === 'pen') { if (d.st.pts.length < 2) d.st.pts.push([d.st.pts[0][0] + 1, d.st.pts[0][1]]); commit('펜으로 쓰기'); }
  else if (d.kind === 'erase') { if (d.n) commit('펜 지우기'); }
  else if (d.kind === 'marq') { const x0 = Math.min(d.start.x, d.cur.x), x1 = Math.max(d.start.x, d.cur.x), y0 = Math.min(d.start.y, d.cur.y), y1 = Math.max(d.start.y, d.cur.y); if (x1 - x0 > 4 || y1 - y0 > 4) { const hit = S.items.filter(i => { const b = wbox(i); return b.x1 >= x0 && b.x0 <= x1 && b.y1 >= y0 && b.y0 <= y1; }).map(i => i.id); sel = [...new Set(sel.concat(hit))]; } render(); updateCtx(); }
  else if (d.kind === 'move') {
    if (cd) { const r = stage.getBoundingClientRect(); if (e.type !== 'pointerup' || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { S.items = S.items.filter(i => !d.ids.includes(i.id)); sel = []; render(); updateCtx(); return; } if (d.ids.length === 1 && (byId(d.ids[0]) || {}).t === 'text') { render(); openTextEditor(d.ids[0]); } else { dockB3(d.ids, toWorld(e)); commit('교구 놓기'); } return; }
    if (!d.moved) { if (d.act) { const it = byId(d.act.id), T = it && TYPES[it.t]; const label = T && T.act && T.act(it, d.act.a, d.act.i); if (label) commit(label); } return; }
    if (d.ids.length === 1) { const it = byId(d.ids[0]); if (it) vertexSnap(it); }
    const dk = dockB3(d.ids, toWorld(e));
    commit(dk ? '자리값 판에 넣기' : '옮기기');
  } else if (d.kind === 'handle' && d.h === 'fsz') { if (d.moved) { const it = byId(d.id); commit(it && it.t === 'b10' ? '수 모형 크기 바꾸기' : '분수 모형 크기 바꾸기'); } }
  else if (d.kind === 'handle' && (d.h === 'nlL' || d.h === 'nlR')) { if (d.moved) commit('수직선 길이 바꾸기'); }
  else if (d.kind === 'handle' && d.h === 'pvL') { const it = byId(d.id); if (it && TYPES.pvmat.geo(it).n !== d.n0) commit('자리 보이기·감추기'); else render(); }
  else if (d.kind === 'handle' && d.h === 'bead') { const it = byId(d.id); if (!it) return; if (d.moved) commit('구슬 끌기'); else if (d.wasSel) commit(TYPES.bead.act(it, 'b', d.i)); }
  else if (d.kind === 'handle' && d.moved) commit(d.h === 'rot' ? '돌리기' : '모양 바꾸기');
}
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);
stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.1 : 1 / 1.1); }, { passive: false });
stage.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- palette ---------- */
let chipDrag = null, addN = 0, keymap = {};
try { keymap = JSON.parse(localStorage.getItem('gci:keys') || '{}') || {}; } catch (e) { keymap = {}; }
const keyOf = sc => Object.keys(keymap).find(k => keymap[k] === sc);
const kbd = sc => { const k = keyOf(sc); return k ? `<kbd>${esc(k.toUpperCase())}</kbd>` : ''; };
/* 칠교판·패턴블록·펜토미노는 종류 단추에 미리보기 그림을 함께 넣는다 */
const ICON_CHIPS = new Set(['tan', 'pat', 'pent', 'cshape']);
const chipIcon = make => { const sc = { items: realize(make(), 0, 0) }; return `<span class="cic">${sceneView(sc, sceneBounds(sc, 4))}</span>`; };
let flyCat = -1;
const openTools = new Set();
/* 펼침 메뉴 하나. 하위 메뉴(sub)가 있으면 그 안에 접힌 채로 함께 넣는다(예: 수 카드 → 도트·로마자·한자) */
function detHTML(t, cat) {
  const subs = cat.tools.filter(x => x.sub === t.k);
  return `<details data-tk="${t.k}"${openTools.has(t.k) ? ' open' : ''}${t.sub ? ' class="subdet"' : ''}><summary data-sc="add:${t.k}">${t.sub ? '' : toolIcon(t)}<span>${t.name}</span>${kbd('add:' + t.k)}</summary>${t.vars.length ? '<div class="chips">' : ''}${t.vars.map((v, vi) => `<button type="button" class="chip${ICON_CHIPS.has(t.k) ? ' ichip' : ''}" data-add="${t.k}:${vi}"${v[2] ? ` title="${esc(v[2])}"` : ''}>${ICON_CHIPS.has(t.k) ? chipIcon(v[1]) : ''}<span${v[3] ? ` style="filter:hue-rotate(${v[3]}deg)"` : ''}>${esc(v[0])}</span></button>`).join('')}${t.vars.length ? '</div>' : ''}${subs.map(x => detHTML(x, cat)).join('')}</details>`;
}
const toolIcon = t => t.k === 'cnt' ? '<svg viewBox="0 0 40 40" aria-hidden="true"><text x="20" y="21" text-anchor="middle" dominant-baseline="central" font-size="27">🐥</text></svg>' : t.k === 'text' ? '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="7" width="34" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/><text x="20" y="27" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor">가</text></svg>' : t.k === 'seg' ? '<svg viewBox="0 0 40 40" aria-hidden="true"><line x1="8" y1="30" x2="32" y2="10" stroke="#17262b" stroke-width="2.6" stroke-linecap="round"/><circle cx="8" cy="30" r="3.6" fill="#17262b"/><circle cx="32" cy="10" r="3.6" fill="#17262b"/></svg>' : t.k === 'bead' ? '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="12" width="3" height="16" fill="#111618"/><rect x="35" y="12" width="3" height="16" fill="#111618"/><line x1="4" x2="36" y1="20" y2="20" stroke="#1d2326" stroke-width="1.4"/><circle cx="11" cy="20" r="4.5" fill="url(#gBR)" stroke="rgba(80,10,25,.3)" stroke-width=".4"/><circle cx="20.5" cy="20" r="4.5" fill="url(#gBR)" stroke="rgba(80,10,25,.3)" stroke-width=".4"/><circle cx="30" cy="20" r="4.5" fill="url(#gBW)" stroke="rgba(80,10,25,.3)" stroke-width=".4"/></svg>' : (sc => sceneView(sc, sceneBounds(sc, 5)))({ items: realize(t.vars[0][1](), 0, 0) });
function buildPalette() {
  $('#palette').innerHTML = PAL.map((cat, ci) => `<button type="button" class="cat${ci === flyCat ? ' on' : ''}" data-cat="${ci}" aria-expanded="${ci === flyCat}" aria-controls="fly"><span class="ic">${cat.tools[0].k === 'text' ? '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="7" width="34" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/><text x="20" y="27" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor">가</text></svg>' : toolIcon(cat.tools[0])}</span><span>${cat.cat}</span><span class="ar">▸</span></button>`).join('') + `<button type="button" class="cat${tool === 'seg' ? ' on' : ''}" data-segtool data-sc="tool:seg" aria-pressed="${tool === 'seg'}"><span class="ic">${toolIcon({ k: 'seg' })}</span><span>선분</span>${kbd('tool:seg')}</button>`;
  const f = $('#fly'), cat = PAL[flyCat];
  if (!cat) { f.hidden = true; f.innerHTML = ''; return; }
  f.innerHTML = `<div class="fhead"><b>${cat.cat}</b><button type="button" class="fx" data-flyclose aria-label="메뉴 닫기">✕</button></div>` + cat.tools.filter(t => !t.sub).map(t => t.direct ? `<button type="button" class="dtool" data-add="${t.k}:0" data-sc="add:${t.k}">${toolIcon(t)}<span>${t.name}</span>${kbd('add:' + t.k)}</button>` : detHTML(t, cat)).join('') + `<p class="phint">단추를 누르면 화면 가운데에 놓입니다. 캔버스로 끌어다 놓아도 됩니다. 교구 이름을 마우스 오른쪽 단추로 누르면 단축키를 정할 수 있습니다.</p>`;
  f.hidden = false;
}
function openFly(ci) { flyCat = ci; buildPalette(); }
function closeFly() { if (flyCat < 0) return; flyCat = -1; buildPalette(); }
$('#palette').addEventListener('click', e => { if (e.target.closest('[data-segtool]')) { closeFly(); setTool(tool === 'seg' ? 'select' : 'seg'); return; } const b = e.target.closest('[data-cat]'); if (b) openFly(+b.dataset.cat === flyCat ? -1 : +b.dataset.cat); });
$('#fly').addEventListener('click', e => { if (e.target.closest('[data-flyclose]')) closeFly(); });
$('#fly').addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.tk) { if (d.open) openTools.add(d.dataset.tk); else openTools.delete(d.dataset.tk); } }, true);
document.addEventListener('pointerdown', e => { if (flyCat >= 0 && !e.target.closest('#palette, #fly, #modal, #scPop')) closeFly(); });
const makerOf = key => { const [k, vi] = key.split(':'), t = PAL.flatMap(c => c.tools).find(x => x.k === k); const v = t && t.vars[+vi || 0]; return v ? v[1] : null; };
function addFromPalette(make) {
  if (make.mode) { closeFly(); setTool(make.mode); return; }
  const r = stage.getBoundingClientRect(), off = (addN++ % 6) * 20, its = realize(make(), Math.round(((r.width / 2 - V.x) / V.k + off) / 20) * 20, Math.round(((r.height / 2 - V.y) / V.k + off) / 20) * 20);
  if (its.length > 1) snapGroup(its);
  /* 메뉴는 열린 채로 둔다(같은 교구를 이어서 꺼낼 수 있게) */ if (its.length === 1) { if (isTan(its[0])) tanSnap(its[0]); else snapItem(its[0]); } S.items.push(...its); sel = its.map(i => i.id); setTool('select'); if (its.length === 1 && its[0].t === 'text') { render(); openTextEditor(its[0].id); } else commit('교구 놓기');
}
$('#fly').addEventListener('pointerdown', e => { const c = e.target.closest('[data-add]'); if (!c || e.button) return; const make = makerOf(c.dataset.add); if (make) chipDrag = { make, sx: e.clientX, sy: e.clientY, started: false }; });
$('#fly').addEventListener('click', e => { const c = e.target.closest('[data-add]'); if (c && e.detail === 0) { const make = makerOf(c.dataset.add); if (make) addFromPalette(make); } });
function chipMove(e) {
  if (chipDrag.make.mode) return;
  if (chipDrag.started || Math.hypot(e.clientX - chipDrag.sx, e.clientY - chipDrag.sy) < 8) return;
  chipDrag.started = true; const w = toWorld(e), its = realize(chipDrag.make(), w.x, w.y); S.items.push(...its); sel = its.map(i => i.id); setTool('select');
  const orig = {}; its.forEach(i => { orig[i.id] = { x: i.x, y: i.y }; });
  D = { kind: 'move', ids: sel.slice(), start: w, sx: e.clientX, sy: e.clientY, orig, moved: true, act: null }; render();
}

/* ---------- toolbar ---------- */
function setTool(t) { if (t !== 'seg') { segStart = null; segCur = null; } tool = t; $$('#tools [data-tool]').forEach(b => { b.classList.toggle('on', b.dataset.tool === t); b.setAttribute('aria-pressed', b.dataset.tool === t); }); const sb = $('#palette [data-segtool]'); if (sb) { sb.classList.toggle('on', t === 'seg'); sb.setAttribute('aria-pressed', t === 'seg'); } if (t !== 'select') sel = []; render(); updateCtx(); }
function refreshToolLabels() { const names = { select: '선택', pan: '화면 이동', pen: '펜', eraser: '펜 지우개' }; $$('#tools [data-tool]').forEach(b => { b.innerHTML = names[b.dataset.tool] + kbd('tool:' + b.dataset.tool); }); }
$('#tools').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); });
$('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;
const zc = f => { const r = stage.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, f); };
$('#zIn').onclick = () => zc(1.2); $('#zOut').onclick = () => zc(1 / 1.2); $('#zFit').onclick = () => fitView(true);
$('#zLabel').addEventListener('change', e => { const p = parseFloat(e.target.value); if (!isNaN(p) && p > 0) zc(clamp(p / 100 * ZBASE, .25 * ZBASE, 3 * ZBASE) / V.k); e.target.blur(); applyView(); });
$('#zLabel').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.target.blur(); applyView(); } e.stopPropagation(); });
$('#bgSel').onchange = e => { S.bg = e.target.value; commit('배경 바꾸기'); };
$('#snapChk').onchange = e => { snapOn = e.target.checked; };
$('#btnClear').onclick = () => { if (!S.items.length && !S.strokes.length) return; openModal('모두 지우기', '<p>캔버스에 놓인 교구와 펜 글씨를 모두 지웁니다. 되돌리기로 다시 살릴 수 있습니다.</p>', [{ label: '취소' }, { label: '모두 지우기', pri: true, fn() { S.items = []; S.strokes = []; sel = []; commit('모두 지우기'); } }]); };
function ctxClick(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cmd === 'segdone') setTool('select');
  else if (b.dataset.cmd) runCmd(b.dataset.cmd, b.dataset.v);
  else if (b.dataset.pen) { pen.c = b.dataset.pen; updateCtx(); }
  else if (b.dataset.penw) { pen.w = +b.dataset.penw; updateCtx(); }
}
$('#ctx').addEventListener('click', ctxClick);
function ctxInput(e) { const f = e.target.dataset.f, it = selItems()[0]; if (f && it) { setField(it, f, e.target.value, true); render(); } }
$('#ctx').addEventListener('input', ctxInput);
function beadColorField(f, v) {
  if (!hexOk(v)) return; const its = selItems().filter(i => i.t === 'bead'); if (!its.length) return;
  its.forEach(i => { if (i.duo !== 'custom') { i.c1 = i.c1 || (f === 'bc1' ? v : '#2f6fd8'); i.c2 = i.c2 || (f === 'bc2' ? v : '#f2c230'); } i.cm = 'duo'; i.duo = 'custom'; i[f === 'bc1' ? 'c1' : 'c2'] = v.toLowerCase(); });
  commit('구슬 색 고르기'); refreshBeadPop();
}
function ctxChange(e) { const f = e.target.dataset.f, it = selItems()[0]; if (f === 'bc1' || f === 'bc2') { beadColorField(f, e.target.value); return; } if (f && it) { setField(it, f, e.target.value, false); if (f !== 'txt') e.target.value = it[f]; commit('값 바꾸기', { keepCtx: true }); } }
$('#ctx').addEventListener('change', ctxChange);
/* shortcuts: none by default; right-click a tool or manipulative name to assign one */
/* 단축키 속성창: 도구나 교구 이름을 마우스 오른쪽 단추로 누르면 그 옆에 열린다 */
let scPop = null;
const TOOLN = { select: '선택', pan: '화면 이동', pen: '펜', eraser: '펜 지우개', seg: '선분' };
const scName = sc => { const [k, v] = sc.split(':'); if (k === 'tool') return TOOLN[v] || v; const t = PAL.flatMap(c => c.tools).find(x => x.k === v); return t ? t.name : v; };
function drawScPop() {
  const el = $('#scPop'), k = keyOf(scPop.sc);
  el.innerHTML = `<div class="scp-t">${esc(scName(scPop.sc))}</div><div class="scp-r"><span>단축키 배정</span><button type="button" class="kbox" data-scp="key" title="누른 뒤 글자나 숫자 키를 누르세요" aria-label="단축키 ${k ? esc(k.toUpperCase()) : '없음'}. 바꾸려면 키를 누르세요">${k ? esc(k.toUpperCase()) : ''}</button><button type="button" class="scp-clr" data-scp="clr"${k ? '' : ' disabled'}>비우기</button></div>${scPop.msg ? `<div class="scp-m">${esc(scPop.msg)}</div>` : ''}`;
}
function openScPop(sc, anchor) {
  scPop = { sc, msg: '' }; const el = $('#scPop'); drawScPop(); el.hidden = false;
  const r = anchor.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  let x = r.right + 6, y = r.top + Math.min(r.height - 8, 22);
  if (x + w > innerWidth - 8) x = Math.max(8, r.left - w - 6);
  el.style.left = x + 'px'; el.style.top = clamp(y, 8, innerHeight - h - 8) + 'px';
  $('.kbox', el).focus();
}
function closeScPop() { if (!scPop) return; scPop = null; $('#scPop').hidden = true; }
function setShortcut(key) {
  const sc = scPop.sc, o = keyOf(sc); if (o) delete keymap[o];
  if (key) { const prev = keymap[key]; keymap[key] = sc; scPop.msg = prev && prev !== sc ? `「${scName(prev)}」에 쓰던 단축키를 옮겨 왔습니다.` : ''; } else scPop.msg = '';
  try { localStorage.setItem('gci:keys', JSON.stringify(keymap)); } catch (er) { /* session only */ }
  buildPalette(); refreshToolLabels(); drawScPop(); $('.kbox', $('#scPop')).focus();
}
document.addEventListener('contextmenu', e => { const el = e.target.closest('[data-sc]'); if (!el) return; e.preventDefault(); openScPop(el.dataset.sc, el); });
$('#scPop').addEventListener('click', e => { const b = e.target.closest('[data-scp]'); if (!b) return; if (b.dataset.scp === 'clr') setShortcut(null); else b.focus(); });
document.addEventListener('pointerdown', e => { if (scPop && !e.target.closest('#scPop')) closeScPop(); }, true);
window.addEventListener('keydown', e => {
  if (beadPopOn && e.key === 'Escape') { closeBeadPop(); e.preventDefault(); return; }
  if (objPopOn && e.key === 'Escape' && !(mfeIn)) { closeObjPop(); e.preventDefault(); return; }
  if (scPop) {
    if (e.key === 'Escape') closeScPop();
    else if (e.key === 'Backspace' || e.key === 'Delete') setShortcut(null);
    else if (/^[a-z0-9]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) setShortcut(e.key.toLowerCase());
    else if (e.key === 'Tab') return;
    else return;
    e.preventDefault(); return;
  }
  if (modalState) { if (e.key === 'Escape') closeModal(); else if (modalState.onKey && modalState.onKey(e.key) !== false) { e.preventDefault(); closeModal(); } return; }
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') e.target.blur(); return; }
  if ($('#v-canvas').hidden) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if (mod && k === 'y') { e.preventDefault(); redo(); }
  else if (mod && k === 'd') { e.preventDefault(); runCmd('dup'); }
  else if (mod) return;
  else if (e.key === 'Delete' || e.key === 'Backspace') { if (sel.length) { e.preventDefault(); runCmd('del'); } }
  else if (e.key === 'Escape') { closeFly(); if (tool === 'seg') { if (segStart) { segStart = null; segCur = null; render(); updateCtx(); } else setTool('select'); return; } sel = []; render(); updateCtx(); }
  else if (e.key === ' ') { e.preventDefault(); if (!spaceDown) { spaceDown = true; render(); } }
  else if (e.key.startsWith('Arrow') && sel.length) { e.preventDefault(); const d = e.shiftKey ? 1 : 10, dx = e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0, dy = e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0; selItems().forEach(i => { i.x += dx; i.y += dy; }); commit('옮기기', { keepCtx: true }); }
  else if (keymap[k]) { const [kind, v] = keymap[k].split(':'); if (kind === 'tool') setTool(v); else { const m = makerOf(v + ':0'); if (m) addFromPalette(m); } }
});
window.addEventListener('keyup', e => { if (e.key === ' ' && spaceDown) { spaceDown = false; render(); } });

/* ---------- modal and toast ---------- */
let modalState = null, toastT = 0;
function openModal(title, body, btns, o = {}) {
  const m = $('#modal'); modalState = { onKey: o.onKey, onClose: o.onClose };
  m.innerHTML = `<div class="mbox${o.wide ? ' wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="mbody">${body}</div><div class="mbtns">${btns.filter(Boolean).map((b, i) => `<button type="button" data-mb="${i}"${b.pri ? ' class="pri"' : ''}>${esc(b.label)}</button>`).join('')}</div></div>`;
  m.hidden = false; modalState.btns = btns.filter(Boolean);
  const f = $('input,select', m) || $('.mbtns button:last-child', m); if (f) f.focus();
}
function closeModal() { const s = modalState; modalState = null; $('#modal').hidden = true; $('#modal').innerHTML = ''; if (s && s.onClose) s.onClose(); }
$('#modal').addEventListener('click', async e => {
  if (e.target.id === 'modal') { closeModal(); return; }
  const b = e.target.closest('[data-mb]'); if (!b || !modalState) return; const d = modalState.btns[+b.dataset.mb];
  if (!d.fn) { closeModal(); return; } b.disabled = true; let keep = false; try { keep = (await d.fn()) === false; } catch (er) { keep = true; saveErr(er); } b.disabled = false; if (!keep && modalState) closeModal();
});
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }

/* ---------- canvas: load, save ---------- */
function loadCanvas(c, keepMeta) {
  const sc = cleanScene(c); S = clone(sc); sel = []; if (!keepMeta) E = { title: c.title || '', libId: c.ex ? null : (c.id || null), grade: c.grade || '', unit: c.unit || '' };
  $('#cvTitle').value = E.title; $('#bgSel').value = S.bg; resetHist(); updateCtx(); draw(); fitView();
}
const curScene = () => clone({ items: S.items, strokes: S.strokes, bg: S.bg });
const canWrite = () => !Store.shared || Store.admin;
const gradeSel = (id, v) => `<select id="${id}"><option value="">학년 선택</option>${GRADES.map(g => `<option${g === v ? ' selected' : ''}>${g}</option>`).join('')}</select>`;
$('#cvTitle').oninput = e => { E.title = e.target.value; };
$('#btnNew').onclick = () => openModal('새 캔버스', '<p>지금 캔버스를 비우고 새로 시작합니다. 저장하지 않은 내용은 사라집니다.</p>', [{ label: '취소' }, { label: '새로 시작', pri: true, fn() { loadCanvas({ items: [], strokes: [], bg: 'grid', title: '' }); } }]);
$('#btnSave').onclick = () => {
  if (!canWrite()) { toast('라이브러리에 저장할 권한이 없습니다. 편집 권한이 있는 계정으로 저장해 주세요.'); return; }
  const save = async asNew => {
    const title = $('#sTitle').value.trim(); if (!title) { toast('제목을 입력해 주세요.'); return false; }
    E.title = title; E.grade = $('#sGrade').value; E.unit = $('#sUnit').value.trim(); if (asNew || !E.libId) E.libId = uid('c');
    await Store.set('canvases', E.libId, { title, grade: E.grade, unit: E.unit, ...curScene(), at: Date.now() }); $('#cvTitle').value = title; toast('라이브러리에 저장했습니다.');
  };
  openModal('라이브러리에 저장', `<label class="f">제목<input id="sTitle" type="text" maxlength="60" value="${esc(E.title)}"></label><label class="f">학년${gradeSel('sGrade', E.grade)}</label><label class="f">단원 · 개념<input id="sUnit" type="text" maxlength="40" value="${esc(E.unit)}" placeholder="예: 분수의 덧셈"></label>`,
    [{ label: '취소' }, E.libId && { label: '새 자료로 저장', fn: () => save(true) }, { label: E.libId ? '덮어쓰기' : '저장', pri: true, fn: () => save(false) }]);
};
$('#btnToLesson').onclick = () => addToLessonDialog({ title: E.title || '제목 없는 캔버스', ...curScene() });
async function addToLessonDialog(page) {
  if (!canWrite()) { toast('수업을 고칠 권한이 없습니다.'); return; }
  let ls = []; try { ls = await Store.list('lessons'); } catch (e) { /* show empty */ }
  ls.sort((a, b) => (b.at || 0) - (a.at || 0));
  openModal('수업에 담기', `<div class="pick">${ls.map((l, i) => `<label><input type="radio" name="pl" value="${esc(l.id)}"${i ? '' : ' checked'}> ${esc(l.title || '제목 없는 수업')} <span class="meta">캔버스 ${(l.pages || []).length}장</span></label>`).join('')}<label><input type="radio" name="pl" value=""${ls.length ? '' : ' checked'}> 새 수업 만들기</label></div><label class="f">새 수업 제목<input id="nlTitle" type="text" maxlength="60" placeholder="새 수업을 만들 때만 입력"></label>`,
    [{ label: '취소' }, { label: '담기', pri: true, async fn() {
      const id = ($('input[name=pl]:checked') || {}).value || '', pg = { title: page.title, prompt: '', items: page.items, strokes: page.strokes, bg: page.bg };
      if (id) { const l = ls.find(x => x.id === id), { id: _, ...d } = l; d.pages = (d.pages || []).concat(pg); d.at = Date.now(); await Store.set('lessons', id, d); }
      else await Store.set('lessons', uid('l'), { title: $('#nlTitle').value.trim() || '새 수업', grade: '', open: true, pages: [pg], at: Date.now() });
      toast('수업에 담았습니다.');
    } }]);
}

/* ---------- library ---------- */
let lib = [], libQ = '', libG = '';
async function renderLibrary() {
  const el = $('#v-library');
  el.innerHTML = `<div class="inner"><h1>라이브러리</h1><p class="lead">저장한 캔버스를 학년과 단원으로 찾아 다시 열거나 수업에 담습니다.</p><div class="frow"><input id="libQ" type="search" placeholder="제목이나 단원으로 찾기" aria-label="자료 찾기" value="${esc(libQ)}"><select id="libG" aria-label="학년"><option value="">모든 학년</option>${GRADES.map(g => `<option${g === libG ? ' selected' : ''}>${g}</option>`).join('')}</select></div><div id="libGrid" class="grid"><p class="empty">불러오는 중입니다.</p></div></div>`;
  await Store.ready;
  try { lib = (await Store.list('canvases')).sort((a, b) => (b.at || 0) - (a.at || 0)); } catch (e) { lib = []; toast('저장된 자료를 불러오지 못했습니다. 예시 자료만 보여 드립니다.'); }
  drawLibrary();
}
function drawLibrary() {
  const q = libQ.trim().toLowerCase(), rows = lib.concat(examples()).filter(c => (!libG || c.grade === libG) && (!q || `${c.title} ${c.unit}`.toLowerCase().includes(q)));
  const g = $('#libGrid'); if (!g) return;
  g.innerHTML = rows.map(c => `<article class="card"><div class="th">${sceneView(cleanScene(c))}</div><h3>${esc(c.title || '제목 없음')}${c.ex ? '<span class="tag">예시</span>' : ''}</h3><p class="meta">${esc([c.grade, c.unit].filter(Boolean).join(' · ') || '학년 · 단원 미지정')}</p><div class="frow"><button type="button" class="pri" data-open="${esc(c.id)}">열기</button><button type="button" data-tol="${esc(c.id)}">수업에 담기</button>${c.ex || !canWrite() ? '' : `<button type="button" class="danger" data-del="${esc(c.id)}">삭제</button>`}</div></article>`).join('') || '<p class="empty">조건에 맞는 자료가 없습니다.</p>';
}
$('#v-library').addEventListener('input', e => { if (e.target.id === 'libQ') { libQ = e.target.value; drawLibrary(); } });
$('#v-library').addEventListener('change', e => { if (e.target.id === 'libG') { libG = e.target.value; drawLibrary(); } });
$('#v-library').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const find = id => lib.concat(examples()).find(c => c.id === id);
  if (b.dataset.open) { const c = find(b.dataset.open); if (c) { exitPlay(true); go('canvas'); requestAnimationFrame(() => loadCanvas(c)); } }
  else if (b.dataset.tol) { const c = find(b.dataset.tol); if (c) addToLessonDialog({ title: c.title, ...cleanScene(c) }); }
  else if (b.dataset.del) { const c = find(b.dataset.del); openModal('자료 삭제', `<p>「${esc(c.title)}」을(를) 라이브러리에서 삭제합니다. 이미 수업에 담은 캔버스는 그대로 남습니다.</p>`, [{ label: '취소' }, { label: '삭제', pri: true, async fn() { await Store.del('canvases', c.id); lib = lib.filter(x => x.id !== c.id); if (E.libId === c.id) E.libId = null; drawLibrary(); } }]); }
});

/* ---------- lessons ---------- */
let lessons = [], curL = null, Ldirty = false;
const fixLesson = l => ({ ...l, title: String(l.title || ''), grade: String(l.grade || ''), open: l.open !== false, pages: (Array.isArray(l.pages) ? l.pages : []).map(p => ({ title: String(p.title || ''), prompt: String(p.prompt || ''), ...cleanScene(p) })) });
async function loadLessons() { await Store.ready; lessons = (await Store.list('lessons')).map(fixLesson).sort((a, b) => (b.at || 0) - (a.at || 0)); }
async function renderLessons() {
  const el = $('#v-lessons'); el.innerHTML = `<div class="inner"><h1>수업</h1><p class="empty">불러오는 중입니다.</p></div>`;
  try { await loadLessons(); } catch (e) { lessons = []; toast('수업 목록을 불러오지 못했습니다.'); }
  if (!lessons.find(l => l.id === curL)) curL = lessons[0] ? lessons[0].id : null; Ldirty = false; drawLessons();
}
function drawLessons() {
  const el = $('#v-lessons'), L = lessons.find(l => l.id === curL), teach = canWrite();
  if (!teach) {
    const open = lessons.filter(l => l.open);
    el.innerHTML = `<div class="inner"><h1>수업</h1><p class="lead">참여할 수업을 고르면 캔버스가 차례로 열립니다. 풀이를 마치면 제출하기를 눌러 주세요.</p><div class="grid">${open.map(l => `<article class="card"><div class="th">${l.pages[0] ? sceneView(l.pages[0]) : ''}</div><h3>${esc(l.title || '제목 없는 수업')}</h3><p class="meta">${esc(l.grade)} 캔버스 ${l.pages.length}장</p><div class="frow"><button type="button" class="pri" data-play="${esc(l.id)}">시작하기</button></div></article>`).join('') || '<p class="empty">지금 열려 있는 수업이 없습니다.</p>'}</div></div>`; return;
  }
  const list = lessons.map(l => `<button type="button" class="li${l.id === curL ? ' on' : ''}" data-l="${esc(l.id)}"><b>${esc(l.title || '제목 없는 수업')}</b><span>${esc(l.grade || '학년 미지정')} · 캔버스 ${l.pages.length}장 · ${l.open ? '학생에게 열림' : '닫힘'}</span></button>`).join('');
  const det = !L ? `<p class="empty">캔버스 여러 장을 순서대로 묶으면 한 차시 수업이 됩니다. 새 수업을 만들거나 예시 수업으로 먼저 살펴보세요.</p>` : `
    <div class="frow"><input id="lTitle" type="text" maxlength="60" value="${esc(L.title)}" placeholder="수업 제목" aria-label="수업 제목">${gradeSel('lGrade', L.grade)}<label class="chk"><input type="checkbox" id="lOpen"${L.open ? ' checked' : ''}> 학생에게 열기</label></div>
    <ol class="pglist">${L.pages.map((p, i) => `<li class="pgrow"><span class="no">${i + 1}</span><div class="th">${sceneView(p)}</div><div class="fields"><input type="text" maxlength="60" data-pf="title" data-i="${i}" value="${esc(p.title)}" placeholder="캔버스 제목" aria-label="${i + 1}번 캔버스 제목"><input type="text" maxlength="120" data-pf="prompt" data-i="${i}" value="${esc(p.prompt)}" placeholder="학생에게 보일 안내문 (예: 분모가 같은 조각끼리 모아 보세요)" aria-label="${i + 1}번 안내문"></div><div class="ops"><button type="button" data-pg="up" data-i="${i}" aria-label="위로"${i ? '' : ' disabled'}>↑</button><button type="button" data-pg="down" data-i="${i}" aria-label="아래로"${i < L.pages.length - 1 ? '' : ' disabled'}>↓</button><button type="button" data-pg="edit" data-i="${i}">고치기</button><button type="button" class="danger" data-pg="rm" data-i="${i}">빼기</button></div></li>`).join('') || '<li class="empty">아직 캔버스가 없습니다. 아래 단추로 캔버스를 담아 주세요.</li>'}</ol>
    <div class="frow"><button type="button" id="lAddLib">라이브러리에서 담기</button><button type="button" id="lAddCur">지금 캔버스 담기</button></div>
    <div class="frow"><button type="button" class="pri" id="lSave">수업 저장</button><span id="lState" class="meta">${Ldirty ? '저장하지 않은 변경이 있습니다' : '저장됨'}</span><span style="flex:1"></span><button type="button" id="lPlay"${L.pages.length ? '' : ' disabled'}>학생 화면으로 열기</button><button type="button" id="lRep">리포트 보기</button><button type="button" class="danger" id="lDel">수업 삭제</button></div>
    <p class="note">학생에게 보내는 방법: 「학생 화면으로 열기」를 누른 상태에서 이 페이지의 공유 링크를 복사하면, 그 링크는 이 수업으로 바로 들어옵니다. 학생이 풀이를 제출하려면 이 페이지를 「참여자(Contributor)」 이상으로 공유해야 합니다.</p>`;
  el.innerHTML = `<div class="inner"><h1>수업</h1><p class="lead">만드는 단위는 캔버스, 학생에게 전달하는 단위는 수업입니다. 캔버스를 순서대로 묶어 한 차시를 구성하세요.</p><div class="two"><aside class="llist"><button type="button" class="pri" id="lNew">새 수업</button>${list}<button type="button" id="lEx">예시 수업 만들기</button></aside><div class="ldet">${det}</div></div></div>`;
}
const markL = () => { Ldirty = true; const s = $('#lState'); if (s) s.textContent = '저장하지 않은 변경이 있습니다'; };
async function saveLesson(L) { const { id, ...d } = L; d.at = Date.now(); L.at = d.at; await Store.set('lessons', id, d); Ldirty = false; }
$('#v-lessons').addEventListener('input', e => {
  const L = lessons.find(l => l.id === curL); if (!L) return; const t = e.target;
  if (t.id === 'lTitle') L.title = t.value; else if (t.dataset.pf) L.pages[+t.dataset.i][t.dataset.pf] = t.value; else return; markL();
});
$('#v-lessons').addEventListener('change', e => { const L = lessons.find(l => l.id === curL); if (!L) return; if (e.target.id === 'lGrade') { L.grade = e.target.value; markL(); } else if (e.target.id === 'lOpen') { L.open = e.target.checked; markL(); } });
$('#v-lessons').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const L = lessons.find(l => l.id === curL);
  try {
    if (b.dataset.play) { go('lesson-' + b.dataset.play); }
    else if (b.dataset.l) { if (Ldirty && L) await saveLesson(L); curL = b.dataset.l; drawLessons(); }
    else if (b.id === 'lNew') { if (Ldirty && L) await saveLesson(L); const n = fixLesson({ id: uid('l'), title: '새 수업', grade: '', open: true, pages: [] }); await saveLesson(n); lessons.unshift(n); curL = n.id; drawLessons(); }
    else if (b.id === 'lEx') { const ex = examples(), n = fixLesson({ id: uid('l'), title: '예시 수업: 분수와 도형 맛보기', grade: '초3', open: true, pages: [ex[0], ex[2], ex[4]].map(c => ({ title: c.title, prompt: c.items[0].txt, items: c.items, strokes: [], bg: c.bg })) }); await saveLesson(n); lessons.unshift(n); curL = n.id; drawLessons(); toast('예시 수업을 만들었습니다.'); }
    else if (!L) return;
    else if (b.dataset.pg) {
      const i = +b.dataset.i, p = L.pages;
      if (b.dataset.pg === 'up') [p[i - 1], p[i]] = [p[i], p[i - 1]]; else if (b.dataset.pg === 'down') [p[i + 1], p[i]] = [p[i], p[i + 1]]; else if (b.dataset.pg === 'rm') p.splice(i, 1);
      else if (b.dataset.pg === 'edit') { if (Ldirty) await saveLesson(L); exitPlay(true); go('canvas'); requestAnimationFrame(() => { loadCanvas({ ...p[i], id: null }); toast('고친 뒤 「수업에 담기」로 다시 담고, 예전 캔버스는 수업에서 빼 주세요.'); }); return; }
      markL(); drawLessons();
    }
    else if (b.id === 'lAddCur') { L.pages.push({ title: E.title || '제목 없는 캔버스', prompt: '', ...(editStash ? clone(editStash.S) : curScene()) }); markL(); drawLessons(); }
    else if (b.id === 'lAddLib') {
      let rows = []; try { rows = await Store.list('canvases'); } catch (er) { /* examples only */ } rows = rows.concat(examples());
      openModal('라이브러리에서 담기', `<div class="pick">${rows.map(c => `<label><input type="checkbox" value="${esc(c.id)}"> ${esc(c.title || '제목 없음')} <span class="meta">${esc(c.grade || '')}${c.ex ? ' 예시' : ''}</span></label>`).join('')}</div>`, [{ label: '취소' }, { label: '담기', pri: true, fn() { $$('#modal input:checked').forEach(i => { const c = rows.find(x => x.id === i.value); if (c) L.pages.push({ title: c.title || '', prompt: '', ...cleanScene(c) }); }); markL(); drawLessons(); } }]);
    }
    else if (b.id === 'lSave') { await saveLesson(L); drawLessons(); toast('수업을 저장했습니다.'); }
    else if (b.id === 'lPlay') { if (Ldirty) await saveLesson(L); go('lesson-' + L.id); }
    else if (b.id === 'lRep') { repL = L.id; go('reports'); }
    else if (b.id === 'lDel') openModal('수업 삭제', `<p>「${esc(L.title)}」 수업을 삭제합니다. 학생이 제출한 풀이 기록은 남지만 리포트에서 이 수업을 고를 수 없게 됩니다.</p>`, [{ label: '취소' }, { label: '삭제', pri: true, async fn() { await Store.del('lessons', L.id); lessons = lessons.filter(l => l.id !== L.id); curL = lessons[0] ? lessons[0].id : null; Ldirty = false; drawLessons(); } }]);
  } catch (er) { saveErr(er); }
});

/* ---------- play (student) mode ---------- */
async function startPlay(id) {
  await Store.ready; let L = null;
  try { L = await Store.get('lessons', id); } catch (e) { /* handled below */ }
  if (!L || !(L.pages || []).length) { toast('수업을 찾을 수 없거나 캔버스가 없습니다.'); go('lessons'); return; }
  L = fixLesson(L);
  if (!play) editStash = { S: curScene(), E: { ...E } };
  play = { lesson: L, idx: -1, rec: L.pages.map(() => null) };
  showView('canvas'); $('#editBar').hidden = true; $('#playBar').hidden = false; $('#plTitle').textContent = L.title || '수업';
  requestAnimationFrame(() => playPage(0));
}
function stashPlay() { if (play && P) { P.state = curScene(); P.elapsed = pNow(); P.resume = Date.now(); } }
function playPage(i) {
  stashPlay(); play.idx = i; const pg = play.lesson.pages[i]; let r = play.rec[i];
  if (!r) { const start = clone({ items: pg.items, strokes: pg.strokes, bg: pg.bg }); r = play.rec[i] = { start, state: clone(start), last: clone(start), log: [], undo: 0, elapsed: 0, resume: Date.now() }; }
  P = null; S = clone(r.state); sel = []; $('#bgSel').value = S.bg; resetHist(); r.resume = Date.now(); P = r;
  $('#plPrompt').textContent = pg.prompt || pg.title || ''; $('#plPage').textContent = `${i + 1} / ${play.lesson.pages.length}`;
  $('#plPrev').disabled = i === 0; $('#plNext').disabled = i === play.lesson.pages.length - 1; updateCtx(); draw(); fitView();
}
async function submitPlay(quiet) {
  if (!play) return; stashPlay(); const L = play.lesson, done = [];
  try {
    const cur = (await Store.get('reports', Store.uid)) || {}, subs = cur.subs && typeof cur.subs === 'object' ? clone(cur.subs) : {};
    for (let i = 0; i < play.rec.length; i++) {
      const r = play.rec[i]; if (!r || !r.log.length) continue; const key = `${L.id}_p${i}`;
      let log = r.log; if (JSON.stringify(log).length > 150000) log = log.map((e, j) => (e.s && j < log.length - 1 ? { ...e, s: undefined } : e));
      await Store.set(`reports/${Store.uid}/logs`, key, { start: r.start, log: JSON.parse(JSON.stringify(log)) });
      subs[key] = { n: r.log.length, dur: Math.round(r.elapsed), undo: r.undo, at: Date.now() }; done.push(i + 1);
    }
    if (done.length) await Store.set('reports', Store.uid, { subs });
    if (!quiet) toast(done.length ? `${done.join(', ')}번 캔버스의 풀이를 제출했습니다.` : '아직 움직인 교구가 없어 제출할 풀이가 없습니다.');
  } catch (e) { toast(e && e.code === 'invalid_argument' ? '제출할 권한이 없습니다. 선생님께 이 페이지를 참여자 이상으로 공유해 달라고 말씀해 주세요.' : '제출하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); }
}
function exitPlay(silent) {
  if (!play) return; play = null; P = null; $('#editBar').hidden = false; $('#playBar').hidden = true;
  if (editStash) { const st = editStash; editStash = null; E = st.E; loadCanvas({ ...st.S, title: E.title }, true); }
  if (!silent) go('lessons');
}
$('#plPrev').onclick = () => { if (play.idx > 0) playPage(play.idx - 1); };
$('#plNext').onclick = () => { if (play.idx < play.lesson.pages.length - 1) playPage(play.idx + 1); };
$('#plSubmit').onclick = async e => { e.target.disabled = true; await submitPlay(); e.target.disabled = false; };
$('#plExit').onclick = () => exitPlay();

/* ---------- reports ---------- */
let repL = null;
const fmtDur = ms => { const s = Math.round(N(ms) / 1000); return s >= 60 ? `${Math.floor(s / 60)}분 ${String(s % 60).padStart(2, '0')}초` : `${s}초`; };
async function renderReports() {
  const el = $('#v-reports'); el.innerHTML = `<div class="inner"><h1>리포트</h1><p class="empty">불러오는 중입니다.</p></div>`;
  let reps = [];
  try { await loadLessons(); reps = await Store.list('reports'); } catch (e) { toast('리포트를 불러오지 못했습니다.'); }
  if (!lessons.find(l => l.id === repL)) repL = lessons[0] ? lessons[0].id : null;
  const L = lessons.find(l => l.id === repL); let names = {};
  if (Store.user && reps.length) { try { names = (await Store.user.profiles(reps.map(r => r.id))) || {}; } catch (e) { names = {}; } }
  const rows = L ? reps.filter(r => r.subs && Object.keys(r.subs).some(k => k.startsWith(L.id + '_p'))) : [];
  const nm = (r, i) => r.id === 'me' ? '이 기기에서 푼 풀이' : (r.id === Store.uid ? '나' : (names[r.id] && names[r.id].name) || `학생 ${i + 1}`);
  const total = rows.reduce((a, r) => a + L.pages.filter((_, i) => r.subs[`${L.id}_p${i}`]).length, 0);
  el.innerHTML = `<div class="inner"><h1>리포트</h1><p class="lead">결과가 아니라 풀이 과정을 봅니다. 학생이 교구를 몇 번 움직였는지, 어디에서 오래 멈췄는지 확인하고 처음부터 다시 재생해 보세요.</p>
  <div class="frow"><label for="repSel">수업</label><select id="repSel">${lessons.map(l => `<option value="${esc(l.id)}"${l.id === repL ? ' selected' : ''}>${esc(l.title || '제목 없는 수업')}</option>`).join('') || '<option value="">수업 없음</option>'}</select><button type="button" id="repRe">새로 고침</button>${L ? `<span class="meta">제출한 학생 ${rows.length}명 · 제출된 풀이 ${total}건</span>` : ''}</div>
  ${!L ? '<p class="empty">먼저 수업을 만들어 주세요. 수업을 학생 화면으로 열어 풀이를 제출하면 여기에 기록이 쌓입니다.</p>' : !rows.length ? '<p class="empty">아직 제출된 풀이가 없습니다. 수업 화면에서 「학생 화면으로 열기」를 눌러 직접 풀어 보고 제출하면 어떻게 보이는지 확인할 수 있습니다.</p>' : `<div class="tblwrap"><table><thead><tr><th>학생</th>${L.pages.map((p, i) => `<th>${i + 1}. ${esc(p.title || '캔버스')}</th>`).join('')}</tr></thead><tbody>${rows.map((r, ri) => `<tr><td>${esc(nm(r, ri))}</td>${L.pages.map((p, i) => { const s = r.subs[`${L.id}_p${i}`]; return s ? `<td><span class="st">제출</span><small>조작 ${N(s.n)}회 · ${fmtDur(s.dur)} · 되돌리기 ${N(s.undo)}회</small><button type="button" data-rp="${esc(r.id)}" data-key="${esc(`${L.id}_p${i}`)}" data-nm="${esc(nm(r, ri))} · ${esc(p.title || '캔버스')}">풀이 재생</button></td>` : `<td><span class="st no">미제출</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`}</div>`;
}
$('#v-reports').addEventListener('change', e => { if (e.target.id === 'repSel') { repL = e.target.value; renderReports(); } });
$('#v-reports').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'repRe') renderReports(); else if (b.dataset.rp) openReplay(b.dataset.rp, b.dataset.key, b.dataset.nm); });
async function openReplay(sid, key, title) {
  let d = null; try { d = await Store.get(`reports/${sid}/logs`, key); } catch (e) { /* handled below */ }
  if (!d || !Array.isArray(d.log)) { toast('풀이 기록을 불러오지 못했습니다.'); return; }
  const log = san(d.log).filter(e => e && typeof e === 'object'), states = replayStates(cleanScene(d.start), log).map(s => ({ ...s, items: s.items.filter(i => i && TYPES[i.t]) })), bounds = sceneBounds(states, 40);
  let pi = -1, pg = 0; log.forEach((e, i) => { const g = N(e.t) - (i ? N(log[i - 1].t) : 0); if (g > pg) { pg = g; pi = i; } });
  let k = 0, timer = 0, speed = 1;
  openModal('풀이 재생 · ' + title, `<p class="meta">조작 ${log.length}회 · 걸린 시간 ${fmtDur(log.length ? log[log.length - 1].t : 0)} · 되돌리기 ${log.filter(e => e.a === '되돌리기').length}회${pi >= 0 && pg > 3000 ? ` · 가장 오래 멈춘 곳은 ${pi + 1}번째 조작 앞 (${fmtDur(pg)})` : ''}</p>
  <div class="rp"><div class="rpstage" id="rpStage"></div><ol class="rplog" id="rpLog"><li><button type="button" data-k="0"><b>처음 화면</b><span>0초</span></button></li>${log.map((e, i) => `<li><button type="button" data-k="${i + 1}"${i === pi && pg > 3000 ? ' class="pause" title="가장 오래 멈춘 곳"' : ''}><b>${i + 1}. ${esc(e.a || '조작')}</b><span>${fmtDur(e.t)}</span></button></li>`).join('')}</ol></div>
  <div class="rpctl"><button type="button" class="pri" id="rpPlay">재생</button><input type="range" id="rpK" min="0" max="${log.length}" value="0" aria-label="재생 위치"><span id="rpT" class="pg"></span><label for="rpSp">속도</label><select id="rpSp"><option value="1">1배</option><option value="2">2배</option><option value="4">4배</option></select></div>`, [{ label: '닫기' }], { wide: true, onClose() { clearTimeout(timer); } });
  const show = n => { k = clamp(n, 0, log.length); $('#rpStage').innerHTML = sceneView(states[k], bounds); $('#rpK').value = k; $('#rpT').textContent = `${k} / ${log.length}`; $$('#rpLog button').forEach(b => b.classList.toggle('on', +b.dataset.k === k)); const on = $('#rpLog button.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' }); };
  const stop = () => { clearTimeout(timer); timer = 0; const b = $('#rpPlay'); if (b) b.textContent = '재생'; };
  const tick = () => { if (k >= log.length) { stop(); return; } const gap = clamp(N(log[k].t) - (k ? N(log[k - 1].t) : 0), 250, 1500) / speed; timer = setTimeout(() => { show(k + 1); tick(); }, gap); };
  $('#rpPlay').onclick = () => { if (timer) { stop(); return; } if (k >= log.length) show(0); $('#rpPlay').textContent = '멈춤'; tick(); };
  $('#rpK').oninput = e => { stop(); show(+e.target.value); };
  $('#rpSp').onchange = e => { speed = +e.target.value; };
  $('#rpLog').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { stop(); show(+b.dataset.k); } };
  show(0);
}

/* ---------- 글상자 바로 쓰기 ---------- */
const tEdit = document.createElement('textarea');
tEdit.id = 'tEdit'; tEdit.className = 'tedit'; tEdit.hidden = true; tEdit.setAttribute('aria-label', '글상자 내용'); tEdit.spellcheck = false;
tEdit.placeholder = '글을 입력하세요';
document.querySelector('.stagewrap').appendChild(tEdit);
function placeTextEditor() {
  if (textEditId === null) return; const it = byId(textEditId); if (!it) { textEditId = null; tEdit.hidden = true; return; }
  const T = TYPES.text, fs = N(it.fs) || 22, b = T.bb(it), k = V.k;
  tEdit.style.left = r1(V.x + (it.x + b.x0) * k) + 'px'; tEdit.style.top = r1(V.y + (it.y + b.y0) * k) + 'px';
  tEdit.style.width = r1(Math.max(b.x1 - b.x0, 160) * k) + 'px'; tEdit.style.height = r1((b.y1 - b.y0) * k) + 'px';
  tEdit.style.fontSize = r1(fs * k) + 'px'; tEdit.style.lineHeight = '1.35'; tEdit.style.padding = `${r1(8 * k)}px ${r1(13 * k)}px`;
  tEdit.style.textAlign = it.bd ? 'left' : 'center';
}
function openTextEditor(id) {
  const it = byId(id); if (!it || it.t !== 'text') return;
  if (textEditId !== null && textEditId !== id) tEdit.blur();
  textEditId = id; sel = [id]; it.r = 0; tEdit.value = String(it.txt ?? ''); tEdit.hidden = false; draw(); updateCtx(); placeTextEditor();
  const focusIt = () => { if (textEditId === id) { tEdit.focus(); tEdit.setSelectionRange(tEdit.value.length, tEdit.value.length); } };
  focusIt(); setTimeout(focusIt, 0);
}
function closeTextEditor() {
  if (textEditId === null) return; const id = textEditId, it = byId(id); textEditId = null; tEdit.hidden = true;
  if (!it) { draw(); return; }
  it.txt = tEdit.value.slice(0, 600).replace(/\s+$/, '');
  if (!it.txt.trim()) { S.items = S.items.filter(i => i.id !== id); sel = sel.filter(x => x !== id); commit('글상자 지우기'); }
  else commit('글 쓰기');
}
tEdit.addEventListener('input', () => { const it = byId(textEditId); if (!it) return; it.txt = tEdit.value.slice(0, 600); render(); placeTextEditor(); });
tEdit.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== tEdit) closeTextEditor(); }, 0));
tEdit.addEventListener('keydown', e => { if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); e.stopPropagation(); tEdit.blur(); } });
tEdit.addEventListener('pointerdown', e => e.stopPropagation());
let lastTap = { t: 0, id: null };
stage.addEventListener('dblclick', e => { if (tool !== 'select') return; const g = e.target.closest('[data-id]'), it = g && byId(g.dataset.id); if (it && it.t === 'text') { e.preventDefault(); openTextEditor(it.id); } });

/* ---------- 수 구슬 옵션 창 (마우스 오른쪽 단추) ---------- */
let beadPopOn = false, bpMode = 'opts', bpDetOpen = false;
const LCOL = ['#17262b', '#e23a55', '#2f6fd8', '#2e9e5b', '#f08a3c', '#8a5cd6'];
/* 글자 속성 대상: 행 = 선택한 줄들, 묶음 = 선택한 줄이 속한 묶음의 모든 줄 */
function lblTargets(kind) {
  const its = selItems().filter(i => i.t === 'bead'); if (kind === 'row') return its;
  const out = new Set(); beadStacks(S.items).forEach(g => { if (g.some(i => its.includes(i))) g.forEach(i => out.add(i)); }); return [...out];
}
function textPropsHTML(kind) {
  const t = lblTargets(kind); if (!t.length) return '';
  const f = t[0], row = kind === 'row', fs = row ? rowFs(f) : grpFs(t), c = (row ? f.lc : (t.find(i => i.gc) || {}).gc) || '', b = row ? !!f.lb : !!(t.find(i => i.gb !== undefined) || f).gb, on = row ? f.lab : t.some(i => i.glab);
  return `<div class="tp" data-kind="${kind}">
    <div class="bpop-r"><span class="tpl">크기</span><button type="button" data-tp="fs-" aria-label="글자 작게">−</button><b class="v tpv">${r1(fs)}</b><button type="button" data-tp="fs+" aria-label="글자 크게">+</button><button type="button" data-tp="fs0">기본 크기</button><button type="button" data-tp="bold" aria-pressed="${b}">${b ? '✓ ' : ''}굵게</button></div>
    <div class="bpop-r"><span class="tpl">색</span>${LCOL.map(x => `<button type="button" class="sw${(c || '#17262b') === x ? ' on' : ''}" data-tp="color" data-v="${x}" style="background:${x}" aria-label="글자 색"></button>`).join('')}<input type="color" class="tpc" data-tpc="1" value="${hexOk(c) ? c : '#17262b'}" aria-label="글자 색 직접 고르기"></div>
    ${on ? '' : `<p class="meta">지금은 ${row ? '수 표시(행)' : '수 표시(묶음)'}이 꺼져 있습니다. 위 단추로 켜면 보입니다.</p>`}
  </div>`;
}
function applyTextProp(kind, act, v) {
  const t = lblTargets(kind); if (!t.length) return; const row = kind === 'row', K = row ? { fs: 'lfs', c: 'lc', b: 'lb' } : { fs: 'gfs', c: 'gc', b: 'gb' };
  const cur = row ? rowFs(t[0]) : grpFs(t), bold = !(row ? t[0].lb : (t.find(i => i.gb !== undefined) || t[0]).gb);
  t.forEach(i => {
    if (act === 'fs+') i[K.fs] = Math.min(row ? 90 : 120, Math.round((cur + 1.5) * 2) / 2);
    else if (act === 'fs-') i[K.fs] = Math.max(10, Math.round((cur - 1.5) * 2) / 2);
    else if (act === 'fs0') delete i[K.fs];
    else if (act === 'bold') i[K.b] = bold;
    else if (act === 'color' && hexOk(v)) i[K.c] = v.toLowerCase();
  });
  commit(row ? '수 표시(행) 글자 바꾸기' : '수 표시(묶음) 글자 바꾸기'); refreshBeadPop();
}
function refreshBeadPop() {
  if (!beadPopOn) return; const its = selItems().filter(i => i.t === 'bead'); if (!its.length) { closeBeadPop(); return; }
  const el = $('#bPop');
  if (bpMode === 'row' || bpMode === 'group') { el.innerHTML = `<div class="scp-t">${bpMode === 'row' ? '수 표시(행)' : '수 표시(묶음)'} 글자 속성</div>${textPropsHTML(bpMode)}`; return; }
  const kind = its.length > 1 ? 'group' : 'row';
  el.innerHTML = `<div class="scp-t">수 구슬 ${its.length > 1 ? its.length + '줄 ' : ''}옵션</div><div class="bpop-r">${TYPES.bead.ctl(its[0]).replace(/<span class="hint">[\s\S]*?<\/span>/, '').replace('<span class="sep"></span>', '</div><div class="bpop-r">')}</div>
    <details class="tpdet"${bpDetOpen ? ' open' : ''}><summary>${kind === 'row' ? '수 표시(행)' : '수 표시(묶음)'} 글자 속성</summary>${textPropsHTML(kind)}</details>`;
}
function openBeadPop(x, y, mode) {
  bpMode = mode || 'opts'; bpDetOpen = false; beadPopOn = true; const el = $('#bPop'); el.hidden = false; refreshBeadPop(); if (!beadPopOn) return;
  const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = clamp(x + 4, 8, innerWidth - w - 8) + 'px'; el.style.top = clamp(y + 4, 8, innerHeight - h - 8) + 'px';
}
function closeBeadPop() { beadPopOn = false; $('#bPop').hidden = true; }
stage.addEventListener('contextmenu', e => {
  if (tool !== 'select') return;
  const gl = e.target.closest('[data-glbl]');
  if (gl) { const g = beadStacks(S.items).find(st => st.some(i => i.id === gl.dataset.glbl)); if (g) { sel = g.map(i => i.id); render(); updateCtx(); openBeadPop(e.clientX, e.clientY, 'group'); } return; }
  const g = e.target.closest('[data-id]'), it = g && byId(g.dataset.id);
  if (!it) { closeBeadPop(); closeObjPop(); return; }
  if (it.t !== 'bead') {
    closeBeadPop(); if (!sel.includes(it.id)) { sel = [it.id]; render(); updateCtx(); }
    /* 수직선: 오른쪽 단추로 누른 점·영역을 골라서 속성창에 '점 지우기'·'영역 지우기'가 나오게 한다 */
    if (it.t === 'nline' && sel.length === 1) {
      const a = e.target.closest('[data-act]'), i = a ? +a.dataset.i : -1;
      if (a && (a.dataset.act === 'rg' || a.dataset.act === 'ar' || a.dataset.act === 'pt')) Object.assign(nlSel, { id: it.id, kind: a.dataset.act, i });
      else if (a && a.dataset.act === 't') { const g = TYPES.nline.geo(it), t = g.ticks[i], j = t && Array.isArray(it.pts) ? it.pts.findIndex(p => Array.isArray(p) && qCmp(Q(N(p[0]), N(p[1]) || 1), t.v) === 0) : -1; if (j >= 0) Object.assign(nlSel, { id: it.id, kind: 'pt', i: j }); }
      render(); updateCtx();
    }
    openObjPop(e.clientX, e.clientY); return;
  }
  closeObjPop();
  if (e.target.closest('[data-lbl="row"]')) { sel = [it.id]; render(); updateCtx(); openBeadPop(e.clientX, e.clientY, 'row'); return; }
  if (!sel.includes(it.id)) { sel = [it.id]; render(); updateCtx(); }
  openBeadPop(e.clientX, e.clientY, 'opts');
});
$('#bPop').addEventListener('click', e => {
  const t = e.target.closest('button[data-tp]'); if (t) { applyTextProp(t.closest('.tp').dataset.kind, t.dataset.tp, t.dataset.v); return; }
  const b = e.target.closest('button[data-cmd]'); if (!b) return; runCmd(b.dataset.cmd, b.dataset.v); refreshBeadPop();
});
$('#bPop').addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('tpdet')) bpDetOpen = e.target.open; }, true);
$('#bPop').addEventListener('change', e => { const f = e.target.dataset.f; if (f === 'bc1' || f === 'bc2') beadColorField(f, e.target.value); else if (e.target.dataset.tpc) applyTextProp(e.target.closest('.tp').dataset.kind, 'color', e.target.value); });
document.addEventListener('pointerdown', e => { if (beadPopOn && !e.target.closest('#bPop')) closeBeadPop(); }, true);

/* ---------- 오브젝트 속성창: 선택한 교구를 마우스 오른쪽 단추로 누르면 위 속성 줄의 내용이 창으로 열린다 ---------- */
let objPopOn = false;
const noHint = h => h.replace(/<span class="hint">([\s\S]*?)<\/span>/g, (m, t) => /니다|세요/.test(t) ? '' : m);
const popRow = h => { h = noHint(h).trim(); return h ? `<div class="bpop-r">${h}</div>` : ''; };
function refreshObjPop() {
  if (!objPopOn) return; const its = selItems(), el = $('#oPop');
  if (!its.length || tool !== 'select') { closeObjPop(); return; }
  let t, h = '';
  if (its.length === 1) {
    const it = its[0], T = TYPES[it.t]; t = T.name;
    if (T.ctl) h += T.ctl(it).split('<span class="sep"></span>').map(popRow).join('');
    let r = ''; if (T.rot !== false) r += B('rl', '⟲ 돌리기') + B('rr', '⟳ 돌리기'); if (T.flip) r += B('flip', '뒤집기'); h += popRow(r);
    if (T.col) h += `<div class="bpop-r opop-sw">${SWATCH.map(c => `<button type="button" class="sw${it.c === c ? ' on' : ''}" data-cmd="color" data-v="${c}" style="background:${c}" aria-label="색 바꾸기"></button>`).join('')}</div>`;
  } else if (TYPES[its[0].t].multi && its.every(i => i.t === its[0].t)) { t = `${TYPES[its[0].t].name} ${its.length}${TYPES[its[0].t].unit || '줄'}`; h += TYPES[its[0].t].ctl(its[0]).split('<span class="sep"></span>').map(popRow).join(''); }
  else t = `${its.length}개 선택`;
  h += `<div class="bpop-r opop-act">${B('dup', '복제') + B('front', '맨 앞으로') + B('back', '맨 뒤로')}<button type="button" class="danger" data-cmd="del">지우기</button></div>`;
  const ae = document.activeElement; if (ae && el.contains(ae) && ae.tagName === 'INPUT') return;
  el.innerHTML = `<div class="scp-t">${esc(t)} 속성</div>${h}`;
}
function openObjPop(x, y) {
  objPopOn = true; const el = $('#oPop'); el.hidden = false; refreshObjPop(); if (!objPopOn) return;
  const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = clamp(x + 4, 8, innerWidth - w - 8) + 'px'; el.style.top = clamp(y + 4, 8, innerHeight - h - 8) + 'px';
}
function closeObjPop() { if (!objPopOn) return; objPopOn = false; $('#oPop').hidden = true; }
$('#oPop').addEventListener('click', ctxClick);
/* −/+ 사이 수치 칸: 눌러서 수를 직접 입력한다. 입력한 수가 될 때까지 −/+ 동작을 되풀이하므로 모든 교구에 똑같이 쓸 수 있다 */
function stepRead(it, a) { const h = TYPES[it.t].ctl(it), i = h.indexOf(`data-sa="${a}"`); if (i < 0) return null; const m = h.slice(i).match(/value="([^"]*)"/); const v = m ? parseFloat(m[1]) : NaN; return isNaN(v) ? null : v; }
function stepSet(inp) {
  const a = inp.dataset.sa, b = inp.dataset.sb, t = parseFloat(String(inp.value).replace(/[−–]/g, '-'));
  const its = selItems().filter(i => TYPES[i.t].cmd && stepRead(i, a) !== null);
  if (isNaN(t) || !its.length) { updateCtx(); refreshBeadPop(); return; }
  let changed = false;
  its.forEach(it => {
    for (let g = 0; g < 800; g++) {
      const cur = stepRead(it, a); if (cur === null || cur === t) break;
      const up = t > cur, keep = clone(it); TYPES[it.t].cmd(it, up ? b : a); const nv = stepRead(it, a);
      if (nv === null || nv === cur) break;
      if (up ? nv > t : nv < t) { if (Math.abs(nv - t) > Math.abs(cur - t)) { Object.keys(it).forEach(k => delete it[k]); Object.assign(it, keep); } else changed = true; break; }
      changed = true;
    }
  });
  if (changed) commit('값 바꾸기'); else updateCtx();
  refreshBeadPop();
}
document.addEventListener('change', e => { if (e.target.classList && e.target.classList.contains('stepin')) stepSet(e.target); });
document.addEventListener('keydown', e => { const t = e.target; if (!(t.classList && t.classList.contains('stepin'))) return; if (e.key === 'Enter') { e.preventDefault(); t.blur(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); updateCtx(); refreshBeadPop(); } e.stopPropagation(); }, true);
const isNumBox = t => t && t.classList && (t.classList.contains('stepin') || t.id === 'zLabel');
document.addEventListener('focusin', e => { const t = e.target; if (isNumBox(t)) { t._jf = true; t.select(); } });
document.addEventListener('mouseup', e => { const t = e.target; if (isNumBox(t) && t._jf) { e.preventDefault(); t._jf = false; t.select(); } });
$('#oPop').addEventListener('input', ctxInput);
$('#oPop').addEventListener('change', ctxChange);
$('#oPop').addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('pointerdown', e => { if (objPopOn && !e.target.closest('#oPop, #mfe, #scPop, .mfe')) closeObjPop(); }, true);

/* ---------- 수직선 위 세 칸 (① 시작 ② 첫 작은 눈금 ③ 첫 큰 눈금) ---------- */
const nlBoxes = ['b1', 'b2', 'b3'].map((nf, i) => {
  const b = document.createElement('input'); b.type = 'text'; b.className = 'mathin nlbox'; b.dataset.nf = nf; b.hidden = true; b.autocomplete = 'off';
  b.setAttribute('aria-label', ['① 시작 값', '② 첫 작은 눈금 값', '③ 첫 큰 눈금 값'][i]);
  b.addEventListener('pointerdown', e => e.stopPropagation()); document.querySelector('.stagewrap').appendChild(b); return b;
});
function placeNlBoxes() {
  const it = sel.length === 1 ? byId(sel[0]) : null, show = it && it.t === 'nline' && tool === 'select' && !$('#v-canvas').hidden;
  if (!show) { nlBoxes.forEach(b => { if (document.activeElement !== b) b.hidden = true; }); return; }
  const T = TYPES.nline, g = T.geo(it), vals = T.boxVals(g), a = rad(N(it.r)), c = Math.cos(a), sn = Math.sin(a), placed = [];
  vals.forEach((bv, i) => {
    const b = nlBoxes[i]; if (!bv) { if (document.activeElement !== b) b.hidden = true; return; }
    if (document.activeElement !== b) b.value = i === 0 ? g.raw.S : fmtInput(bv.v, g.style, g.dp);
    /* 칸 크기도 화면 배율에 맞춰 수직선 숫자와 비슷한 크기로 */
    const w = clamp(b.value.length * 8 + 16, 28, 80) * V.k, lx = -g.L / 2 + qNum(qSub(bv.v, g.S)) * g.PU, sx = V.x + (it.x + lx * c) * V.k;
    /* 칸끼리 겹치면 한 줄 아래에 놓는다 */
    let row = 0; while (placed.some(p => p.row === row && Math.abs(p.sx - sx) < (p.w + w) / 2 + 4)) row++;
    placed.push({ sx, w, row });
    const ly = 40 + row * 26, wx = it.x + lx * c - ly * sn, wy = it.y + lx * sn + ly * c;
    b.hidden = false; b.style.width = w + 'px'; b.style.height = r1(22 * V.k) + 'px'; b.style.fontSize = r1(13 * V.k) + 'px'; b.style.borderRadius = r1(4 * V.k) + 'px'; b.style.left = r1(V.x + wx * V.k) + 'px'; b.style.top = r1(V.y + wy * V.k) + 'px';
  });
}

/* ---------- 수식 편집기: 값 칸을 누르면 열린다 (정수·소수 / 분수 / 대분수) ---------- */
const mfe = document.createElement('div'); mfe.id = 'mfe'; mfe.className = 'mfe'; mfe.hidden = true; mfe.setAttribute('role', 'dialog'); mfe.setAttribute('aria-label', '수식 편집기'); document.body.appendChild(mfe);
let mfeIn = null, mfeOrig = '', mfeMode = 'dec', mfeTgt = null, mfeItem = null;
const mfeFrac = (n, d, w) => `<span class="mfx">${w ? `<span class="mfw">${w}</span>` : ''}<span class="mff"><span>${n}</span><span>${d}</span></span></span>`;
function mfePreview() {
  const p = parseVal(mfeIn ? mfeIn.value : ''), el = $('.mfe-pv', mfe); if (!el) return;
  if (!p) { el.innerHTML = `<span class="mfe-bad">${mfeIn && mfeIn.value.trim() ? '알 수 없는 값' : '값을 입력하세요'}</span>`; return; }
  const sg = p.n < 0 ? '−' : '', a = Math.abs(p.n);
  if (p.d === 1 && p.mode !== 'frac') el.textContent = sg + a;
  else if (p.mode === 'dec') el.textContent = sg + fmtInput(Q(a, p.d), 'dec', p.dp);
  else if (p.mixed && a > p.d) el.innerHTML = sg + mfeFrac(a % p.d, p.d, Math.floor(a / p.d));
  else el.innerHTML = sg + mfeFrac(a, p.d);
}
function mfeParts() { const t = (mfeIn.value || '').replace(/[−–]/g, '-').trim(); let m; if ((m = t.match(/^(-?\d+)\s+(\d+)\/(\d+)$/))) return { w: m[1], n: m[2], d: m[3] }; if ((m = t.match(/^(-?\d*)\/(\d*)$/))) return { w: '', n: m[1], d: m[2] }; return { w: '', n: t, d: '' }; }
function mfeRender() {
  const P = mfeMode === 'dec' ? null : mfeParts(), key = k => `<button type="button" data-k="${k}">${{ bs: '⌫', '-': '−' }[k] || k}</button>`;
  mfe.innerHTML = `<div class="scp-t">수식 편집기</div><div class="mfe-pv" aria-live="polite"></div>
    <div class="segbtn three mfe-md">${[['dec', '정수·소수'], ['frac', '분수'], ['mixed', '대분수']].map(([m, l]) => `<button type="button" data-m="${m}" aria-pressed="${mfeMode === m}">${l}</button>`).join('')}</div>
    ${P ? `<div class="mfe-fr">${mfeMode === 'mixed' ? `<input type="text" class="mfe-f" data-p="w" value="${esc(P.w)}" aria-label="자연수" inputmode="numeric">` : ''}<span class="mfe-st"><input type="text" class="mfe-f" data-p="n" value="${esc(P.n)}" aria-label="분자" inputmode="numeric"><i></i><input type="text" class="mfe-f" data-p="d" value="${esc(P.d)}" aria-label="분모" inputmode="numeric"></span></div>` : ''}
    <div class="mfe-kp">${['7', '8', '9', 'bs', '4', '5', '6', '-', '1', '2', '3', '.', '0', '/'].map(key).join('')}<button type="button" data-k="ok" class="pri">확인</button></div>`;
  mfePreview();
}
function mfeCompose() {
  if (mfeMode === 'dec') return; const f = p => ($(`.mfe-f[data-p="${p}"]`, mfe) || {}).value || '';
  mfeIn.value = mfeMode === 'mixed' ? `${f('w')} ${f('n')}/${f('d')}`.trim() : `${f('n')}/${f('d')}`; mfePreview();
}
function mfeOpen(inp) {
  if (mfeIn === inp) return; if (mfeIn) mfeCommit();
  mfeIn = inp; mfeOrig = inp.value; mfeTgt = inp; mfeItem = sel.length === 1 ? sel[0] : null;
  const p = parseVal(inp.value); mfeMode = p && p.mode === 'frac' ? (p.mixed ? 'mixed' : 'frac') : 'dec';
  mfe.hidden = false; mfeRender(); mfePlace();
}
function mfePlace() { if (!mfeIn) return; const r = mfeIn.getBoundingClientRect(), w = mfe.offsetWidth, h = mfe.offsetHeight; let y = r.bottom + 6; if (y + h > innerHeight - 8) y = Math.max(8, r.top - h - 6); mfe.style.left = clamp(r.left, 8, innerWidth - w - 8) + 'px'; mfe.style.top = y + 'px'; }
function mfeClose() { mfe.hidden = true; mfeIn = null; mfeTgt = null; }
function mfeCommit() {
  const inp = mfeIn, item = mfeItem && byId(mfeItem); if (!inp) return; const val = inp.value, changed = val.trim() !== mfeOrig.trim(); mfeClose();
  if (changed && item && item.t === 'nline') applyNf(item, inp.dataset.nf, val); else if (!changed) placeNlBoxes();
}
function mfeCancel() { if (!mfeIn) return; mfeIn.value = mfeOrig; const inp = mfeIn; mfeClose(); inp.blur(); placeNlBoxes(); }
function mfeOk() { if (!mfeIn) return; const inp = mfeIn; mfeCommit(); inp.blur(); }
document.addEventListener('focusin', e => { const t = e.target; if (t.classList && t.classList.contains('mathin')) mfeOpen(t); else if (t.classList && t.classList.contains('mfe-f')) mfeTgt = t; });
document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (mfeIn && a !== mfeIn && !mfe.contains(a)) mfeCommit(); }, 0));
mfe.addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); e.stopPropagation(); });
mfe.addEventListener('click', e => {
  const m = e.target.closest('[data-m]'), k = e.target.closest('[data-k]'); if (!mfeIn) return;
  if (m) {
    const p = parseVal(mfeIn.value), to = m.dataset.m;
    if (p) mfeIn.value = to === 'dec' ? fmtInput(p, 'dec', p.dp) : fmtInput(p.d === 1 && to !== 'dec' ? p : p, to === 'mixed' ? 'mixed' : 'frac');
    if (p && to !== 'dec' && p.d === 1) mfeIn.value = `${p.n}/1`;
    if (!p && to !== 'dec' && !mfeIn.value.includes('/')) mfeIn.value = (mfeIn.value || '') + '/';
    mfeMode = to; mfeRender(); mfePlace(); const f = $('.mfe-f[data-p="n"]', mfe); (f || mfeIn).focus(); if (to === 'dec' && p && p.d !== 1 && mfeIn.value.includes('/')) toast('이 분수는 소수로 딱 떨어지지 않아 분수로 둡니다.'); return;
  }
  if (!k) return; const key = k.dataset.k;
  if (key === 'ok') { mfeOk(); return; }
  let t = mfeTgt && (mfeTgt === mfeIn || mfe.contains(mfeTgt)) ? mfeTgt : mfeIn;
  if (key === '/' && mfeMode !== 'dec' && t !== mfeIn) { const d = $('.mfe-f[data-p="d"]', mfe); if (d) { d.focus(); mfeTgt = d; } return; }
  const st = t.selectionStart ?? t.value.length, en = t.selectionEnd ?? st;
  if (key === 'bs') { if (st === en && st > 0) t.setRangeText('', st - 1, st, 'end'); else t.setRangeText('', st, en, 'end'); }
  else t.setRangeText(key, st, en, 'end');
  t.focus(); t.dispatchEvent(new Event('input', { bubbles: true }));
});
mfe.addEventListener('input', e => { if (e.target.classList.contains('mfe-f')) mfeCompose(); });
document.addEventListener('input', e => { if (mfeIn && e.target === mfeIn) mfePreview(); });
document.addEventListener('keydown', e => {
  if (!mfeIn) return; const inside = e.target === mfeIn || mfe.contains(e.target); if (!inside) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); mfeCancel(); }
  else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); mfeOk(); }
  else if (e.key === '/' && e.target.dataset.p === 'n') { e.preventDefault(); const d = $('.mfe-f[data-p="d"]', mfe); if (d) d.focus(); }
}, true);

/* ---------- routing ---------- */
const VIEWS = ['canvas', 'library', 'lessons', 'reports'];
function showView(v) { VIEWS.forEach(n => { $('#v-' + n).hidden = n !== v; }); $$('#nav button').forEach(b => { const on = b.dataset.view === v; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); }
function go(v) { try { if (location.hash !== '#' + v) location.hash = v; } catch (e) { /* hash unavailable */ } route(v); }
let lastRoute = '';
function route(force) {
  let h = typeof force === 'string' ? force : (location.hash || '').replace(/^#/, ''); if (!h) h = 'canvas';
  if (h === lastRoute && typeof force !== 'string') return; lastRoute = h;
  if (h.startsWith('lesson-')) { startPlay(h.slice(7)); return; }
  if (!VIEWS.includes(h)) h = 'canvas';
  if (play && h !== 'canvas') { submitPlay(true); exitPlay(true); }
  if (h === 'reports' && !canWrite()) h = 'lessons';
  showView(h);
  if (h === 'library') renderLibrary(); else if (h === 'lessons') renderLessons(); else if (h === 'reports') renderReports(); else requestAnimationFrame(() => { if (needFit) fitView(); });
}
window.addEventListener('hashchange', () => route());
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) go(b.dataset.view); });
window.addEventListener('resize', () => { if (!$('#v-canvas').hidden && !S.items.length) fitView(); });

/* ---------- start ---------- */
buildPalette(); refreshToolLabels(); setTool('select');
/* 수식입력기에서 '빈 캔버스'로 열었을 때(?blank=1)는 예시 대신 빈 캔버스로 시작 */
const BLANK = (() => { try { return new URLSearchParams(location.search).get('blank') === '1'; } catch (e) { return false; } })();
if (BLANK) loadCanvas({ items: [], strokes: [], bg: 'grid', title: '' });
else loadCanvas({ ...examples()[0], title: '예시: 분수 막대로 크기 비교하기' }); E.libId = null;
Store.ready = Store.init().then(() => {
  const p = $('#storeState');
  if (Store.shared) { p.textContent = Store.admin ? '공유 저장소 연결됨' : '학생 화면'; p.className = 'pill ok'; p.title = '저장한 자료와 수업, 풀이 기록이 이 페이지를 여는 사람들과 공유됩니다.'; }
  else { p.textContent = '이 기기에만 저장'; p.className = 'pill warn'; p.title = '지금은 공유 저장소에 연결되지 않아, 자료가 이 브라우저에만 저장됩니다.'; }
  if (!canWrite()) { $$('#nav [data-view=reports]').forEach(b => { b.hidden = true; }); $('#btnSave').hidden = true; $('#btnToLesson').hidden = true; }
  const h = (location.hash || '').replace(/^#/, ''); if (h === 'library' || h === 'lessons' || h === 'reports') { lastRoute = ''; route(); }
});
route();

/* ---------- 수식입력기 안에서 열렸을 때: 캔버스를 그림(PNG)으로 만들어 수식입력기로 내보내기 ---------- */
(function () {
  if (window.parent === window) return;
  const btn = document.getElementById('btnToMx'); if (!btn) return;
  btn.hidden = false;
  const NS = 'http://www.w3.org/2000/svg';
  const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'font-family', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline', 'paint-order', 'visibility', 'display'];
  const inline = (o, c) => {
    if (o.nodeType !== 1) return;
    const cs = getComputedStyle(o); let st = '';
    PROPS.forEach(p => { const v = cs.getPropertyValue(p); if (v) st += p + ':' + v + ';'; });
    c.setAttribute('style', (c.getAttribute('style') || '') + ';' + st);
    for (let i = 0; i < o.children.length && i < c.children.length; i++) inline(o.children[i], c.children[i]);
  };
  async function stagePng() {
    const scene = document.getElementById('scene'); if (!scene) return null;
    let bb; try { bb = scene.getBBox(); } catch (e) { return null; }
    if (!bb.width || !bb.height) return null;
    const pad = 24, x = bb.x - pad, y = bb.y - pad, w = bb.width + 2 * pad, h = bb.height + 2 * pad;
    const k = Math.min(2, 2400 / Math.max(w, h));
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('xmlns', NS); svg.setAttribute('width', Math.round(w * k)); svg.setAttribute('height', Math.round(h * k));
    svg.setAttribute('viewBox', x + ' ' + y + ' ' + w + ' ' + h);
    document.querySelectorAll('svg defs').forEach(d => svg.appendChild(d.cloneNode(true)));
    const bg = document.createElementNS(NS, 'rect');
    bg.setAttribute('x', x); bg.setAttribute('y', y); bg.setAttribute('width', w); bg.setAttribute('height', h); bg.setAttribute('fill', '#ffffff');
    svg.appendChild(bg);
    const cl = scene.cloneNode(true); inline(scene, cl); cl.removeAttribute('class'); svg.appendChild(cl);
    const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    const img = new Image();
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = src; });
    const cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/png');
  }
  btn.onclick = async () => {
    try {
      const png = await stagePng();
      if (!png) { toast('내보낼 교구나 그림이 아직 없어요.'); return; }
      window.parent.postMessage({ type: 'mx-export', from: 'GeoCan i', images: [png] }, '*');
      toast('수식입력기로 보냈어요.');
    } catch (e) { toast('그림으로 만들지 못했어요. 다시 시도해 주세요.'); }
  };
})();
