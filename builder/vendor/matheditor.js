/* 자동 생성: tools/extract_matheditor.py — 직접 고치지 말고 apps/mathnote/index.html 을 고치세요 */
/* ===== MathEditor 모듈 시작 (이 <script> 블록만 따로 .js로 빼서 사용 가능) ===== */
(function(root){
const Z='\u200b';
// 구조 정의: L=레이아웃(@n = 입력칸 n), tex=LaTeX 변환
const S={
 math:{L:'@0',tex:a=>'$'+a+'$'},
 frac:{L:'<span class="mx-col">@0<i class="mx-bar"></i>@1</span>',tex:(a,b)=>`\\frac{${a}}{${b}}`},
 sqrt:{L:'<span class="mx-sq"><span class="mx-radw"><svg class="mx-rad" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.4 13 L2.4 11.4 L4.8 20 L10 0"/></svg></span><span class="mx-ov">@0</span></span>',tex:x=>`\\sqrt{${x}}`},
 root:{L:'<span class="mx-sq"><span class="mx-idx">@0</span><span class="mx-radw"><svg class="mx-rad" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.4 13 L2.4 11.4 L4.8 20 L10 0"/></svg></span><span class="mx-ov">@1</span></span>',tex:(n,x)=>`\\sqrt[${n}]{${x}}`},
 sup:{L:'@0',tex:x=>`^{${x}}`},
 sub:{L:'@0',tex:x=>`_{${x}}`},
 sum:{L:'<span class="mx-col"><span class="mx-sm">@0</span><span class="mx-big">∑</span><span class="mx-sm">@1</span></span>',tex:(u,l)=>`\\sum_{${l}}^{${u}}`},
 int:{L:'<span class="mx-int"><span class="mx-isg">∫</span><span class="mx-il"><span class="mx-sm">@0</span><span class="mx-sm">@1</span></span></span>',tex:(u,l)=>`\\int_{${l}}^{${u}}`},
 lim:{L:'<span class="mx-col"><span>lim</span><span class="mx-sm">@0</span></span>',tex:x=>`\\lim_{${x}}`},
 abs:{L:'|@0|',tex:x=>`\\left|${x}\\right|`},
 paren:{L:'(@0)',tex:x=>`\\left(${x}\\right)`},
 mixed:{L:'@0.w<span class="mx-col">@1<i class="mx-bar"></i>@2</span>',tex:(w,a,b)=>`${w}\\frac{${a}}{${b}}`},
 ld:{L:'<span class="mx-ld"><span class="mx-ldq">@0</span><span class="mx-ldd">@1</span><span class="mx-ldn">@2</span><span class="mx-ldw">@3</span></span>',tex:(q,d,n,w)=>`\\begin{array}{r}${q}\\\\ ${d}\\overline{)${n}}\\\\ ${w.replace(/\n+$/,'').replace(/\n/g,'\\\\ ')}\\end{array}`},
 dv:{L:p=>{let n=0;const g=(m,k)=>Array.from({length:m},()=>`@${n++}.${k}`).join(''),[a,b,c,...r]=p.lens;
  let h=`<span class="mx-dq">${g(a,'q')}</span><span class="mx-dvv">${g(b,'v')}</span><span class="mx-dn">${g(c,'n')}</span>`;
  for(let i=0;i<r.length;i+=2)h+=`<span class="mx-ds">${g(r[i],'s')}</span><i class="mx-dline"></i><span class="mx-dr">${g(r[i+1]||1,'r')}</span>`;
  return h},
  x:n=>({lens:lensOf(n)}),fix:n=>{renum(n);fitDv(n)},
  tex:function(...a){let p=0;const R=lensOf(this).map(m=>{const r=a.slice(p,p+m);p+=m;return r}),C=Math.max(...[R[0],...R.slice(2)].map(r=>r.length)),pd=r=>Array(C-r.length).fill('').concat(r).join(' & ');
   const o=[` & ${pd(R[0])} \\\\ \\cline{2-${C+1}}`,`${R[1].join('')} & ${pd(R[2])} \\\\`];
   R.slice(3).forEach((r,i)=>o.push(` & ${pd(r)} \\\\`+(i%2==0?` \\cline{2-${C+1}}`:'')));
   return `\\begin{array}{c|${'c'.repeat(C)}}\n${o.join('\n')}\n\\end{array}`}},
 arc:{L:'<span class="mx-col"><i class="mx-arc"></i>@0</span>',tex:x=>`\\overset{\\frown}{${x}}`},
 table:{L:p=>{let n=0,h='<table class="mx-tbl"><colgroup>'+p.w.map(w=>`<col style="width:${w}px">`).join('')+'</colgroup>';
  for(let i=0;i<p.r;i++){h+=`<tr style="height:${p.h[i]}px">`;for(let j=0;j<p.c;j++)h+=`<td>@${n++}.T</td>`;h+='</tr>'}return h+'</table>'},
  tex:function(...a){const{r,c}=this.dataset,o=[];for(let i=0;i<r;i++)o.push(a.slice(i*c,i*c+ +c).join(' & '));return `\\begin{tabular}{|${'c|'.repeat(c)}}\\hline\n${o.join(' \\\\ \\hline\n')} \\\\ \\hline\n\\end{tabular}`},
  x:n=>{const t=n.querySelector('table'),bd={};[...t.querySelectorAll('td')].forEach((d,i)=>{const v=['bt','br','bb','bl'].map(k=>d.dataset[k]||'');if(v.some(Boolean))bd[i]=v});
   return{r:+n.dataset.r,c:+n.dataset.c,w:[...t.querySelectorAll('col')].map(c=>Math.round(parseFloat(c.style.width))),h:[...t.rows].map(r=>Math.round(parseFloat(r.style.height))),bd}}},
 fd:{L:p=>{let n=0,h='';for(let i=0;i<p.k;i++){h+=`@${n++}.d<span class="mx-fm">@${n++}.m</span>`}return h+`<i class="mx-fsp"></i><span class="mx-fe">@${n++}.e</span>`},
  fix:n=>renum(n),
  tex:function(...a){const k=+this.dataset.k,o=[];for(let i=0;i<k;i++)o.push(`${a[2*i]} & \\underline{${a[2*i+1]}}`);o.push(` & ${a[2*k]}`);return `\\begin{array}{r|r}\n${o.join(' \\\\\n')}\n\\end{array}`}},
 seg:{L:'<span class="mx-col"><i class="mx-ar"></i>@0</span>',tex:x=>`\\overline{${x}}`},
 line:{L:'<span class="mx-col"><i class="mx-ar l r"></i>@0</span>',tex:x=>`\\overleftrightarrow{${x}}`},
 ray:{L:'<span class="mx-col"><i class="mx-ar r"></i>@0</span>',tex:x=>`\\overrightarrow{${x}}`},
 matrix:{L:p=>`<span class="mx-mx" data-b="${p.b}" style="grid-template-columns:repeat(${p.c},auto)">${Array.from({length:p.r*p.c},(_,i)=>'@'+i).join('')}</span>`,
  tex:function(...a){const{r,c,b}=this.dataset,e={p:'pmatrix',b:'bmatrix',v:'vmatrix'}[b],o=[];for(let i=0;i<r;i++)o.push(a.slice(i*c,i*c+ +c).join('&'));return `\\begin{${e}}${o.join('\\\\ ')}\\end{${e}}`}}
};
const FR='<span class="mx-col mx-ic"><span>□</span><i class="mx-bar"></i><span>□</span></span>';
const IC={frac:FR,mixed:'<span class="mx-ics">□'+FR+'</span>',ld:'<span class="mx-ics">□<span class="mx-ldb">□</span></span>'};
const BTN=[['math','수식 칸 만들기','$ ∑ $'],['mixed','분수 (자연수 칸 + 분자/분모)',IC.mixed],['sqrt','제곱근','√'],['root','n제곱근','ⁿ√'],['sup','위첨자(거듭제곱)','xⁿ'],['sub','아래첨자','xₙ'],['sum','시그마','∑'],['lim','극한','lim'],['abs','절댓값','|x|'],['paren','괄호','( )']];
const SYM={'×':'\\times ','÷':'\\div ','±':'\\pm ','π':'\\pi ','∞':'\\infty ','≤':'\\le ','≥':'\\ge ','≠':'\\ne ','≈':'\\approx ','→':'\\to ','°':'^\\circ ','∠':'\\angle ','△':'\\triangle ','⊥':'\\perp ','∥':'\\parallel ','θ':'\\theta ','α':'\\alpha ','β':'\\beta ','∈':'\\in ','∴':'\\therefore ','·':'\\cdot ','Δ':'\\Delta '};
Object.assign(SYM,{'−':'-','≧':'\\geqq ','≦':'\\leqq ','∵':'\\because ','∉':'\\notin ','∋':'\\ni ','⊂':'\\subset ','⊃':'\\supset ','⊆':'\\subseteq ','⊇':'\\supseteq ','⊄':'\\not\\subset ','≡':'\\equiv ','∽':'\\sim ','∝':'\\propto ','□':'\\square ','′':'\\prime ','″':'\\prime\\prime ','∫':'\\int ','∬':'\\iint ','∮':'\\oint '});
const GL='αβγδεζηθικλμνξοπρστυφχψω',GU='ΓΔΘΛΞΠΣΦΨΩ';
'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi o pi rho sigma tau upsilon phi chi psi omega'.split(' ').forEach((n,i)=>SYM[GL[i]]=n=='o'?'o ':'\\'+n+' ');
'Gamma Delta Theta Lambda Xi Pi Sigma Phi Psi Omega'.split(' ').forEach((n,i)=>SYM[GU[i]]='\\'+n+' ');
const CSS=`@font-face{font-family:"MXMath";src:url(data:font/woff;base64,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) format("woff")}
.mx-ed{outline:0;padding:12px 14px;min-height:150px;font-size:18px;line-height:2.1;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:10px;white-space:pre-wrap;word-break:break-word}
.mx-ed:focus-within{border-color:var(--mx-ac,#4a7be8)}.mx-ed:empty::before{content:attr(data-ph);opacity:.45}
.mx-ro{white-space:pre-wrap;line-height:2.1}
.mx-n{display:inline-block;vertical-align:middle;white-space:normal}
/* 커서·수식은 항상 기본 글자색(밝은 화면=검정). 바깥 글자색(빨강 등)이 번지지 않게 */
.mx-ed,.mx-ed *{caret-color:var(--mx-ink,var(--fg,#1c1c1a))}
.mx-ed .mx-n{color:var(--mx-ink,var(--fg,#1c1c1a))}
.mx-n[data-t=sqrt],.mx-n[data-t=root]{vertical-align:baseline}
.mx-n[data-t=sup]{vertical-align:super;font-size:.7em}.mx-n[data-t=sub]{vertical-align:sub;font-size:.7em}
.mx-m{padding:0 6px;margin:0 2px;border-radius:8px;background:color-mix(in srgb,var(--mx-ac,#4a7be8) 14%,transparent);font-family:var(--mx-font,"MXMath","Latin Modern Math","STIX Two Math","Cambria Math","Times New Roman",serif);line-height:1.5;letter-spacing:var(--mx-ls,.1em)}
.mx-m .mx-n{margin:0 1px}
.mx-s{display:inline-block;min-width:.6em;min-height:1.2em;outline:0;border-radius:4px;vertical-align:middle;white-space:pre-wrap}
.mx-ed .mx-s:empty::before,.mx-ed .mx-s.mx-em::before{content:"□";opacity:.4}
.mx-ed .mx-s:focus{background:color-mix(in srgb,var(--mx-ac,#4a7be8) 22%,transparent);box-shadow:0 0 0 1px var(--mx-ac,#4a7be8)}
.mx-col{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle}
.mx-bar{align-self:stretch;border-top:1.5px solid currentColor;margin:1px 0}
.mx-sq{display:inline-flex;align-items:stretch;vertical-align:baseline}
.mx-sq>.mx-ov{align-self:baseline}
.mx-radw{position:relative;flex:none;width:.765em;margin-right:-1px}
.mx-rad{position:absolute;left:0;top:.75px;width:100%;height:calc(100% - .75px);overflow:visible;transform:scaleY(.8);transform-origin:50% 0}
.mx-rad path{fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:miter;stroke-linecap:butt;vector-effect:non-scaling-stroke}
.mx-ov{display:inline-block;border-top:1.5px solid currentColor;padding:1px 3px 0 2px}
.mx-sq>.mx-idx{align-self:flex-start;font-size:.62em;line-height:1;margin:.2em -.5em 0 0;position:relative;z-index:1;vertical-align:baseline}
.mx-idx{font-size:.7em;vertical-align:super}.mx-big{font-size:1.5em;line-height:1}.mx-sm{font-size:.75em}
.mx-tb{display:flex;flex-wrap:wrap;align-items:center;gap:1px 2px;padding:4px 6px;margin-bottom:8px;border:1px solid color-mix(in srgb,currentColor 16%,transparent);border-radius:10px;background:var(--mx-pbg,Canvas)}
.mx-tb button{min-width:34px;height:34px;padding:0 6px;font:inherit;font-size:16px;color:inherit;background:transparent;border:0;border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:3px}
.mx-tb button:hover,.mx-tb .mx-dw.o>button,.mx-tb button.on{color:var(--mx-gr,#1fa84f);background:color-mix(in srgb,var(--mx-gr,#1fa84f) 9%,transparent)}
.mx-tb>u{width:1px;height:20px;background:color-mix(in srgb,currentColor 22%,transparent);margin:0 5px}
.mx-cr{width:0;height:0;border:3.5px solid transparent;border-top:4.5px solid currentColor;border-bottom:0;opacity:.55;margin-top:1px}
.mx-ic,.mx-ics{font-size:.8em;line-height:1.15}.mx-ics{display:inline-flex;align-items:center;gap:3px}.mx-ics .mx-ic{font-size:1em}
.mx-ldb{position:relative;border-top:1.5px solid;padding:0 2px 0 9px}.mx-ldb::before{content:"";position:absolute;left:0;top:-1px;bottom:-1px;width:6px;border-right:1.5px solid;border-radius:0 6px 6px 0/0 50% 50% 0}
.mx-ld{display:inline-grid;grid-template-columns:auto auto;grid-template-areas:". q" "d n" ". w";vertical-align:middle;text-align:left}
.mx-ldq{grid-area:q;padding-left:10px}.mx-ldd{grid-area:d;align-self:center;padding-right:4px}
.mx-ldn{grid-area:n;border-top:1.5px solid;border-left:1.5px solid;border-radius:14px 0 0 0;padding:2px 4px 0 10px}.mx-ldw{grid-area:w;padding-left:10px}
.mx-mx{display:inline-grid;gap:2px 10px;padding:2px 8px;vertical-align:middle;text-align:center;border:0 solid currentColor}
.mx-mx[data-b=p]{border-left-width:1.5px;border-right-width:1.5px;border-radius:14px/50%}.mx-mx[data-b=v]{border-left-width:1.5px;border-right-width:1.5px}
.mx-mx[data-b=b]{border-left-width:1.5px;border-right-width:1.5px;background:linear-gradient(currentColor,currentColor) 0 0/6px 1.5px no-repeat,linear-gradient(currentColor,currentColor) 0 100%/6px 1.5px no-repeat,linear-gradient(currentColor,currentColor) 100% 0/6px 1.5px no-repeat,linear-gradient(currentColor,currentColor) 100% 100%/6px 1.5px no-repeat}
.mx-col:has(>.mx-ar){padding:0 1px}
.mx-ar{align-self:stretch;position:relative;border-top:1.5px solid currentColor;margin:6px -1px 1px}
.mx-ar.l::before,.mx-ar.r::after{content:"";position:absolute;top:-5px;border:4px solid transparent}
.mx-ar.l::before{left:-5px;border-right:6px solid currentColor;border-left:0}.mx-ar.r::after{right:-5px;border-left:6px solid currentColor;border-right:0}
.mx-dv{display:inline-grid;grid-template-columns:auto auto;vertical-align:middle;row-gap:2px;text-align:center}
.mx-dq,.mx-dvv,.mx-dn,.mx-ds,.mx-dr{display:flex;justify-content:flex-end}
.mx-dq{grid-column:2;grid-row:1}
.mx-dvv .mx-s{text-align:right}
.mx-dvv{grid-column:1;grid-row:2;padding:1.5px 3px 0 0;align-self:stretch;align-items:center}
.mx-dn{grid-column:2;grid-row:2;position:relative;border-top:1.5px solid;padding-left:10px}
.mx-dn::before{content:"";position:absolute;left:0;top:-1.5px;bottom:0;width:9px;border-right:1.5px solid;border-radius:0 9px 9px 0/0 50% 50% 0}
.mx-ds,.mx-dr{grid-column:2}
.mx-dline{grid-column:2;justify-self:end;display:block;height:0;border-top:1.5px solid}
.mx-ed .mx-dline.ph{border-top:1px dashed color-mix(in srgb,currentColor 30%,transparent)}
.mx-dv .mx-s{display:block;flex:none;width:1.3em;min-width:0;min-height:1.3em;padding:0;text-align:center;border-radius:0}
.mx-dq .mx-s,.mx-ds .mx-s{color:color-mix(in srgb,currentColor 72%,transparent)}
.mx-ed .mx-dv .mx-s:empty::before,.mx-ed .mx-fd .mx-s:empty::before,.mx-ed .mx-dv .mx-s.mx-em::before,.mx-ed .mx-fd .mx-s.mx-em::before{opacity:.22}
.mx-fd{display:inline-grid;grid-template-columns:auto auto;vertical-align:middle;row-gap:2px}
.mx-fd .mx-s{display:block;min-width:0;min-height:1.3em;padding:0 3px;border-radius:0;text-align:right}
.mx-fd .mx-s.d{min-width:.9em;padding:0 4px 0 3px}
.mx-fm{position:relative;display:flex;justify-content:flex-end;border-bottom:1.5px solid;padding-left:10px}
.mx-fm::before{content:"";position:absolute;left:0;top:0;bottom:-1.5px;width:9px;border-right:1.5px solid;border-radius:0 9px 9px 0/0 50% 50% 0}
.mx-fm .mx-s.m{flex:1;min-width:2.6em}
.mx-fe{display:flex;justify-content:flex-end}
.mx-fd .mx-s.e{min-width:2.6em}
.mx-fsp{display:block}
.mx-ic2{display:inline-flex;align-items:center;gap:1px;font-size:14px;line-height:1}
.mx-ic2n{position:relative;border-top:1.5px solid;padding:0 1px 0 7px}
.mx-ic2n::before{content:"";position:absolute;left:0;top:-1.5px;bottom:0;width:6px;border-right:1.5px solid;border-radius:0 6px 6px 0/0 50% 50% 0}
.mx-ic3{display:inline-flex;font-size:14px;line-height:1}
.mx-ic3r{display:inline-flex;align-items:center;gap:1px}
.mx-ic3m{position:relative;border-bottom:1.5px solid;padding:0 1px 0 7px}
.mx-ic3m::before{content:"";position:absolute;left:0;top:0;bottom:-1.5px;width:6px;border-right:1.5px solid;border-radius:0 6px 6px 0/0 50% 50% 0}
.mx-tb button:disabled{opacity:.35;cursor:default}
.mx-tb button.mx-logo{height:34px;padding:0 10px 0 6px;margin:2px 3px;gap:6px;white-space:nowrap;background:#fff;border:1px solid #dfe5ee;border-radius:8px;box-shadow:0 1px 2px rgba(27,58,107,.08);font-family:"Lexend",system-ui,sans-serif;font-weight:700;font-size:17px;letter-spacing:-.4px;line-height:1}
.mx-tb button.mx-logo:hover{background:#fff;border-color:#2F6FE4;box-shadow:0 0 0 1px #2F6FE4}
.mx-tb button.mx-logo>svg.ic{width:24px;height:24px;flex:none}
.mx-logo .g{color:#1B3A6B}.mx-logo .c{color:#2F6FE4}.mx-logo svg.i{height:.74em;width:.296em;margin-left:.14em;align-self:baseline}
.mx-logo .tx{display:inline-flex;align-items:baseline}
.mx-tb button:disabled:hover{background:transparent;color:inherit}
.mx-ed .mx-n.mx-selm{background:color-mix(in srgb,Highlight 45%,transparent)!important;border-radius:6px;box-shadow:0 0 0 1px Highlight}
.mx-note{position:absolute;left:8px;right:8px;bottom:8px;z-index:20;padding:8px 12px;border-radius:8px;background:#1c1c1a;color:#fff;font-size:13px;display:none}
.mx-note.on{display:block}
.mx-app{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:#fff}
.mx-app-h{display:flex;align-items:center;gap:12px;padding:8px 14px;background:#1c2b36;color:#fff;font-size:13px}
.mx-app-h b{font-size:15px}.mx-app-h span{flex:1;opacity:.8}
.mx-app-h button{border:1px solid rgba(255,255,255,.5);background:none;color:#fff;border-radius:7px;padding:5px 12px;cursor:pointer}
.mx-app-h button:hover{background:rgba(255,255,255,.15)}
.mx-app iframe{flex:1;width:100%;border:0;background:#fff}
.mx-ii{display:inline-block;vertical-align:baseline;margin:0 2px;max-width:100%;object-fit:fill;cursor:pointer;-webkit-user-drag:none}
.mx-ed .mx-ii:hover{outline:1px dashed #19c3e6}
.mx-cf{position:absolute;inset:0;z-index:80;background:rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;border-radius:inherit}
.mx-cf .m{background:#fff;color:#1c1c1a;border-radius:12px;padding:16px 18px;min-width:220px;box-shadow:0 10px 30px rgba(0,0,0,.3);outline:none}
.mx-cf p{margin:0 0 14px;font-size:14px;font-weight:600}
.mx-cf .b{display:flex;gap:8px;justify-content:flex-end}
.mx-cf button{height:30px;padding:0 14px;border:1px solid #cfd3d8;border-radius:7px;background:#fff;cursor:pointer;font-size:13px}
.mx-cf button.y{background:#d9453b;border-color:#d9453b;color:#fff}
.mx-cf button:focus-visible{outline:2px solid #19c3e6;outline-offset:1px}
.mx-ip{position:absolute;z-index:60;width:230px;padding:10px 12px;background:#fff;color:#1c1c1a;border:1px solid #cfd3d8;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.2);font-size:13px;display:flex;flex-direction:column;gap:8px}
.mx-ip h4{margin:0;font-size:13px}
.mx-ip label{display:flex;align-items:center;gap:6px}
.mx-ip .r{display:grid;grid-template-columns:auto 1fr;gap:6px 8px;align-items:center}
.mx-ip input[type=number]{width:100%;height:28px;border:1px solid #cfd3d8;border-radius:6px;padding:0 6px}
.mx-ip .b{display:flex;gap:6px;justify-content:space-between}
.mx-ip button{height:28px;padding:0 10px;border:1px solid #cfd3d8;border-radius:6px;background:#fff;cursor:pointer}
.mx-ip button.d{color:#c6362c}
.mx-hr{height:0;border-top:1px solid color-mix(in srgb,currentColor 15%,transparent);margin:6px 2px}
.mx-dp .mx-lab{max-width:172px;line-height:1.35}
.mx-ro .mx-s.w:empty{display:none}
.mx-int{display:inline-flex;align-items:stretch;vertical-align:middle}
.mx-isg{font-size:2.2em;line-height:.95}
.mx-il{display:flex;flex-direction:column;justify-content:space-between}
.mx-il>:first-child{margin-left:.45em}.mx-il>:last-child{margin-left:-.35em}
.mx-arc{align-self:stretch;height:.45em;border-top:1.5px solid currentColor;border-radius:50% 50% 0 0/100% 100% 0 0;margin:2px 3px 0}
.mx-wrap{position:relative}
.mx-ly{position:absolute;inset:0;pointer-events:none;z-index:10}
.mx-im{position:absolute;pointer-events:auto;touch-action:none;cursor:move;user-select:none;-webkit-user-select:none;outline:0}
.mx-im img{width:100%;height:100%;display:block;object-fit:fill;pointer-events:none;-webkit-user-drag:none}
.mx-im.sel{outline:1.5px solid #19c3e6}
.mx-hd{position:absolute;transform:translate(-50%,-50%);width:12px;height:12px;box-sizing:border-box;background:#fff;border:1.5px solid #19c3e6;border-radius:50%;z-index:2}
.mx-hd.v{width:8px;height:18px;border-radius:5px}.mx-hd.h{width:18px;height:8px;border-radius:5px}
.mx-imx{display:none;position:absolute;top:4px;right:4px;width:22px;height:22px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font:15px/22px sans-serif;font-style:normal;text-align:center;cursor:pointer;z-index:3}
.mx-im.sel .mx-imx{display:block}
.mx-ro>.mx-ly .mx-im{cursor:default;pointer-events:none}
.mx-n[data-t=table]{margin:0 2px;vertical-align:middle}
.mx-tbl{border-collapse:collapse;table-layout:fixed;touch-action:none}
.mx-tbl td{border:1px solid currentColor;padding:0;vertical-align:middle;text-align:center;overflow:hidden}
.mx-tbl .mx-s{display:block;min-width:0;min-height:1.5em;padding:2px 4px;border-radius:0;white-space:pre-wrap;word-break:break-all;box-sizing:border-box}
.mx-ed .mx-tbl .mx-s:empty::before,.mx-ed .mx-tbl .mx-s.mx-em::before{content:""}
.mx-tbl td.cs{background:color-mix(in srgb,var(--mx-ac,#4a7be8) 22%,transparent)}
.mx-dragging,.mx-dragging *{user-select:none;-webkit-user-select:none}
.mx-tbar{position:absolute;z-index:30;display:none;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;background:var(--mx-pbg,Canvas);color:var(--mx-pfg,CanvasText);border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.2);font-size:13px;line-height:1.2;font-family:inherit}
.mx-tbar label{display:flex;align-items:center;gap:4px}
.mx-tbar select,.mx-tbar button,.mx-tbar input{font:inherit;color:inherit;background:color-mix(in srgb,currentColor 6%,transparent);border:1px solid color-mix(in srgb,currentColor 22%,transparent);border-radius:6px;padding:3px 6px;height:30px;box-sizing:border-box;cursor:pointer}
.mx-tbar input[type=color]{width:34px;padding:1px}.mx-hint{color:#d33;font-size:12px}
.mx-tb>i.mx-br{flex-basis:100%;height:0;width:0}
.mx-tsel{position:absolute;z-index:29;display:none;pointer-events:none;border:1.5px solid #19c3e6;box-sizing:border-box}
.mx-tsel .mx-hd{pointer-events:auto;touch-action:none}
.mx-tsz{position:absolute;z-index:30;display:none;width:14px;height:14px;box-sizing:border-box;background:#fff;border:1.5px solid #19c3e6;border-radius:3px;cursor:nwse-resize;touch-action:none}
.mx-dw{position:relative;display:inline-block}
.mx-dp{display:none;position:absolute;top:100%;left:50%;transform:translateX(-50%);z-index:20;margin-top:3px;padding:4px;max-width:92vw;box-sizing:border-box;background:var(--mx-pbg,Canvas);color:var(--mx-pfg,CanvasText);border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:3px;box-shadow:0 2px 8px rgba(0,0,0,.16)}
.mx-dw.o .mx-dp{display:block}.mx-gr{display:grid;grid-template-columns:repeat(6,36px);gap:2px}
.mx-ls{display:flex;flex-direction:column;gap:2px}.mx-ls.row{flex-direction:row}
.mx-ls.two{display:grid;grid-auto-flow:column;grid-template-rows:repeat(6,auto);gap:2px}
.mx-ls button,.mx-gr button{min-width:36px;height:36px;justify-content:center}.mx-ls:not(.row) button{width:100%}
.mx-lab{font-size:12px;opacity:.7;padding:2px 4px 0}
.mx-pal{display:grid;grid-template-columns:repeat(6,26px);gap:4px;padding:4px}
.mx-tb .mx-pal button{min-width:0;width:26px;height:26px;padding:0;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:4px}
.mx-tb .mx-pal button:hover{outline:2px solid var(--mx-gr,#1fa84f);outline-offset:1px}
.mx-cu{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;padding:5px 4px 2px;margin-top:2px;border-top:1px solid color-mix(in srgb,currentColor 15%,transparent)}
.mx-cu label{display:flex;align-items:center;gap:6px;cursor:pointer}
.mx-tb .mx-cu button.mx-pe{min-width:0;height:24px;padding:0 8px;font-size:12px;border:1px solid color-mix(in srgb,currentColor 25%,transparent)}
.mx-swl{position:relative;width:26px;height:26px;box-sizing:border-box;border:1px dashed currentColor;border-radius:4px;cursor:pointer}
.mx-swl input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;padding:0;border:0}
.mx-swl::after{content:"✎";position:absolute;right:2px;bottom:0;font-size:10px;line-height:1;color:#fff;text-shadow:0 0 2px #000;pointer-events:none}
.mx-cu input{width:34px;height:22px;padding:0;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:4px;background:none;cursor:pointer}
.mx-ac{display:inline-flex;flex-direction:column;align-items:center;line-height:1}
.mx-ac b{font-size:15px;line-height:1.05}.mx-ac svg{display:block}
.mx-ac i{display:block;width:16px;height:3px;margin-top:2px;border-radius:1px;background:currentColor}
.mx-dis{display:inline-flex;flex-direction:column;justify-content:space-between;font-size:10px;line-height:1;height:20px;margin-left:1px}
.mx-ed ul,.mx-ed ol,.mx-ro ul,.mx-ro ol{margin:.1em 0;padding-left:1.7em}
.mx-ed ul,.mx-ro ul{list-style:disc}.mx-ed ol,.mx-ro ol{list-style:decimal}
.mx-ed ul>li::marker,.mx-ro ul>li::marker{font-size:1.4em}
.mx-pg{display:grid;grid-template-columns:repeat(5,26px);gap:3px;margin:4px}
.mx-pg b{height:26px;border:1px solid color-mix(in srgb,currentColor 30%,transparent);border-radius:4px;cursor:pointer}
.mx-pg b.h{background:var(--mx-ac,#4a7be8);border-color:var(--mx-ac,#4a7be8)}
`;
if(!document.getElementById('mx-css')){const st=document.createElement('style');st.id='mx-css';st.textContent=CSS;document.head.append(st)}

const build=(t,p)=>{const e=document.createElement('span');e.className='mx-n'+(t=='math'?' mx-m':'');e.dataset.t=t;e.contentEditable='false';if(t=='dv'||t=='fd')e.classList.add('mx-'+t);
 if(t=='matrix'){p=p||{};p={r:p.r||2,c:p.c||2,b:p.b||'p'};Object.assign(e.dataset,p)}
 if(t=='dv'){let ln=p&&p.lens&&p.lens.length>=3?p.lens.map(m=>Math.max(1,+m||1)):p&&p.c!=null?(c=>[c,1,c,...Array(2*(+p.k||0)).fill(c)])(Math.max(1,+p.c||1)):[1,1,1];if(ln.length%2==0)ln.push(1);p={lens:ln}}
 if(t=='fd'){p={k:p&&+p.k||1};e.dataset.k=p.k}
 if(t=='table'){const r=p&&+p.r||3,c=p&&+p.c||3;p={r,c,w:p&&p.w&&p.w.length==c?p.w:Array(c).fill(64),h:p&&p.h&&p.h.length==r?p.h:Array(r).fill(34),bd:p&&p.bd||{}};e.dataset.r=r;e.dataset.c=c}
 const L=S[t].L;e.innerHTML=(typeof L=='function'?L(p):L).replace(/@(\d+)(?:\.(\w))?/g,(m,i,k)=>`<span class="mx-s${k?' '+k:''}" contenteditable="true" data-i="${i}"></span>`);if(t=='table')styleTable(e,p);if(S[t].fix)S[t].fix(e);return e};
const slots=n=>[...n.querySelectorAll('.mx-s')].filter(s=>s.closest('.mx-n')===n).sort((a,b)=>a.dataset.i-b.dataset.i);
const has=s=>s.textContent.split(Z).join('')||s.querySelector('.mx-n');
const bx=r=>[...r.children].filter(x=>x.classList.contains('mx-s'));
const renum=n=>{[...n.querySelectorAll('.mx-s')].filter(s=>s.closest('.mx-n')===n).forEach((s,i)=>s.dataset.i=i)};
const lensOf=n=>[...n.children].filter(c=>!c.classList.contains('mx-dline')).map(r=>bx(r).length);
const dvRows=n=>[n.querySelector(':scope>.mx-dq'),n.querySelector(':scope>.mx-dn'),...[...n.children].filter(c=>c.classList.contains('mx-ds')||c.classList.contains('mx-dr'))];
const mkSlot=c=>{const e=document.createElement('span');e.className=c;e.contentEditable='true';return e};
const fitDv=n=>{let pv=n.querySelector(':scope>.mx-dn');[...n.children].forEach(c=>{if(c.classList.contains('mx-ds')){const l=c.nextElementSibling,d=l&&l.nextElementSibling;if(!d)return;l.style.width=Math.max(bx(pv).length,bx(c).length)*1.3+'em';l.classList.toggle('ph',!bx(d).some(has));pv=d}})};
const pad=c=>{for(const n of [...c.children]){if(!n.classList.contains('mx-n'))continue;
 /* 수식 앞뒤에는 커서가 설 수 있는 보조 글자를 둔다(줄 맨 앞/끝이면 꼭) */
 const ps=n.previousSibling,nx=n.nextSibling;
 if(!(ps&&ps.nodeType==3)||!ps.data||ps.data.endsWith('\n'))c.insertBefore(document.createTextNode(Z),n);
 if(!(nx&&nx.nodeType==3)||!nx.data||nx.data.startsWith('\n'))c.insertBefore(document.createTextNode(Z),n.nextSibling)}};
let _cx,BASE='';
const hex=c=>{c=(c||'').trim();const m=c.match(/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/);if(m)return'#'+[m[1],m[2],m[3]].map(x=>(+x).toString(16).padStart(2,'0')).join('');if(/^#[0-9a-f]{6}$/i.test(c))return c.toLowerCase();if(/^#[0-9a-f]{3}$/i.test(c))return'#'+[...c.slice(1)].map(x=>x+x).join('').toLowerCase();try{_cx=_cx||document.createElement('canvas').getContext('2d');_cx.fillStyle='#000';_cx.fillStyle=c;return/^#/.test(_cx.fillStyle)?_cx.fillStyle:c}catch(e){return c}};
const mg=(a,b)=>{const r={...a,...b},o={};['b','u','c','bg'].forEach(k=>{if(r[k])o[k]=r[k]});return o};
const sty=k=>{const s=k.style||{},t=k.tagName,o={};
 if(t=='B'||t=='STRONG'||/^(bold|bolder|[6-9]00)$/.test(s.fontWeight))o.b=1;
 if(t=='U'||/underline/.test((s.textDecorationLine||'')+(s.textDecoration||'')))o.u=1;
 const c=(t=='FONT'&&k.getAttribute('color'))||s.color;if(c){const x=hex(c);if(x!=BASE)o.c=x}
 const g=s.backgroundColor;if(g&&!/transparent|rgba\(\s*0,\s*0,\s*0,\s*0/.test(g))o.bg=hex(g);
 return o};
const wrapTx=(t,s,m)=>{if(!t||!Object.keys(s).length)return t;const H=x=>x.slice(1).toUpperCase();
 if(s.b)t=m?`\\mathbf{${t}}`:`\\textbf{${t}}`;
 if(s.u)t=`\\underline{${t}}`;
 if(s.c)t=m?`{\\color[HTML]{${H(s.c)}} ${t}}`:`\\textcolor[HTML]{${H(s.c)}}{${t}}`;
 if(s.bg)t=`\\colorbox[HTML]{${H(s.bg)}}{${m?'$'+t+'$':t}}`;
 return t};
const tex=(c,m)=>{let o='';for(const k of c.childNodes){
 if(k.nodeType==3){const t=k.data.split(Z).join('');o+=m?[...t].map(x=>SYM[x]||x).join(''):t}
 else if(k.nodeType==1){if(k.classList.contains('mx-n'))o+=S[k.dataset.t].tex.apply(k,slots(k).map(s=>tex(s,1)));
  else if(k.tagName=='BR')o+='\n';
  else if(k.tagName=='UL'||k.tagName=='OL'){const e=k.tagName=='UL'?'itemize':'enumerate';o+=`\n\\begin{${e}}\n`+[...k.children].filter(li=>li.tagName=='LI').map(li=>'\\item '+tex(li,m)).join('\n')+`\n\\end{${e}}\n`}
  else if(k.tagName=='DIV'||k.tagName=='P')o+=(o&&!o.endsWith('\n')?'\n':'')+tex(k,m)+'\n';
  else o+=wrapTx(tex(k,m),sty(k),m)}}return o};
const json=c=>{const o=[];let s='',cs={};
 const f=()=>{if(s)o.push(Object.keys(cs).length?{t:'tx',x:s,...cs}:s);s=''};
 const txt=(t,st)=>{if(!t)return;if(JSON.stringify(st)!=JSON.stringify(cs)){f();cs=st}s+=t};
 const walk=(c,st)=>{for(const k of c.childNodes){
  if(k.nodeType==3)txt(k.data.split(Z).join(''),st);
  else if(k.nodeType==1){const T=k.tagName;
   if(k.classList.contains('mx-n')){f();o.push({t:k.dataset.t,s:slots(k).map(x=>json(x)),...(S[k.dataset.t].x?S[k.dataset.t].x(k):{}),...Object.fromEntries(['r','c','b','k'].filter(q=>k.dataset[q]!=null).map(q=>[q,isNaN(k.dataset[q])?k.dataset[q]:+k.dataset[q]]))})}
   else if(k.classList.contains('mx-ii')){f();o.push({t:'img',inline:true,src:k.dataset.src,w:+k.dataset.w,h:+k.dataset.h})}
   else if(T=='BR')txt('\n',st);
   else if(T=='UL'||T=='OL'){f();o.push({t:'list',k:T=='UL'?'ul':'ol',i:[...k.children].filter(li=>li.tagName=='LI').map(li=>json(li))})}
   else if(T=='DIV'||T=='P'){if((s||(o.length&&o[o.length-1].t!='list'))&&!s.endsWith('\n'))txt('\n',st);walk(k,mg(st,sty(k)));if(!s.endsWith('\n'))txt('\n',st)}
   else walk(k,mg(st,sty(k)))}}};
 walk(c,{});f();return o};
const lines=(t,p)=>t.split('\n').forEach((l,i)=>{if(i)p.append(document.createElement('br'));if(l)p.append(l)});
const fill=(a,c)=>{for(const x of a){
 if(typeof x=='string')lines(x,c);
 else if(x.t=='tx'){const w=document.createElement('span');if(x.b)w.style.fontWeight='bold';if(x.u)w.style.textDecoration='underline';if(x.c)w.style.color=x.c;if(x.bg)w.style.backgroundColor=x.bg;lines(x.x||'',w);c.append(w)}
 else if(x.t=='img'){c.append(mkInl(x))}
 else if(x.t=='list'){const l=document.createElement(x.k=='ol'?'ol':'ul');(x.i||[]).forEach(it=>{const li=document.createElement('li');fill(it,li);if(!li.firstChild)li.append(document.createElement('br'));l.append(li)});c.append(l)}
 else{const n=build(x.t,x);slots(n).forEach((s,i)=>fill(x.s[i]||[],s));if(S[x.t].fix)S[x.t].fix(n);c.append(n)}}pad(c)};
const caret=(s,end)=>{s.focus();const r=document.createRange();r.selectNodeContents(s);r.collapse(!end);const g=getSelection();g.removeAllRanges();g.addRange(r)};

const selFix=ed=>{
  const el=ed&&ed.el;if(!el||el._mxSelFix)return ed;el._mxSelFix=true;
  /* el 바로 아래(또는 목록·서식 안)의 가장 바깥 수식 노드 */
  const topMath=n=>{let x=n&&(n.nodeType===1?n:n.parentElement),top=null;while(x&&x!==el){if(x.classList&&x.classList.contains("mx-n"))top=x;x=x.parentElement}return x===el?top:null};
  const inEl=n=>!!n&&(n===el||el.contains(n));
  const lift=(node,off,after)=>{const t=topMath(node);if(!t)return {node,off};const par=t.parentNode,i=[...par.childNodes].indexOf(t);return {node:par,off:after?i+1:i}};
  const cmp=(a,b)=>{const r=document.createRange(),r2=document.createRange();r.setStart(a.node,a.off);r2.setStart(b.node,b.off);return r.compareBoundaryPoints(Range.START_TO_START,r2)};
  const pt=(x,y)=>{let r=null;if(document.caretRangeFromPoint)r=document.caretRangeFromPoint(x,y);else if(document.caretPositionFromPoint){const c=document.caretPositionFromPoint(x,y);if(c){r=document.createRange();r.setStart(c.offsetNode,c.offset)}}
    if(!r||!inEl(r.startContainer)){const b=el.getBoundingClientRect();return (y<b.top||(y<b.bottom&&x<b.left))?{node:el,off:0}:{node:el,off:el.childNodes.length}}
    return {node:r.startContainer,off:r.startOffset}};
  /* 1) 드래그: 시작이나 끝이 수식 위에 걸리면 수식 전체를 선택에 넣는다 */
  let anchor=null,down=false;
  const apply=(x,y)=>{if(!anchor)return;const f=pt(x,y),ta=topMath(anchor.node),tf=topMath(f.node);
    if(ta===tf)return; /* 같은 수식 안이거나, 둘 다 수식 밖이면 기본 동작 그대로 */
    const fwd=cmp(anchor,f)<=0,a=lift(anchor.node,anchor.off,!fwd),b=lift(f.node,f.off,fwd);
    if(document.activeElement!==el&&(!document.activeElement||!el.contains(document.activeElement)||document.activeElement.classList.contains("mx-s")))el.focus({preventScroll:true});
    try{getSelection().setBaseAndExtent(a.node,a.off,b.node,b.off)}catch(e){}};
  el.addEventListener("mousedown",e=>{if(e.button!==0||e.shiftKey)return;anchor=pt(e.clientX,e.clientY);down=true},true);
  const mv=e=>{if(!down)return;if(!el.isConnected){cleanup();return}if(e.buttons===0&&e.which===0&&e.type!=="mousemove"){down=false;return}const x=e.clientX,y=e.clientY;setTimeout(()=>apply(x,y),0)};
  const up=e=>{if(!down)return;down=false;const x=e.clientX,y=e.clientY;setTimeout(()=>{apply(x,y);mark()},0)};
  /* 선택에 들어간 수식을 눈에 보이게 표시 */
  const mark=()=>{if(!el.isConnected){cleanup();return}el.querySelectorAll(".mx-selm").forEach(n=>n.classList.remove("mx-selm"));
    const g=getSelection();if(!g.rangeCount||g.isCollapsed)return;const r=g.getRangeAt(0);if(!inEl(r.startContainer)||!inEl(r.endContainer))return;
    const ts=topMath(r.startContainer),te=topMath(r.endContainer);if(ts&&ts===te)return;
    el.querySelectorAll(".mx-n").forEach(n=>{if(topMath(n)===n&&r.intersectsNode(n))n.classList.add("mx-selm")})};
  document.addEventListener("mousemove",mv);document.addEventListener("mouseup",up);document.addEventListener("selectionchange",mark);
  function cleanup(){document.removeEventListener("mousemove",mv);document.removeEventListener("mouseup",up);document.removeEventListener("selectionchange",mark)}
  /* 2) 수식이 걸친 선택을 지우기 */
  const crossing=r=>{if(r.collapsed)return false;const ts=topMath(r.startContainer),te=topMath(r.endContainer);
    if(ts||te)return ts!==te;return [...el.querySelectorAll(".mx-n")].some(n=>topMath(n)===n&&r.intersectsNode(n))};
  const delSel=()=>{const g=getSelection();if(!g.rangeCount)return false;let r=g.getRangeAt(0);
    if(!inEl(r.startContainer)||!inEl(r.endContainer)||!crossing(r))return false;
    const a=lift(r.startContainer,r.startOffset,false),b=lift(r.endContainer,r.endOffset,true);
    r=document.createRange();r.setStart(a.node,a.off);r.setEnd(b.node,b.off);r.deleteContents();
    const t=document.createTextNode(Z);r.insertNode(t);
    if(document.activeElement!==el)el.focus({preventScroll:true});
    const c=document.createRange();c.setStart(t,1);c.collapse(true);g.removeAllRanges();g.addRange(c);
    el.querySelectorAll(".mx-selm").forEach(n=>n.classList.remove("mx-selm"));return true};
  const changed=()=>el.dispatchEvent(new Event("input",{bubbles:true}));
  el.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
    const del=e.key==="Backspace"||e.key==="Delete",typ=(e.key&&e.key.length===1),ime=e.keyCode===229||e.key==="Process";
    if(!del&&!typ&&!ime&&e.key!=="Enter")return;
    if(!delSel())return;
    if(del){e.preventDefault();e.stopImmediatePropagation();changed();return}
    if(typ){e.preventDefault();e.stopImmediatePropagation();document.execCommand("insertText",false,e.key);changed();return}
    if(e.key==="Enter"){e.preventDefault();e.stopImmediatePropagation();document.execCommand("insertLineBreak");changed();return}
    changed(); /* 한글 입력(IME): 선택을 지운 자리에서 조합이 이어진다 */
  },true);
  el.addEventListener("paste",()=>{if(delSel())changed()},true);
  el.addEventListener("cut",e=>{const g=getSelection();if(!g.rangeCount)return;const r=g.getRangeAt(0);if(!crossing(r))return;
    try{e.clipboardData.setData("text/plain",g.toString().split(Z).join(""));e.preventDefault()}catch(x){}if(delSel())changed()},true);
  return ed;
};
const IMGI='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V10"/><path d="M7 17l3.2-4.3 2.3 3 1.6-2 3 3.3"/><path d="M18 2.5v5M15.5 5h5"/></svg>';
const TBI='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14.5h16M10 5v14M15 5v14"/></svg>';
const SV=(b,x)=>`<svg width="${x||22}" height="${x||22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
const DOT=y=>`<circle cx="5" cy="${y}" r="1.6" fill="currentColor" stroke="none"/>`,NUM=(y,n)=>`<text x="2" y="${y}" font-size="7" font-family="sans-serif" fill="currentColor" stroke="none">${n}</text>`,BARS='<path d="M10 7h10M10 12h10M10 17h10"/>';
const LI_UL=SV(DOT(7)+DOT(12)+DOT(17)+BARS),LI_OL=SV(NUM(9,1)+NUM(14.5,2)+NUM(20,3)+BARS),LI_NO=SV('<circle cx="12" cy="12" r="8"/><path d="M6.4 17.6l11.2-11.2"/>');
const HLI=SV('<path d="M5 19l1.2-4.2L15.5 5.5l3 3L9.2 17.8 5 19z"/><path d="M13.5 7.5l3 3"/>',18),NOI=SV('<circle cx="12" cy="12" r="7.5"/><path d="M6.7 17.3l10.6-10.6"/>',16);
const ICN_DV='<span class="mx-ic2">□<span class="mx-ic2n">□</span></span>',ICN_FD='<span class="mx-ic3"><span class="mx-ic3r">□<span class="mx-ic3m">□</span></span></span>',
 UNDO_I=SV('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',20),REDO_I=SV('<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',20);
const mkBr=()=>{const i=document.createElement('i');i.className='mx-br';return i};
const imgBox=(d,x,y,w,h)=>{d.dataset.x=x;d.dataset.y=y;d.dataset.w=w;d.dataset.h=h;d.style.left=x+'px';d.style.top=y+'px';d.style.width=w+'px';d.style.height=h+'px'};
const mkImg=x=>{const d=document.createElement('div');d.className='mx-im';d.tabIndex=-1;d.dataset.src=x.src;const i=document.createElement('img');i.src=x.src;i.draggable=false;i.alt='';d.append(i);imgBox(d,x.x??20,x.y??20,x.w||240,x.h||180);return d};
const mkInl=x=>{const i=document.createElement('img');i.className='mx-ii';i.src=x.src;i.dataset.src=x.src;i.contentEditable='false';i.draggable=false;i.alt='';inlBox(i,x.w||120,x.h||90);return i};
const inlBox=(i,w,h)=>{i.dataset.w=w;i.dataset.h=h;i.style.width=w+'px';i.style.height=h+'px'};
const SK={top:'bt',right:'br',bottom:'bb',left:'bl'};
const setE=(td,sd,s,w,c)=>{if(!td)return;td.dataset[SK[sd]]=`${s}|${w}|${c}`;td.style['border'+sd[0].toUpperCase()+sd.slice(1)]=s=='none'?'none':`${w}px ${s} ${c}`};
const styleTable=(e,p)=>{const tb=e.querySelector('table');tb.style.width=p.w.reduce((a,b)=>a+b,0)+'px';
 [...tb.querySelectorAll('td')].forEach((d,i)=>{const v=p.bd[i];if(v)['top','right','bottom','left'].forEach((sd,j)=>{if(v[j]){const[s,w,c]=v[j].split('|');setE(d,sd,s,+w,c)}})})};
const readImg=f=>new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=no;fr.onload=()=>{const u=fr.result;if(/svg|gif/.test(f.type))return ok(u);const im=new Image();im.onerror=no;im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL(f.type=='image/png'?'image/png':'image/jpeg',.85))};im.src=u};fr.readAsDataURL(f)});
class MathEditor{
 /* new MathEditor(el, {toolbar:true|Element|false, value:json, placeholder:'...'}) */
 constructor(el,o={}){this.el=el;this.opts=o;this._h={};el.classList.add('mx-ed');el.contentEditable='true';el.setAttribute('role','textbox');
  el.dataset.ph=o.placeholder||'여기에 텍스트를 입력하고, 위 버튼으로 수식을 넣어보세요';
  const wp=document.createElement('div');wp.className='mx-wrap';el.parentNode.insertBefore(wp,el);wp.append(el);this.wrap=wp;this.layer=document.createElement('div');this.layer.className='mx-ly';wp.append(this.layer);this._init();
  if(o.value)this._load(o.value);
  if(o.toolbar!==false)this._tb(o.toolbar instanceof Element?o.toolbar:null);
  el.addEventListener('input',e=>{if(this._pre){const pre=this._pre;this._pre=null;const c=this._cnt();
   if(!this._cfOk&&(c.t<pre.c.t||c.i<pre.c.i)){const post=this._state(),tl=this._tlen(),lost=pre.c.f-c.f,li=pre.c.i-c.i;this._apply(pre.st);
    /* 키 한 번에 수식/이미지 1개 이외가 사라지거나 글자가 많이 사라지면 비정상 → 되돌리기만 한다 */
    if(pre.tl-tl<=3&&(pre.c.t-c.t==1||(lost==1&&li==0)||(lost==0&&li==1)))this._confirm({im:li>0?1:0,fm:li>0?0:1,nd:null},()=>{this._apply(post);this._emit()},()=>{try{this._slot(getSelection().anchorNode||this.el).focus({preventScroll:true})}catch(_){this.el.focus()}});
    else this.el.focus({preventScroll:true});
    return}}
   const s=e.target.closest&&e.target.closest('.mx-s'),o=s&&s.closest('.mx-n');if(o&&o.dataset.t=='dv')fitDv(o);this._emit('t')});
  el.addEventListener('beforeinput',e=>{const it=e.inputType;if(/^delete(Content|Word|SoftLine|HardLine)(Backward|Forward)$/.test(it)&&!this._cfOk&&!e.isComposing){if(this._guard(e,/Backward/.test(it)?'Backspace':'Delete'))return;this._pre={st:this._state(),c:this._cnt(),tl:this._tlen()}}if(it=='historyUndo'||it=='historyRedo'){e.preventDefault();it=='historyUndo'?this.undo():this.redo();return}
   if(it=='insertText'&&e.data&&!e.isComposing){const g=getSelection();if(!g.rangeCount)return;const s=this._slot(g.getRangeAt(0).startContainer);if(s===el)return;const o=s.closest('.mx-n');if(o&&o.dataset.t=='dv'){e.preventDefault();this._dvType(s,e.data)}}});
  el.addEventListener('paste',e=>{e.preventDefault();const im=[...e.clipboardData.files].filter(f=>f.type.startsWith('image/'));if(im.length){im.forEach(f=>this.addImage(f));return}
   const tx=e.clipboardData.getData('text/plain'),g=getSelection(),s=g.rangeCount?this._slot(g.getRangeAt(0).startContainer):el,o=s!==el&&s.closest('.mx-n');if(o&&o.dataset.t=='dv'){this._dvType(s,tx);return}document.execCommand('insertText',false,tx)});
  el.addEventListener('keydown',e=>this._key(e));
  el.addEventListener('keydown',e=>{if(!e.isComposing)this._syncSel();if(this._cfOk)return;
   if((e.key=='ArrowRight'||e.key=='ArrowLeft')&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing){if(this._arrowIn(e.key=='ArrowLeft')){e.preventDefault();e.stopImmediatePropagation()}return}if(e.key!='Backspace'&&e.key!='Delete'||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const bk=e.key=='Backspace';this._skipZ(bk);if(this._guard(e,e.key))return;if(this._delNL(bk)){e.preventDefault();e.stopImmediatePropagation()}},true);
  selFix(this);
  this._hist=[];this._hi=-1;this._rec();this._ub();document.addEventListener('selectionchange',()=>this._syncSel());document.addEventListener('keydown',e=>this._ukey(e))}
 on(t,f){(this._h[t]=this._h[t]||[]).push(f);return this}
 _em(){this.el.querySelectorAll('.mx-s').forEach(s=>{const e=!s.textContent.split(Z).join('')&&!s.querySelector('.mx-n,img,.mx-ii');if(e)s.querySelectorAll(':scope>br').forEach(b=>b.remove());s.classList.toggle('mx-em',e)})}
 _emit(k){this._em();(this._h.change||[]).forEach(f=>f(this));this._rec(k)}
 /* ---------- 나눗셈 ---------- */
 _dvType(s,t){const o=s.closest('.mx-n'),g=getSelection(),r=g.getRangeAt(0);
  if(!r.collapsed){if(!s.contains(r.startContainer)||!s.contains(r.endContainer))return;r.deleteContents()}
  let c=s;for(const ch of [...t.replace(/\s+/g,'')]){if(has(c)){const n=mkSlot(c.className);c.after(n);c=n}c.textContent=ch}
  renum(o);fitDv(o);caret(c,1);this._emit('t')}
 _dvEnter(s,o){const R=dvRows(o),row=s.parentElement,top=row.classList.contains('mx-dvv'),ri=top?1:R.indexOf(row);if(ri<0)return false;
  if(top||ri==0){const b=bx(R[1]);caret(b[b.length-1],1);return true}
  const nx=R[ri+1];if(nx){const b=bx(nx);caret(b[b.length-1],1);return true}
  this._dvAdd(o);return true}
 _dvAdd(o){const a=document.createElement('span'),l=document.createElement('i'),d=document.createElement('span');a.className='mx-ds';l.className='mx-dline';d.className='mx-dr';a.append(mkSlot('mx-s s'));d.append(mkSlot('mx-s r'));o.append(a,l,d);renum(o);fitDv(o);caret(bx(a)[0]);this._emit()}
 _dvBack(s,o){if(has(s))return false;const row=s.parentElement,b=bx(row);
  if(b.length>1){const i=b.indexOf(s),tg=b[i-1]||b[i+1];s.remove();renum(o);fitDv(o);caret(tg,i>0);this._emit();return true}
  const ds=row.classList.contains('mx-dr')?row.previousElementSibling&&row.previousElementSibling.previousElementSibling:row.classList.contains('mx-ds')?row:null;
  if(ds&&ds.classList.contains('mx-ds')){const l=ds.nextElementSibling,d=l&&l.nextElementSibling;
   if(d&&!d.nextElementSibling&&!bx(ds).some(has)&&!bx(d).some(has)){const pr=ds.previousElementSibling;ds.remove();l.remove();d.remove();renum(o);fitDv(o);const b2=bx(pr);caret(b2[b2.length-1],1);this._emit();return true}}
  return false}
 _fdEnter(s,o){const sl=slots(o),k=+o.dataset.k,i=sl.indexOf(s);if(i<0)return true;
  if(i<2*k){caret(sl[i+1]);return true}
  const d=mkSlot('mx-s d'),w=document.createElement('span'),ne=mkSlot('mx-s e');w.className='mx-fm';s.className='mx-s m';w.append(s);
  const fe=o.querySelector(':scope>.mx-fe');o.querySelector(':scope>.mx-fsp').before(d,w);fe.append(ne);o.dataset.k=k+1;renum(o);caret(d);this._emit();return true}
 _fdBack(s,o){const sl=slots(o),k=+o.dataset.k;if(k<2||s!==sl[2*k]||has(s)||has(sl[2*k-2]))return false;
  const m=sl[2*k-1],d=sl[2*k-2],w=m.parentElement,fe=s.parentElement;s.remove();m.className='mx-s e';fe.append(m);w.remove();d.remove();o.dataset.k=k-1;renum(o);caret(m,1);this._emit();return true}
 _tlen(){const c=this.el.cloneNode(true);c.querySelectorAll('.mx-n,.mx-ii').forEach(n=>n.remove());return c.textContent.split(Z).join('').length}
 /* 수식 둘레의 보이지 않는 보조 문자(ZWSP)는 건너뛰어서, 지우기 한 번이 실제 줄바꿈·문자에 닿게 한다 */
 _skipZ(back){const g=getSelection();if(!g.rangeCount)return;const r=g.getRangeAt(0);if(!r.collapsed||!this.el.contains(r.startContainer))return;let sc=r.startContainer,so=r.startOffset,moved=false;
  const ix=n=>[...n.parentNode.childNodes].indexOf(n);const edge=n=>n===this.el||(n.nodeType==1&&n.classList.contains('mx-s'));
  for(let i=0;i<12;i++){
   if(sc.nodeType==3){const ch=back?sc.data[so-1]:sc.data[so];
    if(ch===Z){so+=back?-1:1;moved=true;continue}
    if(ch===undefined){const nb=back?sc.previousSibling:sc.nextSibling;if(nb&&nb.nodeType==3){sc=nb;so=back?nb.length:0;continue}if(edge(sc.parentNode)&&!nb)break;const p=sc.parentNode;so=ix(sc)+(back?0:1);sc=p;continue}break}
   const nb=sc.childNodes[back?so-1:so];
   if(nb&&nb.nodeType==3){if(nb.length){sc=nb;so=back?nb.length:0}else so+=back?-1:1;continue}
   if(!nb&&!edge(sc)&&sc.parentNode){so=ix(sc)+(back?0:1);sc=sc.parentNode;continue}
   break}
  if(moved){try{const n=document.createRange();n.setStart(sc,so);n.collapse(true);g.removeAllRanges();g.addRange(n)}catch(_){}}return{sc,so,moved}}
 /* 줄바꿈(\n) 한 글자를 직접 지운다: 수식 바로 앞뒤의 줄바꿈은 브라우저가 지우지 못하는 경우가 있음 */
 _delNL(back){const g=getSelection();if(!g.rangeCount)return false;const r=g.getRangeAt(0);if(!r.collapsed)return false;const t=r.startContainer,o=r.startOffset;
  if(t.nodeType!=3||!this.el.contains(t))return false;const sl=this._slot(t);if(sl!==this.el&&sl.closest('.mx-dv,.mx-fd,[data-t=dv],[data-t=fd]'))return false;
  let T=t,O=o;
  /* 글자 묶음(텍스트 노드) 경계에 있으면 지울 방향의 옆 묶음으로 옮겨서 본다 */
  if(!back&&O>=T.length&&T.nextSibling&&T.nextSibling.nodeType==3){T=T.nextSibling;O=0}
  if(back&&O<=0&&T.previousSibling&&T.previousSibling.nodeType==3){T=T.previousSibling;O=T.length}
  const i=back?O-1:O;if(i<0||T.data[i]!=='\n')return false;
  T.deleteData(i,1);
  /* 커서 자리: Delete는 그 자리 그대로(다음 글자 앞), Backspace는 지운 자리 */
  let cn=T,co=back?i:i;if(!back&&co>=cn.length&&cn.nextSibling&&cn.nextSibling.nodeType==3){cn=cn.nextSibling;co=0}
  if(!back&&cn===T&&co>=T.length&&!T.length&&T.nextSibling){const nx=T.nextSibling;T.remove();const n=document.createRange();n.setStartBefore(nx);n.collapse(true);g.removeAllRanges();g.addRange(n);this._emit();return true}
  const n=document.createRange();n.setStart(cn,co);n.collapse(true);g.removeAllRanges();g.addRange(n);this._emit();return true}
 _syncSel(){const H=this._hist,l=H&&H[this._hi];if(!l||this._cf)return;const g=getSelection();if(!g.rangeCount||!this.el.contains(g.anchorNode))return;if(l.hl!==undefined&&this.el.innerHTML.length!==l.hl)return;const p=this._selPath();if(p)l.s=p}
 /* ←→: 보이지 않는 보조 문자는 건너뛰고, 바로 옆이 수식이면 그 수식의 (가장 안쪽) 첫/마지막 입력칸으로 들어간다 */
 _arrowIn(back){const g=getSelection();if(!g.rangeCount)return false;const r=g.getRangeAt(0);if(!r.collapsed||!this.el.contains(r.startContainer))return false;
  if(!back&&this._nlFront(r))return true;
  const p=this._skipZ(back);if(!p)return false;let {sc,so}=p;let nb=null;
  if(sc.nodeType==1)nb=sc.childNodes[back?so-1:so];
  else if(back?so==0:so==sc.length){nb=back?sc.previousSibling:sc.nextSibling}
  if(!nb||nb.nodeType!=1||!nb.classList.contains('mx-n'))return p.moved&&false;
  const meaningful=s=>[...s.childNodes].filter(x=>!(x.nodeType==3&&!x.data.split(Z).join('')));
  let n=nb,slot=null;for(let d=0;d<8;d++){const ss=slots(n);if(!ss.length)break;slot=back?ss[ss.length-1]:ss[0];const m=meaningful(slot),edge=back?m[m.length-1]:m[0];
   if(m.length==1&&edge&&edge.nodeType==1&&edge.classList.contains('mx-n')){n=edge;continue}break}
  if(!slot)return false;caret(slot,back);return true}
 /* → 로 줄을 넘어갈 때 다음 줄이 수식으로 시작하면 '수식 바깥 앞'에 먼저 멈춘다 */
 _nlFront(r){let T=r.startContainer,O=r.startOffset;if(T.nodeType==1){const c=T.childNodes[O];if(!c||c.nodeType!=3)return false;T=c;O=0}
  if(T.nodeType!=3)return false;
  while(O>=T.length){const nx=T.nextSibling;if(!nx||nx.nodeType!=3)return false;T=nx;O=0}
  while(T.data[O]===Z)O++;if(O>=T.length||T.data[O]!=='\n')return false;O++;
  /* 줄바꿈 다음: 보이지 않는 보조 글자만 지나서 바로 수식이 나오는지 확인 */
  let A=T,B=O;for(let i=0;i<20;i++){if(B<A.length){if(A.data[B]===Z){B++;continue}return false}const nx=A.nextSibling;if(!nx)return false;if(nx.nodeType==3){A=nx;B=0;continue}
   if(nx.nodeType==1&&nx.classList.contains('mx-n')){if(!A.length||A.data.endsWith('\n')){const z=document.createTextNode(Z);nx.before(z);A=z}
    const n=document.createRange();n.setStart(A,A.length);n.collapse(true);const g=getSelection();g.removeAllRanges();g.addRange(n);return true}return false}return false}
 /* 엔터: 커서 바로 뒤가 수식이면 직접 줄을 바꾸고 커서는 수식 바깥 앞에 그대로 둔다 */
 _enterFront(r){if(!r.collapsed)return false;let T=r.startContainer,O=r.startOffset;
  if(T.nodeType==1){const c=T.childNodes[O],pv=T.childNodes[O-1];if(pv&&pv.nodeType==3){T=pv;O=pv.length}else if(c&&c.nodeType==3){T=c;O=0}else if(c&&c.nodeType==1&&c.classList.contains('mx-n')){const z=document.createTextNode(Z);c.before(z);T=z;O=1}else return false}
  if(T.nodeType!=3)return false;
  /* 커서 뒤로 보이지 않는 글자만 있고 그 다음이 수식인가 */
  let A=T,B=O,isl=null;for(let i=0;i<20;i++){if(B<A.length){if(A.data[B]===Z){B++;continue}return false}const nx=A.nextSibling;if(!nx)return false;if(nx.nodeType==3){A=nx;B=0;continue}if(nx.nodeType==1&&nx.classList.contains('mx-n'))isl=nx;break}
  if(!isl)return false;
  /* 커서 앞의 보조 글자들 앞에 줄바꿈을 넣는다 */
  let k=O;while(k>0&&T.data[k-1]===Z)k--;T.insertData(k,'\n');
  /* 수식 앞에 커서 자리를 보장 */
  const ps=isl.previousSibling;let C=ps,CO;if(!ps||ps.nodeType!=3||!ps.data||ps.data.endsWith('\n')){C=document.createTextNode(Z);isl.before(C)}CO=C.length;
  const n=document.createRange();n.setStart(C,CO);n.collapse(true);const g=getSelection();g.removeAllRanges();g.addRange(n);this._emit();return true}
 _cnt(){const el=this.el,a=[...el.querySelectorAll('.mx-n')],f=a.filter(n=>!n.parentElement.closest('.mx-n')).length,i=el.querySelectorAll('.mx-ii').length;return{t:a.length+i,f,i}}
 _guard(e,key){const el=this.el,v=this._victims(key=='Backspace');if(!v)return false;e.preventDefault();e.stopImmediatePropagation();
  const g=getSelection(),sv=g.rangeCount?g.getRangeAt(0).cloneRange():null;
  this._confirm(v,()=>{const gg=getSelection();
   if(v.nd&&v.nd.isConnected){const rr=document.createRange();rr.setStartBefore(v.nd);rr.collapse(true);const pp=v.nd.parentNode;v.nd.remove();((pp.closest&&pp.closest('.mx-s'))||el).focus({preventScroll:true});gg.removeAllRanges();gg.addRange(rr);this._emit();return}
   try{if(sv){gg.removeAllRanges();gg.addRange(sv)}}catch(_){}
   const t=(sv&&this._slot(sv.startContainer))||el;t.focus({preventScroll:true});this._cfOk=true;
   try{const ev=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true});const ok=t.dispatchEvent(ev);if(ok)document.execCommand(key=='Backspace'?'delete':'forwardDelete')}finally{this._cfOk=false}
   this._emit()},()=>{try{const t=(sv&&this._slot(sv.startContainer))||el;t.focus({preventScroll:true});if(sv){const gg=getSelection();gg.removeAllRanges();gg.addRange(sv)}}catch(_){}});
  return true}
 /* ---------- 지우기 확인 ---------- */
 _victims(back){const el=this.el,g=getSelection();if(!g.rangeCount||!el.contains(g.anchorNode))return null;const r=g.getRangeAt(0);let im=0,fm=0,nd=null;
  const cnt=n=>{if(n.classList.contains('mx-ii'))im++;else fm++};
  if(!r.collapsed){el.querySelectorAll('.mx-ii,.mx-n').forEach(n=>{if(r.intersectsNode(n)&&!n.contains(r.commonAncestorContainer)){const pn=n.parentElement.closest('.mx-n');if(pn&&r.intersectsNode(pn)&&!pn.contains(r.commonAncestorContainer))return;cnt(n)}})}
  else{let sc=r.startContainer,so=r.startOffset;const isB=n=>n.nodeType==1&&(n.classList.contains('mx-ii')||n.classList.contains('mx-n'));
   const edgeOf=n=>n===el||(n.nodeType==1&&n.classList.contains('mx-s'));let guard=0,hit=null;
   if(sc.nodeType==3){const t=sc.data,part=back?t.slice(0,so):t.slice(so);if(part.split(Z).join(''))return null}
   let cur=sc.nodeType==3?sc:(sc.childNodes[back?so-1:so]||null),climb=sc.nodeType==3||!cur?sc:null,first=sc.nodeType==3;
   /* cur: 다음에 살펴볼 노드. 없으면 위로 올라간다 */
   let node=sc.nodeType==3?sc:null,par=sc.nodeType==3?sc.parentNode:sc,idx=sc.nodeType==3?[...sc.parentNode.childNodes].indexOf(sc)+(back?0:1):(back?so:so);
   while(guard++<60){let nb=back?par.childNodes[idx-1]:par.childNodes[idx];
    if(nb==null){if(edgeOf(par))break;idx=[...par.parentNode.childNodes].indexOf(par)+(back?0:1);par=par.parentNode;continue}
    if(isB(nb)){hit=nb;break}
    if(nb.nodeType==3){if(nb.data.split(Z).join(''))break;idx+=back?-1:1;if(back)idx=idx;else idx=idx;
     /* 글자 없는 보조 문자는 건너뜀 */ if(back){idx=idx}continue}
    if(nb.nodeName=='BR')break;
    if(nb.nodeType==1&&!nb.classList.contains('mx-s')){par=nb;idx=back?nb.childNodes.length:0;continue}
    break}
   if(hit){cnt(hit);nd=hit}
  }
  return im||fm?{im,fm,nd}:null}
 _confirm(v,ok,no){this._cfClose();const w=document.createElement('div');w.className='mx-cf';const parts=[];if(v.im)parts.push(v.im>1?'이미지 '+v.im+'개':'이미지');if(v.fm)parts.push(v.fm>1?'수식 '+v.fm+'개':'수식');
  w.innerHTML='<div class="m" tabindex="-1"><p></p><div class="b"><button type="button" class="n">취소</button><button type="button" class="y">삭제</button></div></div>';w.querySelector('p').textContent=parts.join('와 ')+(v.fm==1?'을':'를')+' 삭제할까요?';
  const done=go=>{this._cfClose();if(go)ok();else if(no)no();else this.el.focus({preventScroll:true})};
  w.querySelector('.y').onclick=()=>done(true);w.querySelector('.n').onclick=()=>done(false);
  w.addEventListener('keydown',e=>{if(e.key=='Escape'){e.preventDefault();done(false)}else if(e.key=='Enter'&&e.target.tagName!='BUTTON'){e.preventDefault();done(true)}});
  w.addEventListener('pointerdown',e=>{if(e.target===w)done(false)});
  this.wrap.append(w);this._cf=w;w.querySelector('.y').focus()}
 _cfClose(){if(this._cf){this._cf.remove();this._cf=null}}
 /* ---------- 이미지 속성(우클릭): 글자처럼 취급 ---------- */
 _imgProp(t,x,y){this._ipClose();const inl=t.classList.contains('mx-ii'),W=()=>inl?+t.dataset.w:+t.dataset.w,H=()=>+t.dataset.h;
  const p=document.createElement('div');p.className='mx-ip';
  p.innerHTML='<h4>이미지 속성</h4><label><input type="checkbox" class="c"> 글자처럼 취급</label><div class="r"><span>너비</span><input type="number" class="w" min="12" max="2000"><span>높이</span><input type="number" class="h" min="12" max="2000"></div><label><input type="checkbox" class="k" checked> 가로세로 비율 유지</label><div class="b"><button type="button" class="d">이미지 삭제</button><button type="button" class="x">닫기</button></div>';
  const q=c=>p.querySelector(c),cb=q('.c'),iw=q('.w'),ih=q('.h'),kp=q('.k');cb.checked=inl;iw.value=Math.round(W());ih.value=Math.round(H());
  const wr=this.wrap.getBoundingClientRect();this.wrap.append(p);p.style.left=Math.max(4,Math.min(x-wr.left,wr.width-240))+'px';p.style.top=Math.max(4,Math.min(y-wr.top,wr.height-p.offsetHeight-4))+'px';
  let cur=t;const size=(w,h)=>{w=Math.max(12,Math.min(2000,w||12));h=Math.max(12,Math.min(2000,h||12));if(cur.classList.contains('mx-ii'))inlBox(cur,w,h);else{const m=this.wrap.clientWidth,hh=this.wrap.clientHeight;imgBox(cur,Math.max(0,Math.min(m-w,+cur.dataset.x)),Math.max(0,Math.min(hh-h,+cur.dataset.y)),w,h)}iw.value=Math.round(w);ih.value=Math.round(h);this._emit()};
  iw.onchange=()=>{const r=H()/W();size(+iw.value,kp.checked?+iw.value*r:+ih.value)};ih.onchange=()=>{const r=W()/H();size(kp.checked?+ih.value*r:+iw.value,+ih.value)};
  cb.onchange=()=>{if(cb.checked){const n=this._toInline(cur);if(n){cur=n}else cb.checked=false}else{const n=this._toLayer(cur);if(n)cur=n;else cb.checked=true}};
  q('.d').onclick=()=>{if(cur.classList.contains('mx-ii')){cur.remove();this._emit()}else this._rmImg(cur);this._ipClose()};
  q('.x').onclick=()=>this._ipClose();
  this._ip=p;if(!this._ipH){this._ipH=e=>{if(this._ip&&!this._ip.contains(e.target))this._ipClose()};document.addEventListener('pointerdown',this._ipH,true)}}
 _ipClose(){if(this._ip){this._ip.remove();this._ip=null}}
 _toInline(d){const x={src:d.dataset.src,w:Math.round(+d.dataset.w),h:Math.round(+d.dataset.h)},i=mkInl(x);let r=this._lr&&this.el.contains(this._lr.startContainer)?this._lr:null;
  try{if(r){const s=this._slot(r.startContainer);if(s!==this.el&&s.closest('.mx-n')&&!s.isContentEditable)r=null}}catch(_){r=null}
  if(r){r=r.cloneRange();r.collapse(true);r.insertNode(i)}else this.el.append(i);
  if(this._im===d)this._im=null;d.remove();this._emit();return i}
 _toLayer(i){const wr=this.wrap.getBoundingClientRect(),b=i.getBoundingClientRect(),W=this.wrap.clientWidth,H=this.wrap.clientHeight,w=+i.dataset.w,h=+i.dataset.h,d=mkImg({src:i.dataset.src,x:Math.max(0,Math.min(W-w,b.left-wr.left)),y:Math.max(0,Math.min(H-h,b.top-wr.top)),w,h});
  i.remove();this.layer.append(d);this._selImg(d);this._emit();return d}
 /* ---------- GeoCan / GeoCan i 호출 → 작업 후 '수식입력기로 내보내기'로 그림 받기 ---------- */
 openApp(k){const A=Object.assign({geocan:'geocan.html',geocani:'geocani/index.html'},this.opts.apps||{}),nm=k=='geocan'?'GeoCan':'GeoCan i';
  if(this._app)this._closeApp();
  const o=document.createElement('div');o.className='mx-app';
  o.innerHTML='<div class="mx-app-h"><b></b><span>작업한 뒤 앱 안의 <u>수식입력기로 내보내기</u> 버튼을 누르면 그림이 이 문서에 들어옵니다.</span><button type="button">닫기 ✕</button></div><iframe allow="clipboard-write" title=""></iframe>';
  o.querySelector('b').textContent=nm;const f=o.querySelector('iframe');f.title=nm;{const u=A[k];f.src=u+(/[?]/.test(u.split('#')[0])?'&':'?')+'blank=1'}
  o.querySelector('button').onclick=()=>this._closeApp();
  document.body.append(o);this._app=o;
  if(!this._appH){this._appH=async e=>{const o=this._app;if(!o||e.source!==o.querySelector('iframe').contentWindow)return;const d=e.data;if(!d||d.type!='mx-export'||!Array.isArray(d.images))return;
    let n=0,why='';for(const u of d.images){try{const m=/^data:([^;,]+)?(;base64)?,(.*)$/s.exec(u),bin=atob(m[3]),ar=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)ar[i]=bin.charCodeAt(i);await this.addImage(new File([ar],'capture.png',{type:m[1]||'image/png'}));n++}catch(er){why=String(er&&er.message||er)}}
    this._closeApp();this._note(n?(d.from||'앱')+'에서 그림 '+n+'장을 가져왔어요. 끌어서 위치를 옮기거나 크기를 조절할 수 있어요.':'그림을 가져오지 못했어요. 다시 시도해 주세요.'+(why?' (원인: '+why.slice(0,80)+')':''))};window.addEventListener('message',this._appH)}}
 _closeApp(){if(this._app){this._app.remove();this._app=null;try{this.el.focus({preventScroll:true})}catch(_){}}}
 /* ---------- 맞춤법 검사: 글자만 복사 → 네이버 맞춤법 검사기 열기 (opts.onSpell(text) 로 직접 처리도 가능) ---------- */
 getPlainText(){const f=a=>a.map(x=>typeof x=='string'?x:x.t=='tx'?x.x:x.t=='list'?'\n'+(x.i||[]).map(f).join('\n')+'\n':x.t=='img'?'':' ').join('');return f(this.getJSON().filter(x=>x.t!='img')).replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n').replace(/\n{3,}/g,'\n\n').trim()}
 _note(t){let n=this._nt;if(!n){n=this._nt=document.createElement('div');n.className='mx-note';this.wrap.append(n)}n.textContent=t;n.classList.add('on');clearTimeout(this._ntt);this._ntt=setTimeout(()=>n.classList.remove('on'),5000)}
 async spellCheck(){const t=this.getPlainText();if(!t){this._note('검사할 글자가 없어요. 먼저 글자를 입력해 주세요.');return}
  if(this.opts.onSpell){this.opts.onSpell(t);return}
  let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(_){try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}catch(__){}}
  window.open(this.opts.spellUrl||'https://search.naver.com/search.naver?query='+encodeURIComponent('맞춤법검사기'),'_blank','noopener');
  this._note((ok?'글자만 복사했어요. 열린 네이버 맞춤법 검사기에 붙여넣기(Ctrl+V) 하세요.':'복사하지 못했어요. 글자를 직접 복사해서 붙여넣어 주세요.')+(t.length>300?' (네이버는 한 번에 300자까지 검사해요. 나눠서 붙여넣어 주세요.)':''))}
 /* ---------- 되돌리기 / 다시 실행 ---------- */
 /* 커서 위치를 '저장했다 다시 읽어도(innerHTML) 같은' 꼴로 기록: 붙어 있는 글자 묶음은 하나로, 빈 글자 묶음은 없는 것으로 센다 */
 _selPath(){const g=getSelection();if(!g.rangeCount||!this.el.contains(g.anchorNode))return null;
  const txt=x=>x&&x.nodeType==3,nidx=(par,k)=>{let c=0,prevT=false;for(let i=0;i<k;i++){const x=par.childNodes[i];if(txt(x)){if(!x.length)continue;if(!prevT)c++;prevT=true}else{c++;prevT=false}}return c};
  let n=g.anchorNode,o=g.anchorOffset;
  if(txt(n)){let q=n.previousSibling;while(txt(q)){o+=q.length;n=q;q=q.previousSibling}
   if(!o&&!n.length){let r=n.nextSibling;while(txt(r)&&!r.length)r=r.nextSibling;if(!txt(r)){const par=n.parentNode;o=nidx(par,[...par.childNodes].indexOf(n));n=par}}}
  else o=nidx(n,o);
  const p=[];while(n!==this.el){const par=n.parentNode;p.unshift(nidx(par,[...par.childNodes].indexOf(n)));n=par}return{p,o}}
 _restSel(q){if(!q)return;try{let n=this.el;for(const i of q.p){n=n.childNodes[i];if(!n)return}this._slot(n).focus({preventScroll:true});const r=document.createRange();r.setStart(n,Math.min(q.o,n.nodeType==3?n.length:n.childNodes.length));r.collapse(true);const g=getSelection();g.removeAllRanges();g.addRange(r)}catch(_){}}
 _state(){const c=this.el.cloneNode(true);c.querySelectorAll('td.cs').forEach(d=>d.classList.remove('cs'));return{h:c.innerHTML,im:this._imgs(),s:this._selPath()}}
 _rec(k){if(!this._hist)return;const s=this._state(),H=this._hist,l=H[this._hi];
  if(l&&l.h==s.h&&JSON.stringify(l.im)==JSON.stringify(s.im)){l.s=s.s;return}
  const now=Date.now();s.k=k;s.t=now;
  if(k=='t'&&l&&l.k=='t'&&this._hi>0&&this._hi==H.length-1&&now-l.t<1000){s.hl=this.el.innerHTML.length;H[this._hi]=s;this._ub();return}
  s.hl=this.el.innerHTML.length;H.splice(this._hi+1);H.push(s);if(H.length>200)H.shift();this._hi=H.length-1;this._ub()}
 _apply(en){this._tclear();this._im=null;this.el.innerHTML=en.h;this.layer.innerHTML='';en.im.forEach(x=>this.layer.append(mkImg(x)));this._restSel(en.s);(this._h.change||[]).forEach(f=>f(this));this._ub()}
 undo(){this._rec();if(this._hi>0){this._hi--;this._apply(this._hist[this._hi])}}
 redo(){if(this._hi<this._hist.length-1){this._hi++;this._apply(this._hist[this._hi])}}
 _ub(){const f=this._fb;if(!f||!f.undo||!this._hist)return;f.undo.disabled=this._hi<=0;f.redo.disabled=this._hi>=this._hist.length-1}
 _ukey(e){if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();if(k!='z'&&k!='y')return;if(!(this.wrap.contains(document.activeElement)||this._ts||this._im))return;e.preventDefault();(k=='y'||e.shiftKey)?this.redo():this.undo()}
 getLaTeX(){BASE=hex(getComputedStyle(this.el).color);return tex(this.el,0).replace(/^\n+|\n+$/g,'')}
 getJSON(){BASE=hex(getComputedStyle(this.el).color);const j=json(this.el),l=j[j.length-1];if(typeof l=='string'){const t=l.replace(/\n+$/,'');t?j[j.length-1]=t:j.pop()}else if(l&&l.t=='tx'){l.x=l.x.replace(/\n+$/,'');if(!l.x)j.pop()}return j.concat(this._imgs())}
 setJSON(a){this._load(a);this._emit()}
 clear(){this.setJSON([])}
 static render(el,data){el.classList.add('mx-ro');el.style.position='relative';el.innerHTML='';data=typeof data=='string'?JSON.parse(data):data;fill(data.filter(x=>x.t!='img'||x.inline),el);const ly=document.createElement('div');ly.className='mx-ly';data.filter(x=>x.t=='img'&&!x.inline).forEach(x=>ly.append(mkImg(x)));el.append(ly);el.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'))}
 _focus(){const g=getSelection();if(!g.rangeCount||!this.el.contains(g.anchorNode)){this.el.focus();const r=document.createRange();r.selectNodeContents(this.el);r.collapse(false);g.removeAllRanges();g.addRange(r)}}
 _slot(n){const e=n.nodeType==1?n:n.parentElement;return e.closest('.mx-s')||this.el}
 type(t){this._focus();document.execCommand('insertText',false,t);this._emit()}  // 기호/글자 삽입
 insert(t,p){ // 구조(분수 등) 삽입
  this._focus();const r=getSelection().getRangeAt(0),host=this._slot(r.startContainer),inM=!!host.closest('.mx-m');
  if(inM&&t=='math')return;
  let frag=null;if(!r.collapsed&&this._slot(r.endContainer)===host)frag=r.extractContents();else r.collapse(true);
  const n=build(t,p);let top=n;if(t!='math'&&!inM){top=build('math');slots(top)[0].append(n);pad(slots(top)[0])}
  r.insertNode(top);pad(top.parentNode);
  const ss=slots(n);
  if(frag){const f0=t=='dv'?ss[2]:ss[0];f0.append(frag);pad(f0);t=='dv'?caret(ss[1]):caret(ss[1]||f0,!ss[1])}else caret(t=='dv'?ss[1]:ss[0]);
  this._emit()}
 /* 이미지: opts.uploadImage(file) -> Promise<url> 을 주면 서버 업로드 URL 사용, 없으면 축소한 data URL 로 내장 */
 async addImage(file){const o=this.opts||{};let src;try{src=o.uploadImage?await o.uploadImage(file):await readImg(file)}catch(e){return}if(src)this.insertImage(src)}
 insertImage(src){const im=new Image();im.onload=()=>{const W=this.wrap.clientWidth,nw=im.naturalWidth||240,nh=im.naturalHeight||180,w=Math.max(24,Math.min(240,nw,W-20)),n=this.layer.children.length,d=mkImg({src,x:Math.max(0,Math.min(20+n*16,W-w)),y:20+n*16,w,h:w*nh/nw});this.layer.append(d);this._selImg(d);this._emit()};im.src=src}
 _load(a){a=a||[];this._cfClose();this.el.innerHTML='';this.layer.innerHTML='';this._im=null;this._tclear();fill(a.filter(x=>x.t!='img'||x.inline),this.el);a.filter(x=>x.t=='img'&&!x.inline).forEach(x=>this.layer.append(mkImg(x)))}
 _imgs(){return[...this.layer.children].map(d=>({t:'img',src:d.dataset.src,x:Math.round(d.dataset.x),y:Math.round(d.dataset.y),w:Math.round(d.dataset.w),h:Math.round(d.dataset.h)}))}
 _rmImg(d){if(this._im===d)this._im=null;d.remove();this._emit()}
 _selImg(d){if(this._im){this._im.classList.remove('sel');this._im.querySelectorAll('.mx-hd,.mx-imx').forEach(x=>x.remove())}this._im=d||null;if(!d)return;this._tclear();d.classList.add('sel');
  const CU={nw:'nwse',se:'nwse',ne:'nesw',sw:'nesw',n:'ns',s:'ns',e:'ew',w:'ew'};
  [['nw',0,0],['n',.5,0],['ne',1,0],['e',1,.5],['se',1,1],['s',.5,1],['sw',0,1],['w',0,.5]].forEach(([k,x,y])=>{const q=document.createElement('i');q.className='mx-hd'+(k=='e'||k=='w'?' v':k=='n'||k=='s'?' h':'');q.dataset.d=k;q.style.left=x*100+'%';q.style.top=y*100+'%';q.style.cursor=CU[k]+'-resize';d.append(q)});
  const x=document.createElement('b');x.className='mx-imx';x.textContent='×';x.title='삭제';d.append(x);d.focus({preventScroll:true})}
 _init(){const L=this.layer,el=this.el;
  L.addEventListener('mousedown',e=>{if(e.target.closest('.mx-im'))e.preventDefault()});
  L.addEventListener('pointerdown',e=>{const d=e.target.closest('.mx-im');if(!d||e.button)return;
   if(e.target.closest('.mx-imx')){this._rmImg(d);return}
   e.preventDefault();this._selImg(d);
   const hd=e.target.closest('.mx-hd'),dir=hd?hd.dataset.d:'',o={x:+d.dataset.x,y:+d.dataset.y,w:+d.dataset.w,h:+d.dataset.h},sx=e.clientX,sy=e.clientY,W=this.wrap.clientWidth,H=this.wrap.clientHeight;let moved=false;
   try{d.setPointerCapture(e.pointerId)}catch(_){}
   const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(!moved&&Math.abs(dx)+Math.abs(dy)<2)return;moved=true;let{x,y,w,h}=o;
    if(!dir){x=Math.max(0,Math.min(W-w,o.x+dx));y=Math.max(0,Math.min(H-h,o.y+dy))}
    else if(dir.length==2){const r=o.w/o.h,hx=dir.includes('e')?dx:-dx,hy=dir.includes('s')?dy:-dy,g=Math.abs(hx)>=Math.abs(hy*r)?hx:hy*r;w=Math.max(24,Math.min(W,o.w+g));h=w/r;if(dir.includes('w'))x=o.x+o.w-w;if(dir.includes('n'))y=o.y+o.h-h}
    else{if(dir=='e')w=Math.max(24,o.w+dx);if(dir=='w'){w=Math.max(24,o.w-dx);x=o.x+o.w-w}if(dir=='s')h=Math.max(24,o.h+dy);if(dir=='n'){h=Math.max(24,o.h-dy);y=o.y+o.h-h}}
    imgBox(d,x,y,w,h)};
   const up=()=>{d.removeEventListener('pointermove',mv);d.removeEventListener('pointerup',up);d.removeEventListener('pointercancel',up);if(moved)this._emit()};
   d.addEventListener('pointermove',mv);d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up)});
  L.addEventListener('keydown',e=>{const d=this._im;if(!d)return;const k=e.key;
   if(k=='Delete'||k=='Backspace'){e.preventDefault();this._rmImg(d)}
   else if(k=='Escape')this._selImg(null)
   else if(k.startsWith('Arrow')){e.preventDefault();const st=e.shiftKey?10:1,W=this.wrap.clientWidth,H=this.wrap.clientHeight,w=+d.dataset.w,h=+d.dataset.h;
    imgBox(d,Math.max(0,Math.min(W-w,+d.dataset.x+({ArrowLeft:-st,ArrowRight:st}[k]||0))),Math.max(0,Math.min(H-h,+d.dataset.y+({ArrowUp:-st,ArrowDown:st}[k]||0))),w,h);this._emit()}});
  this.wrap.addEventListener('contextmenu',e=>{const t=e.target.closest&&e.target.closest('.mx-im,.mx-ii');if(!t)return;e.preventDefault();this._imgProp(t,e.clientX,e.clientY)});
  el.addEventListener('mousedown',e=>{const i=e.target.closest&&e.target.closest('.mx-ii');if(!i||e.button!=0)return;e.preventDefault();el.focus({preventScroll:true});const r=document.createRange();r.selectNode(i);const g=getSelection();g.removeAllRanges();g.addRange(r)});
  document.addEventListener('selectionchange',()=>{const g=getSelection();if(g.rangeCount&&el.contains(g.anchorNode)&&!(this._ip&&this._ip.contains(g.anchorNode)))this._lr=g.getRangeAt(0).cloneRange()});
  this.wrap.addEventListener('dragover',e=>{if([...(e.dataTransfer.types||[])].includes('Files'))e.preventDefault()});
  this.wrap.addEventListener('drop',e=>{const f=[...(e.dataTransfer.files||[])].filter(x=>x.type.startsWith('image/'));if(f.length){e.preventDefault();f.forEach(x=>this.addImage(x))}});
  this._mkUI();
  document.addEventListener('pointerdown',e=>this._down(e),true);
  document.addEventListener('pointermove',e=>this._move(e));
  document.addEventListener('pointerup',()=>this._up());
  document.addEventListener('keydown',e=>this._dkey(e));
  el.addEventListener('focusin',e=>this._fin(e));
  el.addEventListener('input',()=>{if(this._ts)this._showT()});
  addEventListener('resize',()=>{if(this._ts)this._showT()});document.addEventListener('selectionchange',()=>this._sync())}
 /* ---------- 표 ---------- */
 insertTable(r,c){this._focus();const g=getSelection(),rg=g.getRangeAt(0),host=this._slot(rg.startContainer);if(host.closest('.mx-m,.mx-tbl'))return;
  rg.collapse(true);const n=build('table',{r,c});rg.insertNode(n);pad(n.parentNode);caret(slots(n)[0]);this._emit()}
 _pos(td){return[td.parentNode.rowIndex,td.cellIndex]}
 _rect(){const s=this._ts;return{r1:Math.min(s.a[0],s.b[0]),r2:Math.max(s.a[0],s.b[0]),c1:Math.min(s.a[1],s.b[1]),c2:Math.max(s.a[1],s.b[1])}}
 _tsel(n,a,b){this._ts={n,a,b};this._paintSel();this._showT()}
 _paintSel(){this.el.querySelectorAll('td.cs').forEach(d=>d.classList.remove('cs'));if(!this._ts)return;const{r1,r2,c1,c2}=this._rect();
  this._ts.n.querySelectorAll('td').forEach(d=>{const[r,c]=this._pos(d);if(r>=r1&&r<=r2&&c>=c1&&c<=c2)d.classList.add('cs')})}
 _multi(){getSelection().removeAllRanges();const a=document.activeElement;if(a&&a!==document.body&&this.el.contains(a)&&a.blur)a.blur();this._paintSel();this._showT()}
 _tclear(){this._ts=null;if(this.el)this.el.querySelectorAll('td.cs').forEach(d=>d.classList.remove('cs'));if(this._bar){this._bar.style.display='none';this._tsz.style.display='none';this._frame.style.display='none'}}
 _fitW(tb){tb.style.width=[...tb.querySelectorAll('col')].reduce((a,c)=>a+parseFloat(c.style.width),0)+'px'}
 _hint(m){const h=this._bar.querySelector('.mx-hint');h.textContent=m;clearTimeout(this._ht);this._ht=setTimeout(()=>h.textContent='',2500)}
 _showT(){const s=this._ts;if(!s||!s.n.isConnected){this._tclear();return}
  const b=this._bar,z=this._tsz,wr=this.wrap.getBoundingClientRect(),nr=s.n.getBoundingClientRect();
  b.style.display='flex';b.style.maxWidth=Math.min(wr.width,680)+'px';const bh=b.offsetHeight,bw=b.offsetWidth;
  let top=nr.top-wr.top-bh-8;if(top<0)top=nr.bottom-wr.top+10;
  b.style.top=top+'px';b.style.left=Math.max(0,Math.min(nr.left-wr.left,wr.width-bw))+'px';
  z.style.display='block';z.style.left=(nr.right-wr.left+8)+'px';z.style.top=(nr.bottom-wr.top+8)+'px';
  let L=1e9,T=1e9,R=-1e9,B=-1e9;s.n.querySelectorAll('td.cs').forEach(d=>{const q=d.getBoundingClientRect();L=Math.min(L,q.left);T=Math.min(T,q.top);R=Math.max(R,q.right);B=Math.max(B,q.bottom)});
  const f=this._frame;if(L>R){f.style.display='none';return}f.style.display='block';f.style.left=(L-wr.left)+'px';f.style.top=(T-wr.top)+'px';f.style.width=(R-L)+'px';f.style.height=(B-T)+'px'}
 _down(e){const t=e.target;if(!t||!t.closest)return;if((this.toolbar&&this.toolbar.contains(t))||this._bar.contains(t)||this._frame.contains(t)||t===this._tsz||(t.closest('.mx-ip,.mx-cf')))return;
  const mine=this.layer.contains(t);if(!mine&&this._im)this._selImg(null);
  const td=t.closest('.mx-tbl td');
  if(td&&this.el.contains(td)){const n=td.closest('.mx-n'),p=this._pos(td);
   if(e.shiftKey&&this._ts&&this._ts.n===n){e.preventDefault();this._ts.b=p;this._multi();return}
   this._tsel(n,p,p);this._drag={n,s:p,m:false};
   if(!t.closest('.mx-s')){e.preventDefault();caret(td.querySelector('.mx-s'),1)}
   return}
  if(!mine)this._tclear()}
 _move(e){const d=this._drag;if(!d)return;const t=document.elementFromPoint(e.clientX,e.clientY),td=t&&t.closest&&t.closest('.mx-tbl td');
  if(!td||td.closest('.mx-n')!==d.n)return;const p=this._pos(td);if(!d.m&&p[0]==d.s[0]&&p[1]==d.s[1])return;
  d.m=true;this.el.classList.add('mx-dragging');this._ts={n:d.n,a:d.s,b:p};this._multi()}
 _up(){this._drag=null;this.el.classList.remove('mx-dragging')}
 _fin(e){if(this._fmtBusy)return;const s=e.target.closest&&e.target.closest('.mx-s'),td=s&&s.closest('.mx-tbl td');
  if(td&&this.el.contains(td)){if(this._drag&&this._drag.m)return;const p=this._pos(td);this._tsel(td.closest('.mx-n'),p,p)}else this._tclear()}
 _dkey(e){if(!this._ts||(e.key!='Delete'&&e.key!='Backspace'))return;const a=document.activeElement;if(a&&(this.el.contains(a)||this._bar.contains(a)))return;
  e.preventDefault();this._ts.n.querySelectorAll('td.cs .mx-s').forEach(s=>s.innerHTML='');this._emit()}
 _edge(tb,r,c,sd,v){const O={top:'bottom',bottom:'top',left:'right',right:'left'},D={top:[-1,0],bottom:[1,0],left:[0,-1],right:[0,1]},cell=(a,b)=>tb.rows[a]&&tb.rows[a].cells[b];
  setE(cell(r,c),sd,v.s,v.w,v.c);setE(cell(r+D[sd][0],c+D[sd][1]),O[sd],v.s,v.w,v.c)}
 _applyBorder(){const s=this._ts;if(!s)return;const q=k=>this._bar.querySelector(`[data-k="${k}"]`).value,st=q('s'),v={s:st,w:st=='double'?Math.max(3,+q('w')):+q('w'),c:q('c')},t=q('t'),{r1,r2,c1,c2}=this._rect(),tb=s.n.querySelector('table');
  for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++){const ed={top:r==r1,bottom:r==r2,left:c==c1,right:c==c2},inn={top:r>r1,bottom:r<r2,left:c>c1,right:c<c2};
   ['top','right','bottom','left'].forEach(sd=>{const on=t=='all'?true:t=='out'?ed[sd]:t=='in'?inn[sd]:(t==sd&&ed[sd]);if(on)this._edge(tb,r,c,sd,v)})}
  this._emit()}
 _eq(dir){const s=this._ts;if(!s)return;const{r1,r2,c1,c2}=this._rect(),tb=s.n.querySelector('table');
  if(dir=='w'){if(c1==c2)return this._hint('열이 2개 이상 걸치도록 셀을 선택하세요');const cols=[...tb.querySelectorAll('col')];let sum=0;for(let c=c1;c<=c2;c++)sum+=tb.rows[0].cells[c].getBoundingClientRect().width;const a=sum/(c2-c1+1);for(let c=c1;c<=c2;c++)cols[c].style.width=a+'px';this._fitW(tb)}
  else{if(r1==r2)return this._hint('행이 2개 이상 걸치도록 셀을 선택하세요');let m=0;for(let r=r1;r<=r2;r++)m=Math.max(m,tb.rows[r].getBoundingClientRect().height);for(let r=r1;r<=r2;r++)tb.rows[r].style.height=m+'px'}
  this._showT();this._emit()}
 _cellDrag(e,q){const s=this._ts;if(!s)return;const dir=q.dataset.d,{r1,r2,c1,c2}=this._rect(),tb=s.n.querySelector('table'),cols=[...tb.querySelectorAll('col')],rows=[...tb.rows],
  W0=cols.map((c,i)=>tb.rows[0].cells[i].getBoundingClientRect().width),H0=rows.map(r=>r.getBoundingClientRect().height),sx=e.clientX,sy=e.clientY;
  try{q.setPointerCapture(e.pointerId)}catch(_){}
  const sum=(a,i,j)=>{let t=0;for(let k=i;k<=j;k++)t+=a[k];return t};
  const fit=(arr,els,i,j,g,min,nb,prop)=>{const n=j-i+1,s0=sum(arr,i,j);let gg=Math.max(g,n*min-s0);if(nb>=0)gg=Math.min(gg,arr[nb]-min);const k=(s0+gg)/s0;
   for(let x=i;x<=j;x++)els[x].style[prop]=arr[x]*k+'px';if(nb>=0)els[nb].style[prop]=(arr[nb]-gg)+'px'};
  const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;
   if(dir.includes('e'))fit(W0,cols,c1,c2,dx,24,-1,'width');
   if(dir.includes('w'))fit(W0,cols,c1,c2,-dx,24,c1>0?c1-1:-1,'width');
   if(dir.includes('s'))fit(H0,rows,r1,r2,dy,20,-1,'height');
   if(dir.includes('n'))fit(H0,rows,r1,r2,-dy,20,r1>0?r1-1:-1,'height');
   this._fitW(tb);this._showT()};
  const up=()=>{q.removeEventListener('pointermove',mv);q.removeEventListener('pointerup',up);q.removeEventListener('pointercancel',up);this._emit()};
  q.addEventListener('pointermove',mv);q.addEventListener('pointerup',up);q.addEventListener('pointercancel',up)}
 _mkUI(){const b=document.createElement('div');b.className='mx-tbar';
  const hx=(getComputedStyle(this.el).color.match(/\d+/g)||[28,28,26]).slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join('');
  b.innerHTML=`<label>선<select data-k="s"><option value="solid">실선</option><option value="dashed">파선</option><option value="dotted">점선</option><option value="double">이중선</option><option value="none">없음</option></select></label><label>굵기<select data-k="w"><option>1</option><option>2</option><option>3</option><option>4</option></select></label><input type="color" data-k="c" value="#${hx}" title="선 색"><label>대상<select data-k="t"><option value="all">모든 선</option><option value="out">바깥 테두리</option><option value="in">안쪽 선</option><option value="top">위쪽</option><option value="bottom">아래쪽</option><option value="left">왼쪽</option><option value="right">오른쪽</option></select></label><button type="button" data-a="apply">적용</button><button type="button" data-a="ew">너비 같게</button><button type="button" data-a="eh">높이 같게</button><button type="button" data-a="del">표 삭제</button><span class="mx-hint"></span>`;
  b.addEventListener('mousedown',e=>{if(e.target.tagName=='BUTTON')e.preventDefault()});
  b.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;
   if(a=='apply')this._applyBorder();else if(a=='ew')this._eq('w');else if(a=='eh')this._eq('h');
   else if(a=='del'&&this._ts){const n=this._ts.n;this._tclear();n.remove();this._emit()}});
  const z=document.createElement('div');z.className='mx-tsz';z.title='표 크기 조절';
  z.addEventListener('pointerdown',e=>{e.preventDefault();const s=this._ts;if(!s)return;try{z.setPointerCapture(e.pointerId)}catch(_){}
   const tb=s.n.querySelector('table'),cols=[...tb.querySelectorAll('col')],W0=cols.map((c,i)=>tb.rows[0].cells[i].getBoundingClientRect().width),H0=[...tb.rows].map(r=>r.getBoundingClientRect().height),tw=W0.reduce((a,c)=>a+c,0),th=H0.reduce((a,c)=>a+c,0),sx=e.clientX,sy=e.clientY;
   const mv=ev=>{const kx=Math.max(.2,(tw+ev.clientX-sx)/tw),ky=Math.max(.2,(th+ev.clientY-sy)/th);cols.forEach((c,i)=>c.style.width=Math.max(24,W0[i]*kx)+'px');[...tb.rows].forEach((r,i)=>r.style.height=Math.max(20,H0[i]*ky)+'px');this._fitW(tb);this._showT()};
   const up=()=>{z.removeEventListener('pointermove',mv);z.removeEventListener('pointerup',up);this._emit()};
   z.addEventListener('pointermove',mv);z.addEventListener('pointerup',up)});
  const f=document.createElement('div');f.className='mx-tsel';
  const CU={nw:'nwse',se:'nwse',ne:'nesw',sw:'nesw',n:'ns',s:'ns',e:'ew',w:'ew'};
  [['nw',0,0],['n',.5,0],['ne',1,0],['e',1,.5],['se',1,1],['s',.5,1],['sw',0,1],['w',0,.5]].forEach(([k,x,y])=>{const q=document.createElement('i');q.className='mx-hd'+(k=='e'||k=='w'?' v':k=='n'||k=='s'?' h':'');q.dataset.d=k;q.style.left=x*100+'%';q.style.top=y*100+'%';q.style.cursor=CU[k]+'-resize';f.append(q)});
  f.addEventListener('pointerdown',e=>{const q=e.target.closest('.mx-hd');if(!q)return;e.preventDefault();this._cellDrag(e,q)});
  this.wrap.append(b,z,f);this._bar=b;this._tsz=z;this._frame=f}
 _exit(o,d){{const hs=o.parentNode.closest('.mx-s'),w=hs&&hs.closest('.mx-n');if(w&&w.dataset.t=='math'){const m=[...hs.childNodes].filter(x=>!(x.nodeType==3&&!x.data.split(Z).join('')));if(m.length==1&&m[0]===o)return this._exit(w,d)}}
  const h=o.parentNode.closest('.mx-s')||this.el;h.focus();const r=document.createRange();
  /* 수식 바로 옆의 글자 묶음 안에 커서를 둔다(브라우저가 커서를 확실히 그리도록) */
  const sib=d?o.nextSibling:o.previousSibling;if(sib&&sib.nodeType==3){let k=0;if(d)while(k<sib.length&&sib.data[k]===Z)k++;r.setStart(sib,d?k:sib.length)}else d?r.setStartAfter(o):r.setStartBefore(o);r.collapse(true);const g=getSelection();g.removeAllRanges();g.addRange(r)}
 _key(e){const g=getSelection();if(!g.rangeCount)return;const r=g.getRangeAt(0),s=this._slot(r.startContainer),ed=this.el;
  if(s!==ed&&(e.key=='Enter'||e.key=='Backspace')&&!e.isComposing){const o=s.closest('.mx-n'),t=o&&o.dataset.t;let h=false;
   if(t=='dv')h=e.key=='Enter'?this._dvEnter(s,o):this._dvBack(s,o);else if(t=='fd')h=e.key=='Enter'?this._fdEnter(s,o):this._fdBack(s,o);
   if(h){e.preventDefault();return}}
  if(e.key=='Enter'){if(s===ed&&!e.shiftKey){const sc=r.startContainer,li=(sc.nodeType==1?sc:sc.parentElement).closest('li');if(li&&ed.contains(li))return}e.preventDefault();if(s===ed&&this._enterFront(r))return;if(s===ed||s.closest('.mx-ldw,.mx-tbl'))document.execCommand('insertLineBreak');return}
  if(e.key=='Tab'){e.preventDefault();const z=s.closest('.mx-m')||s.closest('.mx-n[data-t=table]');if(!z)return;const l=[...z.querySelectorAll('.mx-s')],d=e.shiftKey?-1:1,nx=l[l.indexOf(s)+d];
   nx?caret(nx,1):this._exit(z,d>0);return}
  if(s===ed)return;
  const own=s.closest('.mx-n'),sl=slots(own),i=sl.indexOf(s);
  const edge=end=>{if(!r.collapsed)return false;const q=document.createRange();q.selectNodeContents(s);end?q.setStart(r.endContainer,r.endOffset):q.setEnd(r.startContainer,r.startOffset);
   return q.toString().split(Z).join('')===''&&!q.cloneContents().querySelector('.mx-n')};
  const k=e.key,st=+own.dataset.c||1;
  if(k=='ArrowRight'&&edge(1)){e.preventDefault();sl[i+1]?caret(sl[i+1]):this._exit(own,1)}
  else if(k=='ArrowLeft'&&edge(0)){e.preventDefault();sl[i-1]?caret(sl[i-1],1):this._exit(own,0)}
  else if(own.dataset.t=='fd'&&(k=='ArrowDown'||k=='ArrowUp')){const kk=+own.dataset.k,col=i<2*kk?i%2:1,row=i<2*kk?(i>>1):kk,r2=row+(k=='ArrowDown'?1:-1),ti=r2==kk?2*kk:(r2>=0&&r2<kk?2*r2+col:-1);if(ti>=0&&sl[ti]&&!(r2==kk&&col==0)){e.preventDefault();caret(sl[ti],1)}}
  else if(own.dataset.t=='dv'&&(k=='ArrowDown'||k=='ArrowUp')){const R=dvRows(own),row=s.parentElement,top=row.classList.contains('mx-dvv'),ri=top?1:R.indexOf(row),tg=R[ri+(k=='ArrowDown'?1:-1)];if(ri>=0&&tg){e.preventDefault();const bs=bx(row),off=top?0:bs.length-1-bs.indexOf(s),tb=bx(tg);caret(tb[Math.max(0,tb.length-1-off)],1)}}
  else if(k=='ArrowDown'&&sl[i+st]){e.preventDefault();caret(sl[i+st])}
  else if(k=='ArrowUp'&&sl[i-st]){e.preventDefault();caret(sl[i-st],1)}
  else if(k=='Backspace'&&edge(0)&&(own.dataset.t!='table'||i==0)&&sl.every(x=>!x.textContent.split(Z).join('')&&!x.querySelector('.mx-n'))){e.preventDefault()}}
 /* ---------- 글자 서식 · 목록 ---------- */
 _saveSel(){const g=getSelection();this._sv=g.rangeCount&&this.el.contains(g.anchorNode)?g.getRangeAt(0).cloneRange():null}
 _restoreSel(){const g=getSelection();if(!this._sv)return;try{this._slot(this._sv.startContainer).focus({preventScroll:true});g.removeAllRanges();g.addRange(this._sv)}catch(_){}}
 _inEd(){const g=getSelection();return !!(g.rangeCount&&this.el.contains(g.anchorNode))}
 /* format('bold'|'underline'|'foreColor'|'hiliteColor', 값) — 선택한 글자(또는 선택한 표 칸 전체)에 적용 */
 format(cmd,val){const ed=this.el,g=getSelection();
  const cells=this._ts?[...ed.querySelectorAll('td.cs')]:[],cellMode=cells.length&&(!this._inEd()||g.isCollapsed);
  const run=()=>{document.execCommand('styleWithCSS',false,true);document.execCommand(cmd,false,val)};
  if(cellMode){this._fmtBusy=true;const keep=this._ts;let want=null;
   cells.forEach(td=>{const s=td.querySelector('.mx-s');if(!s)return;s.focus({preventScroll:true});const r=document.createRange();r.selectNodeContents(s);g.removeAllRanges();g.addRange(r);
    if(cmd=='bold'||cmd=='underline'){const st=document.queryCommandState(cmd);if(want===null)want=!st;if(st!==want)run()}else run()});
   g.removeAllRanges();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();this._fmtBusy=false;this._ts=keep;this._paintSel();this._showT()}
  else if(this._inEd())run();
  else return;
  this._clean();this._emit();this._sync()}
 _clean(){const base=hex(getComputedStyle(this.el).color);
  this.el.querySelectorAll('span[style],font').forEach(e=>{if(e.className)return;const s=e.style;
   if(s.color&&hex(s.color)==base)s.removeProperty('color');
   if(s.backgroundColor&&/transparent|rgba\(\s*0,\s*0,\s*0,\s*0/.test(s.backgroundColor))s.removeProperty('background-color');
   if(e.tagName=='SPAN'&&!e.getAttribute('style'))e.replaceWith(...e.childNodes)})}
 _sync(){if(!this._fb||!this._inEd())return;['bold','underline'].forEach(c=>{let v=false;try{v=document.queryCommandState(c)}catch(_){}this._fb[c].classList.toggle('on',v)})}
 /* list('ul'|'ol'|'none') */
 list(kind){const ed=this.el,g=getSelection();if(!this._inEd())this._focus();
  const rg=g.getRangeAt(0);if(this._slot(rg.startContainer)!==ed)return;
  const sc=rg.startContainer,cur=(sc.nodeType==1?sc:sc.parentElement).closest('ul,ol'),inL=cur&&ed.contains(cur)?cur.tagName:'';
  const k=[rg.startContainer,rg.startOffset,rg.endContainer,rg.endOffset],back=()=>{try{const q=document.createRange();q.setStart(k[0],k[1]);q.setEnd(k[2],k[3]);g.removeAllRanges();g.addRange(q)}catch(_){}if(!this._inEd())this._focus()};
  const BL=/^(BR|UL|OL|DIV|P)$/;
  if(inL&&kind!='none'&&(kind=='ul')!=(inL=='UL')){const n=document.createElement(kind);while(cur.firstChild)n.append(cur.firstChild);cur.replaceWith(n);back()}
  else if(kind=='none'&&inL&&rg.collapsed){const fr=document.createDocumentFragment(),pv=cur.previousSibling,nx=cur.nextSibling,lis=[...cur.children].filter(x=>x.tagName=='LI');
   if(pv&&!(pv.nodeType==1&&BL.test(pv.tagName)))fr.append(document.createElement('br'));
   lis.forEach((li,i)=>{while(li.firstChild)fr.append(li.firstChild);const l=fr.lastChild;if((i<lis.length-1||(nx&&!(nx.nodeType==1&&BL.test(nx.tagName))))&&!(l&&l.nodeType==1&&l.tagName=='BR'))fr.append(document.createElement('br'))});
   cur.replaceWith(fr);back()}
  else if(kind=='none'){if(inL)document.execCommand(inL=='UL'?'insertUnorderedList':'insertOrderedList')}
  else document.execCommand(kind=='ul'?'insertUnorderedList':'insertOrderedList');
  this._emit();this._sync()}
 /* ---------- 툴바 ---------- */
 _tb(mount){const tb=document.createElement('div');tb.className='mx-tb';const ws=[];
  const add=(l,t,f,P=tb)=>{const b=document.createElement('button');b.type='button';b.innerHTML=l;b.title=t;b.setAttribute('aria-label',t);b.onmousedown=e=>e.preventDefault();b.onclick=f;P.append(b);return b};
  const sep=()=>tb.append(document.createElement('u')),br=()=>tb.append(mkBr());
  const lab=x=>{const d=document.createElement('div');d.className='mx-lab';d.textContent=x;return d};
  const dd=(l,t,fn)=>{const w=document.createElement('span');w.className='mx-dw';const p=document.createElement('div');p.className='mx-dp';
   add(l.replace(/ ▾$/,'')+'<i class="mx-cr"></i>',t,()=>{const o=!w.classList.contains('o');ws.forEach(x=>x.classList.remove('o'));if(o){this._saveSel();w.classList.add('o');p.style.transform='translateX(-50%)';const r=p.getBoundingClientRect(),dx=r.left<4?4-r.left:r.right>innerWidth-4?innerWidth-4-r.right:0;if(dx)p.style.transform=`translateX(calc(-50% + ${dx}px))`}},w);
   p.onmousedown=e=>{if(!e.target.closest('input'))e.preventDefault()};w.append(p);tb.append(w);ws.push(w);fn(p,()=>w.classList.remove('o'));return w};
  document.addEventListener('mousedown',e=>ws.forEach(w=>w.contains(e.target)||w.classList.remove('o')));
  const L=(l,t,items)=>dd(l,t,(p,c)=>{const g=document.createElement('div');g.className='mx-ls'+(items.length>7?' two':'');p.append(g);
   items.forEach(([s,n,k,ic])=>add(ic||s.replace(/</g,'&lt;'),n,()=>{k?this.insert(k):this.type(s);c()},g))});
  const grid=(p,c,rows,cols,size,text,pick)=>{const t=lab(text),g=document.createElement('div');g.className='mx-pg';g.style.gridTemplateColumns=`repeat(${cols},${size}px)`;const cs=[];
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const x=document.createElement('b');x.style.height=size+'px';x.onmouseover=()=>{cs.forEach(([y,a,b])=>y.classList.toggle('h',a<=i&&b<=j));t.textContent=pick.label(i,j)};x.onclick=()=>{pick.go(i,j);c()};cs.push([x,i,j]);g.append(x)}
   p.append(t,g)};
  /* 1줄: 글자 서식 | 수식 구조 */
  const fb=this._fb={};
  fb.undo=add(UNDO_I,'되돌리기 (Ctrl+Z)',()=>this.undo());fb.redo=add(REDO_I,'다시 실행 (Ctrl+Y)',()=>this.redo());sep();
  fb.bold=add('<b style="font-weight:800">B</b>','굵게 (Ctrl+B)',()=>this.format('bold'));
  fb.underline=add('<span style="text-decoration:underline">U</span>','밑줄 (Ctrl+U)',()=>this.format('underline'));
  const TXT=['#1c1c1a','#6b6b66','#d93025','#e8710a','#c99700','#188038','#1a73e8','#6f2dbd','#e0338a','#00897b','#0b3d91'];
  const HLC=['#fff1a8','#ffd9a8','#ffc7c7','#ffd3ea','#e5d1ff','#cddcff','#bfeaf5','#c4ecd0','#e3f2a8','#e4e4df','#c8c8c2'];
  const store=(k,d)=>{try{const v=JSON.parse(localStorage.getItem('mx-pal-'+k)||'null');if(Array.isArray(v)&&v.length==d.length&&v.every(x=>/^#[0-9a-f]{6}$/i.test(x)))return v}catch(_){}return d.slice()};
  const save=(k,v)=>{try{localStorage.setItem('mx-pal-'+k,JSON.stringify(v))}catch(_){}};
  const pal=(icon,t,def,cmd,none)=>{const list=store(cmd,def);return dd(icon,t,(p,c)=>{const g=document.createElement('div');g.className='mx-pal';p.append(g);let edit=false;
   const put=v=>{this.format(cmd,v==null?none():v);const bar=p.parentNode.querySelector('.mx-ac i');if(bar)bar.style.background=v==null?'':v;c()};
   const paint=()=>{g.innerHTML='';add(NOI,'기본(없음)',()=>{if(!edit)put(null)},g);
    list.forEach((v,i)=>{if(!edit){const b=add('',v,()=>put(v),g);b.style.background=v;return}
     const l=document.createElement('label');l.className='mx-swl';l.title='이 칸의 색 바꾸기';l.style.background=v;const ci=document.createElement('input');ci.type='color';ci.value=v;ci.onchange=()=>{list[i]=ci.value;save(cmd,list);paint()};l.append(ci);g.append(l)})};
   paint();
   const cu=document.createElement('div');cu.className='mx-cu';const lb=document.createElement('label');lb.append('직접 선택');const inp=document.createElement('input');inp.type='color';inp.value=list[2];inp.onchange=()=>{this._restoreSel();put(inp.value)};lb.append(inp);cu.append(lb);
   const be=add('프리셋 편집','팔레트의 색을 내 마음대로 바꾸기',()=>{edit=!edit;be.textContent=edit?'완료':'프리셋 편집';rs.style.display=edit?'':'none';paint()},cu);be.classList.add('mx-pe');
   const rs=add('초기화','처음 색으로 되돌리기',()=>{list.splice(0,list.length,...def);save(cmd,list);paint()},cu);rs.classList.add('mx-pe');rs.style.display='none';
   p.append(cu);
   new MutationObserver(()=>{if(edit&&!p.parentNode.classList.contains('o')){edit=false;be.textContent='프리셋 편집';rs.style.display='none';paint()}}).observe(p.parentNode,{attributes:true,attributeFilter:['class']})})};
  pal('<span class="mx-ac"><b>A</b><i></i></span>','글자 색',TXT,'foreColor',()=>getComputedStyle(this.el).color);
  pal('<span class="mx-ac">'+HLI+'<i style="background:#fff1a8"></i></span>','글자 음영(형광펜)',HLC,'hiliteColor',()=>'transparent');
  dd(LI_UL+' ▾','목록 (점·번호)',(p,c)=>{const g=document.createElement('div');g.className='mx-ls';p.append(g);
   add(LI_UL,'점 목록 (큰 점)',()=>{this.list('ul');c()},g);add(LI_OL,'번호 목록 (1. 2. 3.)',()=>{this.list('ol');c()},g);add(LI_NO,'목록 해제',()=>{this.list('none');c()},g)});
  sep();
  BTN.forEach(([k,t,l])=>add(l,t,()=>this.insert(k)));add('∞','∞',()=>this.type('∞'));br();
  /* 2줄: 기호·수식 드롭다운 */
  dd('α…ω ▾','그리스 문자',(p,c)=>{const g=document.createElement('div');g.className='mx-gr';p.append(g);[...GL,...GU].forEach(ch=>add(ch,ch,()=>{this.type(ch);c()},g))});
  dd('선분·호 ▾','선분 / 직선 / 반직선 / 호',(p,c)=>{const g=document.createElement('div');g.className='mx-ls';p.append(g);
   [['seg','선분 AB',''],['line','직선 AB','l r'],['ray','반직선 AB','r'],['arc','호 AB','']].forEach(([k,n,a])=>add(`<span class="mx-col mx-ic"><i class="${k=='arc'?'mx-arc':'mx-ar '+a}"></i>AB</span>`,n,()=>{this.insert(k);c()},g))});
  add(ICN_DV,'나눗셈',()=>this.insert('dv'));add(ICN_FD,'소인수분해',()=>this.insert('fd'));
  dd('행렬 ▾','행렬',(p,c)=>{this._mb=this._mb||'p';const bt=document.createElement('div');bt.className='mx-ls row';p.append(bt);
   const bs=[['p','( )'],['b','[ ]'],['v','| |']].map(([k,l])=>[add(l,l,()=>{this._mb=k;bs.forEach(y=>y[0].classList.toggle('on',y[1]==k))},bt),k]);
   bs.forEach(y=>y[0].classList.toggle('on',y[1]==this._mb));
   grid(p,c,5,5,26,'크기를 선택하세요',{label:(i,j)=>`${i+1}행 × ${j+1}열`,go:(i,j)=>this.insert('matrix',{r:i+1,c:j+1,b:this._mb})})});
  L('+−×÷ ▾','사칙연산',[['+','더하기'],['−','빼기'],['×','곱하기'],['÷','나누기'],['±','플러스마이너스'],['·','가운뎃점 (곱)']]);
  L('≥ ≠ ≈ ▾','등호 · 부등호',[['=','등호 (같음)'],['≥','이상'],['≤','이하'],['>','초과'],['<','미만'],['≠','같지 않음'],['≈','근삿값 (거의 같음)'],['→','화살표 (→)'],['≧','이상 (≧)'],['≦','이하 (≦)']]);
  L('∵ ∴ ▾','왜냐하면 / 따라서',[['∵','왜냐하면 (because)'],['∴','따라서 (therefore)']]);
  L('∠ ° ▾','각 · 도 · 평행 · 수직',[['∠','각'],['°','도'],['′','분'],['″','초'],['∥','평행'],['⊥','수직']]);
  L('⊂ ∈ ▾','집합 관계',[['∈','원소 (속함)'],['∉','원소 아님'],['∋','원소로 가짐'],['⊂','부분집합 (포함됨)'],['⊃','포함함'],['⊆','부분집합 (같을 수 있음)'],['⊇','포함함 (같을 수 있음)'],['⊄','부분집합 아님']]);
  L('≡ ∽ ▾','합동 · 닮음 · 비례 · 수직 · 평행',[['≡','합동'],['∽','닮음'],['∝','비례'],['⊥','수직'],['∥','평행']]);
  L('△ □ ▾','삼각형 / 사각형',[['△','삼각형'],['□','사각형']]);
  L('∫ ▾','적분',[['∫','정적분 (위·아래 범위 칸)','int','∫<span class="mx-dis"><span>b</span><span>a</span></span>'],['∫','부정적분'],['∬','이중적분'],['∮','선적분 (폐곡선)']]);
  br();
  /* 3줄: 표 · 이미지 */
  dd(TBI+' ▾','표 삽입',(p,c)=>grid(p,c,6,8,22,'표 크기를 선택하세요',{label:(i,j)=>`${i+1}행 × ${j+1}열`,go:(i,j)=>this.insertTable(i+1,j+1)}));
  const fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.multiple=true;fi.hidden=true;fi.onchange=async()=>{for(const f of fi.files)await this.addImage(f);fi.value=''};
  add(IMGI,'이미지 첨부 (붙여넣기·끌어놓기도 가능)',()=>fi.click());tb.append(fi);
  add('<span style="font-size:13px;font-weight:600">맞춤법</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="margin-left:3px"><path d="M4 12.5l5 5L20 6.5"/></svg>','한글 맞춤법 검사 (글자만 복사해서 네이버 맞춤법 검사기를 엽니다)',()=>this.spellCheck());
  /* GeoCan · GeoCan i 버튼: 각 프로그램의 최신 로고(아이콘 + 글자) */
  if(!document.getElementById('mx-logo-font')){const lk=document.createElement('link');lk.id='mx-logo-font';lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Lexend:wght@700&display=swap';document.head.append(lk)}
  add('<svg class="ic" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#1B3A6B"/><g stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="5"><line x1="64" y1="384" x2="448" y2="384"/><line x1="128" y1="64" x2="128" y2="448"/></g><path d="M 96 120 Q 256 648 416 120" fill="none" stroke="#4FD1C5" stroke-width="22" stroke-linecap="round"/><polygon points="177,320 335,320 224,150" fill="#FFFFFF" fill-opacity="0.14" stroke="#FFFFFF" stroke-width="16" stroke-linejoin="round"/><g fill="#FFC93C"><circle cx="177" cy="320" r="22"/><circle cx="335" cy="320" r="22"/><circle cx="224" cy="150" r="22"/></g></svg><span class="tx"><span class="g">Geo</span><span class="c">Can</span></span>','GeoCan(좌표평면·기하 도구)을 열어 작업한 뒤 캡쳐를 수식입력기로 가져옵니다',()=>this.openApp('geocan')).classList.add('mx-logo');
  add('<svg class="ic" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#FFF1D6"/><polygon points="108,406 284,406 196,238" fill="#FFC93C" stroke="#FFC93C" stroke-width="28" stroke-linejoin="round"/><g fill="#1B3A6B"><circle cx="108" cy="406" r="16"/><circle cx="284" cy="406" r="16"/><circle cx="196" cy="238" r="16"/></g><rect x="320" y="236" width="96" height="184" rx="30" fill="#2F6FE4"/><circle cx="368" cy="152" r="52" fill="#FF7A45"/></svg><span class="tx"><span class="g">Geo</span><span class="c">Can</span><svg class="i" viewBox="0 0 12 30" aria-hidden="true"><circle cx="6" cy="4" r="4" fill="#FF7A45"/><rect x="2.5" y="11" width="7" height="19" rx="3.5" fill="#2F6FE4"/></svg></span>','GeoCan i(체험형 교구)를 열어 작업한 뒤 그림을 수식입력기로 가져옵니다',()=>this.openApp('geocani')).classList.add('mx-logo');
  mount?mount.append(tb):this.wrap.before(tb);this.toolbar=tb}
}
MathEditor.STRUCTS=S;MathEditor.SYMBOLS=SYM;
root.MathEditor=MathEditor;if(typeof module=='object'&&module.exports)module.exports=MathEditor;
})(typeof window!='undefined'?window:globalThis);
/* ===== MathEditor 모듈 끝 ===== */
