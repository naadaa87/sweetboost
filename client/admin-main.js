// 당충전 관리 화면(/admin) — KPI, 신청, 메뉴 통계, 회원, 게시판, 신고, 기록, 의견, 검색 노출, 설정, 관리 기록
import { MENU } from '../content/menu.mjs';
import { PANES } from './admin-members.js';
import { kpiPane, bookPane, seoPane } from './admin-sweet.js';
Object.assign(PANES, { kpi: kpiPane, book: bookPane, seo: seoPane });

const root = document.getElementById('admin');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const KEY = 'sb.adminKey';
let key = sessionStorage.getItem(KEY) || '';
let tab = 'kpi';
let who = { name: '', role: 'admin' };

async function api(path, opt = {}) {
  const headers = { 'content-type': 'application/json', ...(opt.headers || {}) };
  if (key) headers['x-admin-key'] = key;
  const res = await fetch(`/api/admin/${path}`, { ...opt, credentials: 'same-origin', headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `오류 ${res.status}`);
  return data;
}
const date = (t) => new Date(t).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' });

function login(msg = '') {
  root.innerHTML = `<div class="panel" style="max-width:420px;margin:40px auto"><h2>관리자 로그인</h2>
    <p class="hint">Cloudflare에 넣어 둔 ADMIN_KEY 값을 입력하세요. 이 탭을 닫으면 다시 입력해야 해요.<br>관리자·운영진 역할을 받은 회원은 <a href="/login?next=/admin">당충전에 로그인</a>한 채로 이 화면을 열면 바로 들어와요.</p>
    <form id="lf" style="margin-top:12px;display:grid;gap:10px"><input class="inp" type="password" id="k" autocomplete="current-password" placeholder="관리자 비밀번호"><button class="btn coral big">들어가기</button><p class="err">${esc(msg)}</p></form></div>`;
  document.getElementById('lf').onsubmit = async (e) => {
    e.preventDefault();
    key = document.getElementById('k').value.trim();
    try {
      who = await api('whoami');
      sessionStorage.setItem(KEY, key);
      render();
    } catch (err) {
      login(err.message);
    }
  };
}

function tabs() {
  const ALL = [['kpi', 'KPI'], ['book', '신청·제보'], ['items', '메뉴 통계'], ['dash', '회원 요약'], ['members', '회원'], ['posts', '게시판'], ['reports', '신고'], ['scores', '퀴즈 기록'], ['feedback', '의견'], ['seo', '검색 노출'], ['settings', '설정'], ['log', '관리 기록']];
  const T = who.role === 'admin' ? ALL : ALL.filter(([k]) => ['dash', 'posts', 'reports'].includes(k));
  if (!T.some(([k]) => k === tab)) tab = 'dash';
  return `<div class="adm-tools" style="justify-content:space-between"><span class="muted"><b>${esc(who.name)}</b> · ${who.role === 'admin' ? '관리자' : '운영진'}</span><a href="#" data-out class="tbtn">나가기</a></div><nav class="adm-tabs">${T.map(([k, l]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${l}</button>`).join('')}</nav><div id="pane"></div>`;
}

async function render() {
  root.innerHTML = tabs();
  root.querySelectorAll('[data-tab]').forEach((a) => (a.onclick = (e) => {
    e.preventDefault();
    tab = a.dataset.tab;
    render();
  }));
  root.querySelector('[data-out]').onclick = (e) => {
    e.preventDefault();
    sessionStorage.removeItem(KEY);
    key = '';
    location.href = '/';
  };
  const pane = document.getElementById('pane');
  pane.innerHTML = '<p class="muted">불러오는 중이에요…</p>';
  try {
    if (PANES[tab]) await PANES[tab](pane, { api, role: who.role, render });
    else if (tab === 'items') await items(pane);
    else await feedback(pane);
  } catch (err) {
    if (/비밀번호|권한이 필요/.test(err.message)) return login(err.message);
    pane.innerHTML = `<p class="err">${esc(err.message)}</p>`;
  }
}

// 메뉴별 도장·찜·월드컵 우승과 충전 지수
async function items(pane) {
  const { rows } = await api('items');
  const by = Object.fromEntries(MENU.map((m) => [m.slug, m]));
  const sum = rows.reduce((a, r) => ({ ate: a.ate + r.ate, want: a.want + r.want, cup: a.cup + r.cup }), { ate: 0, want: 0, cup: 0 });
  pane.innerHTML = `<div class="adm-cards"><div class="adm-card"><small>도장 합계</small><b>${sum.ate.toLocaleString()}</b></div><div class="adm-card"><small>찜 합계</small><b>${sum.want.toLocaleString()}</b></div><div class="adm-card"><small>월드컵 우승 합계</small><b>${sum.cup.toLocaleString()}</b></div><div class="adm-card"><small>표가 있는 메뉴</small><b>${rows.filter((r) => r.score > 0).length} / ${MENU.length}</b></div></div>
  <p class="hint">충전 지수 = 먹어봤어요×2 + 먹고 싶어요×1 + 월드컵 우승×3. 공개 순위 페이지와 같은 계산이에요.</p>
  ${rows.length ? `<table class="policy" style="width:100%"><tr><th>순위</th><th>메뉴</th><th>충전 지수</th><th>도장</th><th>찜</th><th>월드컵 우승</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td><a href="/menu/${esc(r.slug)}" target="_blank">${esc((by[r.slug] || {}).ko || r.slug)}</a></td><td><b>${r.score}</b></td><td>${r.ate}</td><td>${r.want}</td><td>${r.cup}</td></tr>`).join('')}</table>` : '<p class="muted">아직 표가 없어요.</p>'}`;
}

async function feedback(pane) {
  const { rows } = await api('feedback');
  pane.innerHTML = rows.length
    ? `<div style="display:grid;gap:8px">${rows.map((r) => `<div class="panel"><div class="kv"><span class="muted" style="font-size:13px">${date(r.created)} · ${esc(r.page || '')}</span><button class="btn sm ghost" data-del="${r.id}">지우기</button></div><p style="white-space:pre-wrap">${esc(r.text)}</p></div>`).join('')}</div>`
    : '<p class="muted">아직 의견이 없어요.</p>';
  pane.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    await api(`feedback/${b.dataset.del}`, { method: 'DELETE' });
    render();
  }));
}

// 키가 있거나, 관리자·운영진으로 로그인한 회원이면 바로 들어간다
api('whoami')
  .then((w) => {
    who = w;
    render();
  })
  .catch(() => login());
