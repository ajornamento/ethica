// 신학정치론(TTP) 변환기 (의존성 없음, 재실행 가능)
//   영어: document/신학정치론/pg989~992-h/*.html (Elwes 영역, Project Gutenberg)  → ttp/en/ch00~20.md
//   라틴어: document/신학정치론/라틴어/*.wiki (spinozaetnous.org, Gebhardt판 전사)    → ttp/la/ch00~20.md
//   한국어: ttp/ko/ch00~20.md 골격 (번역이 한 줄이라도 있으면 덮어쓰지 않음, FORCE_KO=1이면 강제)
//   부수 출력: notes/ttp-alignment.md (영어·라틴어 단락·주 수 대조)
// 사용법: node tools/convert-ttp.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'document', '신학정치론');
const EN_FILES = ['pg989-h/pg989-images.html', 'pg990-h/pg990-images.html', 'pg991-h/pg991-images.html', 'pg992-h/pg992-images.html'];
const warnings = [];
const warn = (m) => warnings.push(m);

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
const romanToInt = (s) => ROMAN.indexOf(s.toUpperCase().replace(/\.$/, ''));
const pad = (n) => String(n).padStart(2, '0');

const KO_TITLE = [
  '서문',
  '예언에 관하여',
  '예언자들에 관하여',
  '히브리인의 소명, 그리고 예언의 재능이 그들에게만 고유했는가',
  '신의 법에 관하여',
  '의식법에 관하여',
  '기적에 관하여',
  '성서 해석에 관하여',
  '모세오경과 구약의 다른 역사서들의 저자에 관하여',
  '같은 책들에 관한 그 밖의 문제들',
  '구약의 나머지 책들에 대한 검토',
  '사도들이 서간을 사도로서, 예언자로서 썼는가',
  '신의 법의 참된 원본에 관하여, 그리고 성서가 성스럽다고 불리는 이유',
  '성서는 아주 단순한 것만 가르친다',
  '신앙과 참된 신앙과 신앙의 기초의 정의',
  '신학은 이성에 종속되지 않고 이성도 신학에 종속되지 않는다',
  '국가의 기초, 자연권과 시민권, 주권자의 권리',
  '아무도 모든 것을 주권자에게 넘길 수 없고 그럴 필요도 없다',
  '히브리 국가와 그 역사에서 끌어낸 정치적 교훈',
  '종교에 관한 권리는 전적으로 주권자에게 있다',
  '자유로운 국가에서는 누구나 생각하는 것을 생각하고 말하는 것을 말할 수 있다',
];

// ───────────────────────── 공통 ─────────────────────────
function decode(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&ldquo;|&rdquo;/g, '"').replace(/&lsquo;|&rsquo;/g, "'").replace(/&mdash;/g, '—').replace(/&ndash;/g, '–');
}
const mdEsc = (s) => s.replace(/(?<![\w*])_|_(?![\w*])/g, '\\_');

// ───────────────────────── 영어 ─────────────────────────
function enInline(html) {
  let s = html.replace(/<a [^>]*id="[^"]*"[^>]*>\s*<\/a>/g, '')
    .replace(/<\/?(i|em)>/g, '*').replace(/<\/?(b|strong)>/g, '**')
    .replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');
  s = decode(s).replace(/\s+/g, ' ').trim();
  s = s.replace(/\*\s+\*/g, ' ').replace(/\*\*+(?=\s*\*\*+)/g, '');
  return s;
}
const linkEndnotes = (s) => s.replace(/\[Endnote (\d+)\]/g, (_, n) => `[주 ${n}](#ttpn${n})`);

function paragraphs(html) {
  const out = [];
  const re = /<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g;
  let m;
  while ((m = re.exec(html))) {
    const cls = /class="([^"]*)"/.exec(m[0].slice(0, m[0].indexOf('>')))?.[1] || '';
    const t = enInline(m[1]);
    if (t) out.push({ cls, t });
  }
  return out;
}

