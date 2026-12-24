// ko/part1~5.md 의 인용 링크로 notes/dependency-map.md(정리 의존 관계 지도)를 생성한다.
// 사용: node tools/build-dependency-map.mjs
// HTML 뷰어의 "의존 관계"(build-html.mjs collectDeps)와 같은 기준: 번역문 안의 `](partN.md#id)`·`](#id)` 링크.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PARTS = [1, 2, 3, 4, 5];

// 항목(### 단위) 읽기: 헤드 ID, 블록(ID → 본문 줄들)
function readItems(n) {
  const text = fs.readFileSync(path.join(ROOT, 'ko', `part${n}.md`), 'utf8').replace(/\r\n/g, '\n');
  const items = [];
  let cur = null, blk = null;
  for (const line of text.split('\n')) {
    if (/^### /.test(line)) {
      cur = { part: n, head: null, blocks: [] };
      items.push(cur); blk = null; continue;
    }
    if (/^## /.test(line) || /^# /.test(line)) { cur = null; blk = null; continue; }
    if (!cur) continue;
    const m = line.match(/^<a id="([^"]+)"><\/a>/);
    if (m) {
      blk = { id: m[1], text: '' };
      cur.blocks.push(blk);
      if (!cur.head) cur.head = m[1];
    }
    if (blk) blk.text += line + '\n';
  }
  return items.filter((i) => i.head);
}

const all = PARTS.flatMap(readItems);
const itemOf = new Map(); // "부|블록ID" → 항목
for (const it of all) for (const b of it.blocks) itemOf.set(`${it.part}|${b.id}`, it);
const key = (it) => `${it.part}|${it.head}`;
const order = new Map(all.map((it, i) => [key(it), i]));

// 인용 모으기
const proofCites = new Map(), otherCites = new Map(), citedBy = new Map();
const add = (map, k, v) => { if (!map.has(k)) map.set(k, new Set()); map.get(k).add(v); };
for (const it of all) {
  for (const b of it.blocks) {
    const rest = b.id.slice(it.head.length);
    const isProof = /^[da](_\d+)?$/.test(rest);
    for (const m of b.text.matchAll(/\]\((?:part(\d)\.md)?#([^)\s]+)\)/g)) {
      const tn = m[1] ? +m[1] : it.part;
      const id = m[1] ? decodeURIComponent(m[2]) : m[2];
      const to = itemOf.get(`${tn}|${id}`);
      if (!to || to === it) continue;
      add(isProof ? proofCites : otherCites, key(it), key(to));
      add(citedBy, key(to), key(it));
    }
  }
}

const name = (k) => k.split('|')[1].toUpperCase();
const link = (k) => { const [p, id] = k.split('|'); return `[${id.toUpperCase()}](../ko/part${p}.md#${id})`; };
const list = (set, exclude) => {
  const arr = [...(set ?? [])].filter((k) => !exclude?.has(k)).sort((a, b) => order.get(a) - order.get(b));
  return arr.length ? arr.map(link).join(', ') : '—';
};

const out = [];
out.push('# 정리 의존 관계 지도', '');
out.push('<!-- 자동 생성: tools/build-dependency-map.mjs. 직접 수정하지 마세요. -->', '');
out.push('한국어 번역(`ko/`)의 증명·따름정리·주석 안에 달린 인용 링크(예: `[정리 7](#e3p7)`)를 읽어 만든 표입니다. HTML 뷰어에서 각 항목 아래의 "의존 관계"에 나오는 것과 같은 자료입니다. 번역문에 링크가 없는 암묵적 근거는 빠질 수 있으니, 중요한 논증은 증명 본문으로 확인하세요.', '');
out.push('- **증명 인용**: 증명(및 다른 증명) 안에서 인용된 정의·공리·정리. 논증의 직접적 근거입니다.');
out.push('- **기타 인용**: 정리 진술, 따름정리, 주석 등 증명 밖에서 인용된 것(증명 인용과 겹치는 것은 뺍니다).');
out.push('- **피인용**: 이 항목을 인용하는 다른 항목의 수');
out.push('- 한 항목 안의 증명·따름정리·주석은 하나로 묶어 셉니다(항목 자신에 대한 인용은 제외).', '');

const ranked = all.map((it) => [it, citedBy.get(key(it))?.size ?? 0]).filter(([, c]) => c > 0)
  .sort((a, b) => b[1] - a[1] || order.get(key(a[0])) - order.get(key(b[0]))).slice(0, 25);
out.push('## 가장 많이 인용되는 항목 (상위 25)', '');
out.push('| 순위 | 항목 | 피인용 수 |', '|---:|---|---:|');
ranked.forEach(([it, c], i) => out.push(`| ${i + 1} | ${link(key(it))} | ${c} |`));
out.push('');

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
for (const n of PARTS) {
  out.push(`## ${ROMAN[n]}부`, '');
  out.push('| 항목 | 증명 인용 | 기타 인용 | 피인용 |', '|---|---|---|---:|');
  for (const it of all.filter((x) => x.part === n)) {
    const k = key(it);
    const p = proofCites.get(k);
    out.push(`| ${link(k)} | ${list(p)} | ${list(otherCites.get(k), p)} | ${citedBy.get(k)?.size ?? 0} |`);
  }
  out.push('');
}

fs.writeFileSync(path.join(ROOT, 'notes', 'dependency-map.md'), out.join('\n'), 'utf8');
console.log(`항목 ${all.length}개, 인용 관계 ${[...citedBy.values()].reduce((s, v) => s + v.size, 0)}건 → notes/dependency-map.md`);
