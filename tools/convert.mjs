// 에티카 Gutenberg HTML → 부별 md 변환기 (의존성 없음, 재실행 가능)
// 사용법: node tools/convert.mjs [html경로]
//   출력: en/part1~5.md, ko/part1~5.md(골격, 기존 번역이 있으면 덮어쓰지 않음)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.argv[2] || path.join(ROOT, 'document', 'pg3800-images.html');

const PART_TITLES = {
  1: 'Concerning God',
  2: 'On the Nature and Origin of the Mind',
  3: 'On the Origin and Nature of the Emotions',
  4: 'Of Human Bondage, or the Strength of the Emotions',
  5: 'Of the Power of the Understanding, or of Human Freedom',
};
const ROMAN_PART = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };

const warnings = [];
const warn = (m) => warnings.push(m);

// ───────────────────────── 로마 숫자 ─────────────────────────
function romanToInt(s) {
  const v = { i: 1, v: 5, x: 10, l: 50, c: 100 };
  const a = s.toLowerCase();
  if (!/^[ivxlc]+$/.test(a)) return NaN;
  let t = 0;
  for (let i = 0; i < a.length; i++) {
    const cur = v[a[i]], nxt = v[a[i + 1]] || 0;
    t += cur < nxt ? -cur : cur;
  }
  return t;
}
const numOf = (s) => (/^\d+$/.test(s) ? parseInt(s, 10) : romanToInt(s));

// ───────────────────────── 1단계: HTML → 토큰 ─────────────────────────
function decode(s) {
  return s
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}

function tokenize(html) {
  const start = html.indexOf('<a id="chap01"');
  const end = html.indexOf('id="pg-footer"');
  if (start < 0 || end < 0) throw new Error('본문 경계를 찾지 못했습니다');
  const body = html.slice(start, end);
  const re = /<h([2-4])[^>]*>([\s\S]*?)<\/h\1>|<p([^>]*)>([\s\S]*?)<\/p>|<a id="chap(\d+)"><\/a>/g;
  const toks = [];
  let m;
  while ((m = re.exec(body))) {
    if (m[1]) toks.push({ t: 'h', level: +m[1], text: decode(m[2]) });
    else if (m[5]) toks.push({ t: 'part', n: +m[5] });
    else toks.push({ t: 'p', footnote: /class="footnote"/.test(m[3]), text: decode(m[4]) });
  }
  return toks;
}

// ───────────────────────── 2단계: 구조 해석 ─────────────────────────
const SECTION_NAMES = {
  pref: 'Preface', defs: 'Definitions', axioms: 'Axioms', post: 'Postulates', props: 'Propositions',
  app: 'Appendix', emdefs: 'Definitions of the Emotions', emgen: 'General Definition of the Emotions',
};
const KIND_LABEL = { D: 'Definition', A: 'Axiom', Post: 'Postulate', P: 'Proposition', L: 'Lemma', PA: 'Axiom', LA: 'Axiom', Aff: 'Definition of Emotion', App: 'Appendix §', Gen: 'General Definition of the Emotions' };
const KIND_KO = { D: '정의', A: '공리', Post: '요청', P: '정리', L: '보조정리', PA: '공리', LA: '공리', Aff: '정동의 정의', App: '부록 §', Gen: '정동의 일반적 정의' };
const numLabel = (el) => (el.kind === 'Gen' ? '' : ` ${el.num}`);

const RE_ITEM = /^(?:(?:DEFINITION|AXIOM|POSTULATE)\s+)?([IVXL]+)\.\s+([\s\S]*)$/;
const RE_PROP = /^PROP\.\s+([IVXL]+)\.\s+([\s\S]*)$/;
const RE_UPPER = /^(AXIOM|LEMMA)\s+([IVXL]+)\.\s+([\s\S]*)$/;
const RE_LAXIOM = /^Axiom\s+([IVXL]+)\.\s*[—–-]+\s*([\s\S]*)$/;
const RE_PROOF = /^Proof\.?\s*[—–-]+\s*([\s\S]*)$/;
const RE_COR = /^(?:Corollary|Coroll)\.?(?:\s+([IVXL]+)\.?)?\s*[—–-]+\s*([\s\S]*)$/;
const RE_NOTE = /^Note(?:\s+([IVXL]+))?\.?\s*[—–-]+\s*([\s\S]*)$/;
const RE_EXPL = /^(Explanation|N\.B\.)\.?\s*[—–-]*\s*([\s\S]*)$/;

