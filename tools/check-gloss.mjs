// gloss/partN.md 검사: ID 존재·중복·빈 해설·길이·금지어·링크, 부별 커버리지. 의존성 없음.
// 사용: node tools/check-gloss.mjs [--list]   (--list: 해설 없는 블록 ID 출력)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX = 1200;
const BANNED = [/pleasure|pain\b/i, /\.\.\/en\//, /초안/, /감정/];
const list = process.argv.includes('--list');
const BLK = /^<a id="([^"]+)"><\/a>\*\*(.+?)\*\*\s*(.*)$/;

function blocks(file) {
  const out = [];
  let cur = null;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = BLK.exec(line);
    if (m) { cur = { id: m[1], text: m[3], line: 0 }; out.push(cur); continue; }
    if (/^#{1,3} /.test(line)) { cur = null; continue; }
    if (cur && line.trim()) cur.text += '\n' + line;
  }
  return out;
}

let errors = 0;
const err = (m) => { errors++; console.log('  ✗ ' + m); };
for (let n = 1; n <= 5; n++) {
  const gf = path.join(ROOT, 'gloss', `part${n}.md`);
  const kf = path.join(ROOT, 'ko', `part${n}.md`);
  const kb = blocks(kf);
  // ko 블록 중 증명류·정리류만 대상으로 보는 것이 아니라 전체를 대상으로 한다.
  const kids = new Set(kb.map((b) => b.id));
  // 구역 서문·부록(앵커 없는 도입 문단)은 secN-intro 키로 해설을 단다. ko의 구역 중 intro가 있는 것만 허용.
  const kolines = fs.readFileSync(kf, 'utf8').split(/\r?\n/);
  let si = 0, cur = false;
  for (const line of kolines) {
    if (/^## /.test(line)) { si++; cur = true; continue; }
    if (cur && /^### /.test(line)) cur = false;
    if (cur && line.trim() && !/^<!--/.test(line)) { kids.add(`sec${si}-intro`); cur = false; }
  }
  if (!fs.existsSync(gf)) { console.log(`부 ${n}: 해설 없음 (0/${kb.length})`); continue; }
  const gb = blocks(gf);
  const seen = new Set();
  for (const b of gb) {
    if (!kids.has(b.id)) err(`부 ${n} ${b.id}: ko에 없는 ID`);
    if (seen.has(b.id)) err(`부 ${n} ${b.id}: 중복`);
    seen.add(b.id);
    const t = b.text.trim();
    if (!t) err(`부 ${n} ${b.id}: 빈 해설`);
    const lim = /^sec\d+-intro$/.test(b.id) ? 4000 : MAX;
    if (t.length > lim) err(`부 ${n} ${b.id}: ${t.length}자 (> ${lim})`);
    for (const re of BANNED) if (re.test(t)) err(`부 ${n} ${b.id}: 금지 표현 ${re}`);
    for (const m of t.matchAll(/\]\(([^)]+)\)/g)) {
      const mm = /^part(\d)\.md#(\w+)$/.exec(m[1]);
      if (!mm) { err(`부 ${n} ${b.id}: 링크 형식 ${m[1]}`); continue; }
      const tb = blocks(path.join(ROOT, 'ko', `part${mm[1]}.md`));
      if (!tb.some((x) => x.id === mm[2])) err(`부 ${n} ${b.id}: 없는 대상 ${m[1]}`);
    }
  }
  const have = kb.filter((b) => seen.has(b.id)).length;
  console.log(`부 ${n}: 해설 ${have}/${kb.length}`);
  if (list) console.log('  없음: ' + kb.filter((b) => !seen.has(b.id)).map((b) => b.id).join(' '));
}
console.log(errors ? `오류 ${errors}건` : '오류 0건');
process.exit(errors ? 1 : 0);
