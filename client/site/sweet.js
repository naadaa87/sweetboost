// 당충전 화면: 방문 기록, 홈, 도감 필터, 메뉴 상세(도장·찜), 디저트 순위, 검색, 신청, 내 도감
import { $, $$, esc, store, pageData, toast } from './util.js';
import { api, me, onUser, showReward, needLogin } from './api.js';
import { mountRecent } from './community.js';
import { BADGES } from '../../content/levels.mjs';
import { rankRow } from '../../content/rank-row.mjs';

// ───────── 방문 기록(KPI) ─────────
const rid = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
function ids() {
  let v = store.get('sb.v');
  let n = 0;
  if (!v) {
    v = rid();
    store.set('sb.v', v);
    n = 1;
  }
  let s = '';
  try {
    s = sessionStorage.getItem('sb.s') || '';
    if (!s) {
      s = rid();
      sessionStorage.setItem('sb.s', s);
    }
  } catch {
    s = `x${v}`;
  }
  return { v, s, n };
}
export function track(e = 'pv', k = '') {
  try {
    const { v, s, n } = ids();
    const u = new URLSearchParams(location.search).get('utm_source') || new URLSearchParams(location.search).get('src') || '';
    const body = JSON.stringify({ v, s, n: e === 'pv' ? n : 0, e, p: location.pathname, k, r: e === 'pv' ? document.referrer : '', u });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/hit', new Blob([body], { type: 'application/json' }));
    else fetch('/api/hit', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
  } catch {}
}
export function initTrack() {
  if (document.body.classList.contains('adminpage')) return;
  track('pv');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="http"]');
    if (a && a.host !== location.host) track('ext', a.host.replace(/^www\./, '').slice(0, 40));
  });
  const p = location.pathname;
  if (p === '/join') track('join_open');
  if (p === '/request') track('book_open');
}

// ───────── 공통 ─────────
export const toItems = (rows) => (rows || []).map((r) => ({ s: r[0], ko: r[1], no: r[2], cat: r[3], tex: r[4].split(' '), sw: r[5], rg: r[6], yr: r[7], set: r[8], corner: r[9], line: r[10], c: r[11] }));
export const pic = (no, size = 's') => `/img/${size}/${no}.webp`;
let statsP = null;
export function stats(fresh = false) {
  if (!statsP || fresh) statsP = api('/api/items/stats').then((r) => (r.error ? { stats: {}, mine: null } : r));
  return statsP;
}
export const scoreOf = (st) => (st ? st[1] * 2 + st[0] + st[2] * 3 : 0);
export function ranked(items, st, kind = 'all') {
  const val = (m) => { const x = st[m.s] || [0, 0, 0]; return kind === 'ate' ? x[1] : kind === 'want' ? x[0] : kind === 'cup' ? x[2] : scoreOf(x); };
  return items.map((m) => ({ ...m, v: val(m), st: st[m.s] || [0, 0, 0] })).sort((a, b) => b.v - a.v || b.st[1] - a.st[1] || a.no - b.no);
}
export async function share(title, text, url = location.href) {
  track('share', location.pathname.split('/').pop().slice(0, 30));
  try {
    if (navigator.share) return await navigator.share({ title, text, url });
    await navigator.clipboard.writeText(url);
    toast('주소를 복사했어요.');
  } catch {}
}
export function initFeedback() {
  const f = $('[data-feedback]');
  if (!f) return;
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ta = $('textarea', f);
    const text = ta.value.trim();
    if (text.length < 2) return toast('내용을 적어 주세요.');
    const r = await api('/api/feedback', { method: 'POST', body: { text, page: location.pathname } });
    if (r.error) return toast(r.error);
    ta.value = '';
    toast('고마워요. 잘 읽어 볼게요.');
  });
}
function paintRank(el, list, unit, top) {
  const max = Math.max(1, ...list.map((m) => m.v));
  el.innerHTML = list.slice(0, top).map((m, i) => rankRow({ slug: m.s, ko: m.ko, line: m.line, no: m.no, v: m.v, w: Math.round((m.v / max) * 100) }, i, unit)).join('') || '<li class="muted">아직 메뉴가 없어요.</li>';
}