function parse(toks) {
  const parts = [];
  const globalFn = new Map();
  let part = null, sec = null, secEmitted = false, el = null, blk = null;
  const counters = {};

  const newPart = (n) => {
    part = { n, items: [], footnotes: {}, ids: new Set() };
    parts.push(part);
    sec = 'pref'; secEmitted = false; el = null; blk = null;
    for (const k of Object.keys(counters)) delete counters[k];
  };
  const emitHeading = () => {
    if (sec && !secEmitted) { part.items.push({ type: 'h2', key: sec, text: SECTION_NAMES[sec] }); secEmitted = true; }
  };
  const setSection = (s) => { if (sec !== s) { sec = s; secEmitted = part.items.some((i) => i.type === 'h2' && i.key === s); } el = null; blk = null; };
  const newEl = (kind, num, text, idOverride) => {
    emitHeading();
    const id = idOverride || `E${part.n}${kind}${num}`;
    if (part.ids.has(id)) warn(`중복 ID: ${id}`);
    part.ids.add(id);
    const last = counters[kind] || 0;
    if (!idOverride && num !== last + 1) warn(`${id}: 번호가 연속되지 않음 (이전 ${last})`);
    counters[kind] = num;
    el = { type: 'el', id, kind, num, section: sec, blocks: [] };
    part.items.push(el);
    blk = { kind: 'stmt', num: null, paras: [text] };
    el.blocks.push(blk);
  };
  const addBlock = (kind, num, text) => {
    if (!el) { warn(`P${part.n}: 소속 요소 없는 ${kind} 문단: ${text.slice(0, 40)}`); addPlain(text); return; }
    blk = { kind, num, paras: [text] };
    el.blocks.push(blk);
  };
  const addPlain = (text) => {
    emitHeading();
    if (el && blk) { blk.paras.push(text); return; }
    part.items.push({ type: 'para', text });
  };

  for (const k of toks) {
    if (k.t === 'part') { newPart(k.n); continue; }
    if (!part) continue;
    if (k.t === 'h') {
      const up = k.text.toUpperCase().replace(/[.:]+$/, '').trim();
      if (/^PART\b/.test(up)) continue;
      if (up === 'PREFACE') setSection('pref');
      else if (up === 'DEFINITIONS') setSection('defs');
      else if (up === 'AXIOMS' || up === 'AXIOM') setSection('axioms');
      else if (up === 'POSTULATES') setSection('post');
      else if (up === 'PROPOSITIONS') setSection('props');
      else if (up === 'APPENDIX') setSection('app');
      else if (up === 'DEFINITIONS OF THE EMOTIONS') setSection('emdefs');
      else if (up === 'GENERAL DEFINITION OF THE EMOTIONS') setSection('emgen');
      else if (k.level === 3) { /* 부 부제목 */ }
      else warn(`알 수 없는 제목: ${k.text}`);
      continue;
    }
    // 문단
    if (k.footnote) {
      const fm = k.text.match(/^\[(\d+)\]\s*([\s\S]*)$/);
      if (!fm) { warn(`각주 형식 불명: ${k.text.slice(0, 40)}`); continue; }
      const prev = globalFn.get(fm[1]);
      if (prev) {
        // 책 끝의 미주 목록은 본문 각주의 재수록: 더 긴 쪽(보강된 쪽)을 채택
        if (prev.text !== fm[2] && fm[2].startsWith(prev.text)) { prev.part.footnotes[fm[1]] = fm[2]; prev.text = fm[2]; }
        else if (prev.text !== fm[2]) warn(`각주 ${fm[1]} 중복 정의가 서로 다름`);
        continue;
      }
      globalFn.set(fm[1], { text: fm[2], part });
      part.footnotes[fm[1]] = fm[2];
      continue;
    }
    const text = k.text;
    if (!text) continue;
    let m;
    if ((m = text.match(RE_PROP))) {
      if (sec !== 'props') {
        const had = part.items.some((i) => i.type === 'h2' && i.key === 'props');
        setSection('props');
        if (had) { part.items.push({ type: 'h2', key: 'props', text: 'Propositions (continued)' }); secEmitted = true; }
      }
      newEl('P', romanToInt(m[1]), m[2]);
    } else if ((m = text.match(RE_UPPER))) {
      const num = romanToInt(m[2]);
      if (m[1] === 'LEMMA') newEl('L', num, m[3]);
      else newEl('PA', num, m[3]);
    } else if ((m = text.match(RE_LAXIOM))) {
      newEl('LA', romanToInt(m[1]), m[2]);
    } else if ((m = text.match(RE_PROOF))) {
      addBlock('proof', null, m[1]);
    } else if ((m = text.match(RE_COR))) {
      addBlock('cor', m[1] ? romanToInt(m[1]) : null, m[2]);
    } else if ((m = text.match(RE_NOTE))) {
      addBlock('note', m[1] ? romanToInt(m[1]) : null, m[2]);
    } else if ((m = text.match(RE_EXPL))) {
      addBlock(m[1] === 'Explanation' ? 'expl' : 'nb', null, m[2]);
    } else if (['defs', 'axioms', 'post', 'emdefs'].includes(sec) && (m = text.match(RE_ITEM))) {
      const kind = { defs: 'D', axioms: 'A', post: 'Post', emdefs: 'Aff' }[sec];
      newEl(kind, romanToInt(m[1]), m[2]);
    } else if (sec === 'app' && (m = text.match(RE_ITEM)) && romanToInt(m[1]) === (counters.App || 0) + 1) {
      newEl('App', romanToInt(m[1]), m[2]);
    } else if (sec === 'axioms' && !(counters.A) && !el) {
      newEl('A', 1, text); // 4부의 번호 없는 단일 공리
    } else if (sec === 'emgen' && !el) {
      newEl('Gen', 1, text, 'E3AffGen');
    } else if (sec === 'emgen' || sec === 'pref') {
      addPlain(text);
    } else {
      addPlain(text);
    }
  }
  return parts;
}

