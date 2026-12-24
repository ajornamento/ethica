// logic/partN.md(논증 구조 층) 검사. 의존성 없음.
// - 블록 ID가 ko에 있는지, 중복·빈 블록, 단계 번호가 1부터 연속인지
// - (n,m) 단계 참조가 앞 단계를 가리키는지
// - 근거 링크의 대상이 ko에 있는지
// - ko 해당 블록이 인용한 링크가 층에 모두 있는지(누락은 오류, 추가는 참고로만 알림)
// 사용: node tools/check-logic.mjs [--list]   (--list: 층이 없는 증명·따름정리 ID 출력)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const list = process.argv.includes('--list');
const BLK = /^<a id="([^"]+)"><\/a>\*\*(.+?)\*\*\s*(.*)$/;
const LG_HEAD = /^<a id="([^"]+)"><\/a>\*\*논증\.\*\*\s*$/;
const LINK = /\]\((?:part(\d)\.md)?#([^)\s]+)\)/g;
const LG_EV = /((?:\s*(?:\[[^\]]+\]\([^)\s]+\)|\(\d+(?:\s*,\s*\d+)*\)))+)\s*$/;

let errors = 0, infos = 0;
const err = (m) => { errors++; console.log('  ✗ ' + m); };
const info = (m) => { infos++; console.log('  · ' + m); };

function koBlocks(file) {
  const out = new Map();
  let cur = null;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = BLK.exec(line);
    if (m) { cur = { id: m[1], text: m[3] }; out.set(m[1], cur); continue; }
    if (/^#{1,3} /.test(line)) { cur = null; continue; }
    if (cur && line.trim()) cur.text += '\n' + line;
  }
  return out;
}
const linksOf = (text, part) => new Set([...text.matchAll(LINK)].map((m) => `${m[1] ?? part}|${decodeURIComponent(m[2])}`));

function logicBlocks(file) {
  const out = [];
  let cur = null, m;
  for (const raw of fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
    if ((m = LG_HEAD.exec(raw))) { cur = { id: m[1], steps: [] }; out.push(cur); continue; }
    if (/^#{1,3} /.test(raw)) { cur = null; continue; }
    if (!cur || !raw.trim() || /^<!--/.test(raw.trim()) || /^-->/.test(raw.trim())) continue;
    cur.steps.push(raw.trim());
  }
  return out;
}

const koCache = new Map();
const getKo = (n) => { if (!koCache.has(n)) koCache.set(n, koBlocks(path.join(ROOT, 'ko', `part${n}.md`))); return koCache.get(n); };

for (let n = 1; n <= 5; n++) {
  const lf = path.join(ROOT, 'logic', `part${n}.md`);
  const ko = getKo(n);
  const proofIds = [...ko.keys()].filter((k) => /^e\dp\d+(d|c|s)\d*(_\d)?$/.test(k));
  if (!fs.existsSync(lf)) { console.log(`부 ${n}: 논증 없음 (0/${proofIds.length})`); continue; }
  const blocks = logicBlocks(lf);
  const seen = new Set();
  for (const b of blocks) {
    const tag = `부 ${n} ${b.id}`;
    if (!ko.has(b.id)) { err(`${tag}: ko에 없는 ID`); continue; }
    if (seen.has(b.id)) err(`${tag}: 중복`);
    seen.add(b.id);
    if (!b.steps.length) { err(`${tag}: 빈 논증`); continue; }
    let last = 0;
    const logicLinks = new Set();
    for (const s of b.steps) {
      const em = LG_EV.exec(s);
      const main = em ? s.slice(0, em.index) : s;
      const ev = em ? em[1] : '';
      const nm = /^(\d+)\.\s/.exec(main);
      if (nm) { if (+nm[1] !== last + 1) err(`${tag}: 단계 번호 ${nm[1]} (다음은 ${last + 1}이어야 함)`); last = +nm[1]; }
      for (const r of ev.matchAll(/\((\d+(?:\s*,\s*\d+)*)\)/g)) {
        for (const x of r[1].split(',').map((v) => +v.trim())) {
          const limit = nm ? last - 1 : last; // 번호 있는 줄은 그보다 앞 단계만, ∴ 줄은 마지막 번호 단계까지
          if (x < 1 || x > limit) err(`${tag}: 단계 참조 ${x} (현재 줄 앞의 단계는 1~${limit})`);
        }
      }
      for (const m of ev.matchAll(LINK)) {
        const pn = m[1] ?? String(n), id = decodeURIComponent(m[2]);
        if (id !== '부록' && !getKo(pn).has(id)) err(`${tag}: 없는 대상 ${m[0]}`);
        logicLinks.add(`${pn}|${id}`);
      }
      // 본문 안에 쓴 링크도 근거로 센다
      for (const m of main.matchAll(LINK)) logicLinks.add(`${m[1] ?? n}|${decodeURIComponent(m[2])}`);
    }
    const koLinks = linksOf(ko.get(b.id).text, String(n));
    const missing = [...koLinks].filter((k) => !logicLinks.has(k));
    const extra = [...logicLinks].filter((k) => !koLinks.has(k));
    if (missing.length) err(`${tag}: ko 증명이 인용했는데 논증에 없는 근거 ${missing.join(', ')}`);
    if (extra.length) info(`${tag}: ko에 링크가 없는 근거 ${extra.join(', ')} (앞의 정리 등이면 정상)`);
  }
  console.log(`부 ${n}: 논증 ${seen.size}/${proofIds.length}`);
  if (list) console.log('  없음: ' + proofIds.filter((k) => !seen.has(k)).join(' '));
}
console.log(errors ? `오류 ${errors}건` : '오류 0건' + (infos ? ` (참고 ${infos}건)` : ''));
process.exit(errors ? 1 : 0);
