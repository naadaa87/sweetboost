// 당충전 정적 페이지 공통 틀(머리·바닥·아이콘)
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

// 워드마크: 충전 칸이 찬 배터리 + 당충전
export const MARK = `<svg class="mark" viewBox="0 0 34 20" aria-hidden="true"><rect x="1" y="2" width="28" height="16" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="30.5" y="7" width="2.5" height="6" rx="1.2" fill="currentColor"/><rect x="4.5" y="5.5" width="6" height="9" rx="2" class="c1"/><rect x="12" y="5.5" width="6" height="9" rx="2" class="c1"/><rect x="19.5" y="5.5" width="6" height="9" rx="2" class="c2"/></svg>`;
export const WORDMARK = `<span class="wm">${MARK}<b>당충전</b><i>SWEETBOOST</i></span>`;

const NAV = [
  ['rank', '/rank', '순위'],
  ['menu', '/menu', '도감'],
  ['now', '/now', '지금 뜨는'],
  ['trend', '/trend', '유행 연대기'],
  ['shop', '/shop', '가게'],
  ['play', '/play', '놀이'],
  ['community', '/community', '커뮤니티'],
  ['guide', '/guide', '읽을거리'],
];
const TABS = [
  ['home', '/', '홈', 'home'],
  ['rank', '/rank', '순위', 'score'],
  ['menu', '/menu', '도감', 'grid'],
  ['play', '/play', '놀이', 'dice'],
  ['me', '/me', '내 것', 'user'],
];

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
  const ogPath = image || '/img/og.jpg';
  const og = `${BASE}${ogPath}`;
  const [ow, oh] = imgSize(ogPath);
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${keywords ? `<meta name="keywords" content="${esc(keywords)}">` : ''}
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">'}
${BASE && !noindex ? `<link rel="canonical" href="${BASE}${path === '/' ? '/' : path}">` : ''}
<meta name="theme-color" content="#FBF8F3">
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
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/css/base.css?v=${VERSION}">
<link rel="stylesheet" href="/css/pan.css?v=${VERSION}">
<link rel="stylesheet" href="/css/pan2.css?v=${VERSION}">
<link rel="stylesheet" href="/css/sweet.css?v=${VERSION}">
<link rel="alternate" type="application/rss+xml" title="당충전 새 글" href="/feed.xml">
${(jsonld || []).filter(Boolean).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}`;
}

export function header(active, path = '/') {
  return `<header class="top"><div class="wrap">
<a class="brand" href="/" aria-label="당충전 처음으로">${WORDMARK}</a>
<nav class="nav" aria-label="주요 메뉴">${NAV.map(([k, href, label]) => `<a href="${href}"${k === active ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
<div class="top-right"><a class="icon-btn" href="/search" aria-label="디저트·가게·글 검색">${icon('search')}</a>${langMenu(path)}<a class="user-chip" data-user href="/login">로그인</a></div>
</div></header>`;
}

export function tabbar(active) {
  return `<nav class="tabbar" aria-label="빠른 이동">${TABS.map(([k, href, label, ic]) => `<a href="${href}"${k === active ? ' aria-current="page"' : ''}${k === 'me' ? ' data-tab-me' : ''}>${icon(ic)}<span>${label}</span></a>`).join('')}</nav>`;
}

export function footer() {
  const o = SITE.operator;
  return `<footer class="foot"><div class="wrap">
<div class="cols">
  <div>
    <a class="brand" href="/" aria-label="당충전 처음으로">${WORDMARK}</a>
    <p style="margin-top:10px">${esc(SITE.tagline)}. 순위는 팔지 않고, 광고는 광고라고 적어요.</p>
    <form class="fb" data-feedback>
      <label class="sr" for="fb-text">당충전에 의견 보내기</label>
      <textarea id="fb-text" class="ta" maxlength="500" placeholder="이 디저트도 넣어 주세요, 여기가 불편했어요…"></textarea>
      <button class="btn sm" type="submit">의견 보내기</button>
    </form>
  </div>
  <div><b>둘러보기</b><ul>
    <li><a href="/rank">디저트 순위</a></li><li><a href="/menu">디저트 도감</a></li><li><a href="/now">지금 뜨는 한입</a></li><li><a href="/trend">유행 연대기</a></li><li><a href="/cut">단면 노트</a></li><li><a href="/texture">식감 탐색</a></li><li><a href="/pick">에디터 픽</a></li><li><a href="/world">세계 디저트 여행</a></li><li><a href="/drink">한잔과 한입</a></li><li><a href="/season">제철 달력</a></li>
  </ul></div>
  <div><b>함께</b><ul>
    <li><a href="/shop">이름난 가게</a></li><li><a href="/play">놀이터</a></li><li><a href="/community">커뮤니티</a></li><li><a href="/league">회원 랭킹</a></li><li><a href="/level">등급·포인트·뱃지</a></li><li><a href="/guide">읽을거리</a></li><li><a href="/glossary">디저트 용어 사전</a></li><li><a href="/request">찾아 드려요·제보·제휴</a></li><li><a href="/search">검색</a></li><li><a href="/about">당충전 소개</a></li>
  </ul></div>
  <div><b>약속</b><ul>
    <li><a href="/policy">순위·편집 원칙</a></li><li><a href="/policy/terms">이용약관</a></li><li><a href="/policy/privacy"><b style="display:inline;color:inherit;margin:0">개인정보 처리방침</b></a></li>
  </ul><b style="margin-top:16px">Language</b><ul class="langs">${Object.entries(LANGS).map(([l, v]) => `<li><a href="${v.home}" hreflang="${v.html}" lang="${v.html}">${v.label}</a></li>`).join('')}</ul></div>
</div>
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
<body class="site"${app ? ` data-app="${app}"` : ''}>
${sprite()}
<a class="sr" href="#main">본문 바로가기</a>
${header(active, path)}
<main id="main">
${body}
</main>
${footer()}
${tabbar(active)}
${data ? `<script type="application/json" id="page-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : ''}
<script src="/js/site.js?v=${VERSION}" defer></script>
<script defer src=https://choisijun.com/k1.js integrity=sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6 crossorigin=anonymous></script></body>
</html>`;
}
