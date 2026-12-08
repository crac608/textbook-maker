"""apps/mathnote/index.html 에서 MathEditor 모듈만 떼어 builder/vendor/matheditor.js 로 저장한다.
MathNote 를 고친 뒤에는 이 스크립트를 다시 실행하면 교재 제작기에도 반영된다."""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / 'apps/mathnote/index.html').read_text(encoding='utf-8')
a = s.index('/* ===== MathEditor 모듈 시작'); b = s.index('/* ===== MathEditor 모듈 끝 ===== */') + len('/* ===== MathEditor 모듈 끝 ===== */')
out = root / 'builder/vendor/matheditor.js'
out.write_text('/* 자동 생성: tools/extract_matheditor.py — 직접 고치지 말고 apps/mathnote/index.html 을 고치세요 */\n' + s[a:b] + '\n', encoding='utf-8')
print('wrote', out, len(s[a:b]), 'chars')
