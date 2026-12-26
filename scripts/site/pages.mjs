// 당충전 한국어 페이지: 홈, 도감, 메뉴 상세, 코너, 제철, 순위, 가게, 읽을거리, 검색, 신청, 소개, 약속
import { SITE } from '../../site.config.mjs';
import { esc, icon, sitePage, headTags, sprite, VERSION, BASE } from './layout.mjs';
import { MENU, CATS, TEXTURES, REGIONS, SETS, SEASON, CALENDAR, bySlug, catLabel, texLabel, inSet, img } from '../../content/menu.mjs';
import { SHOPS, SHOP_KINDS } from '../../content/shops.mjs';
import { GUIDES, guideBySlug } from '../../content/guides.mjs';
import { BOARDS } from '../../content/levels.mjs';
import { REQUEST_HINT, CAKE_SIZES } from '../../content/play.mjs';
import { BOOK_TYPES } from '../../src/sweet-labels.js';
import { mcard, mgrid, crumbs, crumbLd, faqLd, faqHtml, listLd, compact, sechead, dots, josa, SW_WORD } from './parts.mjs';
import { playPages, PLAY_LIST } from './pages-play.mjs';
import { memberPages, memberIndexable } from './pages-member.mjs';
import { i18nPages, i18nIndexable } from './pages-i18n.mjs';
import { glossaryPage } from './pages-glossary.mjs';
import { orgLd, siteLd, articleLd, pageLd, PUBLISHED } from './ld.mjs';
import { LM } from './lastmod.mjs';
import { MORE, KEEP } from '../../content/menu-more.mjs';
import { GLOSSARY } from '../../content/glossary.mjs';
import { rankRow } from '../../content/rank-row.mjs';

const now = () => inSet('now');
// 도장이 모이기 전의 순위 자리: 지금 뜨는 메뉴부터 번호 없이 보여 준다(서버가 표가 생기면 진짜 순위로 바꿔 줌)
const waiting = (n) => [...now(), ...MENU.filter((m) => !now().includes(m))].slice(0, n).map((m) => rankRow({ slug: m.slug, ko: m.ko, line: m.line, no: m.no, v: 0 })).join('');

// ───────── 홈 ─────────
function home() {
  const month = new Date(Date.now() + 9 * 3600 * 1000).getUTCMonth() + 1;
  const faq = [
    { q: '당충전은 어떤 곳인가요?', a: '케이크·디저트·달콤한 음료를 가게가 아니라 메뉴 단위로 정리한 순위·큐레이션 플랫폼이에요. 지금 유행하는 디저트와 세계 디저트 117가지를 사진, 식감, 당도, 유행 시기와 함께 볼 수 있어요.' },
    { q: '디저트 순위는 어떻게 정하나요?', a: '회원이 찍은 ‘먹어봤어요’ 도장, ‘먹고 싶어요’ 찜, 디저트 월드컵 우승 횟수를 더한 충전 지수로 정해요. 계산식은 순위 페이지에 공개하고, 돈을 받고 순위를 올려 주지 않아요.' },
    { q: '사진은 실제 가게의 제품인가요?', a: '아니에요. 당충전이 AI로 재현한 편집 이미지예요. 특정 가게의 제품 사진이 아니고, 메뉴가 어떻게 생겼는지 보여 주려는 용도예요.' },
    { q: '가입해야 볼 수 있나요?', a: '보는 데는 가입이 필요 없어요. 도장을 찍고 순위에 참여하거나, 포인트와 뱃지를 모으고 커뮤니티에 글을 쓰려면 가입해 주세요. 이메일, 카카오, 구글로 가입할 수 있어요.' },
  ];
  const tiles = [
    ['/cut', '단면 노트', '잘라 봐야 아는 것', 11], ['/texture', '식감 탐색', '바삭·꾸덕·폭신·쫀득', 8], ['/pick', '에디터 픽', '이야기가 있는 한입', 19],
    ['/sns', 'SNS에서 뜬 디저트', '방송·숏폼·인스타그램', 64], ['/world', '세계 디저트 여행', '도시마다 다른 한입', 41], ['/drink', '한잔과 한입', '이색 음료 18가지', 94],
  ];
  const years = [...new Set(inSet('ktrend').map((m) => m.yr))].sort();
  const body = `
<section class="hero"><div class="wrap">
  <div class="hero-t">
    <span class="eyebrow">${month === 12 || month <= 3 ? '겨울 딸기철' : `${month}월의 한입`} · 디저트 ${MENU.length}가지</span>
    <h1>오늘은 뭘로<br><em>당충전</em>할까요?</h1>
    <p class="lead">유행하는 디저트부터 세계의 한입까지. 사진으로 고르고, 먹어 본 건 도장으로 남기고, 순위에 한 표를 더해요.</p>
    <form class="hsearch" action="/search" role="search"><label class="sr" for="hq">디저트 검색</label>${icon('search')}<input id="hq" name="q" type="search" placeholder="두쫀쿠, 소금빵, 에그커피…" autocomplete="off"><button class="btn red">찾기</button></form>
    <div class="btn-row"><a class="btn red big" href="/rank">순위 보기</a><a class="btn big" href="/menu">도감 펼치기</a><a class="btn big ghost" href="/play/today">오늘의 한입 뽑기</a></div>
  </div>
  <a class="hero-p" href="/menu/strawberry-shortcake" aria-label="겨울 딸기 디저트 보기"><picture><source media="(max-width:760px)" srcset="${img(2)}"><img src="${img(1)}" alt="분홍 접시에 놓인 딸기 밀푀유, 딸기 쇼트케이크, 딸기 찹쌀떡의 단면" width="1280" height="720" fetchpriority="high"></picture><span class="cap">이달의 표지 · 겨울 딸기 세 가지 단면</span></a>
</div></section>

<section class="wrap sec" id="now">${sechead('지금 뜨는 한입', '2026년 가을·겨울, 국내외 SNS에서 화제가 된 13가지', '모두 보기', '/now')}
  <div class="hscroll">${now().map((m) => mcard(m)).join('')}</div>
</section>

<section class="wrap sec" id="rank-home">${sechead('실시간 디저트 순위', '도장·찜·월드컵 우승으로 정하는 충전 지수', '전체 순위', '/rank')}
  <p class="note" id="home-rank-note">아직 집계가 시작되지 않아 ‘지금 뜨는 한입’부터 보여 드려요. 먹어 본 메뉴에 도장을 찍으면 순위가 매겨져요.</p>
  <ol class="rank-list" id="home-rank" data-top="5">${waiting(5)}</ol>
</section>

<section class="wrap sec">${sechead('제철 기상대', '달마다 바뀌는 재료로 디저트를 골라요', '제철 달력', '/season')}
  <div class="season3">${SEASON.map((s) => `<a class="scard" href="/season#${s.id}"><img src="${img(s.no, 's')}" alt="${esc(s.name)} 재료 사진" width="560" height="560" loading="lazy"><span><b>${esc(s.name)}</b><small>${s.months.map((x) => `${x}월`).join(' · ')}</small><em>${s.months.includes(month) ? '지금 제철' : '기다리는 중'}</em></span></a>`).join('')}</div>
</section>

<section class="wrap sec">${sechead('코너', '고르는 기준이 달라지면 다른 디저트가 보여요')}
  <div class="tiles">${tiles.map(([h, t, d, no]) => `<a class="tile" href="${h}"><img src="${img(no, 's')}" alt="" width="560" height="560" loading="lazy"><span><b>${t}</b><small>${d}</small></span></a>`).join('')}</div>
</section>

<section class="wrap sec" id="today"><div class="today-box"><div><span class="eyebrow">오늘의 밸런스</span><h2>둘 중 하나만 고른다면?</h2><p class="muted">매일 질문이 바뀌어요. 고르면 다른 사람들의 선택이 보여요.</p></div><div id="daily" class="daily"><p class="muted">불러오는 중이에요…</p></div></div></section>

<section class="wrap sec">${sechead('유행 연대기', '한국에서 줄을 세웠던 디저트, 2013년부터 2026년까지', '연대기 보기', '/trend')}
  <div class="tl-strip">${years.map((y) => { const m = inSet('ktrend').filter((x) => x.yr === y)[0]; return `<a href="/trend#y${y}"><img src="${img(m.no, 's')}" alt="${esc(m.ko)}" width="560" height="560" loading="lazy"><b>${y}</b><span>${esc(m.ko)}</span></a>`; }).join('')}</div>
</section>

<section class="wrap sec">${sechead('놀이터', '고르기 어려운 날에는 놀면서 정해요', '놀이 모두 보기', '/play')}
  <div class="play-tiles">${PLAY_LIST.slice(0, 6).map((p) => `<a class="ptile" href="${p.path}">${icon(p.icon)}<b>${esc(p.name)}</b><span>${esc(p.line)}</span></a>`).join('')}</div>
</section>

<section class="wrap sec">${sechead('이름난 가게', '순위가 아니라, 이 메뉴로 알려진 곳들', '가게 모두 보기', '/shop')}
  <div class="shop-row">${SHOPS.filter((s) => ['sungsimdang', 'taegeukdang', 'london-bagel-museum', 'dominique-ansel', 'pasteis-de-belem', 'toenmaru'].includes(s.slug)).map((s) => `<a class="shop-mini" href="/shop#${s.slug}"><small>${esc(s.city)}</small><b>${esc(s.name)}</b><span>${esc(s.known)}</span></a>`).join('')}</div>
</section>

<section class="wrap sec two">
  <div>${sechead('커뮤니티 새 글', '', '커뮤니티', '/community')}<div id="home-posts" data-recent><p class="muted">불러오는 중이에요…</p></div></div>
  <div class="join-band"><span class="eyebrow">회원 등급</span><h2>먹을수록 쌓이는 포인트</h2><p>출석하고, 도장을 찍고, 퀴즈를 풀면 ‘빈 접시’에서 ‘전설의 당충전러’까지 올라가요. 뱃지 28개가 기다려요.</p><div class="btn-row"><a class="btn red" href="/join" data-guest>가입하고 50P 받기</a><a class="btn" href="/level">등급 안내</a><a class="btn ghost" href="/league">회원 랭킹</a></div></div>
</section>

<section class="wrap sec">${sechead('읽을거리', '검색하다 궁금했던 것들', '모두 보기', '/guide')}
  <div class="gd-grid">${['cake-size', 'financier-madeleine', 'dujjonku', 'croissant-variations'].map((k) => gdCard(guideBySlug[k])).join('')}</div>
  <p class="note">메뉴판의 말이 낯설 때는 <a href="/glossary">디저트 용어 사전</a>에서 뜻을 찾아보세요.</p>
</section>

<section class="wrap sec narrowish">${faqHtml(faq)}</section>`;
  return {
    path: '/',
    html: sitePage({
      path: '/', title: '당충전 — 케이크·디저트 순위와 큐레이션, 지금 뜨는 디저트 한눈에', desc: SITE.description, body, active: 'home', app: 'home', image: '/img/og.jpg',
      keywords: '디저트 순위, 디저트 추천, 케이크 추천, 유행 디저트, 디저트 맛집, 두쫀쿠, 소금빵, 딸기 케이크, 디저트 큐레이션, 당충전',
      data: { items: compact(), month },
      jsonld: [siteLd(), orgLd(), faqLd(faq), listLd('지금 뜨는 한입', now())],
    }),
  };
}
const gdCard = (g) => `<a class="gd" href="/guide/${g.slug}"><img src="${img(g.img, 's')}" alt="" width="560" height="560" loading="lazy"><span><b>${esc(g.title.split(' — ')[0])}</b><small>${esc(g.desc)}</small></span></a>`;

