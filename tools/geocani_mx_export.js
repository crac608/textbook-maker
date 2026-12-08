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
