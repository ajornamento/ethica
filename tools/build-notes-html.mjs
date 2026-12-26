// notes/*.md → html/notes/*.html (build-html.mjs 가 불러 쓴다). 작은 md 변환기: 제목·표·목록·체크박스·인용·문단·인라인.
import fs from 'node:fs';
import path from 'node:path';

const GROUPS = [
  ['용어', [['glossary', '용어집'], ['terms-to-confirm', '번역어 확정 목록']]],
  ['읽기', [['reading-guide', '읽기 순서 가이드'], ['glossary-quick', '핵심어 12가지'], ['diagrams', '개념 도식·표'], ['notation', '논증 표기법'], ['part1-summary', '1부 요약'], ['part2-summary', '2부 요약'], ['part3-summary', '3부 요약'], ['part4-summary', '4부 요약'], ['part5-summary', '5부 요약'], ['../affect-slides.html', '스피노자의 감정 기하학 (슬라이드 14장)'], ['qa', '질문과 답'], ['logic-review', '스피노자 정의와 공리의 논리 검토']]],
  ['자가 점검', [['quiz-part1', '1부 문제'], ['quiz-part2', '2부 문제'], ['quiz-part3', '3부 문제'], ['quiz-part4', '4부 문제'], ['quiz-part5', '5부 문제']]],
  ['번역 검토 노트', [['review-part1', '1부 검토 노트'], ['review-part2', '2부 검토 노트'], ['review-part3', '3부 검토 노트'], ['review-part4', '4부 검토 노트'], ['review-part5', '5부 검토 노트'], ['review-all', '1~5부 전체 검토'], ['review-log', '번역 재검토 기록']]],
  ['라틴어', [['latin-grammar', '라틴어 독해 1: 기능어와 구문'], ['latin-vocab', '라틴어 독해 2: 빈출 어휘']]],
  ['신학정치론', [['ttp-guide', '신학정치론으로 읽는 에티카'], ['ttp-ethica-map', '신학정치론 ↔ 에티카 대응표'], ['ttp-terms', '신학정치론 번역어 노트'], ['ttp-alignment', '영어·라틴어 단락 대조']]],
  ['지성개선론', [['tdie-ethica-map', '지성개선론 ↔ 에티카 대응표'], ['tdie-terms', '지성개선론 번역어 노트']]],
  ['참고', [['dependency-map', '정리 의존 관계 지도']]],
];