// ───────── 홈 ─────────
async function dailyBox() {
  const el = $('#daily');
  if (!el) return;
  const paint = (d) => {
    const total = d.counts[0] + d.counts[1];
    const pct = (i) => (total ? Math.round((d.counts[i] / total) * 100) : 0);
    const voted = d.my != null;
    el.innerHTML = `<div class="dv">${[d.a, d.b].map((t, i) => `<button type="button" class="dvb${voted && d.my === i ? ' on' : ''}" data-p="${i}"><b>${esc(t)}</b>${voted ? `<em>${pct(i)}%</em><i style="width:${pct(i)}%"></i>` : ''}</button>`).join('<span class="vs">VS</span>')}</div><p class="hint">${voted ? `${total.toLocaleString()}명이 골랐어요. 내일 새 질문이 나와요.` : '로그인하고 고르면 결과가 보이고 3P를 받아요.'} <a href="/play/balance">밸런스 게임 더 하기 ›</a></p>`;
    $$('.dvb', el).forEach((b) => (b.onclick = async () => {
      if (voted) return;
      if (!(await needLogin('고르면 다른 사람들의 선택이 보여요.'))) return;
      const r = await api('/api/daily', { method: 'POST', body: { pick: Number(b.dataset.p) } });
      if (r.error) return toast(r.error);
      showReward(r.reward);
      paint(r);
    }));
  };
  const d = await api('/api/daily');
  if (d.error) el.innerHTML = '<p class="muted">질문을 불러오지 못했어요.</p>';
  else paint(d);
}
export async function initHome() {
  const d = pageData();
  const items = toItems(d.items);
  const el = $('#home-rank');
  if (el) {
    const { stats: st } = await stats();
    const list = ranked(items, st);
    const has = list.some((m) => m.v > 0);
    if (has) paintRank(el, list, '점', Number(el.dataset.top) || 5);
    const nt = $('#home-rank-note');
    if (nt) nt.hidden = has;
  }
  dailyBox();
  mountRecent($('#home-posts'));
  onUser((u) => $$('[data-guest]').forEach((a) => { if (u) { a.textContent = '내 등급 보기'; a.href = '/me'; } }));
}

