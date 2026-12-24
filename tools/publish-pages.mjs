// html/ 폴더만 골라 원격의 gh-pages 브랜치로 올린다 (GitHub Pages가 이 브랜치의 루트를 서비스한다).
// 사용: node tools/publish-pages.mjs     (먼저 node tools/build-html.mjs 로 html/ 을 새로 만들고 커밋해 둘 것)
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd) => execSync(cmd, { cwd: ROOT, stdio: 'pipe', encoding: 'utf8' }).trim();

if (run('git status --porcelain html')) {
  console.error('html/ 에 커밋하지 않은 변경이 있습니다. 먼저 커밋하세요.');
  process.exit(1);
}
run('git branch -D gh-pages-tmp || echo none');
run('git subtree split --prefix html -b gh-pages-tmp');
console.log(run('git push --force origin gh-pages-tmp:gh-pages 2>&1'));
run('git branch -D gh-pages-tmp');
console.log('gh-pages 갱신 완료. 반영까지 1~2분 걸릴 수 있습니다.');
