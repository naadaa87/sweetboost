// 관리 화면: KPI(방문·조회·페이지뷰·신청·전환), 신청 관리, 메뉴 통계, 의견, 검색 노출(SEO)
import { MENU } from '../content/menu.mjs';
import { PLAYS } from '../content/levels.mjs';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n) => (n == null ? '-' : Number(n).toLocaleString('ko-KR'));
const kst = (d = 0) => new Date(Date.now() + 9 * 3600000 + d * 86400000).toISOString().slice(0, 10);
const gname = (slug) => (MENU.find((g) => g.slug === slug) || {}).ko || (PLAYS[slug] || {}).name || slug;
const pageName = (p) => {
  const m = p.match(/^(?:\/(en|zh|ja|th|vi|ru))?\/menu\/([\w-]+)$/);
  if (m) return `${m[1] ? `[${m[1].toUpperCase()}] ` : ''}메뉴 · ${gname(m[2])}`;
  const NAMES = { '/': '홈', '/menu': '도감', '/rank': '디저트 순위', '/now': '지금 뜨는 한입', '/trend': '유행 연대기', '/cut': '단면 노트', '/texture': '식감 탐색', '/pick': '에디터 픽', '/sns': 'SNS에서 뜬 디저트', '/world': '세계 디저트', '/drink': '한잔과 한입', '/season': '제철 달력', '/shop': '가게', '/play': '놀이터', '/guide': '읽을거리', '/request': '신청', '/community': '커뮤니티', '/league': '회원 랭킹', '/level': '등급 안내', '/search': '검색', '/about': '소개', '/en/': '영어 홈', '/zh/': '중국어 홈', '/ja/': '일본어 홈', '/th/': '태국어 홈', '/vi/': '베트남어 홈', '/ru/': '러시아어 홈' };
  return NAMES[p] || p;
};
const SRC = { direct: '직접 방문·북마크', naver: '네이버', google: '구글', 'daum·kakao': '다음·카카오', bing: '빙', instagram: '인스타그램', facebook: '페이스북', youtube: '유튜브', x: 'X(트위터)', threads: '스레드', chatgpt: 'ChatGPT', perplexity: 'Perplexity', claude: 'Claude', gemini: 'Gemini' };
const srcName = (s) => (s.startsWith('utm:') ? `캠페인 · ${s.slice(4)}` : SRC[s] || s);
const DEV = { mobile: '휴대폰', tablet: '태블릿', desktop: 'PC' };
const LANG = { ko: '한국어', en: '영어', zh: '중국어', ja: '일본어', th: '태국어', vi: '베트남어', ru: '러시아어' };
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const delta = (a, b) => {
  if (!b) return a ? '<span class="kd up">새로 생김</span>' : '<span class="kd">-</span>';
  const p = Math.round(((a - b) / b) * 1000) / 10;
  return `<span class="kd ${p > 0 ? 'up' : p < 0 ? 'down' : ''}">${p > 0 ? '▲' : p < 0 ? '▼' : ''} ${Math.abs(p)}%</span>`;
};

// 한 가지 값만 그리는 막대(세로). 막대 위에 올리면 날짜와 값이 보인다.
function colChart(rows, key, label, unit = '') {
  const max = Math.max(1, ...rows.map((r) => r[key]));
  const many = rows.length > 31;
  return `<div class="kc" role="img" aria-label="${esc(label)}">${rows
    .map((r, i) => `<div class="kc-c" tabindex="0"><i style="height:${Math.max(r[key] ? 2 : 0, (r[key] / max) * 100)}%"></i><span class="kc-tip"><b>${fmt(r[key])}${unit}</b>${esc(r.label)}</span>${!many && (rows.length <= 14 || i % Math.ceil(rows.length / 10) === 0) ? `<em>${esc(r.short)}</em>` : ''}</div>`)
    .join('')}</div>`;
}
function hbars(rows, label, val, sub) {
  if (!rows.length) return '<p class="hint">아직 기록이 없어요.</p>';
  const max = Math.max(1, ...rows.map(val));
  return `<div class="kb">${rows.map((r) => `<div><span title="${esc(label(r))}">${esc(label(r))}</span><i><s style="width:${(val(r) / max) * 100}%"></s></i><b>${fmt(val(r))}${sub ? `<small>${esc(sub(r))}</small>` : ''}</b></div>`).join('')}</div>`;
}
const share = (n, total) => (total ? `${Math.round((n / total) * 1000) / 10}%` : '0%');