// ───────── 도감 ─────────
function menuIndex() {
  const items = [['/', '홈'], ['/menu', '디저트 도감']];
  const eg = (id) => MENU.filter((m) => m.cat === id).slice(0, 3).map((m) => m.ko).join(', ');
  const faq = [
    { q: '디저트에는 어떤 종류가 있나요?', a: `당충전 도감은 디저트와 음료 ${MENU.length}가지를 ${CATS.length}가지로 나눠요. ${CATS.map((c) => `${c.label} ${MENU.filter((m) => m.cat === c.id).length}가지(${eg(c.id)} 등)`).join(', ')}예요.` },
    { q: '한국에서 시작한 디저트에는 무엇이 있나요?', a: `${MENU.filter((m) => m.rg === 'kr').slice(0, 8).map((m) => m.ko).join(', ')} 등이 있어요. 한국에서 유행한 순서는 유행 연대기에서 볼 수 있어요.` },
    { q: '덜 단 디저트만 볼 수 있나요?', a: '당도 필터에서 ‘담백(1~2)’을 고르면 돼요. 당도는 편집부가 일반적인 레시피를 기준으로 어림한 5단계 값이에요.' },
  ];
  const chip = (g, v, l, on) => `<button type="button" class="chip" data-f="${g}" data-v="${v}" aria-pressed="${on ? 'true' : 'false'}">${esc(l)}</button>`;
  const body = `<div class="wrap">${crumbs(items)}
  <header class="page-h"><h1>디저트 도감</h1><p class="lead">케이크, 구움과자, 빵, 떡, 초콜릿, 아이스크림, 음료까지 ${MENU.length}가지. 분류·식감·나라·당도로 걸러 보고, 먹어 본 메뉴에는 도장을 찍어요.</p></header>
  <div class="filters" id="filters">
    <label class="fsearch">${icon('search')}<input type="search" id="mq" placeholder="이름으로 찾기" aria-label="도감에서 이름으로 찾기"></label>
    <div class="frow"><b>분류</b>${chip('cat', '', '전체', true)}${CATS.map((c) => chip('cat', c.id, c.label)).join('')}</div>
    <div class="frow"><b>식감</b>${chip('tex', '', '전체', true)}${TEXTURES.map((c) => chip('tex', c.id, c.label)).join('')}</div>
    <div class="frow"><b>어디서</b>${chip('rg', '', '전체', true)}${REGIONS.map((c) => chip('rg', c.id, c.label)).join('')}</div>
    <div class="frow"><b>당도</b>${chip('sw', '', '전체', true)}${chip('sw', 'low', '담백(1~2)')}${chip('sw', 'mid', '적당(3)')}${chip('sw', 'high', '달달(4~5)')}<b style="margin-left:10px">내 것</b>${chip('mine', 'ate', '먹어 본 것')}${chip('mine', 'want', '먹고 싶은 것')}${chip('mine', 'new', '아직 안 먹어 본 것')}</div>
  </div>
  <p class="result-count" id="mcount">${MENU.length}가지</p>
  ${mgrid(MENU)}
  <p class="muted" id="mempty" hidden>조건에 맞는 메뉴가 없어요. 조건을 하나 풀어 보세요.</p>
  <article class="doc" style="max-width:820px">${faqHtml(faq)}<p>카페 메뉴판의 말이 궁금하다면 <a href="/glossary">디저트 용어 사전</a>을, 두 가지를 비교하고 싶다면 <a href="/guide">읽을거리</a>를 보세요.</p></article>
</div>`;
  return { path: '/menu', html: sitePage({ path: '/menu', title: `디저트 도감 — 케이크·빵·떡·음료 ${MENU.length}가지 종류와 식감`, desc: `두쫀쿠, 소금빵, 바스크 치즈케이크, 에그커피까지 디저트와 음료 ${MENU.length}가지를 분류·식감·나라·당도로 찾아보는 당충전 도감.`, body, active: 'menu', app: 'menu', keywords: '디저트 종류, 디저트 이름, 케이크 종류, 유행 디저트 목록, 세계 디저트', jsonld: [crumbLd(items), pageLd('/menu', '디저트 도감', `디저트와 음료 ${MENU.length}가지를 분류·식감·나라·당도로 찾아보는 도감`), listLd('당충전 디저트 도감', MENU), faqLd(faq)] }) };
}

