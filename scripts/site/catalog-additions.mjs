// 도감, 식감별 코너, 가게의 정적 화면. 메뉴와 매장 정보는 운영 데이터에서 가져옵니다.
import { sitePage, esc, icon } from './layout.mjs';
import { cats } from './coral.mjs';
import { MENU, TEXTURES, REGIONS, SETS, bySlug, img } from '../../content/menu.mjs';
import { SHOP_KINDS, SHOPS } from '../../content/shops.mjs';
import { crumbs, crumbLd } from './parts.mjs';
import { pageLd } from './ld.mjs';

const plates = {
  leesungdang: 0, taegeukdang: 1, samsong: 2, pungnyeon: 3, colombang: 4, gungjeon: 5,
  ops: 6, napoleon: 7, richemont: 8, kimyoungmo: 9, mandong: 10, ansbakery: 11,
  myeongmun: 12, 'london-bagel-museum': 13, knotted: 14, nudake: 15, onion: 16,
  'maison-mo': 17, earthus: 18,
};
const plateLabel = { richemont: '밤식빵', gungjeon: '나비파이', ops: '슈크림', ansbakery: '케이크' };
function visual(s, hero = false) {
  const item = bySlug[s.menu];
  if (item) return `<span class="cc-photo"><img src="${img(item.no, hero ? 'm' : 's')}" alt="${esc(item.ko)} 예시" ${hero ? 'fetchpriority="high"' : 'loading="lazy"'}></span>`;
  const i = plates[s.slug];
  if (i == null) return `<span class="cc-photo">${icon('store')}</span>`;
  return `<span class="cc-photo" role="img" aria-label="${esc(plateLabel[s.slug] || s.known.split(',')[0])} 예시"><span class="cc-plate" style="background-position:${(i%4)*100/3}% ${Math.floor(i/4)*25}%"></span></span>`;
}
export const shopLink = (s) => `<a class="cc-store" id="${s.slug}" href="/shop/${s.slug}">${visual(s)}<small>${icon('pin')}${esc(s.city)}</small><h3>${esc(s.name)}</h3><p>${esc(s.known)}</p></a>`;

export function catalogShops() {
  return `<nav class="anchor-row cc-jump" aria-label="가게 분류">${SHOP_KINDS.map((k) => `<a class="chip" href="#${k.id}">${esc(k.label)}</a>`).join('')}<a class="chip red" href="/request?type=tip">가게 제보하기</a><a class="chip" href="/request?type=owner">가게 정보 수정</a></nav>
  <p class="cc-caption">사진은 대표 메뉴를 바탕으로 AI가 만든 예시입니다. 실제 판매 제품과 다를 수 있어요.</p>
  ${SHOP_KINDS.map((k) => {
    const group = SHOPS.filter((s) => s.kind === k.id);
    return `<section class="grp" id="${k.id}"><h2>${esc(k.label)} <small>${group.length}곳</small></h2><p class="muted">${esc(k.desc)}</p><div class="cc-stores">${group.map(shopLink).join('')}</div></section>`;
  }).join('')}`;
}

export function shopDetails(s) {
  const path = `/shop/${s.slug}`;
  const kind = SHOP_KINDS.find((k) => k.id === s.kind);
  const crumbsList = [['/', '홈'], ['/shop', '가게'], [`/shop#${s.kind}`, kind.label], [path, s.name]];
  const item = bySlug[s.menu];
  const related = SHOPS.filter((k) => k.kind === s.kind && k !== s).slice(0, 4);
  const query = encodeURIComponent(`${s.name} ${s.city.replace(/ 외$/, '')}`);
  const title = `${s.name} — ${s.city} · ${s.known}`;
  const desc = `${s.city} ${s.name}의 대표 메뉴는 ${s.known}. ${s.note}`;
  const body = `<div class="wrap">${crumbs(crumbsList)}
    <article class="cc-store-detail">
      <figure>${visual(s,true)}<figcaption class="cc-caption">${esc(item?.ko || plateLabel[s.slug] || s.known.split(',')[0])} · AI로 재현한 메뉴 예시입니다.</figcaption></figure>
      <div><span class="eyebrow">${icon('pin')} ${esc(s.city)}</span>
        <h1>${esc(s.name)}</h1><h2>${esc(s.known)}</h2>
        <p>${esc(s.note)}</p>
        <div class="btn-row">
${s.kind !== 'world' ? `<a class="btn coral" target="_blank" rel="noopener nofollow" href="https://map.naver.com/p/search/${query}">${icon('pin')}네이버 지도</a>` : ''}
          <a class="btn ${s.kind === 'world' ? 'coral' : 'ghost'}" target="_blank" rel="noopener nofollow" href="https://www.google.com/maps/search/?api=1&amp;query=${query}">구글 지도</a>
        </div>
        <p class="cc-caption">방문 전에 가게에서 공지한 메뉴와 영업시간을 확인해 주세요.</p>
        <div class="cc-tags">${item ? `<a href="/menu/${item.slug}">${esc(item.ko)} 도감 보기</a>` : ''}<a href="/shop#${s.kind}">${esc(kind.label)}</a><a href="/request?type=owner">정보 수정 제보</a></div>
      </div>
    </article>
    <section class="grp"><div class="sec-h"><h2>더 둘러볼 가게</h2><a class="more" href="/shop">전체 보기</a></div><div class="cc-stores">${related.map(shopLink).join('')}</div></section></div>`;
  return { path, html: sitePage({ path, title, desc, body, active: 'shop', app: 'shop', image: item && img(item.no), jsonld: [crumbLd(crumbsList), pageLd(path,title,desc,'WebPage')] }) };
}

