// ko/la/en md → html/ (한국어 중심, 라틴어·영어 대조). 의존성 없음. 같은 입력이면 같은 출력.
// 사용: node tools/build-html.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildNotes } from './build-notes-html.mjs';
import { buildTtp } from './build-ttp-html.mjs';
import { buildTdie } from './build-tdie-html.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'html');
const PARTS = [1, 2, 3, 4, 5];
// 한글 헤딩 앵커(예: part1.md#부록) → 구역 id(secN)
const SEC_BY_TITLE = new Map();
// 서문·부록을 대응 단락으로 나누는 표(키: '부|## 제목')
const INTRO_ALIGN = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'intro-align.json'), 'utf8'));
delete INTRO_ALIGN._설명;

function parse(file) {
  const lines = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const out = { title: '', sections: [], footnotes: {} };
  let sec = null, item = null, blk = null, m;
  for (const line of lines) {
    if (/^<!--.*-->\s*$/.test(line) || /^\[EN\]/.test(line) || /^---+\s*$/.test(line)) continue;
    if ((m = line.match(/^# (.+)$/))) { out.title = m[1]; blk = null; continue; }
    if ((m = line.match(/^## (.+)$/))) { sec = { title: m[1], intro: [], items: [] }; out.sections.push(sec); item = null; blk = null; continue; }
    if ((m = line.match(/^### (.+)$/))) { item = { heading: m[1], blocks: [] }; sec.items.push(item); blk = null; continue; }
    if ((m = line.match(/^\[\^(\d+)\]:\s*(.*)$/))) { out.footnotes[m[1]] = m[2]; blk = null; continue; }
    if ((m = line.match(/^<a id="([^"]+)"><\/a>\*\*(.+?)\*\*\s*(.*)$/))) {
      if (!item) { item = { heading: '', blocks: [] }; sec.items.push(item); }
      blk = { id: m[1], label: m[2], paras: m[3] ? [m[3]] : [] };
      item.blocks.push(blk);
      continue;
    }
    if (!line.trim()) continue;
    if (blk) blk.paras.push(line.trim());
    else if (sec) sec.intro.push(line.trim());
  }
  return out;
}

// 논증 구조 층(logic/partN.md): `<a id="e1p8d"></a>**논증.**` 아래의 줄들을 ID별로 모은다.
// parse()는 줄 앞 공백을 지우므로, 들여쓰기(2칸 = 1단계)를 보존하는 전용 파서를 쓴다.
function parseLogic(file) {
  const map = new Map();
  let cur = null, m;
  for (const raw of fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
    if ((m = raw.match(/^<a id="([^"]+)"><\/a>\*\*논증\.\*\*\s*$/))) { cur = []; map.set(m[1], cur); continue; }
    if (/^#{1,3} /.test(raw)) { cur = null; continue; }
    if (!cur || !raw.trim() || /^<!--/.test(raw.trim())) continue;
    const depth = Math.floor((raw.length - raw.trimStart().length) / 2);
    cur.push({ depth, text: raw.trim() });
  }
  return map;
}
// 한 줄 끝의 근거 묶음(링크 또는 (1,2) 단계 참조)을 본문과 나눈다.
const LG_EV = /((?:\s*(?:\[[^\]]+\]\([^)\s]+\)|\(\d+(?:\s*,\s*\d+)*\)))+)\s*$/;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s, ctx) {
  s = esc(s);
  s = s.replace(/\[\^(\d+)\]/g, '<sup class="fnref">$1</sup>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, t, u) => {
    let m = u.match(/^part(\d)\.md#([^)\s]+)$/);
    if (m) { const sn = SEC_BY_TITLE.get(m[1] + '|' + decodeURIComponent(m[2])); if (sn) m[2] = sn; ctx.links.push({ from: ctx.part, to: +m[1], id: m[2] }); return `<a href="part${m[1]}.html#${m[2]}">${t}</a>`; }
    m = u.match(/^#([\w-]+)$/);
    if (m) { ctx.links.push({ from: ctx.part, to: ctx.part, id: m[1] }); return `<a href="#${m[1]}">${t}</a>`; }
    ctx.other.push(u);
    return t;
  });
  s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>');
  return s;
}

// 해설 단락(원본 한 줄 = 한 단락)을 HTML로. 이어지는 "- "·"1. " 줄은 목록, "|" 줄은 표로 묶는다.
function glossHtml(paras, ctx) {
  const kind = (p) => (/^- /.test(p) ? 'ul' : /^\d+\. /.test(p) ? 'ol' : /^\|.*\|$/.test(p) ? 'table' : 'p');
  let out = '';
  for (let i = 0; i < paras.length;) {
    const k = kind(paras[i]);
    if (k === 'p') { out += `<p>${inline(paras[i++], ctx)}</p>`; continue; }
    const run = [];
    while (i < paras.length && kind(paras[i]) === k) run.push(paras[i++]);
    if (k === 'table') {
      const rows = run.filter((r) => !/^[|\s:-]+$/.test(r)).map((r) => r.slice(1, -1).split('|').map((c) => c.trim()));
      out += '<table>' + rows.map((r, n) => '<tr>' + r.map((c) => (n ? `<td>${inline(c, ctx)}</td>` : `<th>${inline(c, ctx)}</th>`)).join('') + '</tr>').join('') + '</table>';
    } else {
      out += `<${k}>` + run.map((r) => `<li>${inline(r.replace(/^(-|\d+\.) /, ''), ctx)}</li>`).join('') + `</${k}>`;
    }
  }
  return out;
}

function col(cls, blk, doc, ctx) {
  if (!blk) return `<div class="${cls} none"><p>—</p></div>`;
  const ps = blk.paras.map((p, i) => `<p>${i === 0 ? `<span class="lb">${inline(blk.label, ctx)}</span> ` : ''}${inline(p, ctx)}</p>`);
  if (!ps.length) ps.push(`<p><span class="lb">${inline(blk.label, ctx)}</span></p>`);
  const fnNums = [];
  for (const p of blk.paras) for (const m of p.matchAll(/\[\^(\d+)\]/g)) if (!fnNums.includes(m[1])) fnNums.push(m[1]);
  let fns = '';
  if (fnNums.length) {
    fns = '<div class="fns">' + fnNums.map((n) => `<p><sup>${n}</sup> ${inline(doc.footnotes[n] ?? '', ctx)}</p>`).join('') + '</div>';
  }
  return `<div class="${cls}">${ps.join('')}${fns}</div>`;
}

function shell({ title, part, prev, next, body, tocHtml, base = '', lite = false }) {
  const nav = (p, txt) => (p ? `<a href="${p.href}">${txt} ${esc(p.label)}</a>` : '');
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<script>try{var z=parseFloat(localStorage.getItem('ethica-fz'));if(z>=0.8&&z<=2.5)document.documentElement.style.setProperty('--zoom',z)}catch(e){}</script>
<meta name="theme-color" content="#7a3b1e">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="에티카">
<link rel="manifest" href="${base}manifest.webmanifest">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="icon" type="image/png" href="${base}icon-192.png">
<link rel="stylesheet" href="${base}style.css">
</head>
<body data-part="${part}" data-base="${base}">
<header class="bar">
<a href="${base}index.html">목차</a>
<a href="${base}tdie/index.html">지성개선론</a>
<a href="${base}ttp/index.html">신학정치론</a>
<a href="${base}notes/index.html">노트</a>
${tocHtml ? '<button id="tocbtn" type="button">항목 ▾</button>' : ''}
${nav(prev, '←')}
${nav(next, '→')}
<span class="sp"></span>
${part ? '<label><input type="checkbox" id="t-en" checked> 영어</label>\n<label><input type="checkbox" id="t-la" checked> 라틴어</label>\n' + (lite ? '' : '<label><input type="checkbox" id="t-lg" checked> 논증</label>\n<label><input type="checkbox" id="t-gl" checked> 해설</label>\n<button id="gl-all" type="button">논증·해설 모두 펼치기</button>\n') + '<label><input type="checkbox" id="t-hr"> 읽은 것 숨기기</label>\n<span id="prog"></span>' : ''}
<span class="fz"><button id="fz-m" type="button" title="글자 작게" aria-label="글자 작게">가−</button><button id="fz-r" type="button" title="기본 크기로" aria-label="글자 크기 기본으로">100%</button><button id="fz-p" type="button" title="글자 크게" aria-label="글자 크게">가+</button></span>
<button id="b-copy" type="button" title="이 페이지의 주소를 복사합니다" hidden>주소 복사</button>
<button id="b-install" type="button" title="폰이나 PC의 홈 화면에 앱처럼 추가합니다" hidden>홈 화면에 추가</button>
<input type="text" id="q" placeholder="검색 (본문·해설)" autocomplete="off">
<input type="text" id="jump" placeholder="바로가기: 3.7, e4app9  ( / )" autocomplete="off">
</header>
<div id="qres" hidden></div>
${tocHtml}
<main>
${body}
</main>
<script src="${base}app.js"></script>
</body>
</html>
`;
}

// 의존 관계: ko 본문의 인용 링크를 항목(### 단위) 기준으로 모아 양방향으로 만든다.
// 키는 "부|항목 대표 ID". 같은 항목 안의 인용(증명→정리 등)은 제외한다.
const DEPS = { cites: new Map(), citedBy: new Map(), label: new Map(), order: new Map() };
function collectDeps() {
  const itemOf = new Map(); // "부|블록ID" → "부|항목 대표 ID"
  let ord = 0;
  for (const n of PARTS) {
    const ko = parse(path.join(ROOT, 'ko', `part${n}.md`));
    for (const sec of ko.sections) for (const item of sec.items) {
      if (!item.blocks.length) continue;
      const head = `${n}|${item.blocks[0].id}`;
      DEPS.order.set(head, ord++);
      DEPS.label.set(head, `${n}부 ${item.blocks[0].label.replace(/\.$/, '')}`);
      for (const b of item.blocks) itemOf.set(`${n}|${b.id}`, head);
    }
  }
  for (const n of PARTS) {
    const ko = parse(path.join(ROOT, 'ko', `part${n}.md`));
    for (const sec of ko.sections) for (const item of sec.items) {
      if (!item.blocks.length) continue;
      const from = `${n}|${item.blocks[0].id}`;
      for (const b of item.blocks) for (const p of b.paras) {
        for (const m of p.matchAll(/\]\((?:part(\d)\.md)?#([^)\s]+)\)/g)) {
          const tn = m[1] ? +m[1] : n;
          const id = m[1] ? decodeURIComponent(m[2]) : m[2];
          const to = itemOf.get(`${tn}|${id}`);
          if (!to || to === from) continue;
          if (!DEPS.cites.has(from)) DEPS.cites.set(from, new Set());
          DEPS.cites.get(from).add(to);
          if (!DEPS.citedBy.has(to)) DEPS.citedBy.set(to, new Set());
          DEPS.citedBy.get(to).add(from);
        }
      }
    }
  }
}
function depsHtml(key) {
  const mk = (set) => [...(set ?? [])].sort((a, b) => DEPS.order.get(a) - DEPS.order.get(b))
    .map((k) => { const [pn, id] = k.split('|'); return `<a href="part${pn}.html#${id}">${esc(DEPS.label.get(k))}</a>`; }).join(' · ');
  const c = DEPS.cites.get(key), u = DEPS.citedBy.get(key);
  if (!c && !u) return '';
  const rows = [];
  if (c) rows.push(`<p><b>근거 ${c.size}</b> (이 항목이 인용): ${mk(c)}</p>`);
  if (u) rows.push(`<p><b>쓰이는 곳 ${u.size}</b> (이 항목을 인용): ${mk(u)}</p>`);
  return `<details class="deps"><summary>의존 관계${c ? ` · 근거 ${c.size}` : ''}${u ? ` · 쓰이는 곳 ${u.size}` : ''}</summary>${rows.join('')}</details>`;
}

function buildPart(n, log) {
  const ko = parse(path.join(ROOT, 'ko', `part${n}.md`));
  const la = parse(path.join(ROOT, 'la', `part${n}.md`));
  const en = parse(path.join(ROOT, 'en', `part${n}.md`));
  const ctx = { part: n, links: [], other: [] };
  const flat = (d) => new Map(d.sections.flatMap((s) => s.items.flatMap((i) => i.blocks)).map((b) => [b.id, b]));
  const laMap = flat(la), enMap = flat(en), koMap = flat(ko);
  const ids = new Set(koMap.keys());
  // 해설(gloss/partN.md): 같은 앵커 ID로 번역문 아래에 접이식으로 붙인다. 파일이 없으면 건너뛴다.
  const glFile = path.join(ROOT, 'gloss', `part${n}.md`);
  const glMap = fs.existsSync(glFile) ? flat(parse(glFile)) : new Map();
  const withGloss = (koHtml, id) => {
    const g = glMap.get(id);
    if (!g || !g.paras.length) return koHtml;
    const body = glossHtml(g.paras, ctx);
    return koHtml.replace(/<\/div>$/, () => `<details class="gloss"><summary>해설</summary>${body}</details></div>`);
  };
  // 논증 구조(logic/partN.md): 번역문 바로 아래, 해설 앞에 접이식으로 붙인다. 파일이 없으면 건너뛴다.
  const lgFile = path.join(ROOT, 'logic', `part${n}.md`);
  const lgMap = fs.existsSync(lgFile) ? parseLogic(lgFile) : new Map();
  const withLogic = (koHtml, id) => {
    const steps = lgMap.get(id);
    if (!steps || !steps.length) return koHtml;
    const rows = steps.map(({ depth, text }) => {
      const em = LG_EV.exec(text);
      const main = em ? text.slice(0, em.index).trimEnd() : text;
      const ev = em ? em[1].trim() : '';
      const cls = /^∴/.test(main) ? ' cn' : /^가정/.test(main) ? ' as' : '';
      return `<div class="st${cls}" style="--d:${depth}"><span class="tx">${inline(main, ctx)}</span>${ev ? `<span class="ev">${inline(ev, ctx)}</span>` : ''}</div>`;
    }).join('');
    const legend = '<p class="lgd">∴ 그러므로 · ∵ 왜냐하면 · ⇒ 따라 나옴 · ⊥ 부조리 · [ ] 근거 · ( ) 앞 단계 — <a href="notes/notation.html">표기법</a></p>';
    return koHtml.replace(/<\/div>$/, () => `<details class="logic"><summary>논증 구조</summary>${legend}<div class="steps">${rows}</div></details></div>`);
  };
  const stat = {
    logic: [...lgMap.keys()].filter((k) => koMap.has(k)).length,
    logicOrphan: [...lgMap.keys()].filter((k) => !koMap.has(k)),
    gloss: [...glMap.keys()].filter((k) => koMap.has(k) || /^sec\d+-intro$/.test(k)).length,
    glossOrphan: [...glMap.keys()].filter((k) => !koMap.has(k) && !/^sec\d+-intro$/.test(k)),
    blocks: koMap.size,
    noLa: [...koMap.keys()].filter((k) => !laMap.has(k)).length,
    noEn: [...koMap.keys()].filter((k) => !enMap.has(k)).length,
    enOnly: [...enMap.keys()].filter((k) => !koMap.has(k)).length,
    laOnly: [...laMap.keys()].filter((k) => !koMap.has(k)).length,
  };
  if (ko.sections.length !== la.sections.length || ko.sections.length !== en.sections.length) {
    log.push(`  ! 구역 수 불일치 ko ${ko.sections.length} / la ${la.sections.length} / en ${en.sections.length}`);
  }

  const html = [];
  const toc = [];
  // 검색 색인: [부, id, 표시 이름, 번역문, 해설]. 마크다운 표시는 걷어 낸다.
  const idx = [];
  const plain = (b) => (b ? b.paras.join(' ') : '').replace(/\[\^\d+\]/g, '').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
  const glText = (id) => { const g = glMap.get(id); return g ? g.paras.join(' ').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*+/g, '').replace(/\s+/g, ' ').trim() : ''; };
  html.push(`<div class="parthead"><h1>${inline(ko.title, ctx)}</h1><p class="sub">${esc(la.title)} · ${esc(en.title)}</p></div>`);
  ko.sections.forEach((sec, i) => {
    const lsec = la.sections[i], esec = en.sections[i];
    const sid = `sec${i + 1}`;
    ids.add(sid); ids.add(`${sid}-intro`);
    html.push(`<h2 class="sec" id="${sid}">${inline(sec.title, ctx)}<small>${esc(lsec?.title ?? '')} · ${esc(esec?.title ?? '')}</small></h2>`);
    toc.push(`<div><b><a href="#${sid}">${esc(sec.title)}</a></b>`);
    const introLen = Math.max(sec.intro.length, lsec?.intro.length ?? 0, esec?.intro.length ?? 0);
    if (introLen) {
      const mk = (cls, d) => `<div class="${cls}">${(d?.intro ?? []).map((p) => `<p>${inline(p, ctx)}</p>`).join('') || '<p>—</p>'}</div>`;
      idx.push([n, `${sid}-intro`, `${n}부 ${sec.title}`, sec.intro.join(' ').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*+/g, ''), glText(`${sid}-intro`)]);
      const rows = INTRO_ALIGN[`${n}|${sec.title}`];
      if (!rows) {
        html.push(`<div class="blk intro" id="${sid}-intro">${withGloss(mk('ko', sec), `${sid}-intro`)}<div class="side">${mk('en', esec)}${mk('la', lsec)}</div></div>`);
      } else {
        // 도입부를 대응 단락으로 나눈다(tools/intro-align.json). 첫 행은 기존 id(secN-intro)를 유지하고, 해설은 마지막 행에 붙인다.
        const cut = (d, k, what) => {
          const text = (d?.intro ?? []).join('\n\n');
          let cur = 0;
          const starts = rows.map((r, ri) => {
            if (ri === 0) { const p = text.indexOf(r[k]); if (p < 0 || p > 40) throw new Error(`intro-align ${n}|${sec.title} 행 1 ${what} 시작 문구 불일치: ${r[k]}`); return 0; }
            const p = text.indexOf(r[k], cur);
            if (p < 0) throw new Error(`intro-align ${n}|${sec.title} 행 ${ri + 1} ${what} 시작 문구를 찾지 못함(앞 행 이후): ${r[k]}`);
            cur = p + 1;
            return p;
          });
          return starts.map((s, i) => text.slice(s, i + 1 < starts.length ? starts[i + 1] : text.length).trim().split('\n\n'));
        };
        const kc = cut(sec, 0, '번역'), lc = cut(lsec, 1, '라틴어'), ec = cut(esec, 2, '영어');
        const seg = (cls, ps) => `<div class="${cls}">${ps.map((p) => `<p>${inline(p, ctx)}</p>`).join('')}</div>`;
        rows.forEach((_, i) => {
          const rid = i === 0 ? `${sid}-intro` : `${sid}-intro-${i + 1}`;
          ids.add(rid);
          const last = i === rows.length - 1;
          const kh = seg('ko', kc[i]);
          html.push(`<div class="blk intro" id="${rid}">${last ? withGloss(kh, `${sid}-intro`) : kh}<div class="side">${seg('en', ec[i])}${seg('la', lc[i])}</div></div>`);
        });
      }
    }
    for (const item of sec.items) {
      if (item.heading) html.push(`<h3 class="item">${esc(item.heading)}</h3>`);
      if (item.heading && item.blocks.length) toc.push(`<a href="#${item.blocks[0].id}">${esc(item.heading.replace(/^E\d/, ''))}</a>`);
      for (const b of item.blocks) {
        const hl = item.blocks[0].label.replace(/\.$/, '');
        idx.push([n, b.id, `${n}부 ${b === item.blocks[0] ? hl : hl + ' ' + b.label.replace(/\.$/, '')}`, plain(b), glText(b.id)]);
        let kh = withGloss(withLogic(col('ko', b, ko, ctx), b.id), b.id);
        if (b === item.blocks[0]) { const d = depsHtml(`${n}|${b.id}`); if (d) kh = kh.replace(/<\/div>$/, () => `${d}</div>`); }
        html.push(`<div class="blk" id="${b.id}">${kh}<div class="side">${col('en', enMap.get(b.id), en, ctx)}${col('la', laMap.get(b.id), la, ctx)}</div></div>`);
      }
    }
    toc.push('</div>');
  });
  const joined = html.join('\n');
  return { n, ko, ids, ctx, stat, idx, blkCount: (joined.match(/<div class="blk[ "]/g) ?? []).length, enTitles: en.sections.map((s) => s.title), html: joined, toc: toc.join('\n') };
}

fs.mkdirSync(OUT, { recursive: true });
for (const n of PARTS) parse(path.join(ROOT, 'ko', `part${n}.md`)).sections.forEach((s, i) => SEC_BY_TITLE.set(n + '|' + s.title, `sec${i + 1}`));
collectDeps();
const log = [];
const built = PARTS.map((n) => { log.push(`부 ${n}`); return buildPart(n, log); });

// 링크 검사
const idsByPart = new Map(built.map((b) => [b.n, b.ids]));
let broken = 0, total = 0;
for (const b of built) {
  for (const l of b.ctx.links) {
    total++;
    if (!idsByPart.get(l.to)?.has(l.id)) { broken++; log.push(`  깨진 링크: part${l.from} → part${l.to}#${l.id}`); }
  }
  if (b.ctx.other.length) log.push(`  처리 안 된 링크 대상: ${[...new Set(b.ctx.other)].join(', ')}`);
}

const label = (b) => b.ko.title.replace(/^제\d부 — /, '');
for (const b of built) {
  const prev = built.find((x) => x.n === b.n - 1), next = built.find((x) => x.n === b.n + 1);
  const pg = (x) => (x ? { href: `part${x.n}.html`, label: `제${x.n}부` } : null);
  const pager = `<div class="pager"><span>${prev ? `<a href="part${prev.n}.html">← 제${prev.n}부</a>` : ''}</span><span>${next ? `<a href="part${next.n}.html">제${next.n}부 →</a>` : ''}</span></div>`;
  const tocHtml = `<nav class="toc" id="toc" hidden>\n${b.toc}\n</nav>`;
  fs.writeFileSync(path.join(OUT, `part${b.n}.html`), shell({
    title: `${b.ko.title.replace(/\*+/g, '')} · 에티카`, part: b.n, prev: pg(prev), next: pg(next),
    body: b.html + '\n' + pager, tocHtml,
  }));
}

const idx = [
  '<div class="index">',
  '<h1>에티카 — 한국어 번역 대조본</h1>',
  '<p class="note">한국어 번역(저본: 라틴어)을 중심에 두고, 같은 블록의 라틴어 원문과 영어(Elwes) 번역을 옆에 보여 줍니다. 위쪽 막대에서 라틴어·영어를 켜고 끌 수 있습니다. <code>/</code> 키를 누르고 <code>3.7</code>(3부 정리 7), <code>e4app9</code>(4부 부록 9) 같은 번호를 입력하면 바로 이동합니다.</p>',
  '<ul>',
  ...built.map((b) => `<li><a href="part${b.n}.html">${esc(b.ko.title)}</a> <small>블록 ${b.stat.blocks}개</small> <small class="prog" data-part="${b.n}" data-total="${b.blkCount}"></small><br><small>${b.ko.sections.map((s, i) => `<a href="part${b.n}.html#sec${i + 1}">${esc(s.title)}</a>`).join(' · ')}</small></li>`),
  '</ul>',
  '<h2>지성개선론</h2>',
  '<ul><li><a href="tdie/index.html">『지성개선론』 한국어 번역 (§1~§110)</a> <small>에티카와 따로 읽는 별도 번역</small></li></ul>',
  '<h2>신학정치론</h2>',
  '<ul><li><a href="ttp/index.html">『신학정치론』 한국어 번역 (서문·1~20장)</a> <small>에티카와 따로 읽는 별도 번역</small></li></ul>',
  '<p class="note">읽은 곳 표시는 각 부 페이지에서 블록 오른쪽 위의 ○를 눌러 합니다(이 브라우저에만 저장). <button id="rd-reset" type="button">읽음 표시 모두 지우기</button></p>',
  '<p class="note">용어집·검토 노트·읽기 가이드는 <a href="notes/index.html">노트</a>에 있습니다.</p>',
  '<p class="note" id="appnote" hidden>이 사이트를 폰이나 PC의 홈 화면에 앱처럼 추가해 두고 열 수 있습니다. <button id="b-install2" type="button">홈 화면에 추가</button> <button id="b-copy2" type="button">주소 복사</button> 한 번 열어 본 페이지는 인터넷이 없어도 열립니다.</p>',
  '<p class="note">이 폴더(<code>html/</code>)는 <code>node tools/build-html.mjs</code>로 만든 생성물입니다. 직접 고치지 말고 <code>ko/</code>의 md를 고친 뒤 다시 생성하세요.</p>',
  '</div>',
].join('\n');
fs.writeFileSync(path.join(OUT, 'index.html'), shell({ title: '에티카 — 한국어 번역 대조본', part: 0, prev: null, next: null, body: idx, tocHtml: '' }));

const slug = (s) => s.toLowerCase().replace(/\s+/g, '-');
const enSec = new Map(built.flatMap((b) => b.enTitles.map((s, i) => [b.n + '|' + slug(s), `sec${i + 1}`])));
const tres = buildTtp({ ROOT, OUT, shell, esc, log });
const dres = buildTdie({ ROOT, OUT, shell, esc, log });
const nres = buildNotes({ ROOT, OUT, shell, esc, idsByPart, secByTitle: SEC_BY_TITLE, enSec, log, ttpIds: tres.ids, tdieMap: dres.chapOf });
fs.writeFileSync(path.join(OUT, 'search-index.js'), 'window.ETHICA_IDX=' + JSON.stringify(built.flatMap((b) => b.idx).concat(tres.idx, dres.idx)) + ';\n');
for (const f of ['style.css', 'app.js', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', '.nojekyll']) fs.copyFileSync(path.join(ROOT, 'tools', 'html-assets', f), path.join(OUT, f));
fs.copyFileSync(path.join(ROOT, 'tools', 'html-assets', 'affect-slides.html'), path.join(OUT, 'affect-slides.html'));
fs.cpSync(path.join(ROOT, 'tools', 'html-assets', 'affect-slides'), path.join(OUT, 'affect-slides'), { recursive: true });

for (const b of built) {
  const s = b.stat;
  console.log(`부 ${b.n}: 블록 ${s.blocks}, 라틴어 없음 ${s.noLa}, 영어 없음 ${s.noEn}, 영어에만 ${s.enOnly}, 라틴어에만 ${s.laOnly}, 해설 ${s.gloss}, 논증 ${s.logic}`);
  if (s.logicOrphan.length) log.push(`  ! 부 ${b.n} 논증에 ko에 없는 ID: ${s.logicOrphan.join(', ')}`);
  if (s.glossOrphan.length) log.push(`  ! 부 ${b.n} 해설에 ko에 없는 ID: ${s.glossOrphan.join(', ')}`);
}
for (const l of log.filter((x) => x.startsWith('  '))) console.log(l);
console.log(`링크 ${total}개 검사, 깨진 링크 ${broken}개`);
console.log(`신학정치론 ${tres.stat.pages}개 페이지, 단락 ${tres.stat.paras}개, 링크 ${tres.stat.links}개 검사, 깨진 링크 ${tres.stat.broken}개`);
console.log(`지성개선론 ${dres.stat.pages}개 페이지, 블록 ${dres.stat.blocks}개, 링크 ${dres.stat.links}개 검사, 깨진 링크 ${dres.stat.broken}개`);
console.log(`노트 ${nres.pages}개 페이지, 링크 ${nres.links}개 검사, 깨진 링크 ${nres.broken}개`);
if (broken || nres.broken || tres.stat.broken || dres.stat.broken) process.exitCode = 1;