// ───────── 도감 ─────────
export async function initMenu() {
  const input = $('#mq');
  const group = $('#filters');
  if (!input || !group || !$('[data-choice="sort"]',group)) return;
  const choices = $$('[data-choice]',group);
  const tabs = $$('.cc-cats [data-v]',group);
  const container = $('#main .mgrid');
  const cards = $$('.mcard[data-name]', container);
  const url = new URL(location.href);
  const query = url.searchParams;
  const heading = $('#main h1'), note = $('#main .sbCover p'), photo = $('#main .sbArt img:nth-child(2)');
  const initial = [heading?.textContent, note?.textContent, photo?.getAttribute('src')];
  const category = query.get('cat') || url.hash.slice(1);
  let active = tabs.find((tab) => tab.dataset.v === category) || tabs[0];
  let mine = null;
  let lastSort = '';
  const names = cards.map((card) => {
    const name = card.dataset.name.replace(/\s/g,'');
    return [name,cho(name)];
  });
  input.value = query.get('q') || '';
  for (const choice of choices) {
    const value = query.get(choice.dataset.choice);
    if ([...choice.options].some(opt => opt.value === value)) choice.value = value;
  }
  function choose(tab) {
    active = tab;
    for (const x of tabs) x.setAttribute('aria-pressed', String(tab === x));
    const bar = tab.parentElement;
    const left = tab.getBoundingClientRect().left - bar.getBoundingClientRect().left;
    if (left < 0 || left+tab.offsetWidth > bar.clientWidth) bar.scrollLeft += left-16;
    if (heading) heading.textContent = tab.dataset.v ? tab.textContent : initial[0];
    if (note) note.textContent = tab.dataset.note || initial[1];
    if (photo && initial[2]) photo.src = tab.dataset.img || initial[2];
  }
  function apply(sync = true) {
    const f = Object.fromEntries(choices.map(el => [el.dataset.choice,el.value]));
    f.cat = active.dataset.v;
    f.q = input.value.trim();
    const kw = f.q.toLowerCase().replace(/\s/g,'');
    const field = /^[ㄱ-ㅎ]+$/.test(kw) ? 1 : 0;
    let n = 0;
    cards.forEach((c,i) => {
      const d = c.dataset;
      const sw = Number(d.sw);
      const sweet = !f.sw || (f.sw === 'low' ? sw <= 2 : f.sw === 'mid' ? sw === 3 : f.sw === 'high' ? sw >= 4 : sw === +f.sw);
      let ok = sweet && (!f.cat || d.cat === f.cat) && (!f.tex || d.tex.split(' ').includes(f.tex)) && (!f.rg || d.rg === f.rg) && (!kw || names[i][field].includes(kw));
      if (ok && f.mine && mine) ok = f.mine === 'ate' ? mine.ate.includes(d.slug) : f.mine === 'want' ? mine.want.includes(d.slug) : !mine.ate.includes(d.slug);
      c.hidden = !ok;
      if (ok) n++;
    });
    if (lastSort !== f.sort) {
      const ordered = [...cards];
      if (f.sort === 'name') ordered.sort((a,b) => a.dataset.name.localeCompare(b.dataset.name,'ko'));
      if (f.sort === 'sweet' || f.sort === 'plain') ordered.sort((a,b) => (a.dataset.sw-b.dataset.sw)*(f.sort === 'sweet' ? -1 : 1));
      container.append(...ordered);
      lastSort = f.sort;
    }
    $('#mcount').textContent = `${n}가지 메뉴`;
    $('#mempty').hidden = n > 0;
    if (sync) {
      for (const [key,value] of Object.entries(f)) if (value) query.set(key,value); else query.delete(key);
      if (tabs.some(t => t.dataset.v === url.hash.slice(1))) url.hash = '';
      history.replaceState(history.state,'',url.toString());
    }
  }
  const record = $('[data-choice="mine"]',group);
  group.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-v]');
    if (tab) choose(tab);
    else if (e.target.closest('.cc-reset')) {
      choose(tabs[0]);
      for (const choice of choices) choice.value = '';
      input.value = '';
    } else return;
    apply();
  });
  group.addEventListener('change', async (e) => {
    if (e.target === record && record.value) {
      const result = await stats();
      mine = result.mine;
      if (!mine && record.value) {
        record.value = '';
        await needLogin('로그인하면 먹어 본 메뉴와 찜한 메뉴만 골라 볼 수 있어요.');
      }
    }
    apply();
  });
  input.addEventListener('input', () => apply());
  document.addEventListener('coral:refresh',e=>{
    mine = e.detail.mine;
    if (mine) {
      cards.forEach(c=>c.classList.toggle('want',mine.want.includes(c.dataset.slug)));
      if (record.value) apply(false);
    }
  });
  choose(active);
  apply(false);
  const r = await stats();
  mine = r.mine;
  if (mine) {
    cards.forEach((c) => {
      if (mine.ate.includes(c.dataset.slug)) c.classList.add('ate');
      if (mine.want.includes(c.dataset.slug)) c.classList.add('want');
    });
    if (record.value) apply(false);
  } else if (record.value) {
    record.value = '';
    await needLogin('로그인하면 먹어 본 메뉴와 찜한 메뉴만 골라 볼 수 있어요.');
  }
}
// 목록 카드에 내 도장 표시
export async function markCards() {
  const cards = $$('.mcard[data-slug]');
  if (!cards.length) return;
  const r = await stats();
  if (!r.mine) return;
  cards.forEach((c) => { if (r.mine.ate.includes(c.dataset.slug)) c.classList.add('ate'); if (r.mine.want.includes(c.dataset.slug)) c.classList.add('want'); });
}