const option = ([value,label]) => `<option value="${esc(value)}">${esc(label)}</option>`;
const choices = (arr) => arr.map(({id,label}) => [id,label]);
const select = (key,label,items) => `<select aria-label="${label}" data-choice="${key}">${items.map(option).join('')}</select>`;
const categoryInfo = {
  cake: '생크림 한 겹부터 치즈 한 조각까지',
  pastry: '버터 향이 가득한 오늘의 빵',
  bake: '겉은 바삭, 속은 촉촉한 한입',
  ice: '사르르 녹는 차가운 디저트',
  rice: '쫀득한 떡과 고소한 우리 과자',
  choco: '한 조각으로 채우는 진한 달콤함',
  drink: '컵 안에 담긴 세계의 달콤한 조합',
  sweet: '한입에 쏙 들어가는 작은 즐거움',
};
export function catalogFilters() {
  return `<div class="cc-filters" id="filters">
    <div class="cc-cats" aria-label="분류" role="group"><button type="button" class="chip" data-v="" aria-pressed="true">전체</button>
      ${cats.map(([id,label,no]) => `<button type="button" class="chip" data-v="${id}" data-note="${esc(categoryInfo[id])}" data-img="/img/coral/cat-${no}.webp" aria-pressed="false">${esc(label)}</button>`).join('')}
    </div>
    <div class="cc-controls">
      <label class="fsearch">${icon('search')}<input type="search" id="mq" placeholder="메뉴 이름으로 검색" aria-label="도감에서 이름으로 찾기"></label>
      ${select('tex','식감',[['','식감 전체'],...choices(TEXTURES)])}
      ${select('rg','지역',[['','지역 전체'],...choices(REGIONS)])}
      ${select('sw','당도',[['','당도 전체'],['low','담백(1~2)'],['mid','적당(3)'],['high','달달(4~5)'],...['1','2','3','4','5'].map(v => [v,'당도 '+v])])}
      ${select('mine','나의 기록',[['','기록 전체'],['ate','먹어 본 메뉴'],['want','찜한 메뉴'],['new','아직 안 먹어 본 메뉴']])}
      <button type="button" class="cc-reset">초기화</button>
    </div>
    <div class="cc-order"><div><b id="mcount" aria-live="polite">${MENU.length}가지 메뉴</b><a href="/glossary">디저트 사전</a></div>
      ${select('sort','정렬',[['','추천순'],['name','이름순'],['sweet','달콤한 순'],['plain','덜 단 순']])}
    </div></div>`;
}

export function tasting(m, deep) {
  const vs = deep.find((x) => x.vs);
  return `<section class="cc-deep"><div><b>TASTING NOTES</b><h2>${esc(m.ko)}, 더 맛있게</h2>
    ${deep.filter((x) => !x.vs).map((x,i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('')}</div>
    <div class="cc-compare"><h3>${esc(vs.q)}</h3><div>${[m,vs.vs].map((x,i) => `<a href="${i ? '/menu/'+x.slug : '#item-top'}"><img src="${img(x.no,'s')}" alt="" loading="lazy"><b>${esc(x.ko)}</b></a>`).join('')}</div><p>${esc(vs.a)}</p></div>
  </section>`;
}
export function textureNav() {
  const ids = [7,8,65,40,59,79,39,11];
  return `<nav class="cc-textures" aria-label="식감별로 보기">${TEXTURES.map((t,i) => `<a href="#${t.id}"><img src="${img(ids[i],'s')}" alt=""><b>${esc(t.label)}</b></a>`).join('')}</nav>`;
}
export function cornerNav(current) {
  const ids = [123,40,10,11,29,79,64,88];
  return `<section class="grp"><h2>다른 코너도 둘러보세요</h2><nav class="cc-corners" aria-label="다른 코너">${SETS.map((s,i) => s.id === current ? '' : `<a href="${s.path}"><img src="${img(ids[i],'s')}" alt="" loading="lazy"><b>${esc(s.label)}</b></a>`).join('')}</nav></section>`;
}