// ───────── 메뉴 상세 ─────────
const related = (m) => {
  const score = (x) => (x.cat === m.cat ? 2 : 0) + x.tex.filter((t) => m.tex.includes(t)).length + (x.rg === m.rg ? 1 : 0) + (x.set === m.set ? 1 : 0);
  return MENU.filter((x) => x.slug !== m.slug).map((x) => [score(x), x]).sort((a, b) => b[0] - a[0] || a[1].no - b[1].no).slice(0, 6).map((x) => x[1]);
};
const wa = (w) => `${w}${josa(w, '과', '와')}`;
const eun = (w) => `${w}${josa(w, '은', '는')}`;
export function itemFaq(m) {
  const tex = m.tex.map(texLabel).join('·');
  const f = [
    { q: `${m.ko}의 식감과 당도는 어떤가요?`, a: `식감은 ${tex}, 당도는 5단계 가운데 ${m.sw}단계(${SW_WORD[m.sw]})예요. 당도는 당충전 편집부가 일반적인 레시피를 기준으로 어림한 값이라 가게와 제품에 따라 달라요.` },
    { q: `${eun(m.ko)} 어디에서 시작됐나요?`, a: `${m.c}에서 시작했거나 그곳에서 널리 알려진 메뉴예요.` },
  ];
  if (m.when) f.push({ q: `${eun(m.ko)} 언제 유행했나요?`, a: `${m.when}에 화제가 됐어요. ${m.src ? `${m.src[0]} 자료를 참고했어요.` : ''}`.trim() });
  return f;
}
// 본문의 질문형 소제목과 답(구조화 데이터에도 같은 문장을 쓴다)
export function itemDeep(m) {
  const [make, eat, other, diff, keep] = MORE[m.slug];
  const x = bySlug[other];
  const drink = m.cat === 'drink';
  return [
    { q: `${eun(m.ko)} 무엇으로 어떻게 만드나요?`, a: make },
    { q: drink ? `${m.ko}, 맛있게 마시려면?` : `${m.ko}, 맛있게 고르고 먹으려면?`, a: eat },
    { q: `${wa(m.ko)} ${eun(x.ko)} 무엇이 다른가요?`, a: diff, vs: x },
    { q: drink ? `${eun(m.ko)} 포장해도 되나요?` : `${m.ko}, 남으면 어떻게 보관하나요?`, a: KEEP[keep] },
  ];
}
function itemPage(m) {
  const items = [['/', '홈'], ['/menu', '도감'], [`/menu/${m.slug}`, m.ko]];
  const faq = itemFaq(m);
  const deep = itemDeep(m);
  const shops = SHOPS.filter((x) => x.menu === m.slug);
  const reads = GUIDES.filter((g) => g.menu.includes(m.slug)).slice(0, 3);
  const words = GLOSSARY.filter((g) => g.menu.includes(m.slug)).slice(0, 4);
  const near = `https://map.naver.com/p/search/${encodeURIComponent(m.ko)}`;
  const set = SETS.find((s) => s.id === (m.set === 'base' || m.set === 'sign' ? m.corner : m.set)) || SETS.find((s) => s.id === m.corner);
  const title = `${m.ko} — ${m.title}`;
  const desc = `${m.ko}(${m.en}): ${m.line} ${m.c}${m.when ? `, ${m.when} 화제` : ''}. 식감 ${m.tex.map(texLabel).join('·')}, 당도 ${m.sw}/5.`;
  const body = `<div class="wrap">${crumbs(items)}
<article class="item" data-slug="${m.slug}">
  <div class="item-top">
    <figure class="item-ph"><img src="${img(m.no)}" alt="${esc(m.ko)} — ${esc(m.line)}" width="1280" height="1280" fetchpriority="high">${m.no2 ? `<img src="${img(m.no2)}" alt="${esc(m.ko)} 디테일 컷" width="1280" height="1280" loading="lazy">` : ''}<figcaption>당충전이 AI로 재현한 편집 이미지예요. 실제 제품과 다를 수 있어요.</figcaption></figure>
    <div class="item-hd">
      <span class="eyebrow">${esc(m.cornerLabel)} · ${esc(catLabel(m.cat))}</span>
      <h1>${esc(m.ko)}</h1><p class="en" lang="en">${esc(m.en)}</p>
      <p class="ttl">${esc(m.title)}</p>
      <div class="answer"><b>한 줄로</b><p>${esc(m.line)}</p></div>
      <dl class="facts2"><div><dt>어디서</dt><dd>${esc(m.c)}</dd></div><div><dt>식감</dt><dd>${m.tex.map((t) => `<a class="chip t-${t}" href="/texture#${t}">${esc(texLabel(t))}</a>`).join('')}</dd></div><div><dt>당도</dt><dd>${dots(m.sw)} <small>${SW_WORD[m.sw]}</small></dd></div>${m.when ? `<div><dt>화제 시기</dt><dd>${esc(m.when)}</dd></div>` : ''}${m.aka.length ? `<div><dt>다른 이름</dt><dd>${esc(m.aka.join(', '))}</dd></div>` : ''}</dl>
      <div class="marks" data-marks="${m.slug}"><button type="button" class="mark-btn ate" data-mark="ate" aria-pressed="false">${icon('stamp')}<span>먹어봤어요</span><em data-n="ate">0</em></button><button type="button" class="mark-btn want" data-mark="want" aria-pressed="false">${icon('heart')}<span>먹고 싶어요</span><em data-n="want">0</em></button><button type="button" class="mark-btn share" data-share>${icon('share')}<span>공유</span></button></div>
      <p class="charge" data-charge="${m.slug}">충전 지수 <b>-</b> · 전체 <b>-</b>위</p>
    </div>
  </div>
  <div class="item-body doc">
    <h2>${esc(m.ko)} 이야기</h2><p>${esc(m.story)}</p>
    ${m.src ? `<p class="src">참고 자료 · <a href="${esc(m.src[1])}" target="_blank" rel="noopener nofollow">${esc(m.src[0])}</a></p>` : ''}
    ${deep.map((d) => `<h2>${esc(d.q)}</h2><p>${esc(d.a)}</p>${d.vs ? `<div class="vs-line"><a class="chip" href="/menu/${d.vs.slug}">${esc(d.vs.ko)} 자세히 보기 ›</a></div>` : ''}`).join('')}
    <h2>어디서 먹을 수 있나요?</h2>
    ${shops.length ? `<p>이 메뉴로 알려진 가게예요. 순위나 광고가 아니라 소개이고, 영업 정보는 가기 전에 확인해 주세요.</p><ul class="where">${shops.map((x) => `<li><b><a href="/shop#${x.slug}">${esc(x.name)}</a></b><small>${esc(x.city)} · ${esc(x.known)}</small></li>`).join('')}</ul>` : `<p>가게마다 파는 시기와 이름이 달라요. 지도에서 메뉴 이름으로 찾은 뒤 최근 후기에서 지금도 파는지 확인하는 게 빨라요.</p>`}
    <div class="more-links"><a class="btn sm" href="${near}" target="_blank" rel="noopener nofollow">네이버 지도에서 ‘${esc(m.ko)}’ 찾기</a><a class="btn sm ghost" href="/request?type=tip">파는 가게 제보하기</a></div>
    ${reads.length || words.length ? `<h2>함께 읽으면 좋은 글</h2><div class="more-links">${reads.map((g) => `<a class="chip red" href="/guide/${g.slug}">${esc(g.title.split(' — ')[0])}</a>`).join('')}${words.map((g) => `<a class="chip" href="/glossary#${g.id}">${esc(g.name)} 뜻</a>`).join('')}</div>` : ''}
    ${set ? `<p class="in-set">이 메뉴는 <a href="${set.path}">${esc(set.label)}</a> 코너에 실려 있어요.</p>` : ''}
    ${faqHtml(faq)}
    <p class="src">당충전 편집부 · ${LM} 고침 · 조리법과 보관법은 일반적인 레시피 기준이에요. 알레르기 성분은 가게나 제품 표시를 확인해 주세요.</p>
    <h2>회원 후기</h2><div data-recent data-game="${m.slug}"><p class="muted">불러오는 중이에요…</p></div>
    <h2>비슷한 한입</h2>${mgrid(related(m))}
  </div>
</article></div>`;
  return {
    path: `/menu/${m.slug}`,
    html: sitePage({
      path: `/menu/${m.slug}`, title, desc, body, active: 'menu', app: 'item', ogType: 'article', image: img(m.no), rawTitle: false,
      keywords: [m.ko, ...m.aka, m.en, `${m.ko} 뜻`, `${m.ko} 맛`, catLabel(m.cat)].join(', '),
      data: { slug: m.slug, name: m.ko },
      published: PUBLISHED, imageAlt: `${m.ko} — ${m.line}`,
      jsonld: [crumbLd(items), faqLd([...deep, ...faq]), articleLd({ path: `/menu/${m.slug}`, title, desc, image: img(m.no), caption: `${m.ko} — 당충전이 AI로 재현한 편집 이미지`, cite: m.src, about: { '@type': 'DefinedTerm', name: m.ko, alternateName: [m.en, ...m.aka], description: m.line } })],
    }),
  };
}

