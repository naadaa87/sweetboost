// 놀이터 페이지: 월드컵, 유형 테스트, 오늘의 한입, 밸런스, 퀴즈 3종, 케이크 호수 계산기, 레터링 문구
import { esc, icon, sitePage, BASE } from './layout.mjs';
import { MENU, CATS, img } from '../../content/menu.mjs';
import { BALANCE, TYPE_Q, TYPES, CAKE_SIZES, LETTERING } from '../../content/play.mjs';
import { crumbs, crumbLd, faqLd, faqHtml, compact } from './parts.mjs';

export const PLAY_LIST = [
  { id: 'worldcup', path: '/play/worldcup', name: '디저트 월드컵', line: '둘 중 하나씩 골라 오늘의 우승 디저트 뽑기', icon: 'crown', title: '디저트 월드컵 — 이상형 월드컵으로 고르는 최애 디저트', desc: '사진 두 장 가운데 더 먹고 싶은 쪽을 고르다 보면 오늘의 우승 디저트가 나와요. 16강·32강, 우승 결과는 디저트 순위에 반영돼요.', faq: [['우승 결과는 어디에 쓰이나요?', '우승한 메뉴에 충전 지수 3점이 더해져 디저트 순위에 반영돼요.'], ['몇 강까지 있나요?', '8강, 16강, 32강 가운데 고를 수 있어요. 분류를 정해 음료끼리, 케이크끼리 붙일 수도 있어요.']] },
  { id: 'type', path: '/play/type', name: '당충전 유형 테스트', line: '아홉 문항으로 알아보는 내 디저트 취향', icon: 'sliders', title: '당충전 유형 테스트 — 내 디저트 취향은 어떤 유형일까', desc: '아홉 가지 질문에 답하면 여덟 가지 디저트 취향 유형 가운데 하나와 어울리는 메뉴를 알려 줘요.', faq: [['유형은 몇 가지인가요?', '꾸덕/산뜻, 새것/클래식, 혼자/같이 세 축으로 나눈 여덟 가지예요.'], ['결과를 공유할 수 있나요?', '결과 화면의 공유 버튼으로 링크를 보낼 수 있어요.']] },
  { id: 'today', path: '/play/today', name: '오늘의 한입 뽑기', line: '고르기 귀찮은 날, 조건만 정하고 뽑기', icon: 'dice', title: '오늘의 한입 뽑기 — 오늘 뭐 먹지? 디저트 랜덤 추천', desc: '분류와 당도만 정하면 도감에서 오늘 먹을 디저트를 하나 뽑아 줘요. 마음에 안 들면 다시 뽑으면 돼요.', faq: [['뽑기는 어떤 기준인가요?', '고른 조건에 맞는 메뉴 가운데 무작위로 하나를 보여 줘요.']] },
  { id: 'balance', path: '/play/balance', name: '디저트 밸런스 게임', line: '팥붕 대 슈붕, 끝나지 않는 논쟁', icon: 'score', title: '디저트 밸런스 게임 — 팥붕 vs 슈붕, 민초 논쟁까지', desc: `팥 붕어빵과 슈크림 붕어빵, 민트초코, 바삭한 쿠키와 촉촉한 쿠키. 디저트 밸런스 질문 ${BALANCE.length}개로 취향을 갈라 보세요.`, faq: [['오늘의 밸런스와 뭐가 다른가요?', '오늘의 밸런스는 하루에 한 질문에 모두가 투표해요. 밸런스 게임은 친구와 번갈아 넘기며 하는 카드예요.']] },
  { id: 'quiz', path: '/play/quiz', name: '사진 퀴즈', line: '사진만 보고 디저트 이름 맞히기 10문제', icon: 'star', title: '디저트 사진 퀴즈 — 단면만 보고 이름 맞히기', desc: '사진을 보고 네 개 보기 가운데 이름을 맞혀요. 열 문제, 빨리 맞힐수록 점수가 높아요. 로그인하면 랭킹에 올라가요.', faq: [['점수는 어떻게 계산하나요?', '한 문제에 100점이고, 빨리 맞히면 최대 50점을 더 받아요.']] },
  { id: 'speed', path: '/play/speed', name: '60초 스피드 퀴즈', line: '60초 동안 몇 개나 맞힐 수 있을까', icon: 'timer', title: '60초 디저트 스피드 퀴즈', desc: '60초 동안 사진을 보고 둘 중 맞는 이름을 골라요. 틀리면 2초가 깎여요.', faq: [['기록은 저장되나요?', '로그인하면 내 최고 기록이 저장되고 회원 랭킹에 올라가요.']] },
  { id: 'memory', path: '/play/memory', name: '디저트 짝 맞추기', line: '같은 디저트 카드 두 장을 찾아요', icon: 'cards', title: '디저트 짝 맞추기 — 카드 뒤집기 기억력 게임', desc: '카드 16장을 뒤집어 같은 디저트 여덟 쌍을 찾아요. 걸린 시간이 기록이에요.', faq: [['카드는 매번 바뀌나요?', '도감에서 여덟 가지를 무작위로 골라 매번 다르게 나와요.']] },
  { id: 'cake-size', path: '/play/cake-size', name: '케이크 호수 계산기', line: '인원만 넣으면 알맞은 호수', icon: 'cake', title: '케이크 호수 계산기 — 인원수로 고르는 케이크 크기', desc: '먹을 인원을 넣으면 도시락 케이크부터 5호까지 알맞은 케이크 크기(cm)를 알려 줘요.', faq: [['4명이면 몇 호인가요?', '식사 뒤에 한 조각씩이라면 1호(약 15cm)가 알맞아요.'], ['호수 기준은 모든 가게가 같은가요?', '아니요. 가게마다 조금씩 달라서 주문할 때 지름을 확인하는 게 정확해요.']] },
  { id: 'lettering', path: '/play/lettering', name: '레터링 문구 추천', line: '케이크에 뭐라고 쓸지 막막할 때', icon: 'pen', title: '레터링 케이크 문구 추천 — 생일·기념일·부모님·응원', desc: '생일, 기념일, 부모님, 응원, 유쾌한 문구까지 케이크에 쓰기 좋은 짧은 문구를 상황별로 뽑아 줘요.', faq: [['문구는 몇 글자가 좋나요?', '한 줄에 열 자 안팎, 두 줄 이내가 가장 예쁘게 들어가요.']] },
];
const DATA = {
  worldcup: () => ({ items: compact(), cats: CATS.map((c) => [c.id, c.label]) }),
  type: () => ({ q: TYPE_Q, types: Object.fromEntries(Object.entries(TYPES).map(([k, t]) => [k, { ...t, menu: t.menu.map((s) => { const m = MENU.find((x) => x.slug === s); return [m.slug, m.ko, m.no]; }) }])) }),
  today: () => ({ items: compact(), cats: CATS.map((c) => [c.id, c.label]) }),
  balance: () => ({ q: BALANCE }),
  quiz: () => ({ items: compact() }),
  speed: () => ({ items: compact() }),
  memory: () => ({ items: compact() }),
  'cake-size': () => ({ sizes: CAKE_SIZES }),
  lettering: () => ({ words: LETTERING }),
};
// Keep these links usable without waiting for the game bundle.
const covers = {
  worldcup: [40, '취향 대결', 123], type: [78, '취향 테스트'], today: [94, '랜덤 추천'],
  balance: [51, '취향 대결'], quiz: [129, '10문제'], speed: [62, '60초'], memory: [79, '기억력'],
  'cake-size': [12, '케이크 가이드'], lettering: [11, '케이크 가이드'],
};
function playCover(p, index) {
  const [pic, tag, pair] = covers[p.id];
  const photo = (n) => `<img src="${img(n)}" alt="" loading="${index < 3 ? 'eager' : 'lazy'}" decoding="async">`;
  return `<a class="play-cover" href="${p.path}"><span class="play-shot">${photo(pic)}${pair ? photo(pair) + '<i class="play-vs">VS</i>' : ''}<span>${esc(tag)}</span></span><b>${esc(p.name)}</b><span>${esc(p.line)}</span></a>`;
}
function playIndex() {
  const items = [['/', '홈'], ['/play', '놀이터']];
  const body = `<div class="wrap">${crumbs(items)}<header class="page-h"><h1>놀이터</h1><p class="lead">고르기 어려운 날에는 놀면서 정해요. 로그인하고 하면 포인트가 쌓이고, 퀴즈 기록은 회원 랭킹에 올라가요.</p></header>
  <div class="play-album">${PLAY_LIST.map(playCover).join('')}</div>
  <div class="join-band" style="margin-top:22px"><div><b>오늘의 밸런스</b><p>매일 바뀌는 질문 하나. 고르면 다른 사람들의 선택이 보여요.</p></div><div class="btn-row"><a class="btn red" href="/#today">오늘 질문 보기</a><a class="btn" href="/league?kind=game">퀴즈 랭킹</a></div></div></div>`;
  return { path: '/play', html: sitePage({ path: '/play', title: '놀이터 — 디저트 월드컵·취향 테스트·사진 퀴즈', desc: '디저트 월드컵, 당충전 유형 테스트, 오늘의 한입 뽑기, 사진 퀴즈, 케이크 호수 계산기, 레터링 문구 추천까지 디저트로 노는 아홉 가지.', body, active: 'play', app: 'play-index', jsonld: [crumbLd(items)] }) };
}
function playPage(p) {
  const items = [['/', '홈'], ['/play', '놀이터'], [p.path, p.name]];
  const faq = p.faq.map(([q, a]) => ({ q, a }));
  const rec = ['quiz', 'speed', 'memory'].includes(p.id);
  const body = `<div class="wrap mid">${crumbs(items)}
  <header class="page-h tight"><h1>${esc(p.name)}</h1><p class="lead">${esc(p.desc)}</p></header>
  <div id="play" class="play-box" data-play="${p.id}"><p class="muted">불러오는 중이에요…</p></div>
  ${rec ? `<section class="panel" style="margin-top:14px"><div class="panel-h"><h2>순위</h2><a href="/league?kind=game&game=${p.id}">전체 보기 ›</a></div><div id="solo-board"><p class="muted">불러오는 중이에요…</p></div></section>` : ''}
  <article class="doc">${faqHtml(faq)}<h2>다른 놀이</h2><div class="play-tiles">${PLAY_LIST.filter((x) => x.id !== p.id).slice(0, 4).map((x) => `<a class="ptile" href="${x.path}">${icon(x.icon)}<b>${esc(x.name)}</b><span>${esc(x.line)}</span></a>`).join('')}</div><a class="play-show-all" href="/play">놀이터 전체 보기</a></article>
</div>`;
  return { path: p.path, html: sitePage({ path: p.path, title: p.title, desc: p.desc, body, active: 'play', app: `play-${p.id}`, data: DATA[p.id](), image: img(p.id === 'cake-size' ? 12 : p.id === 'lettering' ? 11 : 1), jsonld: [crumbLd(items), faqLd(faq), { '@context': 'https://schema.org', '@type': 'WebApplication', name: p.name, url: `${BASE}${p.path}`, applicationCategory: ['cake-size', 'lettering'].includes(p.id) ? 'UtilitiesApplication' : 'GameApplication', browserRequirements: 'JavaScript', publisher: { '@id': `${BASE}/#org` }, operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' }, description: p.desc, inLanguage: 'ko' }] }) };
}
export const playPages = () => [playIndex(), ...PLAY_LIST.map(playPage)];
