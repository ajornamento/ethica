// 라틴어 에티카(sacred-texts.com 전사본을 복사한 txt) → la/part1~5.md 변환기
// 사용법: node tools/convert-la.mjs
//   입력: document/라틴어/에티카1.txt ~ 에티카5.txt  (원본은 수정하지 않음)
//   출력: la/part1~5.md, notes/alignment-la-en.md (영어판 변환 결과와의 구조 대조)
// 영어판(tools/convert.mjs)과 같은 ID 체계(E1P11, E3Aff1 …)와 앵커를 쓴다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { alignment } from './lib-align.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT, 'document', '라틴어');

const PART_TITLES = {
  1: 'De Deo',
  2: 'De Natura et Origine Mentis',
  3: 'De Origine et Natura Affectuum',
  4: 'De Servitute Humana seu de Affectuum Viribus',
  5: 'De Potentia Intellectus seu de Libertate Humana',
};
const ROMAN_PART = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };
const PART_FROM_ROMAN = { I: 1, II: 2, III: 3, IV: 4, V: 5 };
const EXPECT = { 1: 36, 2: 49, 3: 59, 4: 73, 5: 42 };

const SECTION_NAMES = {
  pref: 'Praefatio', defs: 'Definitiones', axioms: 'Axiomata', post: 'Postulata', props: 'Propositiones',
  app: 'Appendix', emdefs: 'Affectuum definitiones', emgen: 'Affectuum generalis definitio',
};
const KIND_LABEL = {
  D: 'Definitio', A: 'Axioma', Post: 'Postulatum', P: 'Propositio', L: 'Lemma', PA: 'Axioma', LA: 'Axioma',
  Aff: 'Affectuum definitio', App: 'Caput', Gen: 'Affectuum generalis definitio',
};
const BLOCK_LABEL = { proof: 'Demonstratio', cor: 'Corollarium', note: 'Scholium', expl: 'Explicatio', alt: 'Aliter', defn: 'Definitio' };
const BLOCK_SUFFIX = { proof: 'd', cor: 'c', note: 's', expl: 'x', alt: 'a', defn: 'f' };

const warnings = [];
const warn = (m) => warnings.push(m);
const stats = { noise: 0, fFix: 0, oeFix: 0 };

const esc = (s) => s.replace(/([*_])/g, '\\$1');
function romanToInt(s) {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  let t = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = v[s[i]], nxt = v[s[i + 1]] || 0;
    t += cur < nxt ? -cur : cur;
  }
  return t;
}
function romanOf(n) {
  const t = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, r] of t) while (n >= v) { s += r; n -= v; }
  return s;
}

// ───────────────────────── 전처리 ─────────────────────────
const NOISE = [/^The Ethics, by Baruch Spinoza.*sacred-texts\.com\s*$/, /^Advertisement$/, /^Join free, go ad-free$/, /^Why\?$/];

function cleanLines(raw) {
  const out = [];
  for (let line of raw.split(/\r?\n/)) {
    line = line.replace(/\s+/g, ' ').trim();
    if (!line) continue;
    if (NOISE.some((re) => re.test(line))) { stats.noise++; continue; }
    // 서수 표시 °가 ƒ로 깨진 곳 복원 (Iƒ → I°)
    line = line.replace(/\b([IVX]+)ƒ/g, (_, r) => { stats.fFix++; return r + '°'; });
    // œ가 ™로 깨진 곳 복원 (P™nitentia → Pœnitentia)
    line = line.replace(/™/g, () => { stats.oeFix++; return 'œ'; });
    out.push(line);
  }
  return out;
}

