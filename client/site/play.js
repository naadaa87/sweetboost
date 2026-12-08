// 당충전 놀이터: 월드컵, 유형 테스트, 오늘의 한입, 밸런스, 퀴즈 3종, 케이크 호수 계산기, 레터링 문구
import { $, $$, esc, store, pageData, toast, shuffle, pick } from './util.js';
import { api, me, reportPlay, reportSolo } from './api.js';
import { toItems, pic, track, share } from './sweet.js';
import { fmtScore, soloById } from '../../content/levels.mjs';

const root = () => $('#play');
const card = (m, extra = '') => `<img src="${pic(m.no, 'm')}" alt="${esc(m.ko)}" width="640" height="640">${extra}`;
const played = (id) => { reportPlay(id); track('play', id); };

// 기록 놀이의 순위판
async function board(game) {
  const el = $('#solo-board');
  if (!el) return;
  const r = await api(`/api/rank?kind=game&game=${game}`);
  const rows = (r.rows || []).slice(0, 10);
  const mine = store.get(`sb.best.${game}`);
  el.innerHTML = `${rows.length ? `<ol class="mini-rank">${rows.map((x, i) => `<li><span>${i + 1}</span><b>${esc(x.nick)}</b><em>${esc(fmtScore(game, x.value))}</em></li>`).join('')}</ol>` : '<p class="muted">아직 기록이 없어요. 첫 기록의 주인공이 되어 보세요.</p>'}${mine != null ? `<p class="hint">이 기기의 내 기록 ${esc(fmtScore(game, mine))}</p>` : ''}`;
}
async function saveScore(game, score) {
  const s = soloById[game];
  const prev = store.get(`sb.best.${game}`);
  const better = prev == null || (s.better === 'low' ? score < prev : score > prev);
  if (better) store.set(`sb.best.${game}`, score);
  track('play', game);
  const r = await reportSolo(game, score);
  board(game);
  return { ...r, localBest: better };
}
const resultTail = (r, game) => (r.guest ? `<p class="hint">로그인하면 기록이 회원 랭킹에 올라가고 포인트를 받아요. <a href="/login?next=${encodeURIComponent(location.pathname)}">로그인 ›</a></p>` : r.rank ? `<p class="hint">전체 ${r.total}명 가운데 ${r.rank}위${r.isBest ? ' · 내 최고 기록!' : ''}</p>` : '');

