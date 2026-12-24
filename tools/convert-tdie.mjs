// 지성개선론(TdIE, Tractatus de intellectus emendatione) 변환기 (의존성 없음, 재실행 가능)
//   영어: document/이해의증진/pg1016-h/pg1016-images.html (Elwes 영역, Project Gutenberg #1016) → tdie/en/tdie.md
//   라틴어: document/이해의증진/라틴어/*.wiki (spinozaetnous.org 전사, CC BY-NC 2.0 FR)        → tdie/la/tdie.md
//   한국어: tdie/ko/tdie.md 골격 (번역이 한 줄이라도 있으면 덮어쓰지 않음, FORCE_KO=1이면 강제)
// 앵커: 절 tdieN (N=1~110), 저자 주 tdienK (K=1~31, 본문에 나오는 순서), 영어 역자 주 tdienT1
// 사용법: node tools/convert-tdie.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EN_FILE = path.join(ROOT, 'document', '이해의증진', 'pg1016-h', 'pg1016-images.html');
const LA_FILE = path.join(ROOT, 'document', '이해의증진', '라틴어', 'tractatus_de_intellectus_emendatione.wiki');
const warnings = [];
const warn = (m) => warnings.push(m);

function decode(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&ldquo;|&rdquo;/g, '"').replace(/&lsquo;|&rsquo;/g, "'").replace(/&mdash;/g, '—').replace(/&ndash;/g, '–');
}

// ───────────────────────── 영어 ─────────────────────────
function enInline(html) {
  let s = html.replace(/<a [^>]*id="[^"]*"[^>]*>\s*<\/a>/g, '')
    .replace(/<\/?(i|em)>/g, '*').replace(/<\/?(b|strong)>/g, '**')
    .replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');
  return decode(s).replace(/\s+/g, ' ').trim();
}

function parseEn() {
  const html = fs.readFileSync(EN_FILE, 'utf8');
  const s = html.lastIndexOf('<p>', html.indexOf('<a id="para1"></a>'));
  const e = html.indexOf("Spinoza's Endnotes");
  const f = html.search(/<section class="pg-boilerplate pgfooter"|\*\*\* END OF/);
  if (s < 0 || e < 0 || e < s) throw new Error('영어 본문/주 표지를 못 찾음');
  const ps = (seg) => [...seg.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g)].map((m) => ({ bullet: /class="bullet"/.test(m[0].slice(0, m[0].indexOf('>'))), t: enInline(m[1]) })).filter((p) => p.t);
  // 본문: [N] 으로 시작하는 단락이 절의 시작. 그 밖의 단락(§108의 I~IV 목록 등)은 앞 절에 붙인다.
  const secs = [];
  for (const p of ps(html.slice(s, e))) {
    const m = /^\[(\d{1,3})\]\s*([\s\S]*)$/.exec(p.t);
    if (m) secs.push({ n: +m[1], parts: [m[2]] });
    else if (/^The rest of the treatise is wanting/i.test(p.t)) continue;
    else if (secs.length) secs[secs.length - 1].parts.push(p.t);
  }
  // 주: [a] 같은 라벨. 본문에 나오는 순서가 번호(1~31). 역자 주 [33note1]은 T1.
  const norm = (l) => l.replace(/\s+/g, '');
  const order = [];
  const labelRe = /\[((?:\d+\s*note\d+)|(?:\d+[a-z])|[a-z])\]/g;
  for (const sec of secs) for (const t of sec.parts) for (const m of t.matchAll(labelRe)) order.push(norm(m[1]));
  const num = new Map();
  let k = 0;
  for (const l of order) if (!num.has(l)) num.set(l, /note\d+$/.test(l) ? 'T' + (l.match(/note(\d+)$/)[1]) : ++k);
  const idOf = (l) => `tdien${num.get(norm(l))}`;
  const link = (t) => t.replace(labelRe, (_, l) => `[주 ${String(num.get(norm(l))).replace(/^T/, '역자 ')}](#${idOf(l)})`)
    .replace(/See \[(\d{1,2})\]/g, (_, n) => `See [note ${n}](#tdien${n})`);
  for (const sec of secs) sec.text = sec.parts.map(link).join('\n\n');
  const notes = [];
  for (const p of ps(html.slice(e, f < 0 ? html.length : f))) {
    const m = /^\[([^\]]+)\]\s*([\s\S]*)$/.exec(p.t);
    if (!m) continue;
    const l = norm(m[1]);
    if (!num.has(l)) { warn(`영어: 본문에 없는 주 라벨 [${m[1]}]`); continue; }
    notes.push({ id: `tdien${num.get(l)}`, key: num.get(l), t: link(m[2]) });
  }
  return { secs, notes, labels: num };
}

