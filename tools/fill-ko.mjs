// 번역 청크 파일을 ko/partN.md 의 <!-- TODO --> 자리에 채워 넣는다.
// 사용법: node tools/fill-ko.mjs <부 번호> <청크파일>
// 청크 형식: "@@앵커" 한 줄 다음에 그 블록의 번역문(여러 문단 가능). 앵커는 ko/partN.md 의 <a id="..."> 값.
//   - 이미 번역이 들어 있는 블록(TODO가 없는 블록)은 건드리지 않고 경고만 낸다 (덮어쓰려면 FORCE=1).
//   - 각주 정의는 "@@fn:번호" 로 쓰면 파일 끝에 [^번호]: 내용 으로 추가한다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [partNo, chunkFile] = process.argv.slice(2);
if (!partNo || !chunkFile) { console.error('사용법: node tools/fill-ko.mjs <부> <청크파일>'); process.exit(1); }
const koPath = path.join(ROOT, 'ko', `part${partNo}.md`);
let ko = fs.readFileSync(koPath, 'utf8').replace(/\r\n/g, '\n');
const chunk = fs.readFileSync(chunkFile, 'utf8').replace(/\r\n/g, '\n');

const entries = [];
let cur = null;
for (const line of chunk.split('\n')) {
  const m = line.match(/^@@(\S+)\s*$/);
  if (m) { cur = { id: m[1], lines: [] }; entries.push(cur); } else if (cur) cur.lines.push(line);
}
let filled = 0, skipped = 0; const missing = [];
for (const e of entries) {
  const text = e.lines.join('\n').trim();
  if (!text) continue;
  if (e.id.startsWith('fn:')) {
    const def = `[^${e.id.slice(3)}]:`;
    if (ko.includes(`\n${def}`)) { if (process.env.FORCE !== '1') { skipped++; continue; } ko = ko.replace(new RegExp(`\\n\\[\\^${e.id.slice(3)}\\]:[^\\n]*`), ''); }
    ko = ko.replace(/\n*$/, '\n') + `\n${def} ${text}\n`;
    filled++; continue;
  }
  const re = new RegExp(`(<a id="${e.id}"></a>\\*\\*[^*\\n]+\\*\\*) ([^\\n]*)`);
  const m = ko.match(re);
  if (!m) { missing.push(e.id); continue; }
  if (!m[2].includes('<!-- TODO -->') && process.env.FORCE !== '1') { skipped++; console.log(`건너뜀(이미 번역됨): ${e.id}`); continue; }
  ko = ko.replace(re, (_, label) => `${label} ${text}`);
  filled++;
}
fs.writeFileSync(koPath, ko, 'utf8');
const left = (ko.match(/<!-- TODO -->/g) || []).length;
console.log(`채움 ${filled}, 건너뜀 ${skipped}, 앵커 없음 ${missing.length}${missing.length ? ' → ' + missing.join(', ') : ''}; 남은 TODO ${left}`);