// ───────── 디저트 월드컵 ─────────
function worldcup() {
  const d = pageData();
  const items = toItems(d.items);
  const el = root();
  const start = () => {
    el.innerHTML = `<div class="setup"><h2>어떤 판으로 할까요?</h2><div class="seg" id="wc-n"><button data-v="8">8강</button><button data-v="16" aria-pressed="true">16강</button><button data-v="32">32강</button></div><div class="chips" id="wc-c"><button class="chip" data-c="" aria-pressed="true">전체</button><button class="chip" data-c="now">지금 뜨는</button><button class="chip" data-c="kr">한국</button>${d.cats.map(([k, l]) => `<button class="chip" data-c="${k}">${esc(l)}</button>`).join('')}</div><button class="btn red big" id="wc-go">시작</button></div>`;
    let n = 16;
    let c = '';
    $('#wc-n').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; n = Number(b.dataset.v); $$('#wc-n button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
    $('#wc-c').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; c = b.dataset.c; $$('#wc-c button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
    $('#wc-go').onclick = () => {
      let pool = items.filter((m) => !c || (c === 'now' ? m.set === 'now' : c === 'kr' ? m.rg === 'kr' : m.cat === c));
      if (pool.length < 8) return toast('메뉴가 모자라요. 다른 분류를 골라 주세요.');
      let size = n;
      while (size > pool.length) size /= 2;
      run(shuffle(pool.slice()).slice(0, size));
    };
  };
  const run = (list) => {
    let round = list;
    let next = [];
    let i = 0;
    const show = () => {
      if (round.length === 1) return done(round[0]);
      const a = round[i];
      const b = round[i + 1];
      const label = round.length === 2 ? '결승' : `${round.length}강`;
      el.innerHTML = `<div class="wc"><p class="wc-h"><b>${label}</b> ${i / 2 + 1} / ${round.length / 2}</p><div class="wc-pair">${[a, b].map((m, k) => `<button type="button" class="wc-card" data-k="${k}">${card(m)}<b>${esc(m.ko)}</b><small>${esc(m.line)}</small></button>`).join('<span class="vs">VS</span>')}</div></div>`;
      $$('.wc-card', el).forEach((btn) => (btn.onclick = () => {
        next.push(btn.dataset.k === '0' ? a : b);
        i += 2;
        if (i >= round.length) { round = next; next = []; i = 0; }
        show();
      }));
    };
    show();
  };
  const done = async (m) => {
    played('worldcup');
    track('cup', m.s);
    api('/api/cup', { method: 'POST', body: { winner: m.s } });
    el.innerHTML = `<div class="wc-win"><small>오늘의 우승</small>${card(m)}<h2>${esc(m.ko)}</h2><p>${esc(m.line)}</p><div class="btn-row"><a class="btn red" href="/menu/${m.s}">자세히 보기</a><button class="btn" id="wc-share">결과 공유</button><button class="btn ghost" id="wc-again">다시 하기</button></div><p class="hint">우승 결과는 <a href="/rank">디저트 순위</a>의 충전 지수에 더해져요.</p></div>`;
    $('#wc-again').onclick = start;
    $('#wc-share').onclick = () => share('디저트 월드컵 · 당충전', `내 우승 디저트는 ${m.ko}!`, `${location.origin}/play/worldcup`);
  };
  start();
}

// ───────── 유형 테스트 ─────────
function typeTest() {
  const d = pageData();
  const el = root();
  const res = (code) => {
    const t = d.types[code];
    played('type');
    history.replaceState(null, '', `?r=${code}`);
    el.innerHTML = `<div class="type-res"><small>내 당충전 유형</small><h2>${esc(t.name)}</h2><p class="one">${esc(t.line)}</p><p>${esc(t.desc)}</p><h3>잘 맞는 한입</h3><div class="type-menu">${t.menu.map(([s, n, no]) => `<a href="/menu/${s}"><img src="${pic(no)}" alt="${esc(n)}" width="200" height="200"><b>${esc(n)}</b></a>`).join('')}</div><div class="btn-row"><button class="btn red" id="t-share">결과 공유</button><button class="btn" id="t-again">다시 하기</button><a class="btn ghost" href="/play/worldcup">월드컵 하러 가기</a></div><details class="all-types"><summary>여덟 가지 유형 모두 보기</summary><ul>${Object.values(d.types).map((x) => `<li><b>${esc(x.name)}</b> — ${esc(x.line)}</li>`).join('')}</ul></details></div>`;
    $('#t-again').onclick = () => { history.replaceState(null, '', location.pathname); intro(); };
    $('#t-share').onclick = () => share('당충전 유형 테스트', `나는 ‘${t.name}’ — ${t.line}`);
  };
  const quiz = () => {
    const sc = {};
    let i = 0;
    const show = () => {
      if (i >= d.q.length) {
        const code = `${(sc.D || 0) >= (sc.F || 0) ? 'D' : 'F'}${(sc.N || 0) >= (sc.C || 0) ? 'N' : 'C'}${(sc.S || 0) >= (sc.P || 0) ? 'S' : 'P'}`;
        return res(code);
      }
      const q = d.q[i];
      el.innerHTML = `<div class="tq"><div class="prog"><i style="width:${(i / d.q.length) * 100}%"></i></div><p class="tq-n">${i + 1} / ${d.q.length}</p><h2>${esc(q.q)}</h2><div class="tq-a">${[q.a, q.b].map((x) => `<button type="button" class="btn big" data-k="${x[1]}">${esc(x[0])}</button>`).join('')}</div></div>`;
      $$('.tq-a button', el).forEach((b) => (b.onclick = () => { sc[b.dataset.k] = (sc[b.dataset.k] || 0) + 1; i++; show(); }));
    };
    show();
  };
  const intro = () => {
    el.innerHTML = `<div class="setup"><h2>아홉 가지 질문에 답해 보세요</h2><p class="muted">1분이면 끝나요. 정답은 없고, 끌리는 쪽을 고르면 돼요.</p><button class="btn red big" id="t-go">시작</button></div>`;
    $('#t-go').onclick = quiz;
  };
  const r = new URLSearchParams(location.search).get('r');
  if (r && d.types[r]) res(r);
  else intro();
}

// ───────── 오늘의 한입 뽑기 ─────────
function today() {
  const d = pageData();
  const items = toItems(d.items);
  const el = root();
  el.innerHTML = `<div class="setup"><div class="chips" id="td-c"><button class="chip" data-c="" aria-pressed="true">아무거나</button>${d.cats.map(([k, l]) => `<button class="chip" data-c="${k}">${esc(l)}</button>`).join('')}</div><div class="seg" id="td-s"><button data-v="" aria-pressed="true">당도 상관없음</button><button data-v="low">담백하게</button><button data-v="high">달달하게</button></div><button class="btn red big" id="td-go">뽑기</button></div><div id="td-out"></div>`;
  let c = '';
  let s = '';
  $('#td-c').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; c = b.dataset.c; $$('#td-c button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
  $('#td-s').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; s = b.dataset.v; $$('#td-s button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
  $('#td-go').onclick = () => {
    const pool = items.filter((m) => (!c || m.cat === c) && (!s || (s === 'low' ? m.sw <= 2 : m.sw >= 4)));
    if (!pool.length) return toast('조건에 맞는 메뉴가 없어요.');
    const out = $('#td-out');
    let n = 0;
    const spin = setInterval(() => {
      const m = pick(pool);
      out.innerHTML = `<div class="td-card spin">${card(m)}<h2>${esc(m.ko)}</h2></div>`;
      if (++n > 12) {
        clearInterval(spin);
        played('today');
        out.innerHTML = `<div class="td-card">${card(m)}<small>${esc(m.c)}</small><h2>${esc(m.ko)}</h2><p>${esc(m.line)}</p><div class="btn-row"><a class="btn red" href="/menu/${m.s}">자세히 보기</a><a class="btn" href="https://map.naver.com/p/search/${encodeURIComponent(m.ko)}" target="_blank" rel="noopener nofollow">근처에서 찾기</a></div></div>`;
        $('#td-go').textContent = '다시 뽑기';
      }
    }, 90);
  };
}

// ───────── 밸런스 게임 ─────────
function balance() {
  const d = pageData();
  const el = root();
  const qs = shuffle(d.q.slice());
  let i = 0;
  const picks = store.get('sb.bal', {});
  const show = () => {
    if (i === 3) played('balance');
    const q = qs[i % qs.length];
    el.innerHTML = `<div class="bal"><p class="tq-n">${(i % qs.length) + 1} / ${qs.length}</p><div class="wc-pair text">${[q.a, q.b].map((t, k) => `<button type="button" class="bal-card" data-k="${k}"><b>${esc(t)}</b></button>`).join('<span class="vs">VS</span>')}</div><div class="btn-row"><button class="btn" id="b-next">넘기기</button></div><p class="hint">친구와 번갈아 고르고, 이유를 한 문장으로 말해 보세요.</p></div>`;
    $$('.bal-card', el).forEach((b) => (b.onclick = () => {
      picks[`${q.a}|${q.b}`] = Number(b.dataset.k);
      store.set('sb.bal', picks);
      b.classList.add('on');
      setTimeout(() => { i++; show(); }, 380);
    }));
    $('#b-next').onclick = () => { i++; show(); };
  };
  show();
}

// ───────── 사진 퀴즈(10문제) ─────────
function photoQuiz() {
  const items = toItems(pageData().items);
  const el = root();
  const intro = () => {
    el.innerHTML = `<div class="setup"><h2>사진을 보고 이름을 맞혀 보세요</h2><p class="muted">열 문제예요. 한 문제에 100점, 빨리 맞히면 최대 50점을 더 받아요.</p><button class="btn red big" id="q-go">시작</button></div>`;
    $('#q-go').onclick = run;
  };
  const run = () => {
    const qs = shuffle(items.slice()).slice(0, 10);
    let i = 0;
    let score = 0;
    let right = 0;
    const show = () => {
      if (i >= qs.length) return end();
      const m = qs[i];
      const opts = shuffle([m, ...shuffle(items.filter((x) => x.s !== m.s && x.cat === m.cat)).slice(0, 3)]);
      while (opts.length < 4) opts.push(pick(items.filter((x) => !opts.includes(x))));
      const t0 = Date.now();
      el.innerHTML = `<div class="quiz"><p class="tq-n">${i + 1} / 10 · ${score}점</p><div class="q-ph">${card(m)}</div><div class="q-opts">${opts.map((o) => `<button type="button" class="btn" data-s="${o.s}">${esc(o.ko)}</button>`).join('')}</div></div>`;
      $$('.q-opts button', el).forEach((b) => (b.onclick = () => {
        const ok = b.dataset.s === m.s;
        $$('.q-opts button', el).forEach((x) => { x.disabled = true; if (x.dataset.s === m.s) x.classList.add('ok'); });
        if (ok) { right++; score += 100 + Math.max(0, 50 - Math.floor((Date.now() - t0) / 200)); } else b.classList.add('no');
        setTimeout(() => { i++; show(); }, ok ? 550 : 1100);
      }));
    };
    const end = async () => {
      el.innerHTML = `<div class="q-end"><small>사진 퀴즈 결과</small><h2>${score}점</h2><p>열 문제 가운데 ${right}문제를 맞혔어요.</p><div id="q-tail"></div><div class="btn-row"><button class="btn red" id="q-again">다시 하기</button><button class="btn" id="q-share">공유</button><a class="btn ghost" href="/play/speed">스피드 퀴즈</a></div></div>`;
      $('#q-again').onclick = run;
      $('#q-share').onclick = () => share('디저트 사진 퀴즈 · 당충전', `디저트 사진 퀴즈 ${score}점! 넌 몇 점?`);
      $('#q-tail').innerHTML = resultTail(await saveScore('quiz', score), 'quiz');
    };
    show();
  };
  intro();
  board('quiz');
}

// ───────── 60초 스피드 퀴즈 ─────────
function speed() {
  const items = toItems(pageData().items);
  const el = root();
  const intro = () => {
    el.innerHTML = `<div class="setup"><h2>60초 동안 몇 개나 맞힐까요?</h2><p class="muted">사진을 보고 둘 중 맞는 이름을 골라요. 틀리면 2초가 깎여요.</p><button class="btn red big" id="s-go">시작</button></div>`;
    $('#s-go').onclick = run;
  };
  const run = () => {
    let left = 60000;
    let n = 0;
    let last = Date.now();
    let timer = 0;
    const next = () => {
      const m = pick(items);
      const w = pick(items.filter((x) => x.s !== m.s && x.cat === m.cat)) || pick(items.filter((x) => x.s !== m.s));
      const opts = shuffle([m, w]);
      el.innerHTML = `<div class="quiz"><div class="prog"><i id="s-bar" style="width:${(left / 60000) * 100}%"></i></div><p class="tq-n"><b id="s-t">${Math.ceil(left / 1000)}</b>초 · ${n}개</p><div class="q-ph">${card(m)}</div><div class="q-opts two">${opts.map((o) => `<button type="button" class="btn big" data-s="${o.s}">${esc(o.ko)}</button>`).join('')}</div></div>`;
      $$('.q-opts button', el).forEach((b) => (b.onclick = () => {
        if (b.dataset.s === m.s) n++;
        else left -= 2000;
        next();
      }));
    };
    const tick = () => {
      const now = Date.now();
      left -= now - last;
      last = now;
      if (left <= 0) { clearInterval(timer); return end(); }
      const t = $('#s-t');
      if (t) { t.textContent = Math.ceil(left / 1000); $('#s-bar').style.width = `${(left / 60000) * 100}%`; }
    };
    const end = async () => {
      el.innerHTML = `<div class="q-end"><small>60초 스피드 퀴즈</small><h2>${n}개</h2><div id="q-tail"></div><div class="btn-row"><button class="btn red" id="q-again">다시 하기</button><button class="btn" id="q-share">공유</button></div></div>`;
      $('#q-again').onclick = run;
      $('#q-share').onclick = () => share('60초 디저트 스피드 퀴즈 · 당충전', `60초에 ${n}개 맞혔어요!`);
      $('#q-tail').innerHTML = resultTail(await saveScore('speed', n), 'speed');
    };
    timer = setInterval(tick, 100);
    next();
  };
  intro();
  board('speed');
}

// ───────── 짝 맞추기 ─────────
function memory() {
  const items = toItems(pageData().items);
  const el = root();
  const run = () => {
    const set = shuffle(items.slice()).slice(0, 8);
    const deck = shuffle([...set, ...set].map((m, i) => ({ m, i })));
    let open = [];
    let done = 0;
    let t0 = 0;
    let lock = false;
    el.innerHTML = `<div class="mem"><p class="tq-n" id="m-t">카드를 눌러 시작하세요</p><div class="mem-grid">${deck.map((c, k) => `<button type="button" class="mem-card" data-k="${k}" aria-label="카드 ${k + 1}"><span class="f"><img src="${pic(c.m.no)}" alt="${esc(c.m.ko)}" width="160" height="160"></span><span class="b"></span></button>`).join('')}</div><div class="btn-row"><button class="btn" id="m-again">새로 섞기</button></div></div>`;
    const timer = setInterval(() => { if (t0 && done < 8) $('#m-t').textContent = `${((Date.now() - t0) / 1000).toFixed(1)}초 · ${done} / 8`; }, 100);
    $('#m-again').onclick = () => { clearInterval(timer); run(); };
    $$('.mem-card', el).forEach((b) => (b.onclick = async () => {
      if (lock || b.classList.contains('on') || b.classList.contains('ok')) return;
      if (!t0) t0 = Date.now();
      b.classList.add('on');
      open.push(b);
      if (open.length < 2) return;
      const [x, y] = open;
      open = [];
      if (deck[x.dataset.k].m.s === deck[y.dataset.k].m.s) {
        x.classList.add('ok');
        y.classList.add('ok');
        done++;
        if (done === 8) {
          clearInterval(timer);
          const ms = Date.now() - t0;
          $('#m-t').innerHTML = `<b>${(ms / 1000).toFixed(1)}초</b>에 모두 찾았어요!`;
          const r = await saveScore('memory', Math.max(5000, ms));
          $('#m-t').insertAdjacentHTML('afterend', resultTail(r, 'memory'));
        }
      } else {
        lock = true;
        setTimeout(() => { x.classList.remove('on'); y.classList.remove('on'); lock = false; }, 700);
      }
    }));
  };
  run();
  board('memory');
}

// ───────── 케이크 호수 계산기 ─────────
function cakeSize() {
  const d = pageData();
  const el = root();
  el.innerHTML = `<div class="setup"><label class="cnt-box"><span>몇 명이 먹나요?</span><div class="stepper"><button type="button" class="btn" id="c-m">−</button><input class="inp" id="c-n" type="number" min="1" max="60" value="4" inputmode="numeric"><button type="button" class="btn" id="c-p">+</button></div></label><div class="seg" id="c-k"><button data-v="after" aria-pressed="true">식사 뒤 한 조각</button><button data-v="main">케이크가 주인공</button><button data-v="rich">진한 케이크(치즈·무스)</button></div></div><div id="c-out"></div>
  <div class="tbl" style="margin-top:14px"><table><thead><tr><th>크기</th><th>지름</th><th>인원</th><th>참고</th></tr></thead><tbody>${d.sizes.map((s) => `<tr data-id="${s.id}"><td><b>${esc(s.name)}</b></td><td>약 ${s.cm}cm</td><td>${s.min}~${s.max}명</td><td>${esc(s.note)}</td></tr>`).join('')}</tbody></table></div><p class="hint">국내 제과점에서 흔히 쓰는 기준이에요. 가게마다 다르니 주문할 때 지름과 높이를 확인하세요.</p>`;
  const n = $('#c-n');
  let kind = 'after';
  let used = false;
  const calc = () => {
    const p = Math.max(1, Math.min(60, Number(n.value) || 1));
    const eff = kind === 'main' ? p * 1.4 : kind === 'rich' ? p * 0.75 : p;
    const s = d.sizes.find((x) => eff <= x.max) || null;
    $$('tbody tr', el).forEach((tr) => tr.classList.toggle('on', !!s && tr.dataset.id === s.id));
    $('#c-out').innerHTML = s ? `<div class="c-res"><small>${p}명이면</small><h2>${esc(s.name)} <em>약 ${s.cm}cm</em></h2><p>${esc(s.note)}</p></div>` : `<div class="c-res"><small>${p}명이면</small><h2>5호 두 개 또는 시트 케이크</h2><p>열여섯 명이 넘으면 큰 케이크 하나보다 두 개로 나누거나 사각 시트 케이크를 주문하는 편이 자르기 쉬워요.</p></div>`;
    if (used) played('cake-size');
  };
  $('#c-m').onclick = () => { n.value = Math.max(1, (Number(n.value) || 1) - 1); used = true; calc(); };
  $('#c-p').onclick = () => { n.value = Math.min(60, (Number(n.value) || 1) + 1); used = true; calc(); };
  n.oninput = () => { used = true; calc(); };
  $('#c-k').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.v; $$('#c-k button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); used = true; calc(); };
  calc();
}

// ───────── 레터링 문구 ─────────
function lettering() {
  const d = pageData();
  const el = root();
  const cats = Object.keys(d.words);
  let c = cats[0];
  el.innerHTML = `<div class="setup"><div class="chips" id="l-c">${cats.map((k, i) => `<button class="chip" data-c="${k}" aria-pressed="${i === 0}">${esc(k)}</button>`).join('')}</div><label><span class="sr">받는 사람 이름</span><input class="inp" id="l-n" maxlength="8" placeholder="이름을 넣으면 문구에 붙여 드려요(선택)"></label><button class="btn red big" id="l-go">문구 뽑기</button></div><div id="l-out"></div>`;
  $('#l-c').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; c = b.dataset.c; $$('#l-c button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); };
  const draw = () => {
    const name = $('#l-n').value.trim();
    const list = shuffle(d.words[c].slice());
    $('#l-out').innerHTML = `<ul class="letter-list">${list.map((w) => `<li><span class="cakeface"><b>${name ? `${esc(name)},` : ''}</b><em>${esc(w)}</em></span><button type="button" class="btn sm" data-copy="${esc(name ? `${name}, ${w}` : w)}">복사</button></li>`).join('')}</ul><p class="hint">한 줄에 열 자 안팎, 두 줄 이내가 가장 예쁘게 들어가요. <a href="/guide/lettering-cake">주문 전 체크리스트 ›</a></p>`;
    $$('[data-copy]', el).forEach((b) => (b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast('복사했어요.'); } catch { toast(b.dataset.copy); } }));
  };
  $('#l-go').onclick = () => { draw(); played('lettering'); };
  draw();
}

export const PLAYERS = { 'play-worldcup': worldcup, 'play-type': typeTest, 'play-today': today, 'play-balance': balance, 'play-quiz': photoQuiz, 'play-speed': speed, 'play-memory': memory, 'play-cake-size': cakeSize, 'play-lettering': lettering };
export { me };
