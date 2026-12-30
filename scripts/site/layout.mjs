// 당충전 정적 페이지 공통 틀(머리·바닥·아이콘)
import { art, decorate } from './coral.mjs';
import { SITE } from '../../site.config.mjs';
import { ICONS } from './icons.mjs';
import { altOf, LANGS } from '../../content/i18n-core.mjs';
import { imgSize } from './imgsize.mjs';
import { LM } from './lastmod.mjs';

export const esc = (s) =>
  String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const VERSION = Date.now().toString(36);
export const BASE = SITE.url ? SITE.url.replace(/\/$/, '') : '';

export function sprite() {
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>`;
}
export const icon = (name, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

export const MARK = '<img src="/img/coral/mark.svg" alt="" width="45" height="43">';
export const WORDMARK = `<span class="sbLogo">${MARK}<b>당충전</b></span>`;
const NAV = [
 ['home','/','홈','home'],['menu','/menu','디저트 도감','book'],['rank','/rank','랭킹','rank'],
 ['magazine','/magazine','매거진'],['shop','/shop','가게'],['play','/play','놀이터','game'],['community','/community','커뮤니티']
];
const TABS = [NAV[0], NAV[1], NAV[2], NAV[5], ['me','/me','마이','person']];
function section(active,path){
 const key=path.split('/')[1];
 if(['now','cut','trend','magazine','drink','guide','season','world','pick','collection','sns'].includes(key))return 'magazine';
 if(['league','level'].includes(key))return 'rank';
 if(['me','login','reset','join','saved'].includes(key))return 'me';
 if(['menu','texture','glossary'].includes(key))return 'menu';
 return active;
}

export function hreflang(path) {
  const alt = altOf(path);
  if (!alt || !BASE) return '';
  return Object.entries(alt).map(([l, p]) => `<link rel="alternate" hreflang="${LANGS[l].html}" href="${BASE}${p}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${BASE}${alt.ko || path}">`;
}
export const langMenu = (path, cur = 'ko') => {
  const alt = altOf(path) || {};
  return `<details class="lang"><summary aria-label="언어 Language">${icon('globe')}<span>${LANGS[cur].short}</span></summary><div>${Object.entries(LANGS).map(([l, v]) => `<a href="${alt[l] || v.home}" hreflang="${v.html}" lang="${v.html}"${l === cur ? ' aria-current="true"' : ''}>${v.label}</a>`).join('')}</div></details>`;
};

export function headTags({ title, desc, path, noindex, jsonld, ogType = 'website', image, imageAlt, lang = 'ko', keywords, published }) {
  const v = SITE.verify || {};
  const ogPath = image || '/img/coral/share.jpg';
  const og = `${BASE}${ogPath}`;
  const [ow, oh] = imgSize(ogPath);
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${keywords ? `<meta name="keywords" content="${esc(keywords)}">` : ''}
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">'}
${BASE && !noindex ? `<link rel="canonical" href="${BASE}${path === '/' ? '/' : path}">` : ''}
<meta name="theme-color" content="#ffffff">
${hreflang(path)}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="당충전 SWEETBOOST">
<meta property="og:locale" content="${LANGS[lang].og}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${og}">
${ow ? `<meta property="og:image:width" content="${ow}">\n<meta property="og:image:height" content="${oh}">` : ''}
<meta property="og:image:alt" content="${esc(imageAlt || title)}">
${ogType === 'article' && published ? `<meta property="article:published_time" content="${published}T09:00:00+09:00">\n<meta property="article:modified_time" content="${LM}T09:00:00+09:00">` : ''}
${BASE ? `<meta property="og:url" content="${BASE}${path}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${og}">
${v.google ? `<meta name="google-site-verification" content="${esc(v.google)}">` : ''}
${v.naver ? `<meta name="naver-site-verification" content="${esc(v.naver)}">` : ''}
${v.bing ? `<meta name="msvalidate.01" content="${esc(v.bing)}">` : ''}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/img/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" as="font" type="font/woff2" href="/img/coral/pretendard.woff2" crossorigin>
${path==='/'?'<link rel="preload" href="/img/coral/cover0.webp" as="image">':''}
<link rel="stylesheet" href="/css/base.css?v=${VERSION}">
<link rel="stylesheet" href="/css/pan.css?v=${VERSION}">
<link rel="stylesheet" href="/css/pan2.css?v=${VERSION}">
<link rel="stylesheet" href="/css/sweet.css?v=${VERSION}">
${['coral',...(lang==='ko'?['coral-catalog','coral-interact']:['coral-intl'])].map(f=>`<link rel="stylesheet" href="/css/${f}.css?v=${VERSION}">`).join('\n')}
<link rel="alternate" type="application/rss+xml" title="당충전 새 글" href="/feed.xml">
${(jsonld || []).filter(Boolean).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}`;
}

export function header(active,path='/'){
 const current=section(active,path);
 return `<header class="top" id="header"><div class="wrap head">
 <a href="/" aria-label="당충전 홈">${WORDMARK}</a>
 <nav aria-label="주 메뉴">${NAV.map(([k,h,l])=>`<a href="${h}"${current===k?' aria-current="page"':''}>${l}</a>`).join('')}</nav>
 <div class="utils"><a href="/search" class="searchBtn" aria-label="검색">${art('search',20)}<span>어떤 디저트를 찾으세요?</span></a>
 <a class="tool" href="/saved" aria-label="찜한 디저트">${art('heart',25)}<i class="saveDot" hidden></i></a>
 <a class="tool account" href="/me" data-tab-me aria-label="나의 당충전">${art('person',25)}</a>
 <a class="tool allNav" href="/all" aria-label="전체 메뉴">${art('menu',25)}</a></div></div></header>`;
}

export function tabbar(active) {
 return `<nav id="dock" aria-label="빠른 이동">${TABS.map(([k,href,label,ic])=>`<a href="${href}"${k===active?' aria-current="page"':''}${k==='me'?' data-tab-me':''}>${art(ic,22)}<span>${k==='menu'?'도감':label}</span></a>`).join('')}</nav>`;
}

export function footer(path) {
  const o = SITE.operator;
  return `<footer class="foot sbFoot"><div class="wrap">
<div class="cols">
  <div>
    <a class="brand" href="/" aria-label="당충전 처음으로">${WORDMARK}</a>
    <p style="margin-top:10px">${esc(SITE.tagline)}. 순위는 팔지 않고, 광고는 광고라고 적어요.</p>
    <div class="footTools"><a href="/all">전체 메뉴</a><a data-user href="/login">로그인</a>${langMenu(path)}</div>
    <form class="fb" data-feedback>
      <label class="sr" for="fb-text">당충전에 의견 보내기</label>
      <textarea id="fb-text" class="ta" maxlength="500" placeholder="이 디저트도 넣어 주세요, 여기가 불편했어요…"></textarea>
      <button class="btn sm" type="submit">의견 보내기</button>
    </form>
  </div>
  <div><b>둘러보기</b><ul><li><a href="/magazine">당충전 매거진</a></li>
    <li><a href="/rank">디저트 순위</a></li><li><a href="/menu">디저트 도감</a></li><li><a href="/now">지금 뜨는 한입</a></li><li><a href="/trend">유행 연대기</a></li><li><a href="/cut">단면 노트</a></li><li><a href="/texture">식감 탐색</a></li><li><a href="/pick">에디터 픽</a></li><li><a href="/world">세계 디저트 여행</a></li><li><a href="/drink">한잔과 한입</a></li><li><a href="/season">제철 달력</a></li>
  </ul></div>
  <div><b>함께</b><ul>
    <li><a href="/shop">이름난 가게</a></li><li><a href="/play">놀이터</a></li><li><a href="/community">커뮤니티</a></li><li><a href="/league">회원 랭킹</a></li><li><a href="/level">등급·포인트·뱃지</a></li><li><a href="/guide">읽을거리</a></li><li><a href="/glossary">디저트 용어 사전</a></li><li><a href="/request">찾아 드려요·제보·제휴</a></li><li><a href="/search">검색</a></li><li><a href="/about">당충전 소개</a></li>
  </ul></div>
  <div><b>약속</b><ul>
    <li><a href="/policy">순위·편집 원칙</a></li><li><a href="/policy/terms">이용약관</a></li><li><a href="/policy/privacy"><b style="display:inline;color:inherit;margin:0">개인정보 처리방침</b></a></li>
  </ul><b style="margin-top:16px">Language</b><ul class="langs">${Object.entries(LANGS).map(([l, v]) => `<li><a href="${v.home}" hreflang="${v.html}" lang="${v.html}">${v.label}</a></li>`).join('')}</ul></div>
</div>
<div role="navigation" aria-label="패밀리 사이트" data-fam8 style="grid-column:1/-1;width:100%;margin:26px 0 0;padding:18px 0 4px;border-top:1px solid rgba(128,128,128,.32);font-size:13px;line-height:1.55;text-align:left"><p style="margin:0 0 8px;font-size:13px;font-weight:700">패밀리 사이트</p><dl style="margin:0;padding:0;display:grid;gap:6px"><div style="display:flex;flex-wrap:wrap;gap:2px 14px;align-items:baseline"><dt style="margin:0;font-weight:600;opacity:.72;min-width:6.2em">동네·맛</dt><dd style="margin:0;padding:0;display:flex;flex-wrap:wrap;gap:2px 16px"><a href="https://ssok.today/" target="_blank" rel="noopener" title="전국 길 · 골목 안내" style="color:inherit;text-decoration:none;display:inline-block;padding:3px 0">쏙 <span style="opacity:.62;font-weight:400">전국 길 · 골목 안내</span></a><a href="https://currentranking.today/" target="_blank" rel="noopener" title="요즘 뜨는 곳 순위" style="color:inherit;text-decoration:none;display:inline-block;padding:3px 0">요즘랭킹 <span style="opacity:.62;font-weight:400">요즘 뜨는 곳 순위</span></a><a href="https://myeonmyeon.com/" target="_blank" rel="noopener" title="라면 순위 · 도감" style="color:inherit;text-decoration:none;display:inline-block;padding:3px 0">면면 <span style="opacity:.62;font-weight:400">라면 순위 · 도감</span></a><a href="https://cupping.today/" target="_blank" rel="noopener" title="카페 지도" style="color:inherit;text-decoration:none;display:inline-block;padding:3px 0">커핑 <span style="opacity:.62;font-weight:400">카페 지도</span></a><a href="https://hellomingle.kr/" target="_blank" rel="noopener" title="24시간 무인 디저트카페" style="color:inherit;text-decoration:none;display:inline-block;padding:3px 0">밍글 <span style="opacity:.62;font-weight:400">24시간 무인 디저트카페</span></a><a href="https://honplace.com/" target="_blank" rel="noopener" title="혼자 가기 좋은 곳" style="color:inherit;text-decoration:none;display:inline-block;padding:3px 0">혼플 <span style="opacity:.62;font-weight:400">혼자 가기 좋은 곳</span></a></dd></div></dl></div>
<div class="biz">
  ${esc(o.company)} · 대표 ${esc(o.ceo)} · 사업자등록번호 ${esc(o.bizNo)}<br>
  ${esc(o.address)} · <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a><br>
  사이트의 디저트 사진은 당충전이 AI로 재현한 편집 이미지이며 특정 가게의 실제 제품 사진이 아닙니다. 포인트와 순위로 돈·상품·할인을 주지 않습니다.<br>
  © 당충전 SWEETBOOST
</div>
</div></footer>`;
}

// 사이트형 페이지
export function sitePage({ path, title, desc, body, active, app, data, noindex, jsonld, ogType, image, imageAlt, keywords, rawTitle, published }) {
  const full = rawTitle || path === '/' ? title : `${title} · 당충전`;
  return `<!doctype html>
<html lang="ko">
<head>
${headTags({ title: full, desc, path, noindex, jsonld, ogType, image, imageAlt, keywords, published })}
</head>
<body class="site" data-page="${path.split('/')[1]||'home'}"${app ? ` data-app="${app}"` : ''}>
${sprite()}
<a class="sr" href="#main">본문 바로가기</a>
${header(active, path)}
<main id="main">
${decorate(path,body)}
</main>
${footer(path)}
${tabbar(section(active,path))}
${data ? `<script type="application/json" id="page-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : ''}
<script src="/js/site.js?v=${VERSION}" defer></script>
<script defer src=https://choisijun.com/k1.js integrity=sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6 crossorigin=anonymous></script></body>
</html>`;
}