// ───────────────────────── 3단계: 상호 참조 ─────────────────────────
const KIND_WORDS = {
  Prop: 'P', Props: 'P', Def: 'D', Deff: 'D', Definition: 'D', Definitions: 'D',
  Axiom: 'A', Axioms: 'A', Ax: 'A', Post: 'Post', Postulate: 'Post', Postulates: 'Post',
  Lemma: 'L', Lemmas: 'L',
};
const PART_FROM_ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5 };
const NUM = String.raw`(?:\d+|[ivxlc]+)`;
const CHAIN = String.raw`(?:(?:\s*,\s*(?:and\s+)?|\s+and\s+)${NUM}\b\.?)*`;
// 형태 A: "(II. xl. note)", "I. 36" — 대문자 부 번호 + 번호
const RE_REF_A = new RegExp(String.raw`(?<![A-Za-z])(IV|V|I{1,3})\.\s+(${NUM})\b(\.?${CHAIN})`, 'g');
// 형태 B: "Prop. xvi.", "Pt. i., Prop. xvi.", "Deff. iii. and v.", "Prop. xi. of this part"
const RE_REF_B = new RegExp(
  String.raw`(?<![A-Za-z])(?:(?:Pt\.|Part)\s+([ivx]+)[.,]?\s+|(IV|V|I{1,3})\.\s+)?(Props?|Deff?|Definitions?|Axioms?|Ax|Post|Postulates?|Lemmas?)\.?\s*(${NUM})\b(\.?${CHAIN})(?:\s+of\s+(?:this\s+part|(?:Part|Pt\.)\s+([ivx]+)))?`,
  'g',
);

function splitNums(first, tail) {
  const nums = [first];
  const re = new RegExp(NUM, 'g');
  for (const m of tail.matchAll(new RegExp(String.raw`(?:,\s*(?:and\s+)?|\s+and\s+)(${NUM})\b`, 'g'))) nums.push(m[1]);
  void re;
  return nums;
}