// ───────────────────────── 구조 해석 ─────────────────────────
function parsePart(n, lines) {
  const part = { n, header: [], items: [], ids: new Set() };
  let sec = 'pref', secEmitted = false, el = null, blk = null, seenLemma = false, inHeader = true;
  const counters = {};

  const emitHeading = () => {
    if (!secEmitted) { part.items.push({ type: 'h2', key: sec, text: SECTION_NAMES[sec] }); secEmitted = true; }
  };
  const setSection = (s) => {
    if (sec !== s) { sec = s; secEmitted = part.items.some((i) => i.type === 'h2' && i.key === s); }
    el = null; blk = null;
  };
  const newEl = (kind, num, text, idOverride) => {
    emitHeading();
    const id = idOverride || `E${n}${kind}${num}`;
    if (part.ids.has(id)) warn(`P${n}: 중복 ID ${id}`);
    part.ids.add(id);
    if (!idOverride) {
      const last = counters[kind] || 0;
      if (num !== last + 1) warn(`${id}: 번호가 연속되지 않음 (이전 ${last})`);
      counters[kind] = num;
    }
    el = { type: 'el', id, kind, num, blocks: [] };
    part.items.push(el);
    blk = { kind: 'stmt', num: null, paras: [text] };
    el.blocks.push(blk);
  };
  const addBlock = (kind, num, text, line) => {
    if (!el) { warn(`P${n}: 소속 요소 없는 ${kind} 문단: ${line.slice(0, 40)}`); addPlain(text); return; }
    blk = { kind, num, paras: [text] };
    el.blocks.push(blk);
  };
  const addPlain = (text) => {
    emitHeading();
    if (el && blk) { blk.paras.push(text); return; }
    part.items.push({ type: 'para', text });
  };

  for (const line of lines) {
    if (inHeader) {
      if (/^(SPINOZAE ETHICA|ORDINE GEOMETRICO DEMONSTRATA|ET IN QUINQUE PARTES DISTINCTA|PARS [A-Z]+|DE [A-ZÆŒ ]+|SEU DE [A-ZÆŒ ]+)$/.test(line)) {
        part.header.push(line); continue;
      }
      inHeader = false;
    }
    let m;
    if (/^Finis\b/.test(line)) continue;
    if (/^PR(Æ|AE)FATIO$/.test(line)) { setSection('pref'); continue; }
    if (line === 'DEFINITIONES') { setSection('defs'); continue; }
    if (line === 'AXIOMATA') { setSection('axioms'); continue; }
    if (line === 'POSTULATA') { setSection('post'); continue; }
    if (line === 'AFFECTUUM GENERALIS DEFINITIO') { setSection('emgen'); continue; }
    if ((m = line.match(/^(DEFINITIONES|POSTULATA|AFFECTUUM DEFINITIONES)\s+([IVXLC]+)\.\s+(.*)$/))) {
      const [s, k] = { DEFINITIONES: ['defs', 'D'], POSTULATA: ['post', 'Post'], 'AFFECTUUM DEFINITIONES': ['emdefs', 'Aff'] }[m[1]];
      setSection(s);
      newEl(k, romanToInt(m[2]), m[3]);
      continue;
    }
    if ((m = line.match(/^APPENDIX\s*:\s*(.*)$/))) { setSection('app'); if (m[1]) addPlain(m[1]); continue; }
    if ((m = line.match(/^PROPOSITIO\s+([IVXLC]+)\s*:\s*(.*)$/))) {
      if (sec !== 'props') {
        const had = part.items.some((i) => i.type === 'h2' && i.key === 'props');
        setSection('props');
        if (had) { part.items.push({ type: 'h2', key: 'props', text: 'Propositiones (continuatio)' }); secEmitted = true; }
      }
      newEl('P', romanToInt(m[1]), m[2]);
      continue;
    }
    if ((m = line.match(/^LEMMA\s+([IVXL]+)\s*:\s*(.*)$/))) { seenLemma = true; newEl('L', romanToInt(m[1]), m[2]); continue; }
    if ((m = line.match(/^AXIOMA\s+([IVXL]+)\s*:\s*(.*)$/))) { newEl(seenLemma ? 'LA' : 'PA', romanToInt(m[1]), m[2]); continue; }
    if ((m = line.match(/^AXIOMA\s*:\s*(.*)$/))) { setSection('axioms'); newEl('A', 1, m[1]); continue; } // 4부의 단일 공리
    if ((m = line.match(/^DEFINITIO\s*:\s*(.*)$/))) { addBlock('defn', null, m[1], line); continue; }
    if ((m = line.match(/^DEMONSTRATIO\s*:\s*(.*)$/))) { addBlock('proof', null, m[1], line); continue; }
    if ((m = line.match(/^COROLLARIUM(?:\s+([IVXL]+))?\s*:\s*(.*)$/))) { addBlock('cor', m[1] ? romanToInt(m[1]) : null, m[2], line); continue; }
    if ((m = line.match(/^SCHOLIUM(?:\s+([IVXL]+))?\s*:\s*(.*)$/))) { addBlock('note', m[1] ? romanToInt(m[1]) : null, m[2], line); continue; }
    if ((m = line.match(/^ALITER\s*:\s*(.*)$/))) { addBlock('alt', null, m[1], line); continue; }
    if ((m = line.match(/^EXPLICATIO\s*:\s*(.*)$/))) { addBlock('expl', null, m[1], line); continue; }
    if ((m = line.match(/^CAPUT\s+([IVXLC]+)\s*:\s*(.*)$/))) { setSection('app'); newEl('App', romanToInt(m[1]), m[2]); continue; }
    if (['defs', 'axioms', 'post', 'emdefs'].includes(sec) && (m = line.match(/^([IVXLC]+)\.\s+(.*)$/))) {
      const kind = { defs: 'D', axioms: 'A', post: 'Post', emdefs: 'Aff' }[sec];
      newEl(kind, romanToInt(m[1]), m[2]);
      continue;
    }
    if (sec === 'emgen' && !el) { newEl('Gen', 1, line, 'E3AffGen'); continue; }
    addPlain(line);
  }
  return part;
}

