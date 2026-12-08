"""GeoCan(최신 단독판)에 '수식입력기로 내보내기' 연결을 다시 넣는다.
MathNote 안에 iframe 으로 열렸을 때(?blank=1) 캡쳐를 postMessage({type:'mx-export'}) 로 보낸다.
이미 들어가 있으면 아무것도 하지 않는다."""
import sys, pathlib
p = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'apps/geocan/index.html')
s = p.read_text(encoding='utf-8')
if "type:'mx-export'" in s:
    print('already patched'); sys.exit(0)

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        sys.exit(f'anchor found {n}x (want {count}): {old[:70]!r}')
    s = s.replace(old, new)

rep('<button class="btn ok" type="button" id="cap-export">일괄 내보내기</button>\n',
    '<button class="btn ok" type="button" id="cap-export">일괄 내보내기</button>\n'
    '    <button class="btn ok" type="button" id="cap-mx" hidden>수식입력기로 내보내기</button>\n')
rep("(function(){\n'use strict';\n",
    "(function(){\n'use strict';\n"
    "/* 수식입력기에서 '빈 캔버스'로 열었을 때(?blank=1): 지난 작업·캡쳐를 불러오지 않고, 평소 작업도 덮어쓰지 않음 */\n"
    "const BLANK = (() => { try{ return new URLSearchParams(location.search).get('blank') === '1'; }catch(e){ return false; } })();\n")
rep("let capBox = null, capSel = null, inShot = false, shots = [];\n",
    "let capBox = null, capSel = null, inShot = false, shots = [];\nwindow.__geoShots = () => shots;\n")
rep("function save(){\n  try{ localStorage.setItem('ezgeo-v1', JSON.stringify({S:JSON.parse(snapshot()), opt})); }catch(e){}\n",
    "function save(){\n  try{\n"
    "    if(BLANK){ // 빈 캔버스 모드: 설정(단축키 등)만 저장하고, 평소 작업 내용은 그대로 둠\n"
    "      const d = JSON.parse(localStorage.getItem('ezgeo-v1') || 'null');\n"
    "      if(d && d.S){ d.opt = opt; localStorage.setItem('ezgeo-v1', JSON.stringify(d)); }\n"
    "      return;\n    }\n"
    "    localStorage.setItem('ezgeo-v1', JSON.stringify({S:JSON.parse(snapshot()), opt}));\n  }catch(e){}\n")
rep("    const d = JSON.parse(localStorage.getItem('ezgeo-v1'));\n    if(d && d.S && Array.isArray(d.S.points)){ S = d.S;",
    "    const d = JSON.parse(localStorage.getItem('ezgeo-v1'));\n"
    "    if(d && d.S && Array.isArray(d.S.points) && BLANK){ Object.assign(opt, d.opt||{}); opt.keys = Object.assign({...DEFAULT_KEYS}, (d.opt||{}).keys||{}); return true; }\n"
    "    if(d && d.S && Array.isArray(d.S.points)){ S = d.S;")
rep("const capDB = (() => {\n  let dbp = null;\n",
    "const capDB = (() => {\n"
    "  if(BLANK){ const ok = () => Promise.resolve(); return {all:() => Promise.resolve([]), put:ok, del:ok, clear:ok}; } // 빈 캔버스 모드: 캡쳐는 이번 작업에서만\n"
    "  let dbp = null;\n")
rep("  $('cap-export').disabled = $('cap-clear').disabled = !shots.length;\n",
    "  $('cap-export').disabled = $('cap-clear').disabled = !shots.length;\n"
    "  { const m = $('cap-mx'); if(m) m.disabled = !shots.length; }\n")
rep("if(!load()){\n", "if(!load() && !BLANK){\n")
# 마지막 IIFE 끝 뒤에 내보내기 스크립트 추가
tail = "}catch(e){}\n})();\n</script>"
i = s.rfind(tail)
if i < 0: sys.exit('tail anchor missing')
s = s[:i] + "}catch(e){}\n})();\n</script>\n<script>\n" \
    "/* 수식입력기 안에서 열렸을 때만 보이는 '수식입력기로 내보내기' */\n(function(){\n" \
    "  if(window.parent===window) return;\n" \
    "  var b=document.getElementById('cap-mx'); if(!b) return;\n" \
    "  b.hidden=false; b.disabled=!window.__geoShots().length;\n" \
    "  b.onclick=function(){\n" \
    "    var shots=window.__geoShots(); if(!shots.length) return;\n" \
    "    window.parent.postMessage({type:'mx-export',from:'GeoCan',images:shots.map(function(x){return x.url})},'*');\n" \
    "    document.getElementById('cap-msg').textContent='수식입력기로 보냈어요.';\n" \
    "  };\n})();\n</script>" + s[i+len(tail):]
p.write_text(s, encoding='utf-8')
print('patched', p)