// ───────── 메뉴 상세 ─────────
export async function initItem() {
  const d = pageData();
  const box = $('[data-marks]');
  if (!box) return;
  const slug = d.slug;
  let r = await stats();
  const paint = () => {
    const st = r.stats[slug] || [0, 0, 0];
    $('[data-n="ate"]', box).textContent = st[1];
    $('[data-n="want"]', box).textContent = st[0];
    if (r.mine) {
      $('[data-mark="ate"]', box).setAttribute('aria-pressed', String(r.mine.ate.includes(slug)));
      $('[data-mark="want"]', box).setAttribute('aria-pressed', String(r.mine.want.includes(slug)));
    }
    const all = Object.entries(r.stats).map(([s, x]) => [s, scoreOf(x)]).sort((a, b) => b[1] - a[1]);
    const idx = all.findIndex((x) => x[0] === slug);
    const sc = scoreOf(st);
    $('[data-charge]').innerHTML = sc > 0 ? `충전 지수 <b>${sc}</b> · 전체 <b>${idx + 1}</b>위 <a href="/rank">순위 보기 ›</a>` : '아직 집계 전이에요. 첫 도장을 찍어 주세요. <a href="/rank">순위 기준 ›</a>';
  };
  paint();
  $$('[data-mark]', box).forEach((b) => (b.onclick = async () => {
    const kind = b.dataset.mark;
    if (!(await needLogin(kind === 'ate' ? '도장을 찍으면 내 도감에 남고 순위에 반영돼요.' : '찜해 두면 내 것에서 모아 볼 수 있어요.'))) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.disabled = true;
    const x = await api('/api/mark', { method: 'POST', body: { slug, kind, on } });
    b.disabled = false;
    if (x.error) return toast(x.error);
    track('mark', `${kind}:${slug}`.slice(0, 40));
    if (x.reward) showReward(x.reward);
    else toast(on ? (kind === 'ate' ? '도장을 찍었어요.' : '찜했어요.') : '취소했어요.');
    r = await stats(true);
    document.dispatchEvent(new CustomEvent("coral:refresh", { detail: r }));
    paint();
  }));
  $('[data-share]', box).onclick = () => share(`${d.name} · 당충전`, `${d.name}, 먹어 봤어요?`);
  mountRecent($('[data-recent]'), slug).then(() => {
    const el = $('[data-recent]');
    if (el) el.innerHTML = el.innerHTML.replace('아직 이 게임 이야기가 없어요', '아직 이 메뉴 후기가 없어요');
  });
}

// ───────── 디저트 순위 ─────────
export async function initRankItems() {
  const items = toItems(pageData().items);
  const el = $('#rank-items');
  const s = { kind: 'all', cat: '' };
  const NOTE = { all: '충전 지수 = 먹어봤어요×2 + 먹고 싶어요×1 + 월드컵 우승×3', ate: '회원이 먹어봤어요 도장을 찍은 수', want: '회원이 먹고 싶어요로 찜한 수', cup: '디저트 월드컵에서 우승한 횟수' };
  const UNIT = { all: '점', ate: '도장', want: '찜', cup: '우승' };
  const { stats: st } = await stats();
  const draw = () => {
    let list = ranked(items.filter((m) => !s.cat || m.cat === s.cat), st, s.kind);
    const has = list.some((m) => m.v > 0);
    if (!has) list = [...list.filter((m) => m.set === 'now'), ...list.filter((m) => m.set !== 'now')];
    $('#rk-note').textContent = has ? NOTE[s.kind] : `${NOTE[s.kind]} · 아직 표가 모이지 않아 ‘지금 뜨는 한입’부터 보여 드려요. 첫 도장을 찍으면 순위가 매겨져요.`;
    paintRank(el, list, UNIT[s.kind], 50);
  };
  $('#rk-kind').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    s.kind = b.dataset.v;
    $$('#rk-kind button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  });
  $('#rk-cat').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    s.cat = b.dataset.c;
    $$('#rk-cat button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  });
  draw();
}

// ───────── 검색 ─────────
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const cho = (t) => Array.from(t).map((c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n <= 11171 ? CHO[Math.floor(n / 588)] : c; }).join('');
export function initSearch() {
  const d = pageData();
  const items = toItems(d.items);
  const input = $('#sq');
  const out = $('#sres');
  const HOT = ['두쫀쿠', '소금빵', '딸기 케이크', '바스크 치즈케이크', '에그커피', '성심당', '케이크 호수', '우베'];
  $('#shot').innerHTML = HOT.map((h) => `<button type="button" class="chip" data-h="${h}">${h}</button>`).join('');
  let sent = '';
  const run = (log) => {
    const q = input.value.trim().toLowerCase();
    if (!q && location.search) history.replaceState(null, '', '/search');
    if (!q) return (out.innerHTML = '<p class="muted">찾고 싶은 디저트나 가게 이름을 적어 주세요. 초성(예: ㄷㅉㅋ)으로도 찾을 수 있어요.</p>');
    const isCho = /^[ㄱ-ㅎ\s]+$/.test(q);
    const hit = (t) => (isCho ? cho(t).replace(/\s/g, '').includes(q.replace(/\s/g, '')) : t.toLowerCase().includes(q));
    const im = items.filter((m) => hit(`${m.ko} ${d.aka[m.s] || ''} ${m.c} ${m.line}`));
    const sm = d.shops.filter((x) => hit(`${x[1]} ${x[2]} ${x[3]}`));
    const gm = d.guides.filter((x) => hit(`${x[1]} ${x[2]}`));
    const wm = (d.words || []).filter((x) => hit(`${x[1]} ${x[3]}`));
    const total = im.length + sm.length + gm.length + wm.length;
    if (log && q !== sent) {
      sent = q;
      track(total ? 'search' : 'search0', q.slice(0, 40));
    }
    history.replaceState(null, '', `/search?q=${encodeURIComponent(q)}`);
    out.innerHTML = total
      ? `${im.length ? `<h2>디저트·음료 ${im.length}</h2><div class="mgrid">${im.slice(0, 40).map((m) => `<a class="mcard" href="/menu/${m.s}"><span class="ph"><img src="${pic(m.no)}" alt="${esc(m.ko)}" width="560" height="560" loading="lazy"></span><span class="bd"><span class="mt">${esc(m.c)}</span><b>${esc(m.ko)}</b><span class="ln">${esc(m.line)}</span></span></a>`).join('')}</div>` : ''}${sm.length ? `<h2>가게 ${sm.length}</h2><ul class="s-list">${sm.map((x) => `<li><a href="/shop/${x[0]}"><b>${esc(x[1])}</b><small>${esc(x[2])} · ${esc(x[3])}</small></a></li>`).join('')}</ul>` : ''}${wm.length ? `<h2>용어 ${wm.length}</h2><ul class="s-list">${wm.map((x) => `<li><a href="/glossary#${x[0]}"><b>${esc(x[1])}</b><small>${esc(x[2])}</small></a></li>`).join('')}</ul>` : ''}${gm.length ? `<h2>읽을거리 ${gm.length}</h2><ul class="s-list">${gm.map((x) => `<li><a href="/guide/${x[0]}"><b>${esc(x[1])}</b><small>${esc(x[2])}</small></a></li>`).join('')}</ul>` : ''}`
      : `<p class="muted">‘${esc(q)}’에 맞는 결과가 없어요. 다른 이름으로 찾아보거나 <a href="/request?type=tip">제보해 주세요</a>.</p>`;
  };
  $('#sform').addEventListener('submit', (e) => { e.preventDefault(); run(true); });
  let t = 0;
  input.addEventListener('input', () => { clearTimeout(t); run(false); t = setTimeout(() => run(true), 1200); });
  $('#shot').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (b) { input.value = b.dataset.h; run(true); } });
  input.value = new URLSearchParams(location.search).get('q') || '';
  run(!!input.value);
  input.focus();
}