// ───────── 코너 ─────────
function setPage(s) {
  const items = [['/', '홈'], [s.path, s.label]];
  const list = inSet(s.id);
  let inner = mgrid(list);
  let extra = '';
  if (s.id === 'tex') {
    inner = TEXTURES.map((t) => { const l = MENU.filter((m) => m.tex.includes(t.id)); return `<section id="${t.id}" class="grp"><h2><span class="chip t-${t.id}">${esc(t.label)}</span> ${esc(t.desc)} <small>${l.length}가지</small></h2>${mgrid(l)}</section>`; }).join('');
    extra = `<nav class="anchor-row">${TEXTURES.map((t) => `<a class="chip t-${t.id}" href="#${t.id}">${esc(t.label)}</a>`).join('')}</nav>`;
  } else if (s.id === 'ktrend') {
    const all = MENU.filter((m) => m.yr >= 2013).sort((a, b) => a.yr - b.yr || a.no - b.no);
    const ys = [...new Set(all.map((m) => m.yr))];
    inner = `<ol class="timeline">${ys.map((y) => `<li id="y${y}"><h2>${y}</h2><div class="mgrid">${all.filter((m) => m.yr === y).map((m) => mcard(m)).join('')}</div></li>`).join('')}</ol>`;
    extra = `<nav class="anchor-row">${ys.map((y) => `<a class="chip" href="#y${y}">${y}</a>`).join('')}</nav><p class="note">굵은 줄기는 한국에서 유행한 12가지이고, 같은 해 해외에서 화제가 된 디저트도 함께 넣었어요. 연도는 보도와 원본 게시물에서 확인한 시기를 기준으로 했어요.</p>`;
  } else if (s.id === 'world') {
    inner = REGIONS.filter((r) => r.id !== 'kr').map((r) => { const l = MENU.filter((m) => m.rg === r.id); return `<section id="${r.id}" class="grp"><h2>${esc(r.label)} <small>${l.length}가지</small></h2>${mgrid(l)}</section>`; }).join('');
    extra = `<nav class="anchor-row">${REGIONS.filter((r) => r.id !== 'kr').map((r) => `<a class="chip" href="#${r.id}">${esc(r.label)}</a>`).join('')}<a class="chip" href="/menu">한국 디저트는 도감에서</a></nav>`;
  } else if (s.id === 'drink') {
    inner = `<section class="grp"><h2>한잔 <small>이색 음료 ${list.filter((m) => m.cat === 'drink').length}가지</small></h2>${mgrid(list.filter((m) => m.cat === 'drink'))}</section><section class="grp"><h2>한입 <small>도시의 디저트 ${list.filter((m) => m.cat !== 'drink').length}가지</small></h2>${mgrid(list.filter((m) => m.cat !== 'drink'))}</section>`;
  } else if (s.id === 'now') {
    inner = `<div class="now-list">${list.map((m, i) => `<a class="now-row" href="/menu/${m.slug}"><span class="n">${String(i + 1).padStart(2, '0')}</span><img src="${img(m.no, 's')}" alt="${esc(m.ko)} 대표 컷" width="560" height="560" loading="lazy"><img src="${img(m.no2, 's')}" alt="${esc(m.ko)} 디테일 컷" width="560" height="560" loading="lazy"><span class="tx"><small>${esc(m.c)} · ${esc(m.when)}</small><b>${esc(m.ko)}</b><em>${esc(m.title)}</em><span>${esc(m.story)}</span>${m.src ? `<i>자료 · ${esc(m.src[0])}</i>` : ''}</span></a>`).join('')}</div>`;
  }
  const heads = { now: '지금 뜨는 디저트 — 2026 가을·겨울 SNS 유행 13가지', cut: '단면 노트 — 단면이 예쁜 디저트 모음', tex: '식감 탐색 — 바삭·꾸덕·폭신·쫀득으로 고르는 디저트', pick: '에디터 픽 — 이야기가 있는 디저트', ktrend: '유행 디저트 연대기 — 2013년부터 2026년까지 한국을 지나간 디저트', sns: 'SNS에서 화제가 된 디저트 30가지와 유행 시기', world: '세계 디저트 여행 — 나라별 대표 디저트', drink: '한잔과 한입 — 세계의 이색 음료 18가지와 도시의 디저트 12가지' };
  const body = `<div class="wrap">${crumbs(items)}
  <header class="page-h"><span class="eyebrow">${esc(s.sub)}</span><h1>${esc(s.label)}</h1><p class="lead">${esc(s.desc)}</p>${extra}</header>
  ${inner}
  <nav class="set-nav"><b>다른 코너</b>${SETS.filter((x) => x.id !== s.id).map((x) => `<a class="chip" href="${x.path}">${esc(x.label)}</a>`).join('')}</nav>
</div>`;
  return { path: s.path, html: sitePage({ path: s.path, title: heads[s.id], desc: `${s.desc} 당충전이 사진과 함께 정리했어요.`, body, active: s.id === 'now' ? 'now' : s.id === 'ktrend' ? 'trend' : 'menu', app: 'set', image: img(list[0].no), jsonld: [crumbLd(items), pageLd(s.path, heads[s.id], s.desc), listLd(s.label, list)] }) };
}

