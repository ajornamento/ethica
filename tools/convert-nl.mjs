// 네덜란드어 에티카(Nico van Suchtelen 역, Project Gutenberg #15497 HTML) → md 변환기
// 사용법: node tools/convert-nl.mjs   (convert.mjs 를 먼저 실행해 en/ 이 있어야 대조 파일이 만들어진다)
//   입력: document/pg15497-h/pg15497-images.html  (원본은 수정하지 않음)
//   출력: nl/part1~5.md                      에티카 본문 (영어판과 같은 ID 체계: E1P11, E3Aff1 …)
//         notes/nl-aanteekeningen.md         번역자 주 82개 (본문의 [A1] 표시와 양방향 링크)
//         notes/nl-voorwoord.md              번역자 서문 (Voorwoord, 1915)
//         notes/nl-inleiding-verbetering.md  『지성개선론』 서두 번역 (이 판본에 수록)
//         notes/alignment-nl-en.md           영어판과의 구조 대조
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { alignment } from './lib-align.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'document', 'pg15497-h', 'pg15497-images.html');

const PART_TITLES = {
  1: 'Over God',
  2: 'Over aard en oorsprong van den geest',
  3: 'Over oorsprong en aard der aandoeningen',
  4: 'Over de menschelijke knechtschap of de macht der aandoeningen',
  5: 'Over de macht van het verstand of de menschelijke vrijheid',
};
const ROMAN_PART = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };
const EXPECT = { 1: 36, 2: 49, 3: 59, 4: 73, 5: 42 };
const SECTION_NAMES = {
  pref: 'Voorrede', defs: 'Definities', axioms: 'Grondwaarheden', post: 'Vereischten', props: 'Stellingen',
  app: 'Aanhangsel', emdefs: 'Definities der aandoeningen', emgen: 'Algemeene definitie der aandoeningen',
};
const KIND_LABEL = {
  D: 'Definitie', A: 'Grondwaarheid', Post: 'Vereischte', P: 'Stelling', L: 'Hulpstelling', PA: 'Grondwaarheid',
  LA: 'Grondwaarheid', Aff: 'Definitie der aandoeningen', App: 'Hoofdstuk', Gen: 'Algemeene definitie der aandoeningen',
};
const BLOCK_LABEL = { proof: 'Bewijs', cor: 'Gevolg', note: 'Opmerking', expl: 'Toelichting', alt: 'Anders', defn: 'Definitie' };
const BLOCK_SUFFIX = { proof: 'd', cor: 'c', note: 's', expl: 'x', alt: 'a', defn: 'f' };
const KIND_BY_LETTER = { s: 'P', d: 'D', a: 'A', h: 'L', p: 'Post', n: 'Aff' };

const warnings = [];
const warn = (m) => warnings.push(m);
const stats = { linksTotal: 0, linksMapped: 0, linksFallback: 0, linksUnresolved: [], bare: 0, bareProof: [], fixedLabels: [] };

function romanToInt(s) {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  let t = 0;
  for (let i = 0; i < s.length; i++) { const c = v[s[i]], n = v[s[i + 1]] || 0; t += c < n ? -c : c; }
  return t;
}
function romanOf(n) {
  const t = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, r] of t) while (n >= v) { s += r; n -= v; }
  return s;
}

// ───────────────────────── 인라인 HTML → md ─────────────────────────
function decodeEnt(s) {
  return s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&amp;/g, '&');
}
// 원문에는 번역자의 보충 [ ] 가 많아서 대괄호를 모두 이스케이프한다 (링크용 대괄호는 직접 만든다)
const escText = (s) => s.replace(/([\\*_\[\]])/g, '\\$1').replace(/</g, '&lt;');

function parseNodes(html) {
  const root = { tag: '#root', children: [] };
  const stack = [root];
  for (const m of html.matchAll(/<(\/?)([a-zA-Z0-9]+)([^>]*?)>|([^<]+)/g)) {
    const top = stack[stack.length - 1];
    if (m[4] !== undefined) { top.children.push({ text: m[4] }); continue; }
    const close = m[1], tag = m[2].toLowerCase(), attrs = m[3];
    if (tag === 'br') { top.children.push({ text: ' ' }); continue; }
    if (tag === 'img' || tag === 'hr') continue;
    if (close) {
      let i = stack.length - 1;
      while (i > 0 && stack[i].tag !== tag) i--;
      if (i > 0) stack.length = i;
      continue;
    }
    const node = { tag, attrs, children: [] };
    top.children.push(node);
    stack.push(node);
  }
  return root;
}
const attrOf = (attrs, name) => (attrs.match(new RegExp(name + '="([^"]*)"')) || [])[1];

