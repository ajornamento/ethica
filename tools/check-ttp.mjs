// 신학정치론 변환·번역 검사 (의존성 없음)
//  - 영어: 장마다 문장 번호 (1)(2)… 가 빠짐없이 이어지는지(1.) 같은 항목 표시는 제외
//  - 영어·라틴어·한국어: 앵커(ttpNpM, ttpnN) 중복·누락, 미주 링크 대상 존재
//  - 한국어: TODO 남은 개수, ko의 [EN]/[LA] 링크 대상 존재
// 사용법: node tools/check-ttp.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pad = (n) => String(n).padStart(2, '0');
let errors = 0, warns = 0;
const err = (m) => { errors++; console.log('오류: ' + m); };
const warn = (m) => { warns++; console.log('경고: ' + m); };
const read = (lang, n) => { const f = path.join(ROOT, 'ttp', lang, `ch${pad(n)}.md`); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; };
const anchors = (s) => [...s.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1]);

let todo = 0, done = 0;
for (let n = 0; n <= 20; n++) {
  const docs = { en: read('en', n), la: read('la', n), ko: read('ko', n) };
  if (!docs.en) { err(`ttp/en/ch${pad(n)}.md 없음`); continue; }
  const ids = {};
  for (const [lang, s] of Object.entries(docs)) {
    if (!s) { if (lang !== 'ko') warn(`ttp/${lang}/ch${pad(n)}.md 없음`); continue; }
    const a = anchors(s);
    const dup = a.filter((x, i) => a.indexOf(x) !== i);
    if (dup.length) err(`${lang}/ch${pad(n)}: 중복 앵커 ${[...new Set(dup)].join(', ')}`);
    ids[lang] = new Set(a);
    for (const m of s.matchAll(/\]\(#(ttp[^)]+)\)/g)) if (!ids[lang].has(m[1])) err(`${lang}/ch${pad(n)}: 깨진 내부 링크 #${m[1]}`);
  }
  // 영어 문장 번호 연속성
  const body = docs.en.split('\n## ')[0];
  const nums = [...body.matchAll(/(?<![\w.])\((?:\d+:)?(\d+)\)(?!\.)/g)].map((m) => +m[1]);
  // Elwes 판 원문에 번호 빠짐·오타가 있어(예: 1장 (79), 9장 (891)) 오류로 치지 않고 참고로만 출력한다
  const have = new Set(nums);
  const top = Math.max(0, ...nums.filter((x) => x < 400));
  const gaps = [];
  for (let i = 1; i <= top; i++) if (!have.has(i)) gaps.push(i);
  if (gaps.length) console.log(`참고: en/ch${pad(n)} 문장 번호 빠짐 ${gaps.join(', ')} (원문 그대로)`);
  // 장 사이 대응
  if (ids.la) {
    const ne = [...ids.en].filter((x) => /^ttpn\d+$/.test(x)), nl = [...ids.la].filter((x) => /^ttpn\d+$/.test(x));
    if (ne.length !== nl.length) console.log(`참고: ch${pad(n)} 주 수 영어 ${ne.length} / 라틴어 ${nl.length} (번호 체계가 다름)`);
  }
  if (docs.ko) {
    const t = (docs.ko.match(/<a id="ttp\d+p\d+"><\/a><!-- TODO -->/g) || []).length;
    todo += t; done += [...ids.ko].filter((x) => /^ttp\d+p\d+$/.test(x)).length - t;
    // 번역은 영어판 단락 구분(ttpNpM)을 따르고, 저자 주(ttpnK)는 라틴어판 번호를 따른다(영어 Elwes 판은 번호가 다름)
    const paraIds = (s) => new Set([...s].filter((x) => /^ttp\d+p\d+$/.test(x)));
    const noteIds = (s) => new Set([...s].filter((x) => /^ttpn\d+$/.test(x)));
    const nb = noteIds(ids.la || ids.en);
    for (const id of paraIds(ids.en)) if (!ids.ko.has(id)) err(`ko/ch${pad(n)}: 앵커 ${id} 없음`);
    for (const id of paraIds(ids.ko)) if (!ids.en.has(id)) err(`ko/ch${pad(n)}: 원문에 없는 앵커 ${id}`);
    for (const id of nb) if (!ids.ko.has(id)) err(`ko/ch${pad(n)}: 주 앵커 ${id} 없음`);
    for (const id of noteIds(ids.ko)) if (!nb.has(id)) err(`ko/ch${pad(n)}: 원문에 없는 주 앵커 ${id}`);
    for (const m of docs.ko.matchAll(/\]\(\.\.\/(en|la)\/(ch\d+\.md)#([^)]+)\)/g)) {
      const t2 = path.join(ROOT, 'ttp', m[1], m[2]);
      if (!fs.existsSync(t2)) { err(`ko/ch${pad(n)}: 링크 대상 파일 없음 ${m[1]}/${m[2]}`); continue; }
      if (!anchors(fs.readFileSync(t2, 'utf8')).includes(m[3])) err(`ko/ch${pad(n)}: 링크 대상 앵커 없음 ${m[1]}/${m[2]}#${m[3]}`);
    }
  }
}
console.log(`번역 진행: 단락 ${done}개 완료, ${todo}개 남음`);
console.log(`오류 ${errors}개, 경고 ${warns}개`);
if (errors) process.exitCode = 1;