function seasonPage() {
  const items = [['/', '홈'], ['/season', '제철 달력']];
  const month = new Date(Date.now() + 9 * 3600 * 1000).getUTCMonth() + 1;
  const faq = [{ q: '딸기 디저트는 언제가 제철인가요?', a: '12월부터 이듬해 4월까지예요. 그중 1~2월 딸기가 가장 달아요.' }, { q: '가을에는 어떤 디저트가 나오나요?', a: '밤, 무화과, 고구마, 단호박을 쓴 디저트가 많아요. 몽블랑과 밤 티라미수가 대표예요.' }];
  const body = `<div class="wrap">${crumbs(items)}
  <header class="page-h"><span class="eyebrow">제철 기상대</span><h1>제철 디저트 달력</h1><p class="lead">과일이 가장 맛있는 달에 디저트도 가장 맛있어요. 달마다 어떤 재료가 진열장에 올라오는지 정리했어요.</p></header>
  <div class="cal">${CALENDAR.map(([m, l]) => `<div class="cal-m${m === month ? ' on' : ''}" data-m="${m}"><b>${m}월</b><span>${l.map(esc).join('<br>')}</span></div>`).join('')}</div>
  <p class="note">국내 출하가 많은 시기를 기준으로 한 어림이에요. 품종과 날씨에 따라 달라져요.</p>
  ${SEASON.map((s) => `<section class="grp season-sec" id="${s.id}"><div class="season-h"><img src="${img(s.no)}" alt="${esc(s.name)} 재료 사진" width="1280" height="1280" loading="lazy"><div><h2>${esc(s.name)} <small>${s.months.map((x) => `${x}월`).join('·')}</small></h2><p>${esc(s.note)}</p></div></div>${mgrid(s.menu.map((k) => bySlug[k]))}</section>`).join('')}
  <article class="doc" style="max-width:820px">${faqHtml(faq)}<p><a href="/guide/strawberry-season">딸기 디저트 고르는 법 읽기 ›</a></p></article>
</div>`;
  return { path: '/season', html: sitePage({ path: '/season', title: '제철 디저트 달력 — 딸기·유자·밤, 달마다 먹는 제철 디저트', desc: '1월부터 12월까지 달마다 제철인 과일과 재료, 그 재료로 만드는 디저트를 한눈에 정리한 당충전 제철 달력.', body, active: 'menu', app: 'season', image: img(4), jsonld: [crumbLd(items), faqLd(faq)] }) };
}

// ───────── 순위 ─────────
function rankPage() {
  const items = [['/', '홈'], ['/rank', '디저트 순위']];
  const faq = [
    { q: '충전 지수는 어떻게 계산하나요?', a: '먹어봤어요 도장 1개에 2점, 먹고 싶어요 찜 1개에 1점, 디저트 월드컵 우승 1번에 3점을 더해요. 도장과 찜은 회원 한 사람이 메뉴마다 한 번만 할 수 있어요.' },
    { q: '돈을 내면 순위를 올릴 수 있나요?', a: '아니요. 순위는 팔지 않아요. 광고나 제휴 콘텐츠는 순위와 분리하고 ‘광고’라고 표시해요.' },
    { q: '점수가 같은 메뉴는 어떻게 정렬하나요?', a: '점수가 같으면 도장 수가 많은 메뉴가 앞에 오고, 그래도 같으면 도감 번호 순서로 보여 줘요. 아직 표가 없는 메뉴는 ‘집계 전’으로 표시해요.' },
  ];
  const body = `<div class="wrap">${crumbs(items)}
  <header class="page-h"><span class="eyebrow">실시간 · 회원 참여</span><h1>디저트 순위</h1><p class="lead">도장과 찜, 월드컵 우승으로 정하는 충전 지수 순위예요. 계산식은 아래에 그대로 적어 뒀어요.</p></header>
  <div class="seg" id="rk-kind"><button data-v="all" aria-pressed="true">종합</button><button data-v="ate">많이 먹어 본</button><button data-v="want">먹고 싶은</button><button data-v="cup">월드컵 우승</button></div>
  <div class="chips" id="rk-cat"><button class="chip" data-c="" aria-pressed="true">전체</button>${CATS.map((c) => `<button class="chip" data-c="${c.id}" aria-pressed="false">${esc(c.label)}</button>`).join('')}</div>
  <p class="note" id="rk-note">아직 표가 모이지 않아 ‘지금 뜨는 한입’부터 보여 드려요. 첫 도장을 찍으면 순위가 매겨져요.</p>
  <ol class="rank-list full" id="rank-items">${waiting(30)}</ol>
  <section class="formula"><h2>순위 기준</h2><div class="fx"><span><b>먹어봤어요</b> × 2</span><i>+</i><span><b>먹고 싶어요</b> × 1</span><i>+</i><span><b>월드컵 우승</b> × 3</span><i>=</i><span class="res"><b>충전 지수</b></span></div>
  <ul class="tips"><li>도장과 찜은 로그인한 회원이 메뉴마다 한 번씩만 할 수 있어요.</li><li>월드컵 우승은 한 사람이 짧은 시간에 여러 번 보내면 세지 않아요.</li><li>순위는 메뉴에 대한 것이고, 특정 가게의 맛을 평가한 것이 아니에요.</li><li>기준을 바꾸면 이 페이지에 바꾼 날짜와 내용을 적어요. (기준 시행 ${SITE.policyDate})</li></ul></section>
  <article class="doc" style="max-width:820px">${faqHtml(faq)}</article>
</div>`;
  return { path: '/rank', html: sitePage({ path: '/rank', title: '디저트 순위 — 지금 가장 많이 먹고, 먹고 싶어 하는 디저트 랭킹', desc: '회원들의 먹어봤어요 도장, 먹고 싶어요 찜, 디저트 월드컵 우승으로 정하는 실시간 디저트 순위. 케이크·빵·떡·음료 분류별 랭킹과 계산 기준 공개.', body, active: 'rank', app: 'rank', keywords: '디저트 순위, 디저트 랭킹, 인기 디저트, 케이크 순위, 유행 디저트 순위', data: { items: compact() }, jsonld: [crumbLd(items), pageLd('/rank', '디저트 순위', '회원의 도장과 찜, 디저트 월드컵 우승으로 정하는 충전 지수 순위', 'WebPage'), faqLd(faq)] }) };
}