// ───────── 신청(찾아 드려요·제보·제휴) ─────────
export function initBook() {
  const root = $('#book');
  if (!root) return;
  const types = JSON.parse(root.dataset.types);
  const hints = JSON.parse(root.dataset.hints);
  const q = new URLSearchParams(location.search);
  let type = types[q.get('type')] ? q.get('type') : 'cake';
  const KINDS = ['생일', '기념일', '부모님·어른', '회사·단체', '결혼·돌잔치', '답례품', '기타'];
  root.innerHTML = `<form class="form panel" id="bf">
    <div class="seg wrap-seg" id="b-type">${Object.entries(types).map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${k === type}">${esc(l)}</button>`).join('')}</div>
    <p class="hint" id="b-hint"></p>
    <div class="row2"><label><span>이름(담당자) <em>*</em></span><input class="inp" name="name" maxlength="30" required></label><label><span>가게·회사 이름</span><input class="inp" name="org" maxlength="60"></label></div>
    <div class="row2"><label><span>전화번호</span><input class="inp" name="phone" inputmode="tel" maxlength="13" placeholder="010-0000-0000"></label><label><span>이메일</span><input class="inp" name="email" type="email" maxlength="120"></label></div>
    <div class="row2" data-only="cake group"><label><span>어떤 자리인가요</span><select class="inp" name="kind"><option value="">고르지 않음</option>${KINDS.map((k) => `<option>${k}</option>`).join('')}</select></label><label><span>필요한 날짜</span><input class="inp" name="date" type="date"></label></div>
    <div class="row2"><label data-only="cake group"><span>인원</span><input class="inp" name="people" type="number" min="0" max="5000" inputmode="numeric"></label><label><span>지역·장소</span><input class="inp" name="place" maxlength="60" placeholder="예: 서울 마포구"></label></div>
    <label><span>내용</span><textarea class="ta" name="msg" rows="5" maxlength="1000"></textarea></label>
    <input name="hp" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    <label class="check"><input type="checkbox" name="agree" required><span>상담을 위해 이름과 연락처를 수집·이용하는 데 동의해요. 처리 뒤 1년간 보관하고 지워요. <a href="/policy/privacy" target="_blank">처리방침</a></span></label>
    <p class="err" id="b-err"></p>
    <button class="btn red big">보내기</button>
  </form>`;
  const form = $('#bf');
  const sync = () => {
    $('#b-hint').textContent = hints[type] || '';
    $$('[data-only]', form).forEach((el) => (el.hidden = !el.dataset.only.split(' ').includes(type)));
    $$('#b-type button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === type)));
  };
  $('#b-type').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { type = b.dataset.v; sync(); } });
  sync();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(form).entries());
    const r = await api('/api/book', { method: 'POST', body: { ...fd, type, agree: !!fd.agree, src: q.get('src') || '' } });
    if (r.error) return ($('#b-err').textContent = r.error);
    track('book_done', type);
    root.innerHTML = `<div class="panel done"><h2>접수했어요</h2><p>접수번호 <b class="code">${esc(r.code)}</b></p><p class="muted">적어 주신 연락처로 답을 드릴게요. 접수번호와 전화번호 끝 4자리로 아래에서 진행 상황을 볼 수 있어요.</p><div class="btn-row"><a class="btn" href="/">처음으로</a><a class="btn" href="/menu">도감 보기</a></div></div>`;
  });
  const chk = $('#book-check');
  if (chk) chk.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(chk);
    const r = await api(`/api/book/check?code=${encodeURIComponent(fd.get('code'))}&tail=${encodeURIComponent(fd.get('tail'))}`);
    $('#book-check-out').textContent = r.error ? r.error : `${r.row.type} · ${r.row.statusLabel} (접수 ${new Date(r.row.created).toLocaleDateString('ko-KR')})`;
  });
}

// ───────── 내 것: 도감 진행률·찜·신청 ─────────
export async function initMeExtra() {
  const slot = $('#me-extra');
  if (!slot) return;
  const m = await me();
  if (!m.user) return;
  const items = toItems(pageData().items);
  const [r, b] = await Promise.all([stats(true), api('/api/book/mine')]);
  const mine = r.mine || { ate: [], want: [] };
  const by = Object.fromEntries(items.map((x) => [x.s, x]));
  const ate = mine.ate.filter((s) => by[s]);
  const want = mine.want.filter((s) => by[s] && !ate.includes(s));
  const pct = Math.round((ate.length / items.length) * 100);
  const rgN = new Set(ate.map((s) => by[s].rg)).size;
  slot.innerHTML = `<section class="panel"><div class="panel-h"><h2>내 도감</h2><a href="/menu">도감 펼치기 ›</a></div>
    <div class="dex"><div class="dex-bar"><i style="width:${pct}%"></i></div><p><b>${ate.length}</b> / ${items.length}가지 · ${pct}% 충전 · ${rgN}개 권역</p></div>
    ${ate.length ? `<div class="stamps">${ate.map((s) => `<a href="/menu/${s}" title="${esc(by[s].ko)}"><img src="${pic(by[s].no)}" alt="${esc(by[s].ko)}" width="72" height="72" loading="lazy"></a>`).join('')}</div>` : '<p class="muted">아직 도장이 없어요. 먹어 본 디저트를 찾아 도장을 찍어 보세요.</p>'}</section>
  <section class="panel"><div class="panel-h"><h2>먹고 싶어요 ${want.length}</h2></div>${want.length ? `<div class="stags">${want.map((s) => `<a class="chip" href="/menu/${s}">${esc(by[s].ko)}</a>`).join('')}</div>` : '<p class="muted">찜한 메뉴가 없어요.</p>'}</section>
  <section class="panel"><div class="panel-h"><h2>내 신청</h2><a href="/request">새로 신청 ›</a></div>${(b.rows || []).length ? `<ul class="rec-list">${b.rows.map((x) => `<li><a href="/request"><span>${esc(x.code)} · ${esc(x.type)}</span><b>${esc(x.statusLabel)}</b></a></li>`).join('')}</ul>` : '<p class="muted">신청한 내역이 없어요.</p>'}</section>`;
}
export { BADGES };
