// md 내부 링크 검사: 모든 [..](파일.md#앵커)가 실제 앵커(<a id> 또는 헤딩 슬러그)를 가리키는지 확인
// 사용법: node tools/check-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [];
for (const d of ['en', 'la', 'nl', 'ko', 'notes', 'ttp/en', 'ttp/la', 'ttp/ko', 'tdie/en', 'tdie/la', 'tdie/ko']) {
  if (!fs.existsSync(path.join(ROOT, d))) continue;
  for (const f of fs.readdirSync(path.join(ROOT, d))) if (f.endsWith('.md')) files.push(path.join(d, f));
}
files.push('README.md');

const slug = (h) => h.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
const anchors = new Map();
for (const f of files) {
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const s = new Set();
  for (const m of t.matchAll(/<a id="([^"]+)"><\/a>/g)) s.add(m[1]);
  for (const m of t.matchAll(/^#{1,6}\s+(.+)$/gm)) s.add(slug(m[1]));
  anchors.set(path.normalize(f), s);
}

let bad = 0, total = 0;
for (const f of files) {
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/`[^`\n]*`/g, ''); // 인라인 코드는 제외
  for (const m of t.matchAll(/\]\(([^)#\s]+\.md)#([^)\s]+)\)/g)) {
    total++;
    const target = path.normalize(path.join(path.dirname(f), m[1]));
    const set = anchors.get(target);
    if (!set || !set.has(m[2])) {
      bad++;
      if (bad <= 40) console.log('깨진 링크 ' + f + ': ' + m[1] + '#' + m[2]);
    }
  }
}
console.log('링크 ' + total + '개 검사, 깨진 링크 ' + bad + '개');
process.exit(bad ? 1 : 0);