// ───────── 가게 ─────────
function shopPage() {
  const items = [['/', '홈'], ['/shop', '이름난 가게']];
  const faq = [{ q: '이 목록은 맛집 순위인가요?', a: '아니에요. 특정 메뉴로 널리 알려진 가게를 소개한 목록이에요. 당충전이 점수를 매기거나 돈을 받고 올린 것이 아니에요.' }, { q: '우리 동네 가게도 올릴 수 있나요?', a: '제보 양식이나 커뮤니티의 ‘가게 제보·추천’ 게시판으로 알려 주세요. 확인한 뒤 반영해요.' }];
  const body = `<div class="wrap">${crumbs(items)}
  <header class="page-h"><span class="eyebrow">순위가 아니라 소개</span><h1>이름난 디저트 가게</h1><p class="lead">이 메뉴 하면 떠오르는 곳 ${SHOPS.length}곳을 모았어요. 영업 정보는 바뀔 수 있으니 가기 전에 가게 공지를 확인해 주세요.</p>
  <nav class="anchor-row">${SHOP_KINDS.map((k) => `<a class="chip" href="#${k.id}">${esc(k.label)}</a>`).join('')}<a class="chip red" href="/request?type=tip">가게 제보하기</a></nav></header>
  ${SHOP_KINDS.map((k) => `<section class="grp" id="${k.id}"><h2>${esc(k.label)} <small>${SHOPS.filter((s) => s.kind === k.id).length}곳</small></h2><p class="muted">${esc(k.desc)}</p><div class="shops">${SHOPS.filter((s) => s.kind === k.id).map((s) => `<article class="shop" id="${s.slug}">${s.menu ? `<a class="sp" href="/menu/${s.menu}"><img src="${img(bySlug[s.menu].no, 's')}" alt="${esc(bySlug[s.menu].ko)}" width="560" height="560" loading="lazy"></a>` : `<span class="sp none">${icon('store')}</span>`}<div><small>${esc(s.city)}</small><h3>${esc(s.name)}</h3><p class="kn">${esc(s.known)}</p><p>${esc(s.note)}</p><div class="btn-row"><a class="btn sm" href="https://map.naver.com/p/search/${encodeURIComponent(`${s.name} ${s.city.split(' ').pop()}`)}" target="_blank" rel="noopener nofollow">${k.id === 'world' ? '지도에서 찾기' : '네이버 지도'}</a>${s.menu ? `<a class="btn sm ghost" href="/menu/${s.menu}">${esc(bySlug[s.menu].ko)} 보기</a>` : ''}</div></div></article>`).join('')}</div></section>`).join('')}
  <article class="doc" style="max-width:820px">${faqHtml(faq)}</article>
</div>`;
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: '이름난 디저트 가게', itemListElement: SHOPS.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: `${s.name} (${s.city})`, url: `${BASE}/shop#${s.slug}` })) };
  return { path: '/shop', html: sitePage({ path: '/shop', title: '이름난 디저트 가게 — 성심당·이성당·태극당부터 해외 유명 베이커리까지', desc: `빵지순례 빵집, 서울 디저트 가게, 지역 명물, 유행 디저트가 시작된 해외 가게까지 ${SHOPS.length}곳을 대표 메뉴와 함께 소개해요.`, body: body.replace(/map\.naver\.com\/p\/search\/([^"]+)" target="_blank" rel="noopener nofollow">지도에서 찾기/g, 'www.google.com/maps/search/$1" target="_blank" rel="noopener nofollow">지도에서 찾기'), active: 'shop', app: 'shop', keywords: '디저트 맛집, 빵지순례, 유명 빵집, 성심당, 이성당, 태극당, 서울 디저트 카페', jsonld: [crumbLd(items), ld, faqLd(faq)] }) };
}

// ───────── 읽을거리 ─────────
function guideIndex() {
  const items = [['/', '홈'], ['/guide', '읽을거리']];
  const body = `<div class="wrap">${crumbs(items)}<header class="page-h"><h1>읽을거리</h1><p class="lead">케이크 호수, 보관법, 유행의 이유처럼 디저트를 고를 때 궁금했던 것들을 짧게 답해요.</p></header><div class="more-links"><a class="btn sm" href="/glossary">디저트 용어 사전 ${GLOSSARY.length}가지 ›</a></div>
  <section class="grp"><h2>비교와 종류 <small>${GUIDES.filter((g) => g.table || g.lowSweet).length}편</small></h2><div class="gd-grid">${GUIDES.filter((g) => g.table || g.lowSweet).map(gdCard).join('')}</div></section>
  <section class="grp"><h2>고르기, 보관, 유행 <small>${GUIDES.filter((g) => !g.table && !g.lowSweet).length}편</small></h2><div class="gd-grid">${GUIDES.filter((g) => !g.table && !g.lowSweet).map(gdCard).join('')}</div></section></div>`;
  return { path: '/guide', html: sitePage({ path: '/guide', title: '읽을거리 — 케이크 호수, 디저트 비교와 보관법, 유행 이야기', desc: '케이크 호수별 크기와 인원, 휘낭시에와 마들렌의 차이, 케이크·크림 종류, 디저트 보관법, 두쫀쿠란 무엇인지까지 당충전이 정리한 글 모음.', body, active: 'guide', app: 'guide', jsonld: [crumbLd(items), pageLd('/guide', '읽을거리', '디저트를 고를 때 궁금했던 것들을 정리한 글 모음'), listLd('당충전 읽을거리', GUIDES, (g) => `/guide/${g.slug}`)] }) };
}
const tableHtml = (t) => `<div class="tbl"><table><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
const photoName = Object.fromEntries(MENU.flatMap((m) => [[m.no, m.ko], ...(m.no2 ? [[m.no2, m.ko]] : [])]));
function guidePage(g) {
  const low = g.lowSweet ? MENU.filter((m) => m.sw <= 2).sort((a, b) => a.sw - b.sw || a.no - b.no) : [];
  const near = [...GUIDES].filter((x) => x.slug !== g.slug).map((x) => [x.menu.filter((k) => g.menu.includes(k)).length + (!!x.table === !!g.table ? 0.5 : 0), x]).sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1]);
  const items = [['/', '홈'], ['/guide', '읽을거리'], [`/guide/${g.slug}`, g.title.split(' — ')[0]]];
  const body = `<div class="wrap mid">${crumbs(items)}
<article class="doc guide">
  <header class="ghead"><h1>${esc(g.title)}</h1><p class="one">${esc(g.desc)}</p><p class="by">당충전 편집부 · ${LM} 고침</p></header>
  <img class="g-hero" src="${img(g.img)}" alt="${esc(photoName[g.img] || g.title.split(' — ')[0])}" width="1280" height="1280">
  <p class="g-cap">${photoName[g.img] ? `사진 · ${esc(photoName[g.img])}, ` : '사진 · '}당충전이 AI로 재현한 편집 이미지</p>
  <div class="answer"><b>짧게 답하면</b><p>${esc(g.short)}</p></div>
  ${g.slug === 'cake-size' ? `<div class="tbl"><table><thead><tr><th>크기</th><th>지름</th><th>알맞은 인원</th><th>참고</th></tr></thead><tbody>${CAKE_SIZES.map((c) => `<tr><td><b>${esc(c.name)}</b></td><td>약 ${c.cm}cm</td><td>${c.min}~${c.max}명</td><td>${esc(c.note)}</td></tr>`).join('')}</tbody></table></div>` : ''}
  ${g.table ? tableHtml(g.table) : ''}
  ${low.length ? `<h2>당도 1~2단계 메뉴 ${low.length}가지</h2>${tableHtml({ head: ['메뉴', '당도', '분류', '한 줄 설명'], rows: low.map((m) => [m.ko, `${m.sw}/5`, catLabel(m.cat), m.line]) })}` : ''}
  ${g.sections.map((s) => `<h2>${esc(s.h)}</h2>${s.p.map((p) => `<p>${esc(p)}</p>`).join('')}`).join('')}
  ${g.tool ? `<p><a class="btn red" href="${g.tool}">${g.tool.startsWith('/play') ? '바로 써 보기' : '관련 페이지 보기'} ›</a></p>` : ''}
  ${faqHtml(g.faq)}
  <h2>함께 보면 좋은 메뉴</h2>${mgrid(g.menu.map((k) => bySlug[k]))}
  <h2>다른 글</h2><div class="gd-grid">${near.map(gdCard).join('')}</div>
</article></div>`;
  return { path: `/guide/${g.slug}`, html: sitePage({ path: `/guide/${g.slug}`, title: g.title, desc: g.short.slice(0, 150), body, active: 'guide', app: 'guide', ogType: 'article', image: img(g.img), published: g.updated, imageAlt: photoName[g.img] || g.title, jsonld: [crumbLd(items), faqLd(g.faq), articleLd({ path: `/guide/${g.slug}`, title: g.title, desc: g.desc, image: img(g.img), published: g.updated, about: { '@type': 'Thing', name: g.title.split(' — ')[0] } })] }) };
}

// ───────── 검색·신청·소개·약속 ─────────
function searchPage() {
  const data = { items: compact(), shops: SHOPS.map((s) => [s.slug, s.name, s.city, s.known]), guides: GUIDES.map((g) => [g.slug, g.title, g.desc]), words: GLOSSARY.map((g) => [g.id, `${g.name}${g.aka.length ? `(${g.aka.join(', ')})` : ''}`, g.text, g.en]), aka: Object.fromEntries(MENU.filter((m) => m.aka.length).map((m) => [m.slug, `${m.aka.join(' ')} ${m.en}`])) };
  return { path: '/search', html: sitePage({ path: '/search', title: '검색', desc: '당충전에서 디저트, 가게, 글을 찾아요.', active: '', app: 'search', noindex: true, data, body: `<div class="wrap mid"><header class="page-h"><h1>검색</h1></header><form class="hsearch wide" id="sform" role="search">${icon('search')}<input id="sq" name="q" type="search" placeholder="디저트, 가게, 궁금한 것" autocomplete="off" aria-label="검색어"><button class="btn red">찾기</button></form><div class="chips" id="shot"></div><div id="sres"></div></div>` }) };
}
function requestPage() {
  const items = [['/', '홈'], ['/request', '찾아 드려요·제보·제휴']];
  const body = `<div class="wrap mid">${crumbs(items)}
  <header class="page-h"><span class="eyebrow">신청</span><h1>찾아 드려요 · 제보 · 제휴</h1><p class="lead">기념일 케이크를 찾고 있거나, 단체 디저트가 필요하거나, 알려 주고 싶은 가게가 있다면 남겨 주세요. 확인하고 연락드려요.</p></header>
  <div id="book" data-hints='${esc(JSON.stringify(REQUEST_HINT))}' data-types='${esc(JSON.stringify(BOOK_TYPES))}'><p class="muted">불러오는 중이에요…</p></div>
  <section class="panel" style="margin-top:16px"><h2>접수 확인</h2><form class="form" id="book-check" style="margin-top:8px"><div class="row2"><label><span>접수번호</span><input class="inp" name="code" maxlength="8" placeholder="예: AB3K9Q"></label><label><span>전화번호 끝 4자리</span><input class="inp" name="tail" maxlength="4" inputmode="numeric"></label></div><button class="btn">확인</button><p id="book-check-out" class="hint"></p></form></section>
</div>`;
  return { path: '/request', html: sitePage({ path: '/request', title: '케이크 찾아 드려요 · 가게 제보 · 제휴 문의', desc: '기념일 케이크와 단체 디저트를 조건에 맞게 찾아 드리고, 가게 제보와 제휴 문의를 받아요.', body, active: '', app: 'book', jsonld: [crumbLd(items)] }) };
}
function aboutPage() {
  const items = [['/', '홈'], ['/about', '당충전 소개']];
  const faq = [
    { q: '당충전은 누가 운영하나요?', a: `${SITE.operator.company}(대표 ${SITE.operator.ceo})가 운영해요. 문의는 ${SITE.email}로 받아요.` },
    { q: '사진은 어떻게 만들었나요?', a: '기사와 공식 자료, 원본 게시물을 확인한 뒤 당충전이 AI로 재현한 편집 이미지예요. 특정 가게의 실제 제품 사진이 아니에요.' },
    { q: '정보가 틀렸으면 어디에 알리나요?', a: '페이지 아래 의견 보내기나 제보 양식으로 알려 주세요. 확인하고 고친 뒤 고친 날짜를 남겨요.' },
  ];
  const body = `<div class="wrap mid">${crumbs(items)}<article class="doc">
  <header class="ghead"><h1>당충전 소개</h1><p class="one">${esc(SITE.tagline)}</p></header>
  <div class="answer"><b>짧게 말하면</b><p>당충전은 케이크·디저트·달콤한 음료를 가게가 아니라 메뉴 단위로 정리하는 순위·큐레이션 플랫폼이에요. 유행은 빠르고 정보는 넘치는데 믿고 고를 기준이 없다는 불편에서 시작했어요.</p></div>
  <h2>하는 일</h2><ul class="tips"><li><b>도감</b> — 디저트와 음료 ${MENU.length}가지를 분류, 식감, 당도, 나라, 유행 시기로 정리해요.</li><li><b>순위</b> — 회원의 도장과 찜, 월드컵 우승으로 충전 지수를 계산하고 계산식을 공개해요.</li><li><b>코너</b> — 단면 노트, 식감 탐색, 에디터 픽, 유행 연대기처럼 고르는 기준을 바꿔 보여 줘요.</li><li><b>놀이와 커뮤니티</b> — 월드컵, 유형 테스트, 퀴즈로 놀고 후기를 나눠요.</li></ul>
  <h2>다섯 가지 원칙</h2><ol class="howto"><li data-n="1">순위는 팔지 않아요.</li><li data-n="2">기준과 계산식을 공개해요.</li><li data-n="3">기준을 바꾸면 날짜와 함께 알려요.</li><li data-n="4">광고는 광고라고 적고 순위와 섞지 않아요.</li><li data-n="5">운영자와 이해관계가 있는 매장은 밝히거나 뺍니다.</li></ol>
  <h2>사진과 자료</h2><p>사이트의 디저트 사진은 모두 당충전이 AI로 재현한 편집 이미지예요. 메뉴의 유행 시기와 배경은 언론 보도, 관광청·공공기관 자료, 원본 게시물을 확인해 적었고, 메뉴 페이지마다 참고 자료를 걸어 뒀어요. 당도 표시는 편집부가 일반적인 레시피를 기준으로 어림한 값이에요.</p>
  <h2>운영 정보</h2><div class="tbl"><table><tbody><tr><th>상호</th><td>${esc(SITE.operator.company)}</td></tr><tr><th>대표</th><td>${esc(SITE.operator.ceo)}</td></tr><tr><th>사업자등록번호</th><td>${esc(SITE.operator.bizNo)}</td></tr><tr><th>주소</th><td>${esc(SITE.operator.address)}</td></tr><tr><th>문의</th><td><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></td></tr></tbody></table></div>
  ${faqHtml(faq)}
</article></div>`;
  return { path: '/about', html: sitePage({ path: '/about', title: '당충전 소개 — 메뉴 단위로 정리하는 디저트 순위·큐레이션', desc: '당충전이 무엇을 하는지, 순위를 어떻게 정하는지, 사진과 자료를 어떻게 만들었는지 소개해요.', body, active: '', app: 'about', jsonld: [crumbLd(items), pageLd('/about', '당충전 소개', '당충전이 하는 일과 운영 원칙', 'AboutPage'), faqLd(faq), orgLd()] }) };
}
function policies() {
  const shell = (path, title, inner, desc) => ({ path, html: sitePage({ path, title, desc, active: '', app: 'policy', body: `<div class="wrap mid">${crumbs([['/', '홈'], [path, title]])}<article class="doc policy-doc"><header class="ghead"><h1>${esc(title)}</h1><p class="by">시행 ${SITE.policyDate}</p></header>${inner}</article></div>` }) });
  const o = SITE.operator;
  return [
    shell('/policy', '순위·편집 원칙', `
<h2>순위</h2><ul class="tips"><li>디저트 순위는 회원의 ‘먹어봤어요’ 도장(2점), ‘먹고 싶어요’ 찜(1점), 디저트 월드컵 우승(3점)을 더한 충전 지수로 정해요.</li><li>금전이나 협찬을 받고 순위를 올리거나 내리지 않아요.</li><li>같은 사람이 반복해 점수를 올리는 행위가 확인되면 그 점수를 빼요.</li><li>기준을 바꾸면 순위 페이지에 날짜와 내용을 적어요.</li></ul>
<h2>편집</h2><ul class="tips"><li>메뉴의 유행 시기와 배경은 언론 보도, 공공기관·관광청 자료, 원본 게시물을 확인해 적어요.</li><li>사진은 당충전이 AI로 재현한 편집 이미지이고, 페이지마다 그 사실을 밝혀요.</li><li>‘이름난 가게’는 순위가 아닌 소개예요. 사실과 다른 내용은 제보를 받아 고쳐요.</li><li>광고와 제휴 콘텐츠에는 ‘광고’ 표시를 붙여요.</li><li>운영자가 관계된 매장(예: 밍글 무인디저트카페)은 순위·추천 대상에서 빼거나 관계를 밝혀요.</li></ul>
<h2>커뮤니티</h2><ul class="tips"><li>직접 먹어 본 경험을 적어 주세요. 대가를 받고 쓴 글은 그 사실을 밝혀야 해요.</li><li>욕설·비방·차별 표현, 연락처, 광고성 도배는 가려져요.</li><li>가게에 대한 허위 사실이나 근거 없는 비방은 지워질 수 있어요.</li></ul>`, '당충전이 디저트 순위를 정하고 글과 사진을 만드는 기준, 광고와 제휴를 다루는 방법, 커뮤니티 운영 원칙을 공개해요.'),
    shell('/policy/terms', '이용약관', `
<h2>1. 목적</h2><p>이 약관은 ${esc(o.company)}(이하 ‘회사’)가 운영하는 당충전(이하 ‘서비스’)의 이용 조건을 정해요.</p>
<h2>2. 회원가입과 탈퇴</h2><p>만 14세 이상이면 이메일, 카카오, 구글 계정으로 가입할 수 있어요. 회원은 언제든 ‘내 것’ 화면에서 탈퇴할 수 있고, 탈퇴하면 포인트·등급·뱃지·도장 기록이 지워져요. 작성한 글과 댓글은 탈퇴 전에 직접 지워 주세요.</p>
<h2>3. 포인트와 등급</h2><p>포인트는 서비스 안의 등급과 순위를 정하는 데만 쓰여요. 현금이나 상품으로 바꿀 수 없고 다른 사람에게 줄 수 없어요. 부정한 방법으로 얻은 포인트는 회수할 수 있어요.</p>
<h2>4. 게시물</h2><p>회원이 쓴 글의 권리는 회원에게 있어요. 회사는 서비스 운영과 소개를 위해 게시물을 서비스 안에서 보여 줄 수 있어요. 법령이나 ‘순위·편집 원칙’에 어긋나는 게시물은 가리거나 지울 수 있어요.</p>
<h2>5. 정보의 성격</h2><p>서비스의 메뉴 정보, 당도 표시, 가게 소개는 참고용이에요. 영업 시간, 가격, 재고, 알레르기 성분은 가게나 제조사에 직접 확인해 주세요. 사진은 AI로 재현한 편집 이미지예요.</p>
<h2>6. 책임의 한계</h2><p>회사는 무료로 제공하는 서비스에 대해 법령이 허용하는 범위에서 책임을 제한해요. 회원 사이, 회원과 가게 사이의 일에는 관여하지 않아요.</p>
<h2>7. 문의</h2><p><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>`, '당충전 회원가입과 탈퇴, 포인트와 등급, 게시물, 정보의 성격과 책임 범위를 정한 이용약관이에요.'),
    shell('/policy/privacy', '개인정보 처리방침', `
<h2>1. 수집하는 정보</h2><div class="tbl"><table><thead><tr><th>구분</th><th>항목</th><th>목적</th><th>보관</th></tr></thead><tbody>
<tr><td>이메일 가입</td><td>이메일, 비밀번호(암호화), 닉네임</td><td>회원 식별, 로그인</td><td>탈퇴 때까지</td></tr>
<tr><td>카카오·구글 가입</td><td>제공자가 준 식별값, 이메일(동의한 경우), 닉네임</td><td>회원 식별, 로그인</td><td>탈퇴 때까지</td></tr>
<tr><td>활동 기록</td><td>도장·찜, 포인트, 뱃지, 퀴즈 기록, 글·댓글</td><td>등급·순위·커뮤니티 운영</td><td>탈퇴 때까지(포인트 내역 180일)</td></tr>
<tr><td>신청·제보</td><td>이름, 전화번호 또는 이메일, 신청 내용</td><td>상담과 답변</td><td>처리 뒤 1년</td></tr>
<tr><td>방문 기록</td><td>임의로 만든 방문자 번호, 본 페이지, 유입 경로, 기기 종류, 나라</td><td>이용 통계</td><td>400일</td></tr></tbody></table></div>
<p>방문 통계는 운영자가 함께 쓰는 통계 서버(choisijun.com)에도 모여요. 임의로 만든 방문자 번호, 본 페이지 주소, 들어온 사이트의 도메인, 머문 시간, 전화·예약 링크를 누른 횟수, 신청서를 보낸 횟수만 보내고 이름·연락처·입력한 내용은 보내지 않아요.</p>
<p>만 14세 미만의 가입은 받지 않아요. 주민등록번호 같은 고유식별정보와 결제 정보는 수집하지 않아요.</p>
<h2>2. 제3자 제공과 위탁</h2><p>개인정보를 외부에 팔거나 넘기지 않아요. 서비스는 Cloudflare(미국)의 서버와 데이터베이스에서 돌아가고, 비밀번호 재설정 메일을 보낼 때 메일 발송 서비스를 쓸 수 있어요.</p>
<h2>3. 쿠키와 기기 저장</h2><p>로그인 유지를 위한 쿠키와, 방문 통계를 위한 임의의 방문자 번호를 브라우저에 저장해요. 광고 추적 쿠키는 쓰지 않아요.</p>
<h2>4. 이용자의 권리</h2><p>‘내 것’ 화면에서 내 정보를 보고 고치고 탈퇴할 수 있어요. 그 밖의 열람·정정·삭제 요청은 아래 주소로 보내 주세요.</p>
<h2>5. 책임자</h2><p>${esc(o.company)} · ${esc(o.ceo)} · <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>`, '당충전이 어떤 개인정보를 왜 모으고 얼마나 보관하는지, 이용자가 어떤 권리를 갖는지 적은 개인정보 처리방침이에요.'),
  ];
}
function misc() {
  return [
    { path: '/admin', html: `<!doctype html><html lang="ko"><head>${headTags({ title: '당충전 관리', desc: '당충전 관리 화면', path: '/admin', noindex: true })}</head><body class="site adminpage">${sprite()}<header class="top"><div class="wrap"><a class="brand" href="/">당충전 관리</a></div></header><main class="wrap" style="padding:18px 16px 60px"><div id="admin"><p class="muted">불러오는 중이에요…</p></div></main><script src="/js/admin.js?v=${VERSION}" defer></script><script defer src=https://choisijun.com/k1.js integrity=sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6 crossorigin=anonymous></script></body></html>` },
    { path: '/offline', html: sitePage({ path: '/offline', title: '인터넷 연결이 끊겼어요', desc: '오프라인', active: '', noindex: true, body: `<div class="wrap narrow" style="padding:60px 16px;text-align:center"><h1>인터넷 연결이 끊겼어요</h1><p class="muted">연결되면 다시 열어 주세요.</p><a class="btn red" href="/">처음으로</a></div>` }) },
    { path: '/404', html: sitePage({ path: '/404', title: '페이지를 찾지 못했어요', desc: '없는 페이지', active: '', noindex: true, body: `<div class="wrap narrow" style="padding:60px 16px;text-align:center"><h1>이 접시는 비어 있어요</h1><p class="muted">주소가 바뀌었거나 없는 페이지예요.</p><div class="btn-row" style="justify-content:center"><a class="btn red" href="/">처음으로</a><a class="btn" href="/menu">도감 보기</a><a class="btn" href="/search">검색</a></div></div>` }) },
  ];
}

export function allPages() {
  return [home(), menuIndex(), ...MENU.map(itemPage), ...SETS.map(setPage), seasonPage(), rankPage(), shopPage(), guideIndex(), ...GUIDES.map(guidePage), glossaryPage(), searchPage(), requestPage(), aboutPage(), ...policies(), ...playPages(), ...memberPages(), ...i18nPages(), ...misc()];
}
export function indexable() {
  return ['/', '/menu', ...MENU.map((m) => `/menu/${m.slug}`), ...SETS.map((s) => s.path), '/season', '/rank', '/shop', '/guide', ...GUIDES.map((g) => `/guide/${g.slug}`), '/glossary', '/play', ...PLAY_LIST.map((p) => p.path), '/request', '/about', '/policy', '/policy/terms', '/policy/privacy', ...memberIndexable(), ...i18nIndexable()];
}
export { BOARDS };
