"""GeoCan i(최신 단독판)에 '수식입력기로 내보내기' 연결을 다시 넣는다. 이미 있으면 그대로 둔다."""
import sys, pathlib
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'apps/geocani')
js, html = root / 'app.js', root / 'index.html'
exp = pathlib.Path(__file__).with_name('geocani_mx_export.js').read_text(encoding='utf-8')
s = js.read_text(encoding='utf-8'); h = html.read_text(encoding='utf-8')
if "type: 'mx-export'" not in s:
    old = "loadCanvas({ ...examples()[0], title: '예시: 분수 막대로 크기 비교하기' }); E.libId = null;\n"
    assert s.count(old) == 1, 'start anchor'
    s = s.replace(old,
        "/* 수식입력기에서 '빈 캔버스'로 열었을 때(?blank=1)는 예시 대신 빈 캔버스로 시작 */\n"
        "const BLANK = (() => { try { return new URLSearchParams(location.search).get('blank') === '1'; } catch (e) { return false; } })();\n"
        "if (BLANK) loadCanvas({ items: [], strokes: [], bg: 'grid', title: '' });\n"
        "else loadCanvas({ ...examples()[0], title: '예시: 분수 막대로 크기 비교하기' }); E.libId = null;\n")
    s = s.rstrip('\n') + '\n\n' + exp
    js.write_text(s, encoding='utf-8'); print('patched', js)
if 'btnToMx' not in h:
    old = '<button type="button" id="btnNew">새 캔버스</button>\n'
    assert h.count(old) == 1, 'button anchor'
    h = h.replace(old, old + '          <button type="button" id="btnToMx" class="pri" hidden>수식입력기로 내보내기</button>\n')
    html.write_text(h, encoding='utf-8'); print('patched', html)
