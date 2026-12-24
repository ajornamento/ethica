// 지성개선론 변환·번역 검사 (의존성 없음)
//  - en·la·ko: 앵커(tdieN, tdienK) 중복·누락, 내부 링크 대상, 절 1~110 연속
//  - ko: TODO 남은 개수, 절·주 앵커가 la와 일치, [EN]/[LA] 링크 대상 존재
// 사용법: node tools/check-tdie.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let errors = 0, warns = 0;
const err = (m) => { errors++; console.log('오류: ' + m); };
const warn = (m) => { warns++; console.log('경고: ' + m); };
const read = (lang) => { const f = path.join(ROOT, 'tdie', lang, 'tdie.md'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; };
const anchors = (s) => [...s.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1]);

const docs = { en: read('en'), la: read('la'), ko: read('ko') };
const ids = {};
for (const [lang, s] of Object.entries(docs)) {
  if (!s) { if (lang === 'ko') warn('tdie/ko/tdie.md 없음'); else err(`tdie/${lang}/tdie.md 없음`); continue; }
  const a = anchors(s);
  const dup = a.filter((x, i) => a.indexOf(x) !== i);
  if (dup.length) err(`${lang}: 중복 앵커 ${[...new Set(dup)].join(', ')}`);
  ids[lang] = new Set(a);
  for (let n = 1; n <= 110; n++) if (!ids[lang].has(`tdie${n}`)) err(`${lang}: 절 §${n} 앵커 없음`);
  for (const m of s.matchAll(/\]\(#(tdie[^)]+)\)/g)) if (!ids[lang].has(m[1])) err(`${lang}: 깨진 내부 링크 #${m[1]}`);
}
const noteIds = (set) => new Set([...set].filter((x) => /^tdien\d+$/.test(x)));
if (ids.la && ids.en) {
  const nl = noteIds(ids.la), ne = noteIds(ids.en);
  for (const x of nl) if (!ne.has(x)) err(`en: 주 앵커 ${x} 없음`);
  for (const x of ne) if (!nl.has(x)) err(`la: 주 앵커 ${x} 없음`);
  if (nl.size !== 31) warn(`la 주 ${nl.size}개 (31개여야 함)`);
}
if (docs.ko && ids.la) {
  const todo = (docs.ko.match(/<!-- TODO -->/g) || []).length;
  const secTodo = (docs.ko.match(/<a id="tdie\d+"><\/a><!-- TODO -->/g) || []).length;
  for (const x of ids.la) if (!ids.ko.has(x)) err(`ko: 앵커 ${x} 없음`);
  for (const x of ids.ko) if (!ids.la.has(x)) err(`ko: 원문에 없는 앵커 ${x}`);
  for (const m of docs.ko.matchAll(/\]\(\.\.\/(en|la)\/tdie\.md#([^)]+)\)/g)) if (!ids[m[1]].has(m[2])) err(`ko: 링크 대상 앵커 없음 ${m[1]}#${m[2]}`);
  console.log(`번역 진행: 절 ${110 - secTodo}/110 완료, TODO ${todo}개 남음`);
}
console.log(`오류 ${errors}개, 경고 ${warns}개`);
if (errors) process.exitCode = 1;