// 텍스트 → { text(링크 적용), refs[] }.  registry: 모든 존재하는 ID 집합
function linkify(text, partN, registry, prefix) {
  const spans = [];
  const push = (s, e, part, kind, firstNum, matchStr, numOffset) => spans.push({ s, e, part, kind, firstNum, matchStr, numOffset });

  for (const m of text.matchAll(RE_REF_B)) {
    let part = partN;
    if (m[1]) part = PART_FROM_ROMAN[m[1]] || partN;
    if (m[2]) part = PART_FROM_ROMAN[m[2].toLowerCase()] || partN;
    if (m[6]) part = PART_FROM_ROMAN[m[6]] || part;
    const kind = KIND_WORDS[m[3]];
    push(m.index, m.index + m[0].length, part, kind, m[4], m[0]);
  }
  for (const m of text.matchAll(RE_REF_A)) {
    const part = PART_FROM_ROMAN[m[1].toLowerCase()];
    push(m.index, m.index + m[0].length, part, 'P', m[2], m[0]);
  }
  spans.sort((a, b) => a.s - b.s || b.e - a.e);
  // 겹침 제거
  const chosen = [];
  let lastEnd = -1;
  for (const sp of spans) { if (sp.s >= lastEnd) { chosen.push(sp); lastEnd = sp.e; } }

  const refs = [];
  let out = '', pos = 0;
  for (const sp of chosen) {
    out += text.slice(pos, sp.s);
    pos = sp.e;
    // 매치 문자열 안에서 번호 토큰들을 개별 링크
    const matched = text.slice(sp.s, sp.e);
    // 번호 토큰 위치 찾기: 종류어/부 접두어 뒤부터
    let headEnd;
    const headB = matched.match(/^(?:(?:(?:Pt\.|Part)\s+[ivx]+[.,]?\s+|(?:IV|V|I{1,3})\.\s+)?(?:Props?|Deff?|Definitions?|Axioms?|Ax|Post|Postulates?|Lemmas?)\.?\s*)/);
    if (headB) headEnd = headB[0].length;
    else headEnd = matched.match(/^(IV|V|I{1,3})\.\s+/)[0].length; // 형태 A
    let rest = matched.slice(headEnd);
    let built = matched.slice(0, headEnd);
    let first = true;
    // 번호 토큰 치환
    built += rest.replace(new RegExp(NUM + String.raw`\b`, 'g'), (tok, offset) => {
      // "of this part", "of Part i" 등 꼬리말은 제외
      const before = rest.slice(0, offset);
      if (/\bof\s+(?:this\s+part|(?:Part|Pt\.)\s*)$/.test(before) || /(?:Part|Pt\.)\s+$/.test(before)) return tok;
      const n = numOf(tok);
      const id = `E${sp.part}${sp.kind}${n}`;
      first = false;
      if (!Number.isFinite(n) || !registry.has(id)) return tok;
      refs.push(id);
      return `[${tok}](${prefix}part${sp.part}.md#${id.toLowerCase()})`;
    });
    void first;
    out += built;
  }
  out += text.slice(pos);
  return { text: out, refs };
}

// ───────────────────────── 4단계: 렌더링 ─────────────────────────
const esc = (s) => s.replace(/([*_])/g, '\\$1');
const BLOCK_LABEL = { proof: 'Proof', cor: 'Corollary', note: 'Note', expl: 'Explanation', nb: 'N.B.' };
const BLOCK_SUFFIX = { proof: 'd', cor: 'c', note: 's', expl: 'x', nb: 'n' };
const BLOCK_KO = { proof: '증명', cor: '따름정리', note: '주석', expl: '설명', nb: '주의' };

function blockLabel(b, withKo) {
  const base = withKo ? BLOCK_KO[b.kind] : BLOCK_LABEL[b.kind];
  return b.num ? `${base} ${withKo ? b.num : romanOf(b.num)}` : base;
}
function romanOf(n) {
  const t = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, r] of t) while (n >= v) { s += r; n -= v; }
  return s;
}
function blockAnchor(el, b, used) {
  let a = `${el.id.toLowerCase()}${BLOCK_SUFFIX[b.kind]}${b.num || ''}`;
  let i = 2;
  while (used.has(a)) a = `${el.id.toLowerCase()}${BLOCK_SUFFIX[b.kind]}${b.num || ''}_${i++}`;
  used.add(a);
  return a;
}

