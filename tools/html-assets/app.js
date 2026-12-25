/* 자동 복사: tools/html-assets/app.js → html/app.js. html/ 쪽을 직접 고치지 마세요. */
(function () {
  var KEY = 'ethica-view';
  var st = { la: true, en: true, gl: true, lg: true };
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { st.la = s.la !== false; st.en = s.en !== false; st.gl = s.gl !== false; st.lg = s.lg !== false; } } catch (e) {}
  var body = document.body;
  var cla = document.getElementById('t-la'), cen = document.getElementById('t-en'), cgl = document.getElementById('t-gl'), clg = document.getElementById('t-lg');
  var gall = document.getElementById('gl-all'), opened = false;

  function apply() {
    body.classList.toggle('no-la', !st.la);
    body.classList.toggle('no-en', !st.en);
    body.classList.toggle('no-gl', !st.gl);
    body.classList.toggle('no-lg', !st.lg);
    if (cla) cla.checked = !!st.la;
    if (cen) cen.checked = !!st.en;
    if (cgl) cgl.checked = !!st.gl;
    if (clg) clg.checked = !!st.lg;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  if (cla) cla.addEventListener('change', function () { st.la = cla.checked; apply(); });
  if (cen) cen.addEventListener('change', function () { st.en = cen.checked; apply(); });
  if (cgl) cgl.addEventListener('change', function () { st.gl = cgl.checked; apply(); });
  if (clg) clg.addEventListener('change', function () { st.lg = clg.checked; apply(); });
  if (gall) gall.addEventListener('click', function () {
    opened = !opened;
    document.querySelectorAll('details.gloss, details.logic').forEach(function (d) { d.open = opened; });
    gall.textContent = opened ? '논증·해설 모두 접기' : '논증·해설 모두 펼치기';
  });
  // 이동한 블록(#id)에 해설이 있으면 그 블록의 해설을 펼치지는 않는다(접힌 채 유지).
  apply();

  // 폰(폭 900px 이하): 아래로 스크롤하면 머리글을 숨기고, 위로 스크롤하거나 입력칸·항목 목록을 쓸 때 다시 보인다.
  var bar = document.querySelector('.bar'), lastY = window.pageYOffset, tick = false;
  if (bar) {
    var narrow = window.matchMedia('(max-width: 900px)');
    var showBar = function () { bar.classList.remove('away'); };
    var barBusy = function () {
      var t = document.getElementById('toc');
      return bar.contains(document.activeElement) && document.activeElement.tagName !== 'BODY' || (t && !t.hidden);
    };
    window.addEventListener('scroll', function () {
      if (tick) return;
      tick = true;
      window.requestAnimationFrame(function () {
        tick = false;
        var y = window.pageYOffset, dy = y - lastY;
        if (!narrow.matches || y < 80 || dy < -8) { showBar(); lastY = y; }
        else if (dy > 8 && !barBusy()) { bar.classList.add('away'); lastY = y; }
        else if (Math.abs(dy) > 8) lastY = y;
      });
    }, { passive: true });
    bar.addEventListener('focusin', showBar);
  }

  var toc = document.getElementById('toc'), tbtn = document.getElementById('tocbtn');
  if (tbtn && toc) {
    tbtn.addEventListener('click', function () { toc.hidden = !toc.hidden; });
    toc.addEventListener('click', function (e) { if (e.target.tagName === 'A') toc.hidden = true; });
  }

  // 바로가기: 3.7 → e3p7, 3.7s → e3p7s, e4app9, 4app9, 3aff6 ...
  function normalize(q) {
    q = q.toLowerCase().replace(/\s+/g, '');
    var m = q.match(/^(\d)\.(\d+)([a-z_0-9]*)$/);
    if (m) return 'e' + m[1] + 'p' + m[2] + m[3];
    if (/^\d/.test(q)) q = 'e' + q;
    return /^e\d/.test(q) ? q : '';
  }
  var jump = document.getElementById('jump');
  if (jump) {
    jump.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var id = normalize(jump.value);
      if (!id) { jump.style.outline = '2px solid #c33'; return; }
      jump.style.outline = '';
      var part = id.charAt(1);
      var here = body.getAttribute('data-part');
      if (here === part && document.getElementById(id)) {
        if (location.hash === '#' + id) history.replaceState(null, '', location.pathname);
        location.hash = id;
      } else if (here === part && here !== '0') {
        jump.style.outline = '2px solid #c33';
      } else {
        location.href = (body.getAttribute('data-base') || '') + 'part' + part + '.html#' + id;
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== jump && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); jump.focus(); jump.select();
      }
    });
  }

  var base = body.getAttribute('data-base') || '';
  var here = body.getAttribute('data-part');

  // ---- 검색: 첫 입력 때 search-index.js를 불러와 번역문+해설에서 모든 단어가 들어 있는 블록을 찾는다.
  var q = document.getElementById('q'), qres = document.getElementById('qres');
  var idxLoading = false, idxCbs = [];
  function withIndex(cb) {
    if (window.ETHICA_IDX) return cb();
    idxCbs.push(cb);
    if (idxLoading) return;
    idxLoading = true;
    var s = document.createElement('script');
    s.src = base + 'search-index.js';
    s.onload = function () { idxCbs.splice(0).forEach(function (f) { f(); }); };
    s.onerror = function () { qres.hidden = false; qres.textContent = '색인을 불러오지 못했습니다.'; };
    document.head.appendChild(s);
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function snippet(text, terms) {
    var low = text.toLowerCase(), pos = -1, i;
    for (i = 0; i < terms.length; i++) { var p = low.indexOf(terms[i]); if (p >= 0 && (pos < 0 || p < pos)) pos = p; }
    var start = Math.max(0, pos - 40), part = text.slice(start, start + 130), lp = part.toLowerCase();
    var marks = [];
    terms.forEach(function (t) { var k = 0, p; while ((p = lp.indexOf(t, k)) >= 0) { marks.push([p, p + t.length]); k = p + t.length; } });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var out = '', cur = 0;
    marks.forEach(function (m) { if (m[0] < cur) return; out += esc(part.slice(cur, m[0])) + '<mark>' + esc(part.slice(m[0], m[1])) + '</mark>'; cur = m[1]; });
    return (start > 0 ? '… ' : '') + out + esc(part.slice(cur)) + (start + 130 < text.length ? ' …' : '');
  }
  function search() {
    var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { qres.hidden = true; return; }
    var hits = [];
    window.ETHICA_IDX.forEach(function (e, n) {
      var ko = e[3].toLowerCase(), gl = e[4].toLowerCase(), lb = e[2].toLowerCase(), score = 0, ok = true;
      terms.forEach(function (t) {
        var a = ko.indexOf(t) >= 0, b = gl.indexOf(t) >= 0, c = lb.indexOf(t) >= 0;
        if (!a && !b && !c) ok = false;
        score += (a ? 2 : 0) + (b ? 1 : 0) + (c ? 3 : 0);
      });
      if (ok) hits.push([score, n, e]);
    });
    hits.sort(function (x, y) { return y[0] - x[0] || x[1] - y[1]; });
    var html = '<p class="qinfo">' + hits.length + '건' + (hits.length > 40 ? ' (앞 40건)' : '') + '</p>';
    hits.slice(0, 40).forEach(function (h) {
      var e = h[2], inKo = terms.some(function (t) { return e[3].toLowerCase().indexOf(t) >= 0; });
      html += '<a class="qhit" href="' + base + (typeof e[0] === 'string' ? e[0] : 'part' + e[0]) + '.html#' + e[1] + '"><b>' + esc(e[2]) + '</b>' + (inKo ? '' : ' <em>해설</em>') + '<span>' + snippet(inKo ? e[3] : e[4], terms) + '</span></a>';
    });
    qres.innerHTML = html;
    qres.hidden = false;
  }
  if (q && qres) {
    var timer = null;
    q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { withIndex(search); }, 150); });
    q.addEventListener('focus', function () { if (q.value) withIndex(search); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { qres.hidden = true; q.blur(); } });
    qres.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) qres.hidden = true; });
    document.addEventListener('click', function (e) { if (!qres.hidden && e.target !== q && !qres.contains(e.target)) qres.hidden = true; });
  }

  // ---- 읽은 곳 표시: localStorage 'ethica-read' = { r: ["3|e3p7", ...], hide: bool }
  var RK = 'ethica-read', rs = { r: [], hide: false };
  try { var rv = JSON.parse(localStorage.getItem(RK)); if (rv && Array.isArray(rv.r)) { rs.r = rv.r; rs.hide = !!rv.hide; } } catch (e) {}
  var rset = {}; rs.r.forEach(function (k) { rset[k] = 1; });
  function saveRead() { rs.r = Object.keys(rset); try { localStorage.setItem(RK, JSON.stringify(rs)); } catch (e) {} }
  function countRead(part) { return Object.keys(rset).filter(function (k) { return k.split('|')[0] === String(part); }).length; }
  var prog = document.getElementById('prog'), thr = document.getElementById('t-hr');
  function showProg() {
    if (prog && here && here !== '0') prog.textContent = '읽음 ' + countRead(here) + '/' + document.querySelectorAll('.blk[id]').length;
    document.querySelectorAll('.prog[data-part]').forEach(function (el) { el.textContent = '· 읽음 ' + countRead(el.getAttribute('data-part')) + '/' + el.getAttribute('data-total'); });
  }
  if (here && here !== '0') {
    document.querySelectorAll('.blk[id]').forEach(function (blk) {
      var key = here + '|' + blk.id, b = document.createElement('button');
      b.type = 'button'; b.className = 'rd';
      function paint() { var on = !!rset[key]; blk.classList.toggle('read', on); b.textContent = on ? '✓' : '○'; b.title = on ? '읽음 표시 해제' : '읽음으로 표시'; }
      b.addEventListener('click', function () { if (rset[key]) delete rset[key]; else rset[key] = 1; paint(); saveRead(); showProg(); });
      paint();
      (blk.querySelector('.ko') || blk).appendChild(b);
    });
  }
  function applyHide() { body.classList.toggle('hide-read', rs.hide); if (thr) thr.checked = rs.hide; }
  if (thr) thr.addEventListener('change', function () { rs.hide = thr.checked; saveRead(); applyHide(); });
  applyHide();
  showProg();
  var rr = document.getElementById('rd-reset');
  if (rr) rr.addEventListener('click', function () { if (confirm('읽음 표시를 모두 지울까요?')) { rset = {}; saveRead(); showProg(); } });

  // ---- 글자 크기 조절: localStorage 'ethica-fz' = 배율(1 = 기본). head의 짧은 스크립트가 깜박임 없이 먼저 적용한다.
  var FZ = [0.85, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.4], fzv = 1;
  try { var fz0 = parseFloat(localStorage.getItem('ethica-fz')); if (fz0 >= 0.8 && fz0 <= 2.5) fzv = fz0; } catch (e) {}
  function fzIndex() { var bi = 0; FZ.forEach(function (v, i) { if (Math.abs(v - fzv) < Math.abs(FZ[bi] - fzv)) bi = i; }); return bi; }
  function fzApply() {
    document.documentElement.style.setProperty('--zoom', fzv);
    body.classList.toggle('fz-big', fzv >= 1.5);
    var r = document.getElementById('fz-r'); if (r) r.textContent = Math.round(fzv * 100) + '%';
    try { localStorage.setItem('ethica-fz', String(fzv)); } catch (e) {}
  }
  function fzStep(d) { fzv = FZ[Math.max(0, Math.min(FZ.length - 1, fzIndex() + d))]; fzApply(); }
  var fzm = document.getElementById('fz-m'), fzp = document.getElementById('fz-p'), fzr = document.getElementById('fz-r');
  if (fzm) fzm.addEventListener('click', function () { fzStep(-1); });
  if (fzp) fzp.addEventListener('click', function () { fzStep(1); });
  if (fzr) fzr.addEventListener('click', function () { fzv = 1; fzApply(); });
  fzApply();

  // ---- 카카오톡 인앱 브라우저 → 기본 브라우저, 주소 복사, 홈 화면에 추가(PWA)
  var ua = navigator.userAgent || '', web = location.protocol === 'http:' || location.protocol === 'https:';
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      // 권한 창이 응답 없이 멈추는 환경을 대비해 1.2초 안에 끝나지 않으면 대체 방법으로 넘어간다.
      return new Promise(function (resolve) {
        var done = false, t = setTimeout(function () { if (!done) { done = true; resolve(fallback()); } }, 1200);
        navigator.clipboard.writeText(text).then(function () { if (!done) { done = true; clearTimeout(t); resolve(true); } },
          function () { if (!done) { done = true; clearTimeout(t); resolve(fallback()); } });
      });
    }
    return Promise.resolve(fallback());
  }
  function onCopy() {
    copyText(location.href).then(function (ok) { toast(ok ? '주소를 복사했습니다' : '복사하지 못했습니다. 주소창에서 직접 복사해 주세요'); });
  }
  function dialog(title, lines) {
    var d = document.getElementById('helpd');
    if (d) d.remove();
    d = document.createElement('div'); d.id = 'helpd';
    d.innerHTML = '<div class="box"><b></b><ol></ol><button type="button">닫기</button></div>';
    d.querySelector('b').textContent = title;
    lines.forEach(function (l) { var li = document.createElement('li'); li.textContent = l; d.querySelector('ol').appendChild(li); });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.tagName === 'BUTTON') d.remove(); });
    document.body.appendChild(d);
  }
  var inKakao = /KAKAOTALK/i.test(ua);
  function openExternal() { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); }
  if (web && inKakao) {
    var kb = document.createElement('div'); kb.id = 'kkbar';
    kb.innerHTML = '<span>카카오톡 안에서 열렸습니다. 읽은 곳 표시와 홈 화면 추가는 기본 브라우저에서 열어야 제대로 동작합니다.</span> <button type="button">브라우저로 열기</button>';
    kb.querySelector('button').addEventListener('click', openExternal);
    document.body.insertBefore(kb, document.body.firstChild);
    var seen = false; try { seen = sessionStorage.getItem('ethica-kk') === '1'; sessionStorage.setItem('ethica-kk', '1'); } catch (e) {}
    if (!seen) setTimeout(openExternal, 300);   // 탭마다 한 번만 자동으로 시도하고, 안 되면 위 막대의 버튼으로 연다.
  }

  var dp = null, bcopy = document.getElementById('b-copy'), binst = document.getElementById('b-install');
  var bcopy2 = document.getElementById('b-copy2'), binst2 = document.getElementById('b-install2'), appnote = document.getElementById('appnote');
  function installHelp() {
    if (isIOS) dialog('홈 화면에 추가 (아이폰·아이패드)', ['Safari로 이 사이트를 엽니다(카카오톡 등 다른 앱 안의 화면에서는 메뉴가 나오지 않습니다).', '아래(또는 위)의 공유 버튼 □↑ 을 누릅니다.', '"홈 화면에 추가"를 고르고 "추가"를 누릅니다.']);
    else if (isAndroid) dialog('홈 화면에 추가 (안드로이드)', ['Chrome 같은 브라우저로 이 사이트를 엽니다.', '오른쪽 위 메뉴 ⋮ 를 누릅니다.', '"홈 화면에 추가" 또는 "앱 설치"를 고릅니다.']);
    else dialog('앱으로 설치 (PC)', ['Chrome·Edge로 이 사이트를 엽니다.', '주소창 오른쪽의 설치 아이콘을 누르거나, 메뉴에서 "앱 설치"(Edge는 "앱 > 이 사이트를 앱으로 설치")를 고릅니다.']);
  }
  function onInstall() {
    if (!dp) return installHelp();
    var p = dp; dp = null; p.prompt();
    if (p.userChoice) p.userChoice.then(function (r) { if (r && r.outcome === 'accepted') toast('홈 화면에 추가했습니다'); });
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); dp = e; });
  window.addEventListener('appinstalled', function () { [binst, binst2].forEach(function (b) { if (b) b.hidden = true; }); toast('홈 화면에 추가했습니다'); });
  if (bcopy) bcopy.addEventListener('click', onCopy);
  if (bcopy2) bcopy2.addEventListener('click', onCopy);
  if (binst) binst.addEventListener('click', onInstall);
  if (binst2) binst2.addEventListener('click', onInstall);
  if (web) {
    if (bcopy) bcopy.hidden = false;
    if (binst && !standalone) binst.hidden = false;
    if (appnote && !standalone) appnote.hidden = false;
    if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register((body.getAttribute('data-base') || '') + 'sw.js').catch(function () {}); });
  }
})();