function parseEn() {
  const chapters = new Map(); // n → {titleEn, paras[], notes[]}
  const get = (n) => { if (!chapters.has(n)) chapters.set(n, { n, titleEn: '', paras: [], notes: [] }); return chapters.get(n); };
  for (const f of EN_FILES) {
    const html = fs.readFileSync(path.join(SRC, f), 'utf8');
    const bodyStart = html.indexOf('<h1>');
    const body = html.slice(bodyStart);
    const endIdx = body.search(/End of Part \d|End of Part [IV]+/);
    const endnotesIdx = body.search(/AUTHOR'S ENDNOTES TO THE/);
    if (endIdx < 0 || endnotesIdx < 0) warn(`${f}: 본문 끝/미주 시작 표지를 못 찾음`);
    const main = body.slice(0, endnotesIdx < 0 ? body.length : endnotesIdx);
    // 서문(pg989)
    const heads = [];
    const hre = /<h([23])[^>]*>\s*(?:<a [^>]*><\/a>\s*)?(?:\[\d+:\d+\]\s*)?(CHAPTER\s+([IVXL]+)\b[\s\S]*?|PREFACE\.?\s*)<\/h\1>/g;
    let m;
    while ((m = hre.exec(main))) {
      const isPref = /^PREFACE/.test(m[2]);
      heads.push({ n: isPref ? 0 : romanToInt(m[3]), at: m.index, end: m.index + m[0].length, text: enInline(m[2]) });
    }
    heads.forEach((h, i) => {
      const seg = main.slice(h.end, i + 1 < heads.length ? heads[i + 1].at : (endIdx > -1 && endIdx < main.length ? endIdx : main.length));
      const c = get(h.n);
      c.titleEn = h.n === 0 ? 'Preface' : h.text.replace(/^CHAPTER\s+[IVXL]+\.?\s*[-–—]*\s*/i, '').replace(/\.$/, '');
      c.paras = paragraphs(seg).filter((p) => !/^End of Part/i.test(p.t) && !/^t3/.test(p.cls) || /^\(\d+\)/.test(p.t))
        .filter((p) => !/^End of Part/i.test(p.t));
    });
    // 미주
    if (endnotesIdx > -1) {
      const nsec = body.slice(endnotesIdx);
      const stop = nsec.search(/End of (?:Endnotes|Part IV Endnotes|Part III)|THE FULL PROJECT GUTENBERG/i);
      let cur = 0, last = null;
      for (const p of paragraphs(stop > 0 ? nsec.slice(0, stop) : nsec)) {
        const ch = /^(?:CHAPTER|Chapter)\s+([IVXL]+)\.?$/.exec(p.t);
        if (ch) { cur = romanToInt(ch[1]); last = null; continue; }
        const nm = /^\[?Endnote\s+(\d+)\]?\.?\s*([\s\S]*)$/.exec(p.t);
        if (nm) {
          if (!cur) { warn(`${f}: 장 표시 없는 미주 ${nm[1]}`); }
          last = { n: +nm[1], t: nm[2] };
          get(cur).notes.push(last);
        } else if (last && !/^(CHAPTERS?|End of|PART)/i.test(p.t)) {
          last.t += '\n\n' + p.t;
        }
      }
    }
  }
  return chapters;
}

// ───────────────────────── 라틴어 ─────────────────────────
function laInline(s) {
  return s.replace(/''([^']+?)''/g, '*$1*').replace(/'''([^']+?)'''/g, '**$1**').replace(/<br\s*\/?>/gi, ' ')
    .replace(/\[https?:\/\/[^\s\]]+\s+[^\]]*\]/g, '') // 원 사이트 전사본에 섞인 스팸 외부 링크(예: 7장 casino online) 제거
    .replace(/<\/?(div|span|small|center)[^>]*>/gi, '').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' ').trim();
}

function parseLaPage(raw) {
  let text = raw.replace(/\r/g, '');
  const titleM = /\|\s*4=\s*(.+)/.exec(text);
  const titleLa = titleM ? laInline(titleM[1]) : '';
  const start = text.indexOf('{{ttpLa}}');
  if (start < 0) warn('라틴어 페이지에 {{ttpLa}} 표지 없음');
  text = text.slice(start < 0 ? 0 : start + '{{ttpLa}}'.length);
  const endM = text.search(/====\s*Adnotationes\s*====|\{\{Navigateur/);
  text = endM > -1 ? text.slice(0, endM) : text;
  const notes = [];
  // <ref> 처리: Adnotatio N 이면 주 N으로, 아니면 이름 없는 주
  text = text.replace(/<ref[^>]*>([\s\S]*?)<\/ref>/g, (_, body) => {
    const am = /''Adnotatio\s+(\d+)\s*[.:]?\s*''\s*[.:]?\s*([\s\S]*)$/.exec(body);
    if (am) { notes.push({ n: +am[1], t: laInline(am[2]) }); return `[Adnot. ${am[1]}](#ttpn${am[1]})`; }
    // 번호 없는 난외 주(히브리어 관용구 설명, NB.): 본문 속에 꺾쇠로 둔다
    return ` 〔${laInline(body)}〕`;
  });
  text = text.replace(/<\/?div[^>]*>/g, '');
  // 장 본문의 단락 구분은 원 사이트에 없는 곳이 많아, 줄 단위로만 나눈다 (영어 단락과 일치하지 않음)
  const paras = text.split(/\n+/).map(laInline).filter((p) => p && !/^\{\{/.test(p) && !/^<references/.test(p));
  return { titleLa, paras, notes };
}

function parseLa() {
  const dir = path.join(SRC, '라틴어');
  const chapters = new Map();
  if (!fs.existsSync(dir)) { warn('document/신학정치론/라틴어/ 폴더 없음 — 라틴어 변환 생략'); return chapters; }
  for (let n = 0; n <= 20; n++) {
    const f = path.join(dir, n === 0 ? 'Praefatio.wiki' : `Caput_${ROMAN[n]}.wiki`);
    if (!fs.existsSync(f)) { warn(`라틴어 없음: ${path.basename(f)}`); continue; }
    chapters.set(n, { n, ...parseLaPage(fs.readFileSync(f, 'utf8')) });
  }
  return chapters;
}

// ───────────────────────── 출력 ─────────────────────────
const HEAD = (lang) => ({
  en: '<!-- 자동 생성: tools/convert-ttp.mjs · 원본: document/신학정치론/pg989~992-h (R. H. M. Elwes 영역, Project Gutenberg #989~992). 직접 수정 금지. -->',
  la: '<!-- 자동 생성: tools/convert-ttp.mjs · 원본: document/신학정치론/라틴어/*.wiki (spinozaetnous.org, "d\'après l\'édition Gebhardt" 전사, CC BY-NC 2.0 FR). 히브리어 단어는 원 사이트에서 [heb.]로 대체되어 있습니다. 직접 수정 금지. -->',
}[lang]);
const w = (rel, s) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const titleOf = (n) => (n === 0 ? '서문' : `제${n}장`);

function renderChapter(lang, c) {
  const n = c.n;
  const t = lang === 'en' ? (n === 0 ? 'Praefatio (Preface)' : `Chapter ${ROMAN[n]} — ${c.titleEn}`) : (n === 0 ? 'Praefatio' : `Caput ${ROMAN[n]}${c.titleLa ? ' — ' + c.titleLa : ''}`);
  const out = [`# ${t}`, '', HEAD(lang), ''];
  c.paras.forEach((p, i) => {
    const text = lang === 'en' ? linkEndnotes(typeof p === 'string' ? p : p.t) : p;
    const id = lang === 'en' ? `ttp${n}p${i + 1}` : `ttp${n}l${i + 1}`;
    out.push(`### ${lang === 'en' ? 'TTP' : 'TTP-la'} ${n}.${i + 1}`, '', `<a id="${id}"></a>${text}`, '');
  });
  const notes = (c.notes || []).filter((x) => x.n != null).sort((a, b) => a.n - b.n);
  if (notes.length) {
    out.push(lang === 'en' ? '## Author\'s Endnotes' : '## Adnotationes', '');
    for (const x of notes) out.push(`<a id="ttpn${x.n}"></a>**${lang === 'en' ? 'Endnote' : 'Adnotatio'} ${x.n}.** ${x.t.replace(/\n\n/g, '\n\n')}`, '');
  }
  return out.join('\n');
}

function renderKo(n, en, la) {
  const out = [`# ${n === 0 ? '서문' : `제${n}장 — ${KO_TITLE[n]}`}`, '',
    '<!-- 번역 저본: 라틴어(la/), 참고: 영어(en/, Elwes). 단락은 영어판(Elwes)의 단락 구분을 따르고(ID ttpNpM), 라틴어는 원 사이트에 단락 구분이 없는 장이 많아 장 전체 링크만 둡니다. 영어 문장 번호 (1)(2)…는 번역에서 뺍니다. -->', ''];
  en.paras.forEach((_, i) => {
    out.push(`### TTP ${n}.${i + 1}`, '', `[EN](../en/ch${pad(n)}.md#ttp${n}p${i + 1}) · [LA](../la/ch${pad(n)}.md)`, '', `<a id="ttp${n}p${i + 1}"></a><!-- TODO -->`, '');
  });
  const nn = (la?.notes || en?.notes || []).filter((x) => x.n != null);
  if (nn.length) { out.push('## 저자 주', ''); for (const x of nn.sort((a, b) => a.n - b.n)) out.push(`<a id="ttpn${x.n}"></a>**주 ${x.n}.** <!-- TODO -->`, ''); }
  return out.join('\n');
}

const koHasText = (file) => fs.existsSync(file) && /[가-힣]/.test(fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/^#.*$/gm, '').replace(/\[(?:EN|LA)\]\([^)]*\)/g, '').replace(/\*\*주 \d+\.\*\*/g, ''));

// ───────────────────────── 실행 ─────────────────────────
const en = parseEn();
const la = parseLa();
const rows = [];
for (let n = 0; n <= 20; n++) {
  const e = en.get(n), l = la.get(n);
  if (!e) { warn(`영어 ${n}장 없음`); continue; }
  const enParas = e.paras.map((p) => p.t);
  w(`ttp/en/ch${pad(n)}.md`, renderChapter('en', { ...e, paras: enParas }) + '\n');
  if (l) w(`ttp/la/ch${pad(n)}.md`, renderChapter('la', l) + '\n');
  const koFile = path.join(ROOT, 'ttp', 'ko', `ch${pad(n)}.md`);
  if (process.env.FORCE_KO || !koHasText(koFile)) w(`ttp/ko/ch${pad(n)}.md`, renderKo(n, { ...e, paras: enParas }, l) + '\n');
  const enSent = enParas.join(' ').match(/\(\d+\)/g)?.length || 0;
  rows.push({ n, enP: enParas.length, laP: l ? l.paras.length : '-', enN: e.notes.length, laN: l ? new Set(l.notes.filter((x) => x.n != null).map((x) => x.n)).size : '-', enSent });
}

const al = ['# 신학정치론 영어·라틴어 단락·주 대조', '', '<!-- 자동 생성: tools/convert-ttp.mjs -->', '',
  '영어(Elwes)판은 단락이 나뉘어 있지만, 라틴어 전사본(spinozaetnous.org)은 장 대부분이 한 덩어리(또는 소수의 큰 덩어리)로 되어 있어 단락 수가 크게 다릅니다. 번역(`ttp/ko/`)은 영어판의 단락(`ttpNpM`)을 따르고, 라틴어 덩어리는 `ttpNlM`으로 따로 번호를 붙였습니다. 주(Adnotationes)는 두 판이 같은 번호를 씁니다.', '',
  '| 장 | 영어 단락 | 라틴어 단락 | 영어 문장 번호 수 | 영어 미주 | 라틴어 주 | 비고 |', '|---|---|---|---|---|---|---|',
  ...rows.map((r) => `| ${r.n === 0 ? '서문' : r.n} | ${r.enP} | ${r.laP} | ${r.enSent} | ${r.enN} | ${r.laN} | ${r.laP === '-' ? '라틴어 없음' : r.enP === r.laP ? '' : '단락 수 다름'}${r.laN !== '-' && r.enN !== r.laN ? ' · 주 수 다름' : ''} |`), ''];
w('notes/ttp-alignment.md', al.join('\n'));

for (const r of rows) console.log(`${r.n === 0 ? '서문' : r.n + '장'}: 영어 단락 ${r.enP}, 라틴어 단락 ${r.laP}, 영어 문장번호 ${r.enSent}, 영어 미주 ${r.enN}, 라틴어 주 ${r.laN}`);
const totalNotes = rows.reduce((a, r) => a + r.enN, 0);
console.log(`영어 미주 합계 ${totalNotes}`);
for (const m of warnings) console.log('경고: ' + m);
