// ttp/ko·en·la/chNN.md → html/ttp/chNN.html (build-html.mjs 가 불러 쓴다). 의존성 없음. 같은 입력이면 같은 출력.
// 단락 앵커는 영어판(Elwes)의 구분을 따른다(ttpNpM). 라틴어는 단락 대응이 없어 장 끝에 원문 전체를 둔다(ttpNlM).
import fs from 'node:fs';
import path from 'node:path';

const pad = (n) => String(n).padStart(2, '0');
const CHAPTERS = Array.from({ length: 21 }, (_, i) => i);

// md → { title, paras: [{id, text}], notes: [{id, text}] }  (## 아래 첫 구역 = 본문, 두 번째 구역 = 저자 주)
function parse(file) {
  const out = { title: '', paras: [], notes: [] };
  if (!fs.existsSync(file)) return out;
  let cur = null, inNotes = false, m;
  for (const line of fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
    if (/^<!--.*-->\s*$/.test(line) || /^\[EN\]/.test(line) || /^---+\s*$/.test(line)) continue;
    if ((m = line.match(/^# (.+)$/))) { out.title = m[1]; continue; }
    if (/^## /.test(line)) { inNotes = true; cur = null; continue; }
    if (/^### /.test(line)) { cur = null; continue; }
    if ((m = line.match(/^<a id="([^"]+)"><\/a>(.*)$/))) {
      cur = { id: m[1], text: m[2].trim() };
      (inNotes || /^ttpn\d+$/.test(m[1]) ? out.notes : out.paras).push(cur);
      continue;
    }
    if (!line.trim()) continue;
    if (cur) cur.text += ' ' + line.trim();
  }
  return out;
}

export function buildTtp({ ROOT, OUT, shell, esc, log }) {
  const dir = path.join(OUT, 'ttp');
  fs.mkdirSync(dir, { recursive: true });
  const read = (lang, n) => parse(path.join(ROOT, 'ttp', lang, `ch${pad(n)}.md`));
  const docs = CHAPTERS.map((n) => ({ n, ko: read('ko', n), en: read('en', n), la: read('la', n) }));
  const ids = new Map(); // n → Set(id)
  const stat = { pages: 0, links: 0, broken: 0, paras: 0 };
  const idx = [];
  const chapters = [];

  for (const d of docs) {
    const set = new Set([...d.ko.paras, ...d.ko.notes, ...d.la.paras, ...d.la.notes].map((x) => x.id));
    ids.set(d.n, set);
  }

  const own2 = { en: new Map(docs.map((d) => [d.n, new Set(d.en.paras.concat(d.en.notes).map((x) => x.id))])), la: new Map(docs.map((d) => [d.n, new Set(d.la.paras.concat(d.la.notes).map((x) => x.id))])) };
  const name = (d) => d.ko.title.replace(/\*+/g, '');
  const short = (d) => (d.n === 0 ? '서문' : `${d.n}장`);

  // 영어·라틴어 주는 번호 체계가 한국어(라틴어 번호)와 달라 DOM id가 겹치므로 en-/la- 접두를 붙인다.
  function inline(s, n, lang = 'ko') {
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (a, t, u) => {
      const m = u.match(/^#([\w-]+)$/);
      if (!m) return t;
      stat.links++;
      const own = lang === 'ko' ? ids.get(n) : own2[lang].get(n);
      if (!own.has(m[1])) { stat.broken++; log.push(`  깨진 링크(ttp ch${pad(n)} ${lang}): #${m[1]}`); }
      const to = lang !== 'ko' && /^ttpn/.test(m[1]) ? `-${m[1]}` : m[1];
      return `<a href="#${to}">${t}</a>`;
    });
    s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>');
    return s;
  }
  const plain = (s) => s.replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
  const col = (cls, b, n, label) => (b
    ? `<div class="${cls}"><p>${label ? `<span class="lb">${label}</span> ` : ''}${inline(b.text, n, cls === 'en' ? 'en' : 'ko')}</p></div>`
    : `<div class="${cls} none"><p>—</p></div>`);
  const labelOf = (id) => { const m = id.match(/^ttp(\d+)p(\d+)$/); return m ? `${m[1]}.${m[2]}` : ''; };

  for (const d of docs) {
    const { n } = d;
    const enMap = new Map(d.en.paras.concat(d.en.notes).map((b) => [b.id, b]));
    const html = [];
    html.push(`<div class="parthead"><h1>${inline(d.ko.title, n)}</h1><p class="sub">${esc(d.la.title)} · ${esc(d.en.title)}</p></div>`);
    html.push('<p class="note">『신학정치론』 한국어 번역(저본: 라틴어, 참고: 영어 Elwes 역). 단락 구분은 영어판을 따릅니다. 라틴어 원문은 장 끝에 전체를 둡니다. 번역 노트: <a href="../notes/ttp-terms.html">번역어 노트</a> · <a href="../notes/ttp-ethica-map.html">에티카 대응표</a></p>');
    const toc = ['<div><b>단락</b>'];
    for (const p of d.ko.paras) {
      const lb = labelOf(p.id);
      toc.push(`<a href="#${p.id}">${lb}</a>`);
      html.push(`<div class="blk" id="${p.id}">${col('ko', p, n, lb)}<div class="side">${col('en', enMap.get(p.id), n, '')}</div></div>`);
      idx.push([`ttp/ch${pad(n)}`, p.id, `신학정치론 ${n === 0 ? '서문' : lb}`, plain(p.text), '']);
      stat.paras++;
    }
    toc.push('</div>');
    if (d.ko.notes.length) {
      html.push('<h2 class="sec" id="ttp-notes">저자 주<small>Adnotationes · Author\'s Endnotes</small></h2>');
      toc.push(`<div><b><a href="#ttp-notes">저자 주</a></b>${d.ko.notes.map((b) => `<a href="#${b.id}">${esc(b.id.replace('ttpn', '주 '))}</a>`).join('')}</div>`);
      for (const b of d.ko.notes) {
        html.push(`<div class="blk" id="${b.id}">${col('ko', b, n, '')}</div>`);
        idx.push([`ttp/ch${pad(n)}`, b.id, `신학정치론 ${short(d)} ${b.id.replace('ttpn', '주 ')}`, plain(b.text), '']);
      }
    }
    if (d.en.notes.length) {
      html.push(`<section class="en lall"><h2 class="sec" id="ttp-en-notes">영어판(Elwes) 저자 주<small>번호와 나눔이 라틴어판과 다릅니다</small></h2>${d.en.notes.map((b) => `<p id="en-${b.id}">${inline(b.text, n, 'en')}</p>`).join('')}</section>`);
    }
    const laAll = d.la.paras.concat(d.la.notes);
    if (laAll.length) {
      html.push(`<section class="la lall"><h2 class="sec" id="ttp-la">라틴어 원문<small>Gebhardt 전사 (spinozaetnous.org)</small></h2>${laAll.map((b) => `<p id="${/^ttpn/.test(b.id) ? 'la-' : ''}${b.id}">${inline(b.text, n, 'la')}</p>`).join('')}</section>`);
      toc.push('<div><b><a href="#ttp-la">라틴어 원문</a></b></div>');
    }
    const prev = docs[n - 1], next = docs[n + 1];
    const pg = (x) => (x ? { href: `ch${pad(x.n)}.html`, label: short(x) } : null);
    html.push(`<div class="pager"><span>${prev ? `<a href="ch${pad(prev.n)}.html">← ${short(prev)}</a>` : '<a href="index.html">← 신학정치론</a>'}</span><span>${next ? `<a href="ch${pad(next.n)}.html">${short(next)} →</a>` : ''}</span></div>`);
    fs.writeFileSync(path.join(dir, `ch${pad(n)}.html`), shell({
      title: `신학정치론 ${name(d)} · 에티카`, part: `ttp${n}`, prev: pg(prev), next: pg(next), base: '../', lite: true,
      tocHtml: `<nav class="toc" id="toc" hidden>\n${toc.join('\n')}\n</nav>`, body: html.join('\n'),
    }));
    stat.pages++;
    chapters.push({ n, title: name(d), count: d.ko.paras.length + d.ko.notes.length, blk: html.join('').match(/<div class="blk[ "]/g)?.length ?? 0 });
  }

  const list = chapters.map((c) => `<li><a href="ch${pad(c.n)}.html">${esc(c.title)}</a> <small>단락 ${c.count}개</small> <small class="prog" data-part="ttp${c.n}" data-total="${c.blk}"></small></li>`).join('');
  fs.writeFileSync(path.join(dir, 'index.html'), shell({
    title: '신학정치론 · 에티카', part: 0, prev: null, next: null, base: '../', tocHtml: '',
    body: `<div class="index"><h1>신학정치론 (Tractatus Theologico-Politicus)</h1><p class="note">한국어 번역(저본: 라틴어, 참고: 영어 Elwes 역)입니다. 에티카 본문과 따로 두었으며, 에티카와의 연결은 <a href="../notes/ttp-guide.html">신학정치론으로 읽는 에티카</a>와 <a href="../notes/ttp-ethica-map.html">대응표</a>에 있습니다.</p><ul>${list}</ul></div>`,
  }));
  return { stat, ids, idx, chapters };
}