// ───────────────────────── 상호 참조 (라틴어) ─────────────────────────
// 예: "per propositionem 7", "per definitiones 3 et 5", "propositione 16 partis I", "per 8 propositionem"
const KIND_RE = String.raw`([Pp]roposit\w*|[Dd]efinit\w*|[Aa]xiom\w*|[Pp]ostulat\w*|[Ll]emma\w*)`;
const CHAIN = String.raw`(?:(?:\s*,\s*|\s+et\s+|\s+aut\s+|\s+vel\s+)\d+\b)*`;
const PART_SUFFIX = String.raw`(?:\s+partis\s+(IV|V|I{1,3})\b)?`;
const RE_A = new RegExp(String.raw`\b${KIND_RE}\s+(\d+)\b(${CHAIN})${PART_SUFFIX}`, 'g');
const RE_B = new RegExp(String.raw`\b(\d+)\s+${KIND_RE}\b${PART_SUFFIX}`, 'g');
const kindOf = (w) => (/^[Pp]roposit/.test(w) ? 'P' : /^[Dd]efinit/.test(w) ? 'D' : /^[Aa]xiom/.test(w) ? 'A' : /^[Pp]ostulat/.test(w) ? 'Post' : 'L');

const refStats = { found: 0, linked: 0 };

function linkify(text, partN, registry) {
  const spans = [];
  for (const m of text.matchAll(RE_A)) {
    spans.push({ s: m.index, e: m.index + m[0].length, kind: kindOf(m[1]), part: m[4] ? PART_FROM_ROMAN[m[4]] : partN });
  }
  for (const m of text.matchAll(RE_B)) {
    spans.push({ s: m.index, e: m.index + m[0].length, kind: kindOf(m[2]), part: m[3] ? PART_FROM_ROMAN[m[3]] : partN });
  }
  spans.sort((a, b) => a.s - b.s || b.e - a.e);
  const chosen = [];
  let last = -1;
  for (const sp of spans) if (sp.s >= last) { chosen.push(sp); last = sp.e; }

  let out = '', pos = 0;
  for (const sp of chosen) {
    out += text.slice(pos, sp.s);
    pos = sp.e;
    const seg = text.slice(sp.s, sp.e);
    out += seg.replace(/\d+/g, (num) => {
      refStats.found++;
      const id = `E${sp.part}${sp.kind}${parseInt(num, 10)}`;
      if (!registry.has(id)) return num;
      refStats.linked++;
      return `[${num}](part${sp.part}.md#${id.toLowerCase()})`;
    });
  }
  return out + text.slice(pos);
}

// ───────────────────────── 렌더링 ─────────────────────────
function blockLabel(b) {
  return b.num ? `${BLOCK_LABEL[b.kind]} ${romanOf(b.num)}` : BLOCK_LABEL[b.kind];
}
function blockAnchor(el, b, used) {
  const base = `${el.id.toLowerCase()}${BLOCK_SUFFIX[b.kind]}${b.num || ''}`;
  let a = base, i = 2;
  while (used.has(a)) a = `${base}_${i++}`;
  used.add(a);
  return a;
}