// ctx: { resolve(id)->url|null, notesRel, markers: Map(N -> 위치), fnUsed:Set }
function renderNode(node, ctx, inItalic) {
  if (node.text !== undefined) return escText(decodeEnt(node.text));
  const kids = (it) => node.children.map((c) => renderNode(c, ctx, it)).join('');
  switch (node.tag) {
    case 'i': case 'em': {
      const inner = kids(true);
      if (inItalic) return inner;
      const m = inner.match(/^(\s*)([\s\S]*?)(\s*)$/);
      return m[2] ? `${m[1]}*${m[2]}*${m[3]}` : inner;
    }
    case 'b': case 'strong': {
      const inner = kids(inItalic);
      const m = inner.match(/^(\s*)([\s\S]*?)(\s*)$/);
      return m[2] ? `${m[1]}**${m[2]}**${m[3]}` : inner;
    }
    case 'sup': return `<sup>${kids(inItalic)}</sup>`;
    case 'a': {
      const href = attrOf(node.attrs, 'href');
      const id = attrOf(node.attrs, 'id');
      const plain = node.children.map((c) => c.text ?? '').join('').trim();
      if (href) {
        let m;
        if ((m = href.match(/^#aanteken(\d+)$/))) {
          const n = m[1];
          const lab = (plain.match(/^\[([Aa]\d+)\]$/) || [])[1] || `A${n}`;
          let pre = '';
          const am = id && id.match(/^aantag(\d+)$/);
          if (am) { pre = `<a id="aantag${am[1]}"></a>`; ctx.markers.set(am[1], ctx.where); }
          return `${pre}[<sup>${lab}</sup>](${ctx.notesRel}#a${n})`;
        }
        if ((m = href.match(/^#voetnoot(\d+)$/))) { ctx.fnUsed.add(m[1]); return `[^${m[1]}]`; }
        const url = ctx.resolve(href.slice(1));
        const inner = kids(inItalic);
        return url && inner.trim() ? `[${inner}](${url})` : inner;
      }
      return kids(inItalic);
    }
    default: return kids(inItalic);
  }
}
function inline(html, ctx) {
  const root = parseNodes(html);
  return root.children.map((c) => renderNode(c, ctx, false)).join('').replace(/\s+/g, ' ').trim();
}

// ───────────────────────── HTML 영역 분리 ─────────────────────────
function regions(html) {
  const idx = (re, from = 0) => { const m = re.exec(html.slice(from)); return m ? from + m.index : -1; };
  const vw = idx(/<h3 class="lined">VOORWOORD/);
  const handel = idx(/<hr class="full" id="handel">/);
  const tie = idx(/<h3 class="lined">VERHANDELING OVER DE VERBETERING/);
  const indexHr = idx(/<hr id="index">/);
  const deel1 = idx(/<hr id="deel1">/);
  const einde = idx(/<h4>EINDE\./);
  const aant = idx(/<h3 class="lined">AANTEEKENINGEN/);
  const footer = idx(/id="pg-footer"/);
  for (const [k, v] of Object.entries({ vw, handel, tie, indexHr, deel1, einde, aant, footer })) if (v < 0) throw new Error('영역 경계를 찾지 못함: ' + k);
  return {
    voorwoord: html.slice(vw, handel),
    tie: html.slice(tie, indexHr),
    ethica: html.slice(deel1, einde),
    notes: html.slice(aant, footer),
  };
}

// ───────────────────────── 에티카 본문 해석 ─────────────────────────
// 반환: { parts, idMap(html id → {part, anchor}), ids(Set) }
function parseEthica(region) {
  const parts = [];
  const idMap = new Map();
  let part = null, sec = 'pref', secEmitted = false, el = null, blk = null, seenLemma = false;
  const counters = {};
  const usedAnchors = new Set();

  const newPart = (n) => {
    part = { n, items: [], ids: new Set(), footnotes: new Map() };
    parts.push(part);
    sec = 'pref'; secEmitted = false; el = null; blk = null; seenLemma = false;
    for (const k of Object.keys(counters)) delete counters[k];
  };
  const mapId = (htmlId, anchor) => { if (htmlId && !/^(aantag|aanteken|voetnoot)/.test(htmlId)) idMap.set(htmlId, { part: part.n, anchor }); };
  const emitHeading = () => {
    if (!secEmitted) { part.items.push({ type: 'h2', key: sec, text: SECTION_NAMES[sec] }); secEmitted = true; }
  };
  const setSection = (s, htmlId) => {
    if (sec !== s) { sec = s; secEmitted = part.items.some((i) => i.type === 'h2' && i.key === s); }
    el = null; blk = null;
    if (htmlId) mapId(htmlId, SECTION_NAMES[s].toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-'));
  };
  const newEl = (kind, num, text, htmlId, idOverride) => {
    emitHeading();
    const id = idOverride || `E${part.n}${kind}${num}`;
    if (part.ids.has(id)) warn(`P${part.n}: 중복 ID ${id}`);
    part.ids.add(id);
    if (!idOverride) {
      const last = counters[kind] || 0;
      if (num !== last + 1) warn(`${id}: 번호가 연속되지 않음 (이전 ${last})`);
      counters[kind] = num;
    }
    el = { type: 'el', id, kind, num, blocks: [], usedAnchors: new Set() };
    part.items.push(el);
    blk = { kind: 'stmt', num: null, paras: text ? [text] : [] };
    el.blocks.push(blk);
    mapId(htmlId, id.toLowerCase());
  };
  const blockAnchor = (b) => {
    const base = `${el.id.toLowerCase()}${BLOCK_SUFFIX[b.kind]}${b.num || ''}`;
    let a = base, i = 2;
    while (el.usedAnchors.has(a)) a = `${base}_${i++}`;
    el.usedAnchors.add(a);
    return a;
  };
  const addBlock = (kind, num, text, htmlId, raw) => {
    if (!el) { warn(`P${part.n}: 소속 요소 없는 ${kind} 블록: ${(raw || text || '').slice(0, 40)}`); if (text) addPlain(text); return; }
    blk = { kind, num, paras: text ? [text] : [] };
    blk.anchor = blockAnchor(blk);
    el.blocks.push(blk);
    mapId(htmlId, blk.anchor);
  };
  const addPara = (text) => {
    if (!text) return;
    if (blk) blk.paras.push(text);
    else addPlain(text);
  };
  const addPlain = (text) => {
    emitHeading();
    if (el && blk) { blk.paras.push(text); return; }
    part.items.push({ type: 'para', text });
  };

  const tokRe = /<div([^>]*)>|<\/div>|<hr id="(deel\d)">|<p([^>]*)>([\s\S]*?)<\/p>|<h([34])([^>]*)>([\s\S]*?)<\/h\5>/g;
  const stack = [];
  let m;
  const label = (raw, re) => { const mm = raw.match(re); return mm; };
  while ((m = tokRe.exec(region))) {
    if (m[0].startsWith('</div')) { stack.pop(); continue; }
    if (m[0].startsWith('<div')) {
      const cls = attrOf(m[1], 'class') || '';
      stack.push({ cls, id: attrOf(m[1], 'id'), started: false });
      continue;
    }
    if (m[2]) { newPart(+m[2].replace('deel', '')); continue; }
    if (!part) continue;
    if (m[5]) { // 제목
      const level = m[5];
      const hid = attrOf(m[6], 'id');
      const text = m[7].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      const up = text.toUpperCase().replace(/[.:]+$/, '');
      if (level === '3') continue;
      if (/^EINDE|^EINDE VAN/.test(up)) continue;
      if (up === 'VOORREDE') setSection('pref', hid);
      else if (up === 'DEFINITIES') setSection('defs', hid);
      else if (/^GRONDWAARHEDEN|^GRONDWAARHEID/.test(up)) setSection('axioms', hid);
      else if (up === 'STELLINGEN') setSection('props', hid);
      else if (/^VEREISCHTEN/.test(up)) {
        const had = part.items.some((i) => i.type === 'h2' && i.key === 'post');
        setSection('post', hid);
        void had;
      } else if (up === 'AANHANGSEL') setSection('app', hid);
      else if (up === 'DEFINITIES DER AANDOENINGEN') setSection('emdefs', hid);
      else if (up === 'ALGEMEENE DEFINITIE DER AANDOENINGEN') setSection('emgen', hid);
      else if (up === 'DEFINITIE') addBlock('defn', null, '', hid, text);
      else warn(`알 수 없는 제목: ${text}`);
      continue;
    }
    // 문단
    const pAttrs = m[3], raw = m[4].trim();
    const pid = attrOf(pAttrs, 'id');
    const top = stack[stack.length - 1];
    // 문단 안의 id 앵커(span/p id)는 현재 블록에 매핑
    for (const im of raw.matchAll(/<(?:span|a)\s+id="([^"]+)"[^>]*>/g)) if (!/^(aantag|aanteken|voetnoot)/.test(im[1])) mapId(im[1], blk ? (blk.anchor || el?.id.toLowerCase()) : el?.id.toLowerCase());
    if (pid && !/^(aantag|aanteken|voetnoot)/.test(pid)) mapId(pid, blk ? (blk.anchor || el?.id.toLowerCase()) : el?.id.toLowerCase());

    if (/class="voetitem"/.test(pAttrs)) { // 각주 본문 (div 안에 들어 있는 경우도 있음)
      const fm = raw.match(/^\[Voetnoot (\d+):\s*([\s\S]*?)\]?$/);
      if (fm) part.footnotes.set(fm[1], fm[2].replace(/\]\s*$/, '')); else warn('각주 형식 불명: ' + raw.slice(0, 40));
      continue;
    }
    if (!top) { // 최상위 문단
      let mm;
      // 원문에는 <div> 없이 <p> 하나로만 적힌 블록(증명, 따름정리, 주석 …)이 있다
      if ((mm = raw.match(/^<i>\s*Bewijs\.?\s*<\/i>\s*([\s\S]*)$/))) { addBlock('proof', null, mm[1], null, raw); stats.bare++; continue; }
      if ((mm = raw.match(/^<i>\s*Anders\.?\s*<\/i>\s*([\s\S]*)$/))) { addBlock('alt', null, mm[1], null, raw); stats.bare++; continue; }
      if ((mm = raw.match(/^<i>\s*Gevolg(?:\s+([IVXL]+))?:?\s*<\/i>\s*([\s\S]*)$/))) { addBlock('cor', mm[1] ? romanToInt(mm[1]) : null, mm[2], null, raw); stats.bare++; continue; }
      if ((mm = raw.match(/^<i>\s*Opmerking(?:\s+([IVXL]+))?:?\s*<\/i>\s*([\s\S]*)$/))) { addBlock('note', mm[1] ? romanToInt(mm[1]) : null, mm[2], null, raw); stats.bare++; continue; }
      if ((mm = raw.match(/^<i>\s*Toelichting[^<]*<\/i>\s*([\s\S]*)$/))) { addBlock('expl', null, mm[1], null, raw); stats.bare++; continue; }
      // 정리 진술 바로 뒤에 라벨 없이 이어지는 <p> 는 그 정리의 증명이다
      if (sec === 'props' && el && (el.kind === 'P' || el.kind === 'L') && el.blocks.length === 1 && blk && blk.kind === 'stmt' && blk.paras.length) {
        addBlock('proof', null, raw, null, raw); stats.bareProof.push(el.id); continue;
      }
      if (['defs', 'axioms', 'post', 'emdefs'].includes(sec) && (mm = raw.match(/^([IVXLC]+)\.\s+([\s\S]*)$/))) {
        const kind = { defs: 'D', axioms: 'A', post: 'Post', emdefs: 'Aff' }[sec];
        newEl(kind, romanToInt(mm[1]), mm[2], null);
        continue;
      }
      if (sec === 'emgen' && !el) { newEl('Gen', 1, raw, null, 'E3AffGen'); continue; }
      addPlain(raw);
      continue;
    }

    const first = !top.started;
    top.started = true;
    let mm;
    switch (top.cls) {
      case 'stelling':
        if (first) {
          mm = raw.match(/^<i>\s*Stelling\s+([IVXL]+)\.?\s*<\/i>\s*([\s\S]*)$/);
          if (!mm) { warn('Stelling 라벨 불명: ' + raw.slice(0, 40)); break; }
          if (sec !== 'props') {
            const had = part.items.some((i) => i.type === 'h2' && i.key === 'props');
            setSection('props');
            if (had) { part.items.push({ type: 'h2', key: 'props', text: 'Stellingen (vervolg)' }); secEmitted = true; }
          }
          let num = romanToInt(mm[1]);
          const expected = (counters.P || 0) + 1;
          if (num !== expected) { // 원문의 라벨 오타(예: 2부 36번이 'XXVI'로 인쇄됨)는 순서대로 보정
            stats.fixedLabels.push(`Deel ${part.n}: 'Stelling ${mm[1]}' → ${expected}`);
            num = expected;
          }
          newEl('P', num, mm[2], top.id);
        } else if (blk && blk.kind === 'stmt' && blk.paras.length) {
          // 정리 <div> 안에 라벨 없이 이어지는 둘째 문단은 증명이다 (예: 4부 23번)
          addBlock('proof', null, raw, null, raw); stats.bareProof.push(el.id + '(div 안)');
        } else addPara(raw);
        break;
      case 'lemma':
        if (first) {
          mm = raw.match(/^<i>\s*Hulpstelling \(Lemma\)\s+([IVXL]+)\.?\s*<\/i>\s*([\s\S]*)$/);
          if (!mm) { warn('Lemma 라벨 불명: ' + raw.slice(0, 40)); break; }
          seenLemma = true;
          newEl('L', romanToInt(mm[1]), mm[2], top.id);
        } else addPara(raw);
        break;
      case 'axioma':
        if (sec === 'props') {
          if (first) {
            mm = raw.match(/^<i>\s*Grondwaarheid \(Axioma\)\s+([IVXL]+)\.?\s*<\/i>\s*([\s\S]*)$/);
            if (!mm) { warn('물체론 공리 라벨 불명: ' + raw.slice(0, 40)); break; }
            newEl(seenLemma ? 'LA' : 'PA', romanToInt(mm[1]), mm[2], top.id);
          } else addPara(raw);
        } else if (first) {
          mm = raw.match(/^([IVXLC]+)\.\s+([\s\S]*)$/);
          if (mm) newEl('A', romanToInt(mm[1]), mm[2], top.id);
          else if (!counters.A) newEl('A', 1, raw, top.id); // 4부의 번호 없는 단일 공리
          else warn('공리 번호 불명: ' + raw.slice(0, 40));
        } else addPara(raw);
        break;
      case 'define':
        if (sec === 'props') { // 2부 물체론 중간의 번호 없는 정의
          if (blk && blk.kind === 'defn' && blk.paras.length === 0) blk.paras.push(raw);
          else addBlock('defn', null, raw, top.id, raw);
        } else if (first) {
          mm = raw.match(/^([IVXLC]+)\.\s+([\s\S]*)$/);
          if (sec === 'emgen') { newEl('Gen', 1, raw, top.id, 'E3AffGen'); }
          else if (mm) newEl(sec === 'emdefs' ? 'Aff' : 'D', romanToInt(mm[1]), mm[2], top.id);
          else warn('정의 번호 불명: ' + raw.slice(0, 40));
        } else addPara(raw);
        break;
      case 'postulaat':
        if (first) {
          mm = raw.match(/^([IVXLC]+)\.\s+([\s\S]*)$/);
          if (mm) newEl('Post', romanToInt(mm[1]), mm[2], top.id);
          else warn('요청 번호 불명: ' + raw.slice(0, 40));
        } else addPara(raw);
        break;
      case 'hoofd':
        if (first) {
          mm = raw.match(/^<i>\s*Hoofdstuk\s+([IVXLC]+)\.?\s*<\/i>\s*([\s\S]*)$/);
          if (!mm) { warn('Hoofdstuk 라벨 불명: ' + raw.slice(0, 40)); break; }
          if (sec !== 'app') setSection('app');
          newEl('App', romanToInt(mm[1]), mm[2], top.id);
        } else addPara(raw);
        break;
      case 'bewijs': case 'gewijs':
        if (first) {
          mm = raw.match(/^<i>\s*Bewijs\.?\s*<\/i>\s*([\s\S]*)$/);
          if (!mm) warn('Bewijs 라벨 불명: ' + raw.slice(0, 40));
          addBlock('proof', null, mm ? mm[1] : raw, top.id, raw);
        } else addPara(raw);
        break;
      case 'anders':
        if (first) {
          mm = raw.match(/^<i>\s*Anders\.?\s*<\/i>\s*([\s\S]*)$/);
          addBlock('alt', null, mm ? mm[1] : raw, top.id, raw);
        } else addPara(raw);
        break;
      case 'gevolg':
        if (first) {
          mm = raw.match(/^<i>\s*Gevolg(?:\s+([IVXL]+))?:?\s*<\/i>\s*([\s\S]*)$/);
          if (mm) addBlock('cor', mm[1] ? romanToInt(mm[1]) : null, mm[2], top.id, raw);
          else { warn('Gevolg 라벨 불명: ' + raw.slice(0, 40)); addBlock('cor', null, raw, top.id, raw); }
        } else addPara(raw);
        break;
      case 'opmerk':
        if (first) {
          mm = raw.match(/^<i>\s*Opmerking(?:\s+([IVXL]+))?:?\s*<\/i>\s*([\s\S]*)$/);
          if (mm) addBlock('note', mm[1] ? romanToInt(mm[1]) : null, mm[2], top.id, raw);
          else { warn('Opmerking 라벨 불명: ' + raw.slice(0, 40)); addBlock('note', null, raw, top.id, raw); }
        } else addPara(raw);
        break;
      case 'toelicht':
        if (first) {
          mm = raw.match(/^<i>\s*Toelichting[^<]*<\/i>\s*([\s\S]*)$/);
          addBlock('expl', null, mm ? mm[1] : raw, top.id, raw);
        } else addPara(raw);
        break;
      case 'clearoff': break;
      default: warn(`알 수 없는 div 클래스 '${top.cls}': ${raw.slice(0, 40)}`);
    }
  }
  const ids = new Set();
  for (const p of parts) for (const id of p.ids) ids.add(id);
  return { parts, idMap, ids };
}

// ───────────────────────── 링크 해석 ─────────────────────────
function makeResolver({ idMap, ids }, from) {
  const nlRel = from === 'nl' ? '' : '../nl/';
  const notesRel = from === 'notes' ? '' : '../notes/';
  return (id) => {
    stats.linksTotal++;
    const t = idMap.get(id);
    if (t && t.anchor) { stats.linksMapped++; return `${nlRel}part${t.part}.md#${t.anchor}`; }
    let m;
    if ((m = id.match(/^deel(\d)$/))) { stats.linksMapped++; return `${nlRel}part${m[1]}.md`; }
    if ((m = id.match(/^d(\d)v(?:_\d+)?$/))) { stats.linksFallback++; return `${nlRel}part${m[1]}.md#voorrede`; } // 서문 문단/문장 id → 서문 헤딩
    if (id === 'voorwoord') { stats.linksMapped++; return `${notesRel}nl-voorwoord.md`; }
    if (id === 'handel') { stats.linksMapped++; return `${notesRel}nl-inleiding-verbetering.md`; }
    if ((m = id.match(/^d(\d)([sdahpn])(\d+)/))) { // 접미사(g, o, b…)가 달린 id의 폴백: 항목 자체로 연결
      const kind = KIND_BY_LETTER[m[2]];
      const eid = `E${m[1]}${kind}${parseInt(m[3], 10)}`;
      if (ids.has(eid)) { stats.linksFallback++; return `${nlRel}part${m[1]}.md#${eid.toLowerCase()}`; }
    }
    stats.linksUnresolved.push(id);
    return null;
  };
}

// ───────────────────────── 렌더링 ─────────────────────────
function blockLabel(b) { return b.num ? `${BLOCK_LABEL[b.kind]} ${romanOf(b.num)}` : BLOCK_LABEL[b.kind]; }

function renderPart(part, parsed, markers) {
  const ctx = { resolve: makeResolver(parsed, 'nl'), notesRel: '../notes/nl-aanteekeningen.md', markers, fnUsed: new Set(), where: `part${part.n}.md` };
  const L = (t) => inline(t, ctx);
  const lines = [];
  lines.push(`# Deel ${ROMAN_PART[part.n]} — ${PART_TITLES[part.n]}`, '');
  lines.push('<!-- 자동 생성: tools/convert-nl.mjs · 원본: document/pg15497-h/pg15497-images.html (Nico van Suchtelen 역, Project Gutenberg #15497) · ( ) 안은 스피노자, [ ] 안은 번역자의 보충. [A1] 표시는 notes/nl-aanteekeningen.md 의 번역자 주 -->', '');
  for (const it of part.items) {
    if (it.type === 'h2') { lines.push(`## ${it.text}`, ''); continue; }
    if (it.type === 'para') { lines.push(L(it.text), ''); continue; }
    const el = it;
    const anchor = el.id.toLowerCase();
    lines.push(`### ${el.id}`, '');
    el.blocks.forEach((b, bi) => {
      const paras = b.paras.filter((p) => p && p.trim());
      if (bi === 0) {
        const lead = `<a id="${anchor}"></a>**${KIND_LABEL[el.kind]}${el.kind === 'Gen' ? '' : ' ' + romanOf(el.num)}.**`;
        if (!paras.length) lines.push(lead, '');
        paras.forEach((p, pi) => lines.push(pi === 0 ? `${lead} ${L(p)}` : L(p), ''));
      } else {
        const lead = `<a id="${b.anchor}"></a>**${blockLabel(b)}.**`;
        if (!paras.length) lines.push(lead, '');
        paras.forEach((p, pi) => lines.push(pi === 0 ? `${lead} ${L(p)}` : L(p), ''));
      }
    });
  }
  const fns = [...part.footnotes.keys()].sort((a, b) => a - b);
  for (const n of fns) if (!ctx.fnUsed.has(n)) warn(`P${part.n}: 각주 ${n} 본문 표식을 찾지 못함`);
  for (const n of ctx.fnUsed) if (!part.footnotes.has(n)) warn(`P${part.n}: 각주 ${n} 정의 없음`);
  if (fns.length) {
    lines.push('---', '');
    for (const n of fns) lines.push(`[^${n}]: ${L(part.footnotes.get(n))}`);
    lines.push('');
  }
  return lines.join('\n');
}

// ───────────────────────── 번역자 주 ─────────────────────────
function parseNotes(region) {
  const notes = [];
  const tokRe = /<p([^>]*)>([\s\S]*?)<\/p>/g;
  let m;
  while ((m = tokRe.exec(region))) {
    const attrs = m[1], raw = m[2].trim();
    const idm = attrs.match(/class="nootitem"[^>]*id="aanteken(\d+)"|id="aanteken(\d+)"[^>]*class="nootitem"/);
    if (idm) {
      const n = idm[1] || idm[2];
      const body = raw.replace(/^\[Aanteekening\s+\d+:\s*/, '').replace(/\]\s*$/, '');
      notes.push({ n: +n, paras: [body] });
    } else if (notes.length && !/class="/.test(attrs) && raw) {
      notes[notes.length - 1].paras.push(raw);
    }
  }
  return notes;
}

function renderNotes(notes, parsed, markers) {
  const ctx = { resolve: makeResolver(parsed, 'notes'), notesRel: '', markers: new Map(), fnUsed: new Set(), where: 'notes' };
  const out = ['# Aanteekeningen — 번역자 주 (Nico van Suchtelen)', ''];
  out.push('<!-- 자동 생성: tools/convert-nl.mjs. 직접 수정하지 마세요. -->', '');
  out.push('van Suchtelen의 번역자 주 82개입니다. 용어 선택의 이유와 다른 번역(Gorter, Meyer, Stern)과의 비교가 들어 있어 [용어집](glossary.md)을 정할 때 참고하기 좋습니다. 각 주의 끝 `↩`을 누르면 본문의 표시 위치로 돌아갑니다.', '');
  for (const n of notes) {
    out.push(`### A${n.n}`, '');
    n.paras.forEach((p, i) => {
      const body = inline(p, ctx);
      const back = i === 0 && markers.has(String(n.n)) ? '' : '';
      void back;
      out.push(i === 0 ? `<a id="a${n.n}"></a>${body}` : body, '');
    });
    const where = markers.get(String(n.n));
    if (where) out.push(`[↩ 본문](../nl/${where}#aantag${n.n})`, '');
  }
  return out.join('\n');
}

// ───────────────────────── 서문 · 지성개선론 서두 ─────────────────────────
function renderProse(region, title, parsed, comment) {
  const ctx = { resolve: makeResolver(parsed, 'notes'), notesRel: 'nl-aanteekeningen.md', markers: new Map(), fnUsed: new Set(), where: 'prose' };
  const lines = [`# ${title}`, '', comment, ''];
  const fns = new Map();
  const tokRe = /<p([^>]*)>([\s\S]*?)<\/p>|<h([234])([^>]*)>([\s\S]*?)<\/h\3>/g;
  let m;
  while ((m = tokRe.exec(region))) {
    if (m[3]) {
      const t = inline(m[5], ctx);
      if (!t || /^(VOORWOORD|VERHANDELING OVER DE VERBETERING DES VERSTANDS)$/i.test(t)) continue;
      lines.push(`${'#'.repeat(Math.min(6, +m[3] - 0))} ${t}`, '');
      continue;
    }
    const attrs = m[1], raw = m[2].trim();
    if (/class="voetitem"/.test(attrs)) {
      const fm = raw.match(/^\[Voetnoot (\d+):\s*([\s\S]*?)\]?$/);
      if (fm) fns.set(fm[1], fm[2].replace(/\]\s*$/, ''));
      continue;
    }
    const t = inline(raw, ctx);
    if (!t) continue;
    lines.push(/class="quote"/.test(attrs) ? `> ${t}` : t, '');
  }
  if (fns.size) {
    lines.push('---', '');
    for (const [n, t] of [...fns.entries()].sort((a, b) => a[0] - b[0])) lines.push(`[^${n}]: ${inline(t, ctx)}`);
    lines.push('');
  }
  return lines.join('\n');
}

// ───────────────────────── 실행 ─────────────────────────
function main() {
  const html = fs.readFileSync(SRC, 'utf8');
  const reg = regions(html);
  const parsed = parseEthica(reg.ethica);
  if (parsed.parts.length !== 5) warn(`부 개수 ${parsed.parts.length}`);

  fs.mkdirSync(path.join(ROOT, 'nl'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'notes'), { recursive: true });

  const markers = new Map(); // 주 번호 → 본문 파일 (첫 표시 위치로 되돌아가는 링크용)
  for (const p of parsed.parts) fs.writeFileSync(path.join(ROOT, 'nl', `part${p.n}.md`), renderPart(p, parsed, markers), 'utf8');

  const notes = parseNotes(reg.notes);
  fs.writeFileSync(path.join(ROOT, 'notes', 'nl-aanteekeningen.md'), renderNotes(notes, parsed, markers), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'notes', 'nl-voorwoord.md'),
    renderProse(reg.voorwoord, 'Voorwoord — 번역자 서문 (N. v. Suchtelen, 1915)', parsed,
      '<!-- 자동 생성: tools/convert-nl.mjs · 원본: document/pg15497-h/pg15497-images.html. 서문 속 초상화 2점은 변환하지 않았습니다(document/pg15497-h/images/). -->'), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'notes', 'nl-inleiding-verbetering.md'),
    renderProse(reg.tie, 'Verhandeling over de verbetering des verstands — Inleidende beschouwing (지성개선론 서두)', parsed,
      '<!-- 자동 생성: tools/convert-nl.mjs. 이 판본에는 에티카에 앞서 『지성개선론』의 서두 번역이 실려 있습니다. -->'), 'utf8');

  const enExists = fs.existsSync(path.join(ROOT, 'en', 'part1.md'));
  let al = { total: 0 };
  if (enExists) {
    al = alignment({
      ROOT, partNumbers: parsed.parts.map((p) => p.n), right: 'nl', rightName: '네덜란드어',
      intro: '영어판(Elwes)과 네덜란드어판(van Suchtelen)의 항목·하위 블록(증명 d, 따름정리 c, 주석 s, 설명 x)이 서로 있는지 비교한 결과입니다. **차이가 곧 오류는 아닙니다.** 번역자가 블록을 합치거나 나누는 방식이 다를 수 있어, 번역할 때 확인할 지점의 목록으로 쓰세요. 네덜란드어의 `Anders`(별증)는 비교에서 제외했습니다.',
    });
    fs.writeFileSync(path.join(ROOT, 'notes', 'alignment-nl-en.md'), al.text, 'utf8');
  }

  console.log('부별 항목 수');
  for (const p of parsed.parts) {
    const c = {}, b = {};
    for (const it of p.items) if (it.type === 'el') { c[it.kind] = (c[it.kind] || 0) + 1; for (const x of it.blocks.slice(1)) b[x.kind] = (b[x.kind] || 0) + 1; }
    console.log(`  Deel ${p.n}:`, JSON.stringify(c), '| 블록', JSON.stringify(b), '| 각주', p.footnotes.size);
    if ((c.P || 0) !== EXPECT[p.n]) warn(`Deel ${p.n}: 정리 수 ${c.P} (기대 ${EXPECT[p.n]})`);
  }
  console.log(`<div> 없이 <p>만으로 적힌 블록 ${stats.bare}개, 라벨 없는 증명 ${stats.bareProof.length}개 (${stats.bareProof.join(', ')})`);
  if (stats.fixedLabels.length) console.log('원문 라벨 오타 보정:', stats.fixedLabels.join('; '));
  console.log(`번역자 주: ${notes.length}개 (본문 표시와 연결된 것 ${markers.size}개)`);
  if (notes.length !== 82) warn(`번역자 주 개수 ${notes.length} (기대 82)`);
  console.log(`내부 링크 ${stats.linksTotal}개: id 매핑 ${stats.linksMapped}, 항목으로 폴백 ${stats.linksFallback}, 해결 못함 ${stats.linksUnresolved.length}`);
  if (stats.linksUnresolved.length) console.log('  해결 못한 id:', [...new Set(stats.linksUnresolved)].slice(0, 20).join(', '));
  if (enExists) console.log(`영어판과의 구조 차이: ${al.total}건 (notes/alignment-nl-en.md)`);
  console.log(`경고 ${warnings.length}건`);
  for (const w of warnings) console.log('  -', w);
}
main();