let range = { from: kst(-6), to: kst(0) };
export async function kpiPane(pane, { api }) {
  pane.innerHTML = '<p class="hint">불러오는 중이에요…</p>';
  const d = await api(`kpi?from=${range.from}&to=${range.to}`);
  const c = d.cur;
  const p = d.prev;
  const card = (label, a, b, hint = '') => `<div><small>${label}</small><b>${fmt(a)}</b>${delta(a, b)}${hint ? `<small class="kh">${hint}</small>` : ''}</div>`;
  const daily = d.daily.map((r) => ({ ...r, label: `${r.day} (${WD[new Date(`${r.day}T00:00:00Z`).getUTCDay()]})`, short: r.day.slice(5).replace('-', '/') }));
  const hours = Array.from({ length: 24 }, (_, h) => ({ hr: h, n: (d.hourly.find((x) => x.hr === h) || {}).n || 0, label: `${h}시`, short: h % 3 ? '' : `${h}시` }));
  const wds = WD.map((w, i) => ({ n: (d.weekday.find((x) => x.wd === i) || {}).pv || 0, label: `${w}요일`, short: w }));
  const totalSess = d.sources.reduce((a, b) => a + b.s, 0);
  const devSess = d.devices.reduce((a, b) => a + b.s, 0);
  const f0 = d.funnel[0][1] || 0;
  const bs = Object.fromEntries(d.book.status.map((x) => [x.status, x.n]));
  const bookTotal = d.book.status.reduce((a, b) => a + b.n, 0);
  pane.innerHTML = `
  <div class="kpi-bar">
    <div class="seg">${[['오늘', 0, 0], ['어제', -1, -1], ['7일', -6, 0], ['30일', -29, 0], ['90일', -89, 0]].map(([l, a, b]) => `<button type="button" data-r="${a},${b}" aria-pressed="${range.from === kst(a) && range.to === kst(b)}">${l}</button>`).join('')}</div>
    <label>시작 <input type="date" id="k-from" value="${d.from}"></label><label>끝 <input type="date" id="k-to" value="${d.to}"></label><button type="button" class="btn sm" id="k-go">보기</button>
    <button type="button" class="btn sm" id="k-csv">CSV 받기</button>
  </div>
  <p class="hint">${d.from} ~ ${d.to} (${d.len}일) · 비교 기간 ${d.pfrom} ~ ${d.pto}. 방문 기록은 이름·연락처 없이 기기마다 무작위 번호로만 세고, 검색 로봇은 빼요.</p>
  <h3 class="kt">방문</h3>
  <div class="adm-cards">
    ${card('방문자(순)', c.uv, p.uv, '같은 기기는 한 번')}
    ${card('신규 방문자', c.newv, p.newv)}
    ${card('방문(세션)', c.sess, p.sess)}
    ${card('페이지뷰', c.pv, p.pv)}
    ${card('세션당 페이지', c.pps, p.pps)}
    ${card('한 페이지만 보고 나감', c.bounce, p.bounce, '% · 낮을수록 좋아요')}
    ${card('로그인 회원 방문', c.members, p.members)}
    ${card('회원가입', c.joins, p.joins)}
    ${card('가입 전환율', c.sess ? Math.round((c.joins / c.sess) * 10000) / 100 : 0, p.sess ? Math.round((p.joins / p.sess) * 10000) / 100 : 0, '% · 가입 ÷ 세션')}
    ${card('외국어 페이지 방문자', (d.langs.filter((x) => x.lang !== 'ko').reduce((a, b) => a + b.uv, 0)), 0)}
  </div>
  <h3 class="kt">이용·조회</h3>
  <div class="adm-cards">
    ${card('메뉴 상세 조회 세션', (d.funnel[1] || [0, 0])[1], 0, '메뉴 페이지를 본 방문')}
    ${card('먹어봤어요 도장', c.stamps, p.stamps)}
    ${card('먹고 싶어요 찜', c.wants, p.wants)}
    ${card('놀이 참여', c.plays, p.plays)}
    ${card('월드컵 우승 기록', c.cups, p.cups)}
    ${card('공유하기', c.shares, p.shares)}
    ${card('바깥 링크 누름', c.ext, p.ext, '지도·참고 자료')}
    ${card('검색', c.searches, p.searches)}
    ${card('결과 없는 검색', c.zero, p.zero, '메뉴·글 보충 후보')}
    ${card('새 글', c.posts, p.posts)}
    ${card('새 댓글', c.comments, p.comments)}
  </div>
  <h3 class="kt">신청·제보</h3>
  <div class="adm-cards">
    ${card('신청·제보', c.books, p.books)}
    ${card('진행·완료', c.booksOk, p.booksOk)}
    ${card('신청 화면 조회', c.bookOpen, p.bookOpen)}
    ${card('신청 전환율', c.bookOpen ? Math.round((c.books / c.bookOpen) * 1000) / 10 : 0, p.bookOpen ? Math.round((p.books / p.bookOpen) * 1000) / 10 : 0, '% · 신청 ÷ 신청 화면 조회')}
    ${card('지금 처리할 신청', bs.new || 0, 0, '상태가 ‘새 신청’인 것')}
  </div>
  <div class="adm-grid">
    <div class="panel wide"><h2>날짜별 방문자</h2>${colChart(daily, 'uv', '날짜별 방문자', '명')}</div>
    <div class="panel"><h2>날짜별 페이지뷰</h2>${colChart(daily, 'pv', '날짜별 페이지뷰', '회')}</div>
    <div class="panel"><h2>날짜별 놀이 참여</h2>${colChart(daily, 'play', '날짜별 놀이 참여', '회')}</div>
    <div class="panel"><h2>시간대별 페이지뷰(한국 시간)</h2>${colChart(hours, 'n', '시간대별 페이지뷰', '회')}</div>
    <div class="panel"><h2>요일별 페이지뷰</h2>${colChart(wds, 'n', '요일별 페이지뷰', '회')}</div>
    <div class="panel"><h2>들어온 경로</h2>${hbars(d.sources, (r) => srcName(r.src), (r) => r.s, (r) => share(r.s, totalSess))}<p class="hint">세션 기준. 광고·SNS 링크에 ?utm_source=이름 을 붙이면 캠페인별로 나뉘어 보여요.</p></div>
    <div class="panel"><h2>단계별 전환</h2>${hbars(d.funnel, (r) => r[0], (r) => r[1], (r) => share(r[1], f0))}<p class="hint">방문 대비 비율이에요. 회원가입과 신청은 같은 기간 전체 건수예요.</p></div>
    <div class="panel"><h2>많이 본 페이지</h2>${hbars(d.pages.slice(0, 15), (r) => pageName(r.path), (r) => r.pv, (r) => `${fmt(r.uv)}명`)}</div>
    <div class="panel"><h2>많이 본 메뉴</h2>${hbars(d.games, (r) => pageName(r.path), (r) => r.pv)}</div>
    <div class="panel"><h2>많이 한 놀이</h2>${hbars(d.plays, (r) => gname(r.k), (r) => r.n, (r) => `${fmt(r.uv)}명`)}</div>
    <div class="panel"><h2>기기</h2>${hbars(d.devices, (r) => DEV[r.dev] || r.dev, (r) => r.s, (r) => share(r.s, devSess))}</div>
    <div class="panel"><h2>언어</h2>${hbars(d.langs, (r) => LANG[r.lang] || r.lang, (r) => r.pv, (r) => `${fmt(r.uv)}명`)}</div>
    <div class="panel"><h2>나라</h2>${hbars(d.countries, (r) => r.ctry || '알 수 없음', (r) => r.uv)}</div>
    <div class="panel"><h2>많이 찾은 검색어</h2>${hbars(d.searches, (r) => r.k, (r) => r.n)}</div>
    <div class="panel"><h2>결과가 없던 검색어</h2>${hbars(d.zero, (r) => r.k, (r) => r.n)}<p class="hint">자주 나오면 메뉴의 다른 이름이나 새 글로 채워 주세요.</p></div>
    <div class="panel"><h2>신청 상태</h2>${hbars(d.book.status, (r) => d.labels.status[r.status] || r.status, (r) => r.n, (r) => share(r.n, bookTotal))}</div>
    <div class="panel"><h2>신청 자리 종류</h2>${hbars(d.book.kind, (r) => r.kind || '미정', (r) => r.n, (r) => `${fmt(r.people || 0)}명 규모`)}</div>
  </div>
  <details class="panel" style="margin-top:14px"><summary><b>날짜별 표로 보기</b></summary><table class="policy" style="width:100%;margin-top:8px"><tr><th>날짜</th><th>방문자</th><th>신규</th><th>세션</th><th>페이지뷰</th><th>놀이 참여</th><th>검색</th></tr>${daily.map((r) => `<tr><td>${r.label}</td><td>${fmt(r.uv)}</td><td>${fmt(r.newv)}</td><td>${fmt(r.sess)}</td><td>${fmt(r.pv)}</td><td>${fmt(r.play)}</td><td>${fmt(r.search)}</td></tr>`).join('')}</table></details>`;
  const reload = () => kpiPane(pane, { api });
  pane.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
    const [a, z] = b.dataset.r.split(',').map(Number);
    range = { from: kst(a), to: kst(z) };
    reload();
  }));
  pane.querySelector('#k-go').onclick = () => {
    range = { from: pane.querySelector('#k-from').value || range.from, to: pane.querySelector('#k-to').value || range.to };
    reload();
  };
  pane.querySelector('#k-csv').onclick = () => {
    const head = '날짜,방문자,신규 방문자,세션,페이지뷰,놀이 참여,검색\n';
    const body = daily.map((r) => [r.day, r.uv, r.newv, r.sess, r.pv, r.play, r.search].join(',')).join('\n');
    const pages = '\n\n페이지,페이지뷰,방문자\n' + d.pages.map((r) => `"${pageName(r.path).replace(/"/g, '""')}",${r.pv},${r.uv}`).join('\n');
    const src = '\n\n유입 경로,세션\n' + d.sources.map((r) => `"${srcName(r.src)}",${r.s}`).join('\n');
    const blob = new Blob(['﻿' + head + body + pages + src], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sweetboost-kpi-${d.from}_${d.to}.csv`;
    a.click();
  };
}

// ───────── 신청 관리 ─────────
let bst = { status: '', q: '' };
export async function bookPane(pane, { api }) {
  const d = await api(`book?status=${bst.status}&q=${encodeURIComponent(bst.q)}`);
  const L = d.labels;
  const cnt = Object.fromEntries(d.counts.map((x) => [x.status, x.n]));
  const tel = (p) => (p ? p.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3') : '');
  pane.innerHTML = `<div class="adm-tools"><div class="seg"><button type="button" data-st="" aria-pressed="${!bst.status}">전체</button>${Object.entries(L.status).map(([k, v]) => `<button type="button" data-st="${k}" aria-pressed="${bst.status === k}">${v} ${cnt[k] || 0}</button>`).join('')}</div>
  <form id="bq" style="display:flex;gap:6px"><input class="inp" name="q" value="${esc(bst.q)}" placeholder="이름·접수번호·단체·연락처"><button class="btn sm">찾기</button></form><button type="button" class="btn sm" id="bcsv">CSV 받기</button></div>
  ${d.rows.length ? `<div class="book-list">${d.rows.map((r) => `<div class="panel book-row" data-id="${r.id}">
    <div class="br-h"><b>${esc(r.code)}</b><span class="tag">${esc(L.type[r.type] || r.type)}</span><span class="muted">${new Date(r.created).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' })}</span>
    <select data-status>${Object.entries(L.status).map(([k, v]) => `<option value="${k}"${k === r.status ? ' selected' : ''}>${v}</option>`).join('')}</select></div>
    <p><b>${esc(r.name)}</b>${r.org ? ` · ${esc(r.org)}` : ''} · ${r.phone ? `<a href="tel:${esc(r.phone)}">${esc(tel(r.phone))}</a>` : ''} ${r.email ? `<a href="mailto:${esc(r.email)}">${esc(r.email)}</a>` : ''}</p>
    <p class="muted">${esc(r.kind || '종류 미정')} · ${esc(r.event_date || '날짜 미정')} · ${r.people ? `${fmt(r.people)}명` : '인원 미정'} · ${esc(r.place || '장소 미정')}${r.src ? ` · 경로 ${esc(r.src)}` : ''}</p>
    ${r.msg ? `<p class="br-msg">${esc(r.msg)}</p>` : ''}
    <div style="display:flex;gap:6px;margin-top:8px"><input class="inp" data-memo value="${esc(r.memo)}" placeholder="운영 메모(신청자에게 보이지 않아요)" style="flex:1"><button type="button" class="btn sm" data-save>저장</button><button type="button" class="tbtn" data-del>지우기</button></div>
  </div>`).join('')}</div>` : '<p class="hint" style="margin-top:14px">해당하는 신청이 없어요.</p>'}
  <p class="hint">신청에 들어 있는 이름·연락처는 개인정보예요. 상담이 끝나면 상태를 ‘진행 완료’나 ‘취소’로 바꿔 두세요. 마지막으로 바꾼 지 1년이 지나면 연락처가 자동으로 지워져요.</p>`;
  const again = () => bookPane(pane, { api });
  pane.querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => {
    bst.status = b.dataset.st;
    again();
  }));
  pane.querySelector('#bq').onsubmit = (e) => {
    e.preventDefault();
    bst.q = e.target.q.value.trim();
    again();
  };
  pane.querySelectorAll('.book-row').forEach((row) => {
    const id = row.dataset.id;
    const save = async () => {
      await api(`book/${id}`, { method: 'POST', body: JSON.stringify({ status: row.querySelector('[data-status]').value, memo: row.querySelector('[data-memo]').value }) });
      row.querySelector('[data-save]').textContent = '저장됨';
    };
    row.querySelector('[data-status]').onchange = save;
    row.querySelector('[data-save]').onclick = save;
    row.querySelector('[data-del]').onclick = async () => {
      if (!confirm('이 신청을 완전히 지울까요? 되돌릴 수 없어요.')) return;
      await api(`book/${id}`, { method: 'DELETE' });
      again();
    };
  });
  pane.querySelector('#bcsv').onclick = () => {
    const cols = ['code', 'created', 'type', 'kind', 'status', 'event_date', 'people', 'place', 'name', 'org', 'phone', 'email', 'msg', 'memo'];
    const head = '접수번호,신청일,종류,자리 종류,상태,필요한 날,인원,지역,이름,가게·회사,전화,이메일,요청 사항,메모\n';
    const val = (r, k) => (k === 'created' ? new Date(r.created).toISOString().slice(0, 10) : k === 'type' ? L.type[r.type] : k === 'status' ? L.status[r.status] : r[k]);
    const body = d.rows.map((r) => cols.map((k) => `"${String(val(r, k) == null ? '' : val(r, k)).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + head + body], { type: 'text/csv;charset=utf-8' }));
    a.download = `sweetboost-request-${kst(0)}.csv`;
    a.click();
  };
}

// ───────── 검색 노출(SEO·GEO·AEO) ─────────
export async function seoPane(pane, { api }) {
  const s = await api('seo');
  const v = s.verify;
  const tag = (b, no = '아직') => (b ? '<span class="tag green">넣었어요</span>' : `<span class="tag red">${no}</span>`);
  const when = (t) => new Date(t).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' });
  const HOW = { daily: '매일 자동', auto: '배포 뒤 자동', admin: '직접 누름' };
  const FIELDS = [
    ['google', '구글 서치 콘솔', '<meta name="google-site-verification" content="…">', 'https://search.google.com/search-console'],
    ['naver', '네이버 서치어드바이저', '<meta name="naver-site-verification" content="…">', 'https://searchadvisor.naver.com/console/board'],
    ['bing', '빙 웹마스터 도구', '<meta name="msvalidate.01" content="…">', 'https://www.bing.com/webmasters'],
    ['daum', '다음 웹마스터도구', '#DaumWebMasterTool:…', 'https://webmaster.daum.net'],
  ];
  pane.innerHTML = `<div class="adm-grid">
  <div class="panel wide"><h2>소유 확인 값 넣기</h2><p class="hint">각 사이트에서 받은 태그나 문장을 그대로 붙여 넣고 저장하면 바로 반영돼요. 저장한 다음 그 사이트로 돌아가 확인 버튼을 누르세요.</p>
    <form id="vf" style="display:grid;gap:12px;margin-top:12px">${FIELDS.map(([k, label, ph, link]) => `<label><span style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>${label}</b> ${tag(v[k])} <a href="${link}" target="_blank" rel="noopener">열기 ↗</a></span><input class="inp" name="${k}" autocomplete="off" value="${esc(v[k])}" placeholder="${esc(ph)}"${s.fixed[k] ? ' disabled title="site.config.mjs 에 적혀 있어요"' : ''}></label>`).join('')}
    <button class="btn coral" style="justify-self:start">저장</button><p class="hint" id="vf-out"></p></form></div>
  <div class="panel"><h2>제출할 주소</h2><ul class="hint" style="padding-left:18px;display:grid;gap:6px">
      <li>사이트 주소: <b>${esc(s.url)}</b></li>
      <li>사이트맵: <a href="/sitemap.xml" target="_blank">${esc(s.url)}/sitemap.xml</a> (${fmt(s.pages)}개, 빌드 ${esc(s.built)})</li>
      <li>RSS: <a href="/feed.xml" target="_blank">${esc(s.url)}/feed.xml</a></li>
      <li>AI 검색용: <a href="/llms.txt" target="_blank">/llms.txt</a> · <a href="/llms-full.txt" target="_blank">/llms-full.txt</a></li>
    </ul></div>
  <div class="panel"><h2>바뀐 주소 알리기</h2>
    <p class="hint">내용이 바뀐 주소는 배포한 뒤와 매일 새벽 4시에 네이버와 빙에 자동으로 알려요. 지금 기다리는 주소는 <b>${fmt(s.waiting)}개</b>예요.</p>
    <button type="button" class="btn" id="inow" style="margin-top:10px">전체 주소 지금 알리기</button><div id="inow-out" class="hint"></div>
    ${s.log.length ? `<table class="policy" style="width:100%;margin-top:10px"><tr><th>때</th><th>주소</th><th>결과</th></tr>${s.log.map((l) => `<tr><td>${when(l.at)}<br><small>${HOW[l.how] || ''}</small></td><td>${fmt(l.n)}개</td><td>${l.result.map(([n, c]) => `${esc(n)} ${c}`).join('<br>')}</td></tr>`).join('')}</table><p class="hint">200, 202, 204는 정상이에요.</p>` : '<p class="hint">아직 보낸 기록이 없어요.</p>'}</div>
  <div class="panel wide"><h2>등록 순서(처음 한 번)</h2><ol class="hint" style="padding-left:18px;display:grid;gap:8px">
    <li><b>구글</b>: 서치 콘솔 → 속성 추가 → <b>도메인</b>에 sweetboost.life → Cloudflare 로그인으로 확인. URL 접두어로 등록했다면 HTML 태그를 위 칸에 넣어요. 그다음 Sitemaps 에 사이트맵 주소를 제출해요.</li>
    <li><b>빙</b>: 빙 웹마스터 도구 → <b>Google Search Console에서 가져오기</b>. 구글 등록을 먼저 끝내면 확인과 사이트맵이 함께 넘어와요.</li>
    <li><b>네이버</b>: 서치어드바이저 → 사이트 등록 → HTML 태그를 위 칸에 넣기 → 소유 확인 → 요청 메뉴에서 사이트맵과 RSS 제출.</li>
    <li><b>다음</b>: 웹마스터도구 → 사이트 주소와 PIN 등록 → 받은 #DaumWebMasterTool 로 시작하는 한 줄을 위 칸에 넣기(robots.txt 에 자동으로 들어가요) → 인증 → 수집 요청에 사이트맵 넣기.</li>
  </ol></div></div>`;
  pane.querySelector('#vf').onsubmit = async (e) => {
    e.preventDefault();
    const out = pane.querySelector('#vf-out');
    const body = Object.fromEntries([...new FormData(e.target)]);
    try {
      await api('seo/verify', { method: 'POST', body: JSON.stringify(body) });
      await seoPane(pane, { api });
      pane.querySelector('#vf-out').textContent = '저장했어요. 1분쯤 뒤에 확인 버튼을 누르세요.';
    } catch (err) {
      out.textContent = err.message;
    }
  };
  pane.querySelector('#inow').onclick = async () => {
    const out = pane.querySelector('#inow-out');
    out.textContent = '보내는 중이에요…';
    try {
      const r = await api('indexnow', { method: 'POST', body: '{}' });
      out.textContent = `주소 ${fmt(r.count)}개를 보냈어요. ${r.out.map(([n, c]) => `${n} ${c}`).join(' · ')}`;
    } catch (e) {
      out.textContent = e.message;
    }
  };
}