function renderPart(part, registry) {
  const lines = [];
  const titleHead = part.header.length ? part.header.find((h) => /^PARS /.test(h)) : '';
  void titleHead;
  lines.push(`# Pars ${ROMAN_PART[part.n]} — ${PART_TITLES[part.n]}`, '');
  lines.push(`<!-- 자동 생성: tools/convert-la.mjs · 원본: document/라틴어/에티카${part.n}.txt (Spinoza, Ethica, 1677 전사본, sacred-texts.com) · 웹 광고 줄 제거, ƒ→°·™→œ 복원 외에는 원문 그대로 -->`, '');
  const L = (t) => esc(linkify(t, part.n, registry));
  for (const it of part.items) {
    if (it.type === 'h2') { lines.push(`## ${it.text}`, ''); continue; }
    if (it.type === 'para') { lines.push(L(it.text), ''); continue; }
    const el = it;
    const anchor = el.id.toLowerCase();
    const used = new Set();
    lines.push(`### ${el.id}`, '');
    el.blocks.forEach((b, bi) => {
      b.paras.forEach((p, pi) => {
        const body = L(p);
        if (bi === 0) {
          if (pi === 0) lines.push(`<a id="${anchor}"></a>**${KIND_LABEL[el.kind]}${el.kind === 'Gen' ? '' : ' ' + romanOf(el.num)}.** ${body}`, '');
          else lines.push(body, '');
        } else if (pi === 0) {
          lines.push(`<a id="${blockAnchor(el, b, used)}"></a>**${blockLabel(b)}.** ${body}`, '');
        } else lines.push(body, '');
      });
    });
  }
  return lines.join('\n');
}

// ───────────────────────── 실행 ─────────────────────────
function main() {
  const parts = [];
  for (let n = 1; n <= 5; n++) {
    const file = path.join(SRC_DIR, `에티카${n}.txt`);
    if (!fs.existsSync(file)) { warn(`입력 파일 없음: ${file}`); continue; }
    parts.push(parsePart(n, cleanLines(fs.readFileSync(file, 'utf8'))));
  }
  const registry = new Set();
  for (const p of parts) for (const id of p.ids) registry.add(id);

  fs.mkdirSync(path.join(ROOT, 'la'), { recursive: true });
  for (const p of parts) fs.writeFileSync(path.join(ROOT, 'la', `part${p.n}.md`), renderPart(p, registry), 'utf8');
  const al = alignment({
    ROOT, partNumbers: parts.map((p) => p.n), right: 'la', rightName: '라틴어',
    intro: '영어판(Elwes)과 라틴어 전사본의 항목·하위 블록(증명 d, 따름정리 c, 주석 s, 설명 x)이 서로 있는지 비교한 결과입니다. **차이가 곧 오류는 아닙니다.** 번역자가 증명을 정리 진술에 합치거나(예: E1P9), 주석을 나누거나 따름정리로 부르는 등 판본 차이일 수 있어, 번역할 때 확인할 지점의 목록으로 쓰세요. 라틴어의 `ALITER`(별증)는 비교에서 제외했습니다.',
  });
  fs.writeFileSync(path.join(ROOT, 'notes', 'alignment-la-en.md'), al.text, 'utf8');

  console.log('부별 항목 수');
  for (const p of parts) {
    const c = {}, b = {};
    for (const it of p.items) if (it.type === 'el') { c[it.kind] = (c[it.kind] || 0) + 1; for (const x of it.blocks.slice(1)) b[x.kind] = (b[x.kind] || 0) + 1; }
    console.log(`  Part ${p.n}:`, JSON.stringify(c), '| 블록', JSON.stringify(b));
    if ((c.P || 0) !== EXPECT[p.n]) warn(`Part ${p.n}: 정리 수 ${c.P} (기대 ${EXPECT[p.n]})`);
  }
  console.log(`전처리: 웹 잡음 ${stats.noise}줄 제거, ƒ→° ${stats.fFix}곳, ™→œ ${stats.oeFix}곳`);
  console.log(`상호 참조: 후보 ${refStats.found}개 중 ${refStats.linked}개 링크`);
  console.log(`영어판과의 구조 차이: ${al.total}건 (notes/alignment-la-en.md)`);
  console.log(`경고 ${warnings.length}건`);
  for (const w of warnings) console.log('  -', w);
}
main();
