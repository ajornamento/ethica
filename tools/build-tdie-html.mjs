// tdie/ko·en·la/tdie.md → html/tdie/chNN.html (build-html.mjs 가 불러 쓴다). 의존성 없음. 같은 입력이면 같은 출력.
// 절(§N, 앵커 tdieN)마다 한국어·영어·라틴어를 한 블록에 나란히 둔다. 저자 주(tdienK)는 본문에서 처음 가리키는 절 바로 아래에 둔다(가리키는 절이 없으면 장 끝).
import fs from 'node:fs';
import path from 'node:path';

const pad = (n) => String(n).padStart(2, '0');

// md → { chapters: [{roman, title}], blocks: Map(id → {id, paras[], chap}) , order: [id] }
function parse(file) {
  const out = { chapters: [], blocks: new Map(), order: [], title: '' };
  if (!fs.existsSync(file)) return out;
  let cur = null, inNotes = false, m;
  for (const line of fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
    if (/^<!--.*-->\s*$/.test(line) || /^\[EN\]/.test(line) || /^---+\s*$/.test(line)) continue;
    if ((m = line.match(/^# (.+)$/))) { out.title = m[1]; continue; }
    if ((m = line.match(/^## ([IVX]+)\. (.*)$/))) { out.chapters.push({ roman: m[1], title: m[2].trim() }); cur = null; continue; }
    if (/^## /.test(line)) { inNotes = true; cur = null; continue; }
    if (/^### /.test(line)) { cur = null; continue; }
    if ((m = line.match(/^<a id="([^"]+)"><\/a>(.*)$/))) {
      cur = { id: m[1], paras: [m[2].trim()], chap: out.chapters.length - 1, note: inNotes || /^tdien/.test(m[1]) };
      out.blocks.set(cur.id, cur); out.order.push(cur.id);
      continue;
    }
    if (!line.trim()) continue;
    if (cur) cur.paras.push(line.trim());
  }
  return out;
}

export function buildTdie({ ROOT, OUT, shell, esc, log }) {
  const dir = path.join(OUT, 'tdie');
  fs.mkdirSync(dir, { recursive: true });
  const ko = parse(path.join(ROOT, 'tdie', 'ko', 'tdie.md'));
  const en = parse(path.join(ROOT, 'tdie', 'en', 'tdie.md'));
  const la = parse(path.join(ROOT, 'tdie', 'la', 'tdie.md'));
  const stat = { pages: 0, links: 0, broken: 0, blocks: 0 };
  const idx = [];

  // 장 구성: 한국어 제목, 라틴어 제목. 절은 한국어 순서대로 장에 넣는다.
  const nCh = ko.chapters.length;
  const secIds = ko.order.filter((id) => /^tdie\d+$/.test(id));
  const noteIds = [...new Set([...ko.order, ...la.order, ...en.order].filter((id) => /^tdien/.test(id)))];
  const chapOf = new Map(); // id → 장 번호(0부터)
  for (const id of secIds) chapOf.set(id, ko.blocks.get(id).chap);
  // 저자 주는 한국어(없으면 영어) 본문에서 처음 가리키는 장에 둔다.
  const refs = (map) => { const r = new Map(); for (const id of secIds) for (const p of map.blocks.get(id)?.paras ?? []) for (const m of p.matchAll(/\]\(#(tdien\w+)\)/g)) if (!r.has(m[1])) r.set(m[1], chapOf.get(id)); return r; };
  const rk = refs(ko), re = refs(en);
  for (const id of noteIds) chapOf.set(id, rk.get(id) ?? re.get(id) ?? nCh - 1);
  const noteKey = (id) => (id.match(/^tdien(\d+)$/) ? +id.slice(5) : 1e6 + id.length);
  noteIds.sort((a, b) => noteKey(a) - noteKey(b) || a.localeCompare(b));

  // 절 id → 그 절이 처음 가리키는 저자 주(주가 다시 가리키는 주 포함)
  const under = new Map(), placed = new Set();
  for (const id of secIds) {
    const queue = [id], found = [];
    for (let i = 0; i < queue.length; i++) {
      for (const map of [ko, en]) for (const p of map.blocks.get(queue[i])?.paras ?? []) for (const m of p.matchAll(/\]\(#(tdien\w+)\)/g)) {
        if (!noteIds.includes(m[1]) || placed.has(m[1]) || chapOf.get(m[1]) !== chapOf.get(id)) continue;
        placed.add(m[1]); found.push(m[1]); queue.push(m[1]);
      }
    }
    under.set(id, found);
  }

  const known = new Set([...secIds, ...noteIds]);
  const href = (id, ch) => (chapOf.get(id) === ch ? `#${id}` : `ch${pad(chapOf.get(id) + 1)}.html#${id}`);

  function inline(s, ch) {
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (a, t, u) => {
      const m = u.match(/^#([\w-]+)$/);
      if (!m) return t;
      stat.links++;
      if (!known.has(m[1])) { stat.broken++; log.push(`  깨진 링크(tdie ch${pad(ch + 1)}): #${m[1]}`); return t; }
      return `<a href="${href(m[1], ch)}">${t}</a>`;
    });
    s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>');
    return s;
  }
  const plain = (b) => (b ? b.paras.join(' ') : '').replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1').replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
  const col = (cls, b, ch, label) => {
    if (!b) return `<div class="${cls} none"><p>—</p></div>`;
    return `<div class="${cls}">${b.paras.map((p, i) => `<p>${i === 0 && label ? `<span class="lb">${label}</span> ` : ''}${inline(p, ch)}</p>`).join('')}</div>`;
  };
  const labelOf = (id) => (/^tdie\d+$/.test(id) ? `§${id.slice(4)}` : id.replace('tdien', '주 '));
  const chName = (ch) => `${ko.chapters[ch].roman}. ${ko.chapters[ch].title}`;
  const shortName = (ch) => `${ko.chapters[ch].roman}장`;

  const chapters = [];
  for (let ch = 0; ch < nCh; ch++) {
    const secs = secIds.filter((id) => chapOf.get(id) === ch);
    const notes = noteIds.filter((id) => chapOf.get(id) === ch);
    const html = [];
    const laTitle = la.chapters[ch]?.title ?? '';
    html.push(`<div class="parthead"><h1>${esc(chName(ch))}</h1><p class="sub">${esc(laTitle)}</p></div>`);
    html.push('<p class="note">『지성개선론』 한국어 번역(저본: 라틴어, 참고: 영어 Elwes 역). 절 번호(§)는 라틴어·영어가 같고, 저자 주는 본문에 나오는 순서로 번호를 붙였습니다. 번역 노트: <a href="../notes/tdie-terms.html">번역어 노트</a> · <a href="../notes/tdie-ethica-map.html">에티카 대응표</a></p>');
    const toc = ['<div><b>절</b>'];
    const pushNote = (id, cls) => {
      html.push(`<div class="blk${cls}" id="${id}">${col('ko', ko.blocks.get(id), ch, '')}<div class="side">${col('en', en.blocks.get(id), ch, '')}${col('la', la.blocks.get(id), ch, '')}</div></div>`);
      if (ko.blocks.get(id)) idx.push([`tdie/ch${pad(ch + 1)}`, id, `지성개선론 ${shortName(ch)} ${labelOf(id)}`, plain(ko.blocks.get(id)), '']);
      stat.blocks++;
    };
    for (const id of secs) {
      const lb = labelOf(id);
      toc.push(`<a href="#${id}">${lb}</a>`);
      html.push(`<div class="blk" id="${id}">${col('ko', ko.blocks.get(id), ch, lb)}<div class="side">${col('en', en.blocks.get(id), ch, '')}${col('la', la.blocks.get(id), ch, '')}</div></div>`);
      idx.push([`tdie/ch${pad(ch + 1)}`, id, `지성개선론 ${lb}`, plain(ko.blocks.get(id)), '']);
      stat.blocks++;
      for (const n of under.get(id)) pushNote(n, ' authnote');
    }
    toc.push('</div>');
    if (notes.length) toc.push(`<div><b>저자 주</b>${notes.map((id) => `<a href="#${id}">${esc(labelOf(id))}</a>`).join('')}</div>`);
    const rest = notes.filter((id) => !placed.has(id));
    if (rest.length) {
      html.push('<h2 class="sec" id="tdie-notes">저자 주<small>Notae · Spinoza\'s Endnotes</small></h2>');
      for (const id of rest) pushNote(id, '');
    }
    const pg = (x) => (x >= 0 && x < nCh ? { href: `ch${pad(x + 1)}.html`, label: shortName(x) } : null);
    const prev = ch - 1, next = ch + 1;
    html.push(`<div class="pager"><span>${prev >= 0 ? `<a href="ch${pad(prev + 1)}.html">← ${shortName(prev)}</a>` : '<a href="index.html">← 지성개선론</a>'}</span><span>${next < nCh ? `<a href="ch${pad(next + 1)}.html">${shortName(next)} →</a>` : ''}</span></div>`);
    const body = html.join('\n');
    fs.writeFileSync(path.join(dir, `ch${pad(ch + 1)}.html`), shell({
      title: `지성개선론 ${chName(ch)} · 에티카`, part: `tdie${ch + 1}`, prev: pg(prev), next: pg(next), base: '../', lite: true,
      tocHtml: `<nav class="toc" id="toc" hidden>\n${toc.join('\n')}\n</nav>`, body,
    }));
    stat.pages++;
    chapters.push({ ch, title: chName(ch), secs: secs.length, notes: notes.length, blk: body.match(/<div class="blk[ "]/g)?.length ?? 0, first: secs[0], last: secs[secs.length - 1] });
  }

  const list = chapters.map((c) => `<li><a href="ch${pad(c.ch + 1)}.html">${esc(c.title)}</a> <small>${c.first.replace('tdie', '§')}${c.last !== c.first ? '~' + c.last.replace('tdie', '§') : ''}${c.notes ? ` · 주 ${c.notes}개` : ''}</small> <small class="prog" data-part="tdie${c.ch + 1}" data-total="${c.blk}"></small></li>`).join('');
  fs.writeFileSync(path.join(dir, 'index.html'), shell({
    title: '지성개선론 · 에티카', part: 0, prev: null, next: null, base: '../', tocHtml: '',
    body: `<div class="index"><h1>지성개선론 (Tractatus de Intellectus Emendatione)</h1><p class="note">한국어 번역(저본: 라틴어, 참고: 영어 Elwes 역)입니다. 스피노자가 끝내 완성하지 못한 글이라 110절에서 끊깁니다. 에티카 본문과 따로 두었으며, 에티카와의 연결은 <a href="../notes/tdie-ethica-map.html">대응표</a>, 번역어는 <a href="../notes/tdie-terms.html">번역어 노트</a>에 있습니다.</p><ul>${list}</ul></div>`,
  }));
  return { stat, chapOf, known, idx, chapters };
}