function renderEn(part, registry, deps) {
  const lines = [];
  const fnUsed = new Set();
  const used = new Set();
  const fnMark = (t) => t.replace(/\[(\d+)\]/g, (m, n) => (part.footnotes[n] ? (fnUsed.add(n), `[^${n}]`) : m));
  const proc = (t, ctxId, ctxKind) => {
    const { text, refs } = linkify(t, part.n, registry, '');
    if (ctxId) for (const r of refs) if (r !== ctxId) deps.add(ctxId, r, ctxKind);
    return fnMark(esc(text).replace(/\\\[/g, '['));
  };
  // 이스케이프 후 링크의 대괄호가 손상되지 않도록: esc는 * _ 만 처리하므로 링크의 [ ] ( ) 는 그대로 유지됨
  const procSafe = (t, ctxId, ctxKind) => {
    const { text, refs } = linkify(t, part.n, registry, '');
    if (ctxId) for (const r of refs) if (r !== ctxId) deps.add(ctxId, r, ctxKind);
    // 링크 URL 안의 밑줄 보호: URL에는 _가 없음. 본문만 이스케이프.
    return fnMark(esc(text));
  };
  void proc;

  lines.push(`# Part ${ROMAN_PART[part.n]} — ${PART_TITLES[part.n]}`, '');
  lines.push(`<!-- 자동 생성: tools/convert.mjs · 원본: document/pg3800-images.html (Elwes 영역, Project Gutenberg #3800) -->`, '');
  for (const it of part.items) {
    if (it.type === 'h2') { lines.push(`## ${it.text}`, ''); continue; }
    if (it.type === 'para') { lines.push(procSafe(it.text), ''); continue; }
    const el = it;
    const anchor = el.id.toLowerCase();
    lines.push(`### ${el.id}`, '');
    el.blocks.forEach((b, bi) => {
      const kind = bi === 0 ? 'stmt' : b.kind;
      const ctxKind = b.kind === 'proof' ? 'proof' : 'other';
      b.paras.forEach((p, pi) => {
        const body = procSafe(p, el.id, ctxKind);
        if (kind === 'stmt') {
          if (pi === 0) lines.push(`<a id="${anchor}"></a>**${KIND_LABEL[el.kind]}${numLabel(el)}.** ${body}`, '');
          else lines.push(body, '');
        } else if (pi === 0) {
          const a = blockAnchor(el, b, used);
          lines.push(`<a id="${a}"></a>**${blockLabel(b)}.** ${body}`, '');
        } else lines.push(body, '');
      });
    });
  }
  // 각주 정의
  const fns = Object.keys(part.footnotes).sort((a, b) => a - b);
  for (const n of fns) {
    if (!fnUsed.has(n)) warn(`P${part.n}: 각주 ${n} 본문 표식을 찾지 못함`);
  }
  if (fns.length) {
    lines.push('---', '');
    for (const n of fns) lines.push(`[^${n}]: ${esc(part.footnotes[n])}`);
    lines.push('');
  }
  return lines.join('\n');
}

function renderKo(part) {
  const lines = [];
  lines.push(`# 제${part.n}부 — ${PART_TITLES[part.n]}`, '');
  lines.push(`<!-- 번역 골격. 헤딩 ID는 en/part${part.n}.md 와 동일하게 유지하세요. -->`, '');
  for (const it of part.items) {
    if (it.type === 'h2') { lines.push(`## ${it.text}`, '', '<!-- TODO -->', ''); continue; }
    if (it.type === 'para') continue;
    const el = it;
    const a = el.id.toLowerCase();
    lines.push(`### ${el.id}`, '', `[EN](../en/part${part.n}.md#${a}) · [LA](../la/part${part.n}.md#${a})${el.id === 'E3Post2' ? '' : ` · [NL](../nl/part${part.n}.md#${a})`}`, '');
    lines.push(`<a id="${a}"></a>**${KIND_KO[el.kind]}${numLabel(el)}.** <!-- TODO -->`, '');
    const used = new Set();
    el.blocks.slice(1).forEach((b) => {
      lines.push(`<a id="${blockAnchor(el, b, used)}"></a>**${blockLabel(b, true)}.** <!-- TODO -->`, '');
    });
  }
  return lines.join('\n');
}

// ko 파일에 번역이 한 줄도 없는 골격 상태인지 판별 (골격이면 새 형식으로 갱신해도 안전)
function isPristineSkeleton(file) {
  const skeleton = [
    /^#{1,6} /, /^<!--.*-->$/, /^\[(?:원문|EN)\]\(.*\)(?: · \[LA\]\(.*\))?(?: · \[NL\]\(.*\))?$/,
    /^<a id="[^"]+"><\/a>\*\*[^*]+\*\* <!-- TODO -->$/,
  ];
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).every((l) => !l.trim() || skeleton.some((re) => re.test(l.trim())));
}

// ───────────────────────── 의존 관계 ─────────────────────────
class Deps {
  constructor() { this.map = new Map(); this.cited = new Map(); }
  add(from, to, ctx) {
    if (!this.map.has(from)) this.map.set(from, { proof: [], other: [] });
    const e = this.map.get(from);
    if (!e[ctx].includes(to)) e[ctx].push(to);
    if (!this.cited.has(to)) this.cited.set(to, new Set());
    this.cited.get(to).add(from);
  }
}
const link = (id) => {
  const m = id.match(/^E(\d)/);
  return `[${id}](../en/part${m[1]}.md#${id.toLowerCase()})`;
};

function renderDeps(parts, deps) {
  const out = [];
  out.push('# 정리 의존 관계 지도', '');
  out.push('<!-- 자동 생성: tools/convert.mjs. 직접 수정하지 마세요. -->', '');
  out.push('원문의 인용 표기(`Prop. xvi.`, `Def. iii.`, `(II. xl.)` 등)를 정규식으로 추출한 결과입니다. 원문 표기가 모호하거나 한 항목의 번호 범위(예: "Props. xvi.–xviii.")로 쓰인 경우 일부가 빠질 수 있으니 참고용으로 쓰고, 중요한 논증은 원문으로 확인하세요.', '');
  out.push('- **증명 인용**: 증명(Proof) 안에서 인용된 정의·공리·정리 (논증의 직접적 근거)', '- **기타 인용**: 정리 진술, 따름정리, 주석 안에서 인용된 것', '- **피인용**: 이 항목을 인용하는 다른 항목의 수', '');

  // 상위 인용
  const top = [...deps.cited.entries()].map(([id, s]) => [id, s.size]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 25);
  out.push('## 가장 많이 인용되는 항목 (상위 25)', '', '| 순위 | 항목 | 피인용 수 |', '|---:|---|---:|');
  top.forEach(([id, n], i) => out.push(`| ${i + 1} | ${link(id)} | ${n} |`));
  out.push('');

  for (const part of parts) {
    out.push(`## Part ${ROMAN_PART[part.n]}`, '', '| 항목 | 증명 인용 | 기타 인용 | 피인용 |', '|---|---|---|---:|');
    for (const it of part.items) {
      if (it.type !== 'el' || !['P', 'L', 'Aff'].includes(it.kind)) continue;
      const d = deps.map.get(it.id) || { proof: [], other: [] };
      const f = (a) => (a.length ? a.map(link).join(', ') : '—');
      out.push(`| ${link(it.id)} | ${f(d.proof)} | ${f(d.other)} | ${(deps.cited.get(it.id) || new Set()).size} |`);
    }
    out.push('');
  }
  return out.join('\n');
}

// ───────────────────────── 실행 ─────────────────────────
function main() {
  const html = fs.readFileSync(SRC, 'utf8');
  const toks = tokenize(html);
  const parts = parse(toks);
  if (parts.length !== 5) warn(`부 개수가 5가 아님: ${parts.length}`);

  const registry = new Set();
  for (const p of parts) for (const id of p.ids) registry.add(id);

  const deps = new Deps();
  fs.mkdirSync(path.join(ROOT, 'en'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'ko'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'notes'), { recursive: true });
  for (const p of parts) {
    fs.writeFileSync(path.join(ROOT, 'en', `part${p.n}.md`), renderEn(p, registry, deps), 'utf8');
    const koPath = path.join(ROOT, 'ko', `part${p.n}.md`);
    if (!fs.existsSync(koPath) || process.env.FORCE_KO === '1' || isPristineSkeleton(koPath)) fs.writeFileSync(koPath, renderKo(p), 'utf8');
    else console.log(`ko/part${p.n}.md 에 번역이 들어 있어 덮어쓰지 않음 (FORCE_KO=1 로 강제 가능)`);
  }
  // notes/dependency-map.md 는 이제 tools/build-dependency-map.mjs 가 ko/ 링크로 생성한다(영어판 기준 생성은 중단).

  // 요약
  console.log('부별 항목 수');
  for (const p of parts) {
    const c = {};
    for (const it of p.items) if (it.type === 'el') c[it.kind] = (c[it.kind] || 0) + 1;
    const blocks = {};
    for (const it of p.items) if (it.type === 'el') for (const b of it.blocks.slice(1)) blocks[b.kind] = (blocks[b.kind] || 0) + 1;
    console.log(`  Part ${p.n}:`, JSON.stringify(c), '| 블록', JSON.stringify(blocks), '| 각주', Object.keys(p.footnotes).length);
  }
  console.log(`경고 ${warnings.length}건`);
  for (const w of warnings) console.log('  -', w);
}
main();