// ───────────────────────── 라틴어 ─────────────────────────
function laInline(s) {
  return s.replace(/'''([^']+?)'''/g, '**$1**').replace(/''([^']+?)''/g, '*$1*').replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/?(div|span|small|center)[^>]*>/gi, '').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' ').trim();
}

function parseLa() {
  const raw = fs.readFileSync(LA_FILE, 'utf8').replace(/\r/g, '');
  const ni = raw.search(/^==\s*Notes\s*==/m);
  const body = ni < 0 ? raw : raw.slice(0, ni);
  const noteRaw = ni < 0 ? '' : raw.slice(ni);
  const titleM = /\{\{Titre\|([\s\S]*?)\|/.exec(body);
  const title = titleM ? laInline(titleM[1].replace(/\s+/g, ' ')) : '';
  const chapters = [];
  const secs = [];
  let cur = null;
  const lk = (t) => t.replace(/\{\{Refl\|(\d+)\}\}/g, (_, n) => ` [주 ${n}](#tdien${n})`).replace(/\s+([,.;:?!])/g, '$1').replace(/ {2,}/g, ' ');
  for (const line of body.split('\n')) {
    let m;
    if ((m = /^==\s*(.+?)\s*==\s*$/.exec(line))) { chapters.push({ title: laInline(m[1]), first: secs.length ? secs[secs.length - 1].n + 1 : 1 }); cur = null; continue; }
    if (/^\{\{Titre|^\s*<\/?div|^\s*$|^\s*\[\[Cat/.test(line) || /^\s*et de via qua optime/.test(line)) continue;
    if ((m = /^(\d{1,3})\.\s+([\s\S]*)$/.exec(line))) { cur = { n: +m[1], parts: [lk(laInline(m[2]))] }; secs.push(cur); continue; }
    if (/^''Reliqua desiderantur''/.test(line.trim())) continue;
    if (cur) cur.parts.push(lk(laInline(line)));
  }
  for (const c of chapters) c.first = secs.find((x) => x.n >= c.first)?.n ?? c.first;
  const notes = [...noteRaw.matchAll(/\{\{Refa\|(\d+)\}\}\s*([\s\S]*?)(?=\n\s*\{\{Refa\||\n\s*<\/div>|\n\s*\[\[Cat|$)/g)]
    .map((m) => ({ id: `tdien${m[1]}`, key: +m[1], t: lk(laInline(m[2].replace(/\s+/g, ' '))) }));
  return { title, chapters, secs: secs.map((x) => ({ n: x.n, text: x.parts.join('\n\n') })), notes };
}

// ───────────────────────── 출력 ─────────────────────────
const HEAD = {
  en: '<!-- 자동 생성: tools/convert-tdie.mjs · 원본: document/이해의증진/pg1016-h (R. H. M. Elwes 영역, Project Gutenberg #1016). 절 번호 [N]은 앵커로 옮기고, 문장 번호 (1)(2)…는 원문대로 둡니다. 주는 본문에 나오는 순서로 번호를 매겼습니다(원문은 a, b, c… 라벨). 직접 수정 금지. -->',
  la: '<!-- 자동 생성: tools/convert-tdie.mjs · 원본: document/이해의증진/라틴어/*.wiki (spinozaetnous.org 전사, CC BY-NC 2.0 FR; 판본은 원 사이트가 밝히지 않음). 직접 수정 금지. -->',
};
const w = (rel, s) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];

function render(lang, doc, chapters) {
  const out = [`# ${lang === 'en' ? 'On the Improvement of the Understanding (Tractatus de intellectus emendatione)' : doc.title}`, '', HEAD[lang], ''];
  let ci = 0;
  for (const sec of doc.secs) {
    while (ci < chapters.length && chapters[ci].first <= sec.n) {
      const c = chapters[ci++];
      out.push(`## ${lang === 'en' ? ROMAN[ci] + '. (§' + c.first + '~)' : c.title}`, '');
    }
    out.push(`### TdIE §${sec.n}`, '', `<a id="tdie${sec.n}"></a>${sec.text}`, '');
  }
  if (doc.notes.length) {
    out.push(lang === 'en' ? "## Spinoza's Endnotes" : '## Notae', '');
    for (const x of doc.notes.sort((a, b) => (typeof a.key === 'number' && typeof b.key === 'number' ? a.key - b.key : String(a.key).localeCompare(String(b.key), undefined, { numeric: true }))))
      out.push(`<a id="${x.id}"></a>**${lang === 'en' ? (typeof x.key === 'number' ? 'Note' : "Translator's note") : 'Nota'} ${String(x.key).replace(/^T/, '')}.** ${x.t}`, '');
  }
  return out.join('\n');
}

function renderKo(la) {
  const out = ['# 지성개선론', '',
    '<!-- 번역 저본: 라틴어(la/), 참고: 영어(en/, Elwes). 절 번호(§1~§110)는 라틴어·영어가 같고 앵커는 tdieN, 주는 tdienK(본문에 나오는 순서). 영어 문장 번호 (1)(2)…는 번역에서 뺍니다. -->', ''];
  let ci = 0;
  for (const sec of la.secs) {
    while (ci < la.chapters.length && la.chapters[ci].first <= sec.n) { const c = la.chapters[ci++]; out.push(`## ${ROMAN[ci]}. <!-- TODO --> (${c.title.replace(/^[IVXL]+\.\s*/, '')})`, ''); }
    out.push(`### TdIE §${sec.n}`, '', `[EN](../en/tdie.md#tdie${sec.n}) · [LA](../la/tdie.md#tdie${sec.n})`, '', `<a id="tdie${sec.n}"></a><!-- TODO -->`, '');
  }
  if (la.notes.length) { out.push('## 저자 주', ''); for (const x of la.notes.sort((a, b) => a.key - b.key)) out.push(`<a id="${x.id}"></a>**주 ${x.key}.** <!-- TODO -->`, ''); }
  return out.join('\n');
}

const koHasText = (file) => fs.existsSync(file) && /[가-힣]/.test(fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^#.*$/gm, '').replace(/\[(?:EN|LA)\]\([^)]*\)/g, '').replace(/\*\*주 \d+\.\*\*/g, '').replace(/\([^)]*\)/g, ''));

const en = parseEn();
const la = parseLa();
// 영어는 라틴어의 장 구분(첫 절 번호)을 빌려 같은 자리에 ## 제목을 둔다 (영어 원문에는 장 제목이 없음)
w('tdie/en/tdie.md', render('en', en, la.chapters) + '\n');
w('tdie/la/tdie.md', render('la', la, la.chapters) + '\n');
const koFile = path.join(ROOT, 'tdie', 'ko', 'tdie.md');
if (process.env.FORCE_KO || !koHasText(koFile)) w('tdie/ko/tdie.md', renderKo(la) + '\n');

const have = (d) => new Set(d.secs.map((x) => x.n));
for (const [name, d] of [['en', en], ['la', la]]) {
  const miss = Array.from({ length: 110 }, (_, i) => i + 1).filter((n) => !have(d).has(n));
  if (miss.length) warn(`${name}: 빠진 절 ${miss.join(',')}`);
}
console.log(`영어: 절 ${en.secs.length}, 주 ${en.notes.length}`);
console.log(`라틴어: 절 ${la.secs.length}, 장 ${la.chapters.length}, 주 ${la.notes.length}`);
console.log('영어 주 라벨→번호: ' + [...en.labels].map(([l, n]) => `${l}=${n}`).join(' '));
for (const m of warnings) console.log('경고: ' + m);