export function buildNotes({ ROOT, OUT, shell, esc, idsByPart, secByTitle, enSec, log, ttpIds, tdieMap }) {
  const dir = path.join(OUT, 'notes');
  fs.mkdirSync(dir, { recursive: true });
  const names = new Set(GROUPS.flatMap(([, g]) => g.map(([n]) => n)));
  const stat = { pages: 0, links: 0, broken: 0 };
  let cur = '';

  function href(u) {
    let m = u.match(/^\.\.\/(ko|en|la)\/part(\d)\.md(?:#(.+))?$/);
    if (m) {
      const n = +m[2];
      if (!m[3]) return `../part${n}.html`;
      let id = decodeURIComponent(m[3]);
      const ids = idsByPart.get(n);
      if (!ids.has(id)) id = enSec.get(n + '|' + id.toLowerCase()) ?? secByTitle.get(n + '|' + id) ?? id;
      stat.links++;
      if (!ids.has(id)) { stat.broken++; log.push(`  깨진 링크(notes/${cur}): part${n}#${id}`); }
      return `../part${n}.html#${id}`;
    }
    m = u.match(/^\.\.\/ttp\/(?:ko|en|la)\/ch(\d\d)\.md(?:#(.+))?$/);
    if (m) {
      const n = +m[1], id = m[2] ? decodeURIComponent(m[2]) : '';
      if (!id) return `../ttp/ch${m[1]}.html`;
      stat.links++;
      if (!ttpIds?.get(n)?.has(id)) { stat.broken++; log.push(`  깨진 링크(notes/${cur}): ttp ch${m[1]}#${id}`); }
      return `../ttp/ch${m[1]}.html#${id}`;
    }
    m = u.match(/^\.\.\/tdie\/(?:ko|en|la)\/tdie\.md(?:#(.+))?$/);
    if (m) {
      if (!m[1]) return '../tdie/index.html';
      const id = decodeURIComponent(m[1]);
      stat.links++;
      if (!tdieMap?.has(id)) { stat.broken++; log.push(`  깨진 링크(notes/${cur}): tdie#${id}`); return '../tdie/index.html'; }
      return `../tdie/ch${String(tdieMap.get(id) + 1).padStart(2, '0')}.html#${id}`;
    }
    if (u === '../html/affect-slides.html') return '../affect-slides.html';
    if (/^\.\.\/nl\//.test(u)) return null;
    m = u.match(/^([\w-]+)\.md(#.*)?$/);
    if (m && names.has(m[1])) return `${m[1]}.html${m[2] ?? ''}`;
    if (/^https?:\/\//.test(u)) return u;
    return null;
  }

  function inline(s) {
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (a, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (a, t, u) => { const h = href(u); return h ? `<a href="${h}">${t}</a>` : t; });
    s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>');
    return s.replace(/\u0000(\d+)\u0000/g, (a, i) => `<code>${esc(codes[+i])}</code>`);
  }

  function md(text) {
    const L = text.replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let title = '';
    for (let i = 0; i < L.length;) {
      const line = L[i];
      let m;
      if (!line.trim() || /^<!--.*-->\s*$/.test(line)) { i++; continue; }
      if ((m = line.match(/^(#{1,4}) (.+)$/))) {
        if (m[1] === '#' && !title) title = m[2];
        out.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); i++; continue;
      }
      if ((m = line.match(/^:::details\s*(.*)$/))) {
        const inner = [];
        i++;
        while (i < L.length && !/^:::\s*$/.test(L[i])) inner.push(L[i++]);
        i++;
        out.push(`<details class="qa"><summary>${inline(m[1] || '모범 답안')}</summary>${md(inner.join('\n')).html}</details>`); continue;
      }
      if (/^```/.test(line)) {
        const code = [];
        i++;
        while (i < L.length && !/^```/.test(L[i])) code.push(L[i++]);
        i++;
        out.push(`<pre class="diagram">${esc(code.join('\n'))}</pre>`); continue;
      }
      if (/^---+\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
      if (/^\|/.test(line)) {
        const rows = [];
        while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]);
        const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        const head = cells(rows[0]);
        const sep = rows[1] && /^\|[\s:|-]+\|?\s*$/.test(rows[1]) ? 1 : 0;
        const body = rows.slice(sep ? 2 : 1);
        out.push(`<div class="tw"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }
      if (/^>/.test(line)) {
        const q = [];
        while (i < L.length && /^>/.test(L[i])) q.push(L[i++].replace(/^>\s?/, ''));
        out.push(`<blockquote>${inline(q.join(' '))}</blockquote>`); continue;
      }
      if ((m = line.match(/^(-|\d+\.) /))) {
        const ordered = m[1] !== '-';
        const items = [];
        while (i < L.length && (ordered ? /^\d+\. / : /^- /).test(L[i])) {
          let t = L[i++].replace(ordered ? /^\d+\. / : /^- /, '');
          while (i < L.length && /^\s+\S/.test(L[i])) t += ' ' + L[i++].trim();
          const cb = t.match(/^\[( |x)\] (.*)$/);
          items.push(cb ? `<li class="cb"><input type="checkbox"${cb[1] === 'x' ? ' checked' : ''}> ${inline(cb[2])}</li>` : `<li>${inline(t)}</li>`);
        }
        out.push(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`); continue;
      }
      const p = [];
      while (i < L.length && L[i].trim() && !/^(#{1,4} |\||>|- |\d+\. |---)/.test(L[i]) && !/^<!--.*-->\s*$/.test(L[i])) p.push(L[i++].trim());
      if (!p.length) { i++; continue; }
      out.push(`<p>${inline(p.join(' '))}</p>`);
    }
    return { title, html: out.join('\n') };
  }

  const index = ['<div class="doc"><h1>노트</h1>', '<p class="note">용어집, 번역어 확정 기록, 읽기 가이드, 부별 요약·검토 노트입니다. <code>notes/*.md</code>에서 만든 생성물이므로 직접 고치지 마세요.</p>'];
  for (const [g, list] of GROUPS) {
    index.push(`<h2>${g}</h2><ul>`);
    for (const [name, label] of list) {
      if (name.startsWith('../')) { index.push(`<li><a href="${name}">${esc(label)}</a></li>`); continue; } // 노트가 아닌 페이지로 가는 링크
      cur = name;
      const f = path.join(ROOT, 'notes', `${name}.md`);
      if (!fs.existsSync(f)) { log.push(`  ! 노트 없음: ${name}.md`); continue; }
      const { title, html } = md(fs.readFileSync(f, 'utf8'));
      const nav = `<p class="note"><a href="index.html">← 노트 목록</a></p>`;
      fs.writeFileSync(path.join(dir, `${name}.html`), shell({
        title: `${title || label} · 에티카`, part: 0, prev: null, next: null, base: '../', tocHtml: '',
        body: `<div class="doc">${nav}${html}${nav}</div>`,
      }));
      stat.pages++;
      index.push(`<li><a href="${name}.html">${esc(label)}</a></li>`);
    }
    index.push('</ul>');
  }
  index.push('</div>');
  fs.writeFileSync(path.join(dir, 'index.html'), shell({ title: '노트 · 에티카', part: 0, prev: null, next: null, base: '../', tocHtml: '', body: index.join('\n') }));
  return stat;
}
