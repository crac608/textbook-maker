# 교재제작툴 (textbook-maker)

수학교재 HWP 템플릿(개념·유형·연습문제·실전기출)을 그대로 따르는 교재 제작 도구입니다.
**텍스트(수식 포함)와 이미지만 입력하면** 템플릿 디자인이 적용된 쪽이 자동으로 만들어지고,
**PDF**와 **PNG 이미지**로 내보낼 수 있습니다.

- 포맷: **A4**(210×297mm), **1920×1080**(16:9 화면)
- 입력: MathNote 수식입력기 + GeoCan / GeoCan i 작도 앱 (그림은 "수식입력기로 내보내기"로 바로 삽입)
- 출력: PDF(브라우저 인쇄 또는 CLI), PNG(쪽마다 한 장, 여러 쪽이면 ZIP)

## 폴더 구조

```
index.html            시작 화면 (교재 편집기 · 앱 3개 링크)
builder/              교재 편집기
  index.html          편집기 화면 (왼쪽 입력, 오른쪽 미리보기)
  app.js / app.css    편집기 UI
  layout.js           쪽 나누기·2단 배치 엔진 (window.TB)
  book.css            템플릿 디자인 (A4 / 1920×1080 공통, em 단위)
  sample.js           예시 교재 (템플릿 4종 내용 재현)
  render.html         내보내기 전용 페이지 (CLI가 사용)
  vendor/             matheditor.js(MathNote에서 추출), html-to-image.js
apps/
  mathnote/           MathNote (수식입력기)
  geocan/             GeoCan (작도) — 수식입력기 내보내기 기능 패치됨
  geocani/            GeoCan i (작도) — 수식입력기 내보내기 기능 패치됨
templates/hwpx/       원본 HWPX 템플릿 4종 (디자인 기준)
tools/                내보내기 CLI, 앱 패치/추출 스크립트
```

## 실행

정적 파일만으로 동작합니다. 앱을 iframe으로 띄우므로 `file://`로 열면 브라우저가 막을 수 있어
간단한 로컬 서버(또는 GitHub Pages)로 여는 것을 권장합니다.

```bash
npx serve .
```

브라우저에서 `http://localhost:3000/` → **교재 편집기**.
GitHub Pages(Settings → Pages → main 브랜치 / root)를 켜면 설치 없이 웹에서 바로 쓸 수 있습니다.

## 사용법

1. 상단에서 포맷(A4 / 1920×1080)을 고릅니다. 같은 내용이 두 포맷 모두로 배치됩니다.
2. 왼쪽에서 교재 정보(과목·교재명·시작 쪽)를 넣고 섹션을 추가합니다: **+개념 +유형 +연습문제 +실전 기출**.
3. 섹션 안에 블록(개념, PLUS, 확인 문제, 유형, 문제…)을 추가하고 내용을 입력합니다.
   - 입력칸은 MathNote 수식입력기입니다. 툴바의 GeoCan / GeoCan i 버튼으로 작도 후
     "수식입력기로 내보내기"를 누르면 그림이 그대로 들어옵니다.
   - 선택지는 한 줄에 하나씩 쓰면 ①~⑤가 자동으로 붙고, 길이에 맞게 5/3/2/1열로 배치됩니다.
   - 〈보기〉는 한 줄에 하나씩 쓰면 ㄱ, ㄴ, ㄷ이 붙습니다.
4. 오른쪽 미리보기에서 쪽을 클릭하면 해당 블록이 선택됩니다. 쪽보다 긴 블록은 빨간 테두리로 표시됩니다.
5. **Ctrl+Z / Ctrl+Y**(또는 위쪽 ↶ ↷)는 앱 전체에서 하나로 동작합니다. 블록을 넘나든 입력, 블록·섹션 추가/삭제/이동,
   예시·새 교재·열기까지 순서대로 되돌리고, 되돌린 곳의 블록을 자동으로 선택합니다.
   기록(최근 300단계)은 브라우저에 함께 저장되어, 새로고침하거나 다음 날 다시 열어도 이어서 되돌릴 수 있습니다.
6. **저장**으로 `.textbook.json` 파일을 받고, **열기**로 다시 불러옵니다. (작업 내용은 브라우저에 자동 저장)
7. **PDF**(인쇄 대화상자에서 "PDF로 저장", 여백 없음) 또는 **PNG**로 내보냅니다.

## 명령줄 내보내기 (선택)

```bash
npm install
npm run export -- sample --format both --pdf --png
npm run export -- 내교재.textbook.json --format a4 --out out
```

결과: `out/<이름>_A4.pdf`, `out/<이름>_A4_png/001.png …`, `out/<이름>_1920x1080.pdf`, `…_1920x1080_png/`.

## 교재 파일 형식 (`.textbook.json`)

```jsonc
{
  "version": 1,
  "meta": { "subject": "공통수학1", "title": "수학 교재명", "startPage": 1 },
  "sections": [
    { "kind": "concept",  "chapterNo": "Ⅰ", "chapterName": "다항식", "unitNo": "01", "unitName": "다항식의 연산",
      "lessonTitle": "...", "goals": "...", "blocks": [ { "type": "concept", "title": "...", "body": <rich>, ... } ] },
    { "kind": "type",     "startNo": 1, "blocks": [ { "type": "type", "title": "...", "example": <rich>, "solution": <rich>, "problems": [...] } ] },
    { "kind": "practice", "blocks": [ { "type": "problem", "difficulty": 2, "body": <rich>, "choices": <rich> } ] },
    { "kind": "exam",     "range": "...", "time": "50분", "blocks": [ { "type": "problem", "source": "2024 3월 학평", "points": 4, ... } ] }
  ]
}
```

`<rich>`는 MathNote 수식입력기의 JSON(`getJSON()`)입니다.

## 앱 업데이트 방법

Claude 아티팩트의 MathNote / GeoCan / GeoCan i를 새 버전으로 바꿀 때:

```bash
# 1) apps/ 아래 파일을 새 버전으로 덮어쓴 뒤
python3 tools/patch_geocan_export.py     # GeoCan에 "수식입력기로 내보내기" 연결
python3 tools/patch_geocani_export.py    # GeoCan i에 "수식입력기로 내보내기" 연결
python3 tools/extract_matheditor.py      # MathNote → builder/vendor/matheditor.js
```

MathNote를 덮어쓴 경우 `apps/mathnote/index.html`의 `new MathEditor(...)`에
`apps:{geocan:'../geocan/index.html',geocani:'../geocani/index.html'}`가 있는지 확인하세요.

## 글꼴

HWP 템플릿의 함초롬바탕/함초롬돋움/HY헤드라인M 대신 웹글꼴 Noto Serif KR, Noto Sans KR을 씁니다.
