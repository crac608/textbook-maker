/* 예시 교재: HWPX 템플릿(공통수학1 · Ⅰ. 다항식 · 01 다항식의 연산)의 내용을 그대로 옮긴 것
   rt('글 $수식$ 글') → MathNote JSON. 수식 안에서는 ^{ } _{ } \frac{ }{ } \sqrt{ } 를 쓸 수 있다. */
(function (root) {
  'use strict';
  function group(s, i) {
    if (s[i] === '{') { const r = seq(s, i + 1); return [r[0], r[1] + 1]; }
    return [[s[i]], i + 1];
  }
  function seq(s, i) {
    const out = []; let buf = '';
    const flush = () => { if (buf) { out.push(buf.replace(/-/g, '−').replace(/\*/g, '×').replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/!=/g, '≠')); buf = ''; } };
    while (i < s.length && s[i] !== '}') {
      if (s[i] === '^' || s[i] === '_') { flush(); const g = group(s, i + 1); out.push({ t: s[i] === '^' ? 'sup' : 'sub', s: [g[0]] }); i = g[1]; }
      else if (s.startsWith('\\frac', i)) { flush(); const a = group(s, i + 5), b = group(s, a[1]); out.push({ t: 'frac', s: [a[0], b[0]] }); i = b[1]; }
      else if (s[i] === '\\' && (s[i + 1] === '{' || s[i + 1] === '}')) { buf += s[i + 1]; i += 2; }
      else if (s.startsWith('\\left(', i)) { flush(); const r = seq(s.replace(/\\right\)/, '}'), i + 6); out.push({ t: 'paren', s: [r[0]] }); s = s.replace(/\\right\)/, '}'); i = r[1] + 1; }
      else if (s.startsWith('\\sqrt', i)) { flush(); const a = group(s, i + 5); out.push({ t: 'sqrt', s: [a[0]] }); i = a[1]; }
      else { buf += s[i]; i++; }
    }
    flush();
    return [out, i];
  }
  function M(src) { return { t: 'math', s: [seq(src, 0)[0]] }; }
  function rt(str) {
    const out = [];
    String(str).split(/(\$[^$]*\$|\*\*[^*]+\*\*)/).forEach(p => {
      if (!p) return;
      if (p[0] === '$') out.push(M(p.slice(1, -1)));
      else if (p.startsWith('**')) out.push({ t: 'tx', x: p.slice(2, -2), b: 1, c: '#1E5AA8' });
      else out.push(p);
    });
    return out;
  }
  let n = 0; const id = () => 's' + (++n);
  const unit = { chapterNo: 'Ⅰ', chapterName: '다항식', unitNo: '01', unitName: '다항식의 연산' };
  const ch5 = a => rt(a.map(x => '$' + x + '$').join('\n'));

  function sample() {
    n = 0;
    return {
      version: 1,
      meta: { subject: '공통수학1', title: '수학 교재명', startPage: 1 },
      sections: [
        Object.assign({ id: id(), kind: 'concept', lessonTitle: '다항식의 곱셈',
          goals: '지수법칙을 이용하여 단항식의 곱셈과 나눗셈을 할 수 있다.\n곱셈 공식을 이용하여 다항식을 빠르게 전개할 수 있다.',
          blocks: [
            { id: id(), type: 'concept', title: '지수법칙', color: 'blue',
              body: rt('$a$, $b$는 실수, $m$, $n$은 자연수일 때, 다음 지수법칙이 성립한다.'),
              formula: rt('(1) $a^{m}*a^{n}=a^{m+n}$      (2) $(a^{m})^{n}=a^{mn}$      (3) $(ab)^{n}=a^{n}b^{n}$\n(4) $\\left(\\frac{b}{a}\\right)^{n}=\\frac{b^{n}}{a^{n}}$ (단, $a!=0$)      (5) $a^{m}÷a^{n}=a^{m-n}$ (단, $m>n$, $a!=0$)') },
            { id: id(), type: 'concept', title: '다항식의 곱셈', color: 'blue',
              example: rt('다항식의 곱셈은 **분배법칙**과 **지수법칙**을 이용하여 식을 전개한 다음, 동류항끼리 모아서 계산한다.\n$(2x+3y)(x+2y)=2x^{2}+4xy+3xy+6y^{2}=2x^{2}+7xy+6y^{2}$'),
              ref: rt('괄호를 풀어 하나의 다항식으로 나타내는 것을 **전개**한다고 한다.'),
              tip: rt('다항식의 곱셈에서도 교환·결합·분배법칙이 성립하므로, 곱하는 순서를 바꾸어 계산해도 결과는 같다.') },
            { id: id(), type: 'concept', title: '곱셈 공식', note: '시험에 꼭 나오는 공식, 반드시 암기!', color: 'orange',
              formula: rt('(1) $(a+b)^{2}=a^{2}+2ab+b^{2}$,  $(a-b)^{2}=a^{2}-2ab+b^{2}$\n(2) $(a+b)(a-b)=a^{2}-b^{2}$\n(3) $(x+a)(x+b)=x^{2}+(a+b)x+ab$\n(4) $(a+b+c)^{2}=a^{2}+b^{2}+c^{2}+2ab+2bc+2ca$\n심화  $(a+b)^{3}=a^{3}+3a^{2}b+3ab^{2}+b^{3}$,  $(a+b)(a^{2}-ab+b^{2})=a^{3}+b^{3}$') },
            { id: id(), type: 'plus', title: '곱셈 공식이 성립하는 이유',
              body: rt('(4) $(a+b+c)^{2}=\\{(a+b)+c\\}^{2}=(a+b)^{2}+2(a+b)c+c^{2}$\n      $=a^{2}+b^{2}+c^{2}+2ab+2bc+2ca$      ◀ 곱셈 공식 (1) 이용\n(5) $(a+b)^{3}=(a+b)^{2}(a+b)=(a^{2}+2ab+b^{2})(a+b)$\n      $=a^{3}+3a^{2}b+3ab^{2}+b^{3}$      ◀ 곱셈 공식 (1) 이용') },
            { id: id(), type: 'check', answerRef: '2쪽', problems: [
              { body: rt('다음 식을 간단히 하시오.\n(1) $(3x^{2}y)^{2}*(-2xy^{3})$\n(2) $(6a^{3}b^{2})÷(-2ab)^{2}$') },
              { body: rt('다음 식을 전개하시오.\n(1) $(x-3)(2x^{2}+x-1)$\n(2) $(a+2b-1)(a-b)$') },
              { body: rt('곱셈 공식을 이용하여 다음 식을 전개하시오.\n(1) $(2x-y)^{2}$\n(2) $(x+4)(x-7)$\n(3) $(a+b-c)^{2}$') },
              { body: rt('다음 식을 전개하시오.\n(1) $(x+2)^{3}$\n(2) $(a-1)(a^{2}+a+1)$') }
            ] }
          ] }, unit),
        Object.assign({ id: id(), kind: 'type', startNo: 1, blocks: [
          { id: id(), type: 'type', title: '다항식의 전개식에서 계수 구하기', importance: 3, pageRef: '유형편 4쪽', answerRef: '2쪽',
            point: rt('계수를 구해야 하는 항이 나오는 부분만 골라서 전개한다.'),
            example: rt('다항식 $(x^{3}+3x^{2}-2)(2x^{2}-x+4)$의 전개식에서 다음을 구하시오.\n(1) $x^{3}$의 계수          (2) $x^{2}$의 계수'),
            solution: rt('(1) $x^{3}$항이 나오는 부분만 전개하면  $x^{3}*4+3x^{2}*(-x)=x^{3}$\n     ∴ $x^{3}$의 계수는 1\n(2) $x^{2}$항이 나오는 부분만 전개하면  $3x^{2}*4+(-2)*2x^{2}=8x^{2}$\n     ∴ $x^{2}$의 계수는 8'),
            problems: [
              { body: rt('다항식 $(2x^{2}-x+3)(x^{2}+4x-1)$의 전개식에서 $x^{2}$의 계수를 구하시오.') },
              { body: rt('다항식 $(x^{2}+ax+2)(x-3)$의 전개식에서 $x$의 계수가 $-1$일 때, 상수 $a$의 값을 구하시오.') },
              { body: rt('다항식 $(1+x+x^{2})^{3}$의 전개식에서 $x^{2}$의 계수를 $p$, $x^{3}$의 계수를 $q$라 할 때, $p+q$의 값을 구하시오.'), levelUp: true }
            ] },
          { id: id(), type: 'type', title: '곱셈 공식의 변형을 이용한 식의 값', importance: 3, pageRef: '유형편 6쪽', answerRef: '3쪽',
            point: rt('합과 곱이 주어지면 곱셈 공식을 변형하여 대입한다.'),
            example: rt('$x+y=4$, $xy=2$일 때, 다음 식의 값을 구하시오.\n(1) $x^{2}+y^{2}$           (2) $x^{3}+y^{3}$'),
            solution: rt('(1) $x^{2}+y^{2}=(x+y)^{2}-2xy=16-4=12$\n(2) $x^{3}+y^{3}=(x+y)^{3}-3xy(x+y)=64-24=40$'),
            problems: [
              { body: rt('$a+b=3$, $ab=-2$일 때, $a^{2}+b^{2}$의 값을 구하시오.') },
              { body: rt('$x-\\frac{1}{x}=3$일 때, $x^{2}+\\frac{1}{x^{2}}$과 $x^{3}-\\frac{1}{x^{3}}$의 값을 각각 구하시오.') },
              { body: rt('$a+b+c=5$, $ab+bc+ca=2$일 때, $a^{2}+b^{2}+c^{2}$의 값을 구하시오.'), levelUp: true }
            ] }
        ] }, unit),
        Object.assign({ id: id(), kind: 'practice', blocks: [
          { id: id(), difficulty: 1, body: rt('두 다항식 $A=2x^{2}-3xy+y^{2}$, $B=x^{2}+xy-2y^{2}$에 대하여 $3A-2(A-B)$를 계산하면?'), choices: ch5(['4x^{2}-xy-3y^{2}', '4x^{2}+xy-3y^{2}', 'x^{2}-xy-y^{2}', '4x^{2}-xy+3y^{2}', '2x^{2}-xy-3y^{2}']) },
          { id: id(), difficulty: 2, body: rt('다항식 $(x^{2}+ax+b)(x-2)$의 전개식에서 $x^{2}$의 계수가 $1$, $x$의 계수가 $-4$일 때, 상수 $a$, $b$에 대하여 $a+b$의 값은?'), choices: rt('$1$\n$2$\n$3$\n$4$\n$5$') },
          { id: id(), difficulty: 2, body: rt('<보기>에서 옳은 것만을 있는 대로 고른 것은?'), bogi: rt('$(x+2)^{2}=x^{2}+4$\n$(a-b)(a+b)=a^{2}-b^{2}$\n$(x+1)(x+2)=x^{2}+3x+2$'), choices: rt('ㄱ\nㄴ\nㄱ, ㄴ\nㄴ, ㄷ\nㄱ, ㄴ, ㄷ') },
          { id: id(), difficulty: 2, tag: '교육청', body: rt('$(2x+a)^{3}$의 전개식에서 $x^{2}$의 계수가 $36$일 때, 상수 $a$의 값을 구하시오.') },
          { id: id(), difficulty: 2, body: rt('다항식 $(x+1)(x+2)(x+3)(x+4)$를 전개하시오.') },
          { id: id(), difficulty: 1, body: rt('$x+y=3$, $xy=1$일 때, $x^{3}+y^{3}$의 값은?'), choices: rt('$12$\n$15$\n$18$\n$21$\n$24$') },
          { id: id(), difficulty: 2, body: rt('$x^{2}-3x+1=0$일 때, $x^{2}+\\frac{1}{x^{2}}$의 값을 구하시오.') },
          { id: id(), difficulty: 2, tag: '교육청', body: rt('$(2^{n}+1)(2^{n}-1)=255$일 때, 자연수 $n$의 값은?'), choices: rt('$2$\n$3$\n$4$\n$5$\n$6$') },
          { id: id(), difficulty: 2, body: rt('다항식 $2x^{3}-x^{2}+3x-1$을 $x^{2}+1$로 나누었을 때의 몫을 $Q(x)$, 나머지를 $R(x)$라 할 때, $Q(1)+R(1)$의 값은?'), choices: rt('$0$\n$1$\n$2$\n$3$\n$4$') },
          { id: id(), difficulty: 3, body: rt('겉넓이가 $94$이고, 모든 모서리의 길이의 합이 $48$인 직육면체의 대각선의 길이를 구하시오.'), figPos: 'right' },
          { id: id(), tag: '서술형', essay: true, body: rt('$a+b=2$, $a^{3}+b^{3}=14$일 때, $a^{2}+b^{2}$의 값을 구하는 과정을 서술하시오.') }
        ] }, unit),
        Object.assign({ id: id(), kind: 'exam', time: '30분', note: '※ 선택형 1~8번, 서술형 9~10번입니다. 문항별 배점은 문항 끝에 표시되어 있습니다.', blocks: [
          { id: id(), source: '2025 고1 3월', points: 3, body: rt('두 다항식 $A=x^{2}+2xy$, $B=3x^{2}-xy+y^{2}$에 대하여 $A+B$는?'), choices: ch5(['4x^{2}+xy+y^{2}', '4x^{2}-xy+y^{2}', '2x^{2}+3xy-y^{2}', '4x^{2}+3xy+y^{2}', '2x^{2}-3xy+y^{2}']) },
          { id: id(), source: '2024 고1 6월', points: 3, body: rt('$(x+2)(x^{2}-3x+4)$의 전개식에서 $x$의 계수는?'), choices: rt('$-4$\n$-2$\n$0$\n$2$\n$4$') },
          { id: id(), source: '2024 고1 3월', points: 3, body: rt('$a+b=4$, $ab=3$일 때, $a^{2}+b^{2}$의 값은?'), choices: rt('$8$\n$10$\n$12$\n$14$\n$16$') },
          { id: id(), source: '2025 고1 6월', points: 4, body: rt('다항식 $(x^{2}+ax-1)(2x+3)$의 전개식에서 $x$의 계수가 $7$일 때, 상수 $a$의 값은?'), choices: rt('$1$\n$2$\n$3$\n$4$\n$5$') },
          { id: id(), source: '2023 고1 9월', points: 4, body: rt('$x+y=3$, $x^{3}+y^{3}=9$일 때, $xy$의 값은?'), choices: rt('$1$\n$2$\n$3$\n$4$\n$5$') },
          { id: id(), source: '2024 고1 9월', points: 3, body: rt('다항식 $x^{3}+2x^{2}-x+3$을 $x+1$로 나누었을 때의 나머지는?'), choices: rt('$1$\n$3$\n$5$\n$7$\n$9$') },
          { id: id(), source: '2025 고1 3월', points: 4, body: rt('$x+\\frac{1}{x}=3$일 때, $x^{3}+\\frac{1}{x^{3}}$의 값은?'), choices: rt('$15$\n$18$\n$21$\n$24$\n$27$') },
          { id: id(), source: '2023 고1 6월', points: 4, body: rt('모든 모서리의 길이의 합이 $36$, 겉넓이가 $50$인 직육면체의 대각선의 길이는?'), choices: rt('$\\sqrt{29}$\n$\\sqrt{31}$\n$\\sqrt{33}$\n$\\sqrt{35}$\n$\\sqrt{37}$') },
          { id: id(), essay: true, points: 6, body: rt('$a+b=3$, $ab=-1$일 때, $a^{3}+b^{3}$의 값을 구하는 과정을 서술하시오.') },
          { id: id(), essay: true, points: 7, body: rt('다항식 $P(x)$를 $x^{2}+1$로 나누었을 때의 몫이 $x-2$, 나머지가 $3x+1$이다. 다항식 $P(x)$를 구하는 과정을 서술하시오.') }
        ] }, unit)
      ]
    };
  }
  root.TBSample = { sample, rt, M };
})(typeof window !== 'undefined' ? window : globalThis);
