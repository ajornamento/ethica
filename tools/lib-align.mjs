// 판본 간 구조 대조 공용 모듈: en/ 과 다른 판본(la/, nl/)의 항목 ID·하위 블록 앵커를 비교한다.
import fs from 'node:fs';
import path from 'node:path';

const ROMAN_PART = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V' };

function mdIndex(file) {
  if (!fs.existsSync(file)) return null;
  const t = fs.readFileSync(file, 'utf8');
  const ids = new Set([...t.matchAll(/^### (E\w+)$/gm)].map((m) => m[1]));
  const anchors = new Set([...t.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1]));
  return { ids, anchors };
}

// 비교 대상 앵커: 항목(e1p11, e3aff1 …)과 증명 d / 따름정리 c / 주석 s / 설명 x. 별증(a)·정의 블록(f)·중복 접미(_2)는 제외.
const COMPARED = /^e\d(?:d|a|post|p|pa|l|la|aff|app)\d+(?:|[dcsx]\d*)$|^e3affgen[dcsx]?\d*$/;

/**
 * @param {{ROOT:string, partNumbers:number[], right:string, rightName:string, intro:string}} o
 *   left 는 항상 en/ 이다. right 는 'la' | 'nl'.
 */
export function alignment({ ROOT, partNumbers, right, rightName, intro }) {
  const out = [`# ${rightName} ↔ 영어 구조 대조`, '', '<!-- 자동 생성: tools/convert-' + right + '.mjs. 직접 수정하지 마세요. -->', '', intro, ''];
  let total = 0;
  const sections = [];
  const f = (a) => (a.length ? a.map((x) => '`' + x + '`').join(', ') : '—');
  for (const n of partNumbers) {
    const en = mdIndex(path.join(ROOT, 'en', `part${n}.md`));
    const ot = mdIndex(path.join(ROOT, right, `part${n}.md`));
    if (!en || !ot) continue;
    const onlyEnIds = [...en.ids].filter((x) => !ot.ids.has(x));
    const onlyOtIds = [...ot.ids].filter((x) => !en.ids.has(x));
    const rel = (a) => [...a].filter((x) => COMPARED.test(x));
    const enA = new Set(rel(en.anchors)), otA = new Set(rel(ot.anchors));
    const onlyEn = [...enA].filter((x) => !otA.has(x)), onlyOt = [...otA].filter((x) => !enA.has(x));
    total += onlyEnIds.length + onlyOtIds.length + onlyEn.length + onlyOt.length;
    sections.push(
      `## Part ${ROMAN_PART[n]}`, '',
      `- 항목 ID: 영어 ${en.ids.size}개, ${rightName} ${ot.ids.size}개`,
      `- 영어에만 있는 항목: ${f(onlyEnIds)}`,
      `- ${rightName}에만 있는 항목: ${f(onlyOtIds)}`,
      `- 영어에만 있는 블록(앵커): ${f(onlyEn)}`,
      `- ${rightName}에만 있는 블록(앵커): ${f(onlyOt)}`, '',
    );
  }
  out.push(`차이 합계: ${total}건`, '', ...sections);
  return { text: out.join('\n'), total };
}
