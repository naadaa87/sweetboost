// 당충전 빌드: 화면 스크립트 묶기 + 정적 페이지 만들기 + 사이트맵 목록 + llms.txt·RSS·오프라인 파일
// 실행: npm run build  (Cloudflare 빌드 명령에 넣어 두면 GitHub에서 고친 내용이 자동 반영됩니다)
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { SITE } from '../site.config.mjs';
import { MENU, SETS, CATS, catLabel, texLabel } from '../content/menu.mjs';
import { SHOPS } from '../content/shops.mjs';
import { GUIDES } from '../content/guides.mjs';
import { setSlugs, LANGS } from '../content/i18n-core.mjs';
import { GLOSSARY, GLOSS_GROUPS } from '../content/glossary.mjs';
import { MORE, KEEP } from '../content/menu-more.mjs';
import { LM, kstToday, fingerprint, loadHistory, dateFor, saveHistory } from './site/lastmod.mjs';

const PUB = 'public';
const K = MENU.filter((m) => m.rg === 'kr').map((m) => m.slug);
setSlugs(MENU.map((m) => m.slug), K);
// 서버용 메뉴 요약은 페이지를 만들기 전에 먼저 써 둔다(페이지 모듈이 서버 모듈을 불러오지 않게)
fs.mkdirSync('src/generated', { recursive: true });
fs.writeFileSync('src/generated/meta.js', `// 빌드 때 자동으로 만들어지는 파일입니다. 고치지 마세요.\nexport const MENU_META = ${JSON.stringify(Object.fromEntries(MENU.map((m) => [m.slug, [m.cat, m.rg, m.set, m.corner, m.rg === 'kr' ? 1 : 0]])))};\nexport const MENU_IMG = ${JSON.stringify(Object.fromEntries(MENU.map((m) => [m.slug, m.no2 ? [m.no, m.no2] : [m.no]])))};\nexport const MENU_TXT = ${JSON.stringify(Object.fromEntries(MENU.map((m) => [m.slug, [m.ko, m.line]])))};\n`);

const { allPages, indexable } = await import('./site/pages.mjs');
const { VERSION } = await import('./site/layout.mjs');

// 1) 화면 스크립트
await build({
  entryPoints: { site: 'client/site/main.js', admin: 'client/admin-main.js' },
  outdir: `${PUB}/js`, bundle: true, format: 'iife', target: ['es2019'], minify: true, legalComments: 'none', charset: 'utf8', logLevel: 'warning',
});

// 2) 정적 페이지
const fileOf = (p) => (p.endsWith('/') ? `${p.slice(1)}index.html` : `${p.slice(1)}.html`);
const history = await loadHistory((SITE.url || '').replace(/\/$/, ''));
const stamps = {};
const inIndex = new Set(indexable());
let count = 0;
for (const pg of allPages()) {
  const h = fingerprint(pg.html, SITE.url);
  const day = dateFor(pg.path, h, history);
  if (inIndex.has(pg.path)) stamps[pg.path] = [h, day];
  pg.html = pg.html.replaceAll(LM, day);
  const f = path.join(PUB, pg.path === '/' ? 'index.html' : fileOf(pg.path));
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, pg.html);
  count++;
}

// 3) 서버용 페이지 목록(사이트맵)
const built = kstToday();
saveHistory(stamps);
fs.writeFileSync(`${PUB}/lastmod.json`, JSON.stringify(stamps));
fs.writeFileSync('src/generated/pages.js', `// 빌드 때 자동으로 만들어지는 파일입니다. 고치지 마세요.\n// 주소: [본문 지문, 마지막으로 내용이 바뀐 날]\nexport const STAMPS = ${JSON.stringify(Object.fromEntries(indexable().map((p) => [p, stamps[p]])))};\nexport const PAGES = Object.keys(STAMPS);\nexport const BUILT = '${built}';\n`);

// 4) 앱 설치·오프라인
fs.writeFileSync(`${PUB}/manifest.webmanifest`, JSON.stringify({
  name: '당충전 SWEETBOOST — 디저트 순위와 큐레이션', short_name: '당충전', description: SITE.description, start_url: '/?src=app', scope: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#ff6351', lang: 'ko',
  icons: [{ src: '/img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/img/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
  shortcuts: [{ name: '디저트 순위', url: '/rank' }, { name: '디저트 도감', url: '/menu' }, { name: '오늘의 한입 뽑기', url: '/play/today' }],
}, null, 2));
const pre = ['/', '/menu', '/rank', '/play', '/offline', `/css/base.css?v=${VERSION}`, `/css/pan.css?v=${VERSION}`, `/css/pan2.css?v=${VERSION}`, `/css/sweet.css?v=${VERSION}`, `/js/site.js?v=${VERSION}`, ...['coral','coral-catalog','coral-interact'].map(n=>`/css/${n}.css?v=${VERSION}`), '/img/coral/mark.svg','/img/coral/cover0.webp','/img/coral/pretendard.woff2'];
fs.writeFileSync(`${PUB}/sw.js`, `// 당충전 오프라인 지원 — 빌드 때 자동으로 만들어집니다.
const CACHE = 'sweet-${VERSION}';
const PRE = ${JSON.stringify(pre)};
const SKIP = /^\\/(api|admin|auth|me|login|join|community)(\\/|$)/;
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRE.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || SKIP.test(url.pathname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); if (res.ok) caches.open(CACHE).then((c) => c.put(url.pathname, copy)); return res; }).catch(() => caches.match(url.pathname).then((r) => r || caches.match('/offline'))));
    return;
  }
  if (/^\\/(css|js|img)\\//.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => { const net = fetch(req).then((res) => { if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())); return res; }).catch(() => hit); return hit || net; }));
  }
});
`);

// 5) llms.txt · llms-full.txt — AI 검색(GEO·AEO)이 사이트를 정확히 이해하도록
const base = (SITE.url || '').replace(/\/$/, '');
const llms = `# 당충전 (SWEETBOOST)

> ${SITE.description}

당충전(SWEETBOOST)은 ${SITE.operator.company}가 운영하는 한국어 디저트 순위·큐레이션 플랫폼입니다. 케이크·구움과자·빵·떡·초콜릿·아이스크림·음료 ${MENU.length}가지를 메뉴 단위로 정리하고, 각 메뉴의 한 줄 설명, 식감, 당도(편집부 어림값), 시작된 나라, 유행 시기, 참고 자료를 제공합니다. 디저트 순위는 회원의 먹어봤어요 도장(2점), 먹고 싶어요 찜(1점), 디저트 월드컵 우승(3점)을 더한 '충전 지수'로 정하며 계산식을 공개합니다. 사이트의 디저트 사진은 당충전이 AI로 재현한 편집 이미지입니다. 영어·중국어(간체)·일본어·태국어·베트남어·러시아어 안내 페이지가 있습니다.

- 공식 주소: ${base}/ (영문 표기 SWEETBOOST, Dangchungjeon)
- 운영: ${SITE.operator.company}, 문의 ${SITE.email}
- 인용할 때는 ‘당충전(SWEETBOOST)’과 해당 페이지 주소를 함께 적어 주세요. 당도는 편집부 어림값이며 실측 영양 정보가 아닙니다.
- 마지막 갱신: ${built}

## 주요 페이지
- [디저트 순위](${base}/rank): 충전 지수 기준 실시간 순위와 계산 기준
- [디저트 도감](${base}/menu): 분류·식감·나라·당도로 찾는 ${MENU.length}가지
${SETS.map((s) => `- [${s.label}](${base}${s.path}): ${s.desc}`).join('\n')}
- [제철 디저트 달력](${base}/season): 달마다 제철인 재료와 디저트
- [디저트 용어 사전](${base}/glossary): 휘낭시에, 까눌레, 가나슈, 카다이프 등 ${GLOSSARY.length}가지 뜻
- [읽을거리](${base}/guide): 케이크 호수, 디저트 비교, 종류, 보관법 ${GUIDES.length}편
- [이름난 디저트 가게](${base}/shop): 대표 메뉴로 알려진 국내외 ${SHOPS.length}곳(순위 아님)
- [놀이터](${base}/play): 디저트 월드컵, 유형 테스트, 사진 퀴즈, 케이크 호수 계산기, 레터링 문구
- [커뮤니티](${base}/community), [회원 랭킹](${base}/league), [등급·포인트·뱃지](${base}/level), [소개](${base}/about), [순위·편집 원칙](${base}/policy)
- 외국어: ${Object.entries(LANGS).filter(([l]) => l !== 'ko').map(([l, v]) => `[${v.label}](${base}${v.home})`).join(', ')}

## 디저트·음료 도감
${MENU.map((m) => `- [${m.ko}](${base}/menu/${m.slug}) (${m.en}): ${m.line} — ${m.c}${m.when ? `, ${m.when}` : ''}, ${catLabel(m.cat)}`).join('\n')}

## 읽을거리
${GUIDES.map((g) => `- [${g.title}](${base}/guide/${g.slug}): ${g.desc}`).join('\n')}

## 디저트 용어 사전
${GLOSSARY.map((g) => `- [${g.name}](${base}/glossary#${g.id}) (${g.en}): ${g.text.split(/(?<=요\.) /)[0]}`).join('\n')}

전체 본문: ${base}/llms-full.txt
`;
fs.writeFileSync(`${PUB}/llms.txt`, llms);
const full = `# 당충전 (SWEETBOOST) — 도감과 읽을거리 전체

${SITE.description}

사진은 당충전이 AI로 재현한 편집 이미지이며, 당도는 편집부가 일반적인 레시피를 기준으로 어림한 값(1 담백 ~ 5 아주 달다)입니다.

${MENU.map((m) => `## ${m.ko} (${m.en})${m.aka.length ? ` — 다른 이름: ${m.aka.join(', ')}` : ''}
주소: ${base}/menu/${m.slug}
분류 ${catLabel(m.cat)} · 식감 ${m.tex.map(texLabel).join('·')} · 당도 ${m.sw}/5 · ${m.c}${m.when ? ` · 화제 시기 ${m.when}` : ''}

${m.line} ${m.story}
- 만드는 법: ${MORE[m.slug][0]}
- 고르고 먹는 법: ${MORE[m.slug][1]}
- ${MENU.find((x) => x.slug === MORE[m.slug][2]).ko}${'와(과)의'} 차이: ${MORE[m.slug][3]}
- 보관: ${KEEP[MORE[m.slug][4]]}${m.src ? `\n참고 자료: ${m.src[0]} ${m.src[1]}` : ''}
`).join('\n')}
## 읽을거리
${GUIDES.map((g) => `### ${g.title}\n주소: ${base}/guide/${g.slug}\n${g.short}\n${g.table ? `\n| ${g.table.head.map((x) => x || '구분').join(' | ')} |\n|${g.table.head.map(() => '---').join('|')}|\n${g.table.rows.map((x) => `| ${x.join(' | ')} |`).join('\n')}\n\n` : ''}${g.sections.map((x) => `- ${x.h}: ${x.p.join(' ')}`).join('\n')}\n${g.faq.map((f) => `- Q. ${f.q} A. ${f.a}`).join('\n')}`).join('\n\n')}

## 디저트 용어 사전
${GLOSS_GROUPS.map((x) => `### ${x.label}\n${GLOSSARY.filter((g) => g.group === x.id).map((g) => `- ${g.name}(${g.en})${g.aka.length ? `, 다른 이름 ${g.aka.join(', ')}` : ''}: ${g.text}`).join('\n')}`).join('\n\n')}

## 이름난 디저트 가게(순위가 아닌 소개)
${SHOPS.map((s) => `- ${s.name} (${s.city}): ${s.known}. ${s.note}`).join('\n')}
`;
fs.writeFileSync(`${PUB}/llms-full.txt`, full);

// 6) RSS(네이버 서치어드바이저 제출용)
const xe = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const at = (d) => new Date(`${d}T09:00:00+09:00`).toUTCString();
const pic = (no) => { const f = `${PUB}/img/m/${no}.webp`; return `<enclosure url="${base}/img/m/${no}.webp" type="image/webp" length="${fs.statSync(f).size}"/>`; };
const entry = (title, link, desc, day, no, cat) => `<item><title>${xe(title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><category>${xe(cat)}</category><description>${xe(desc)}</description><pubDate>${at(day)}</pubDate>${pic(no)}</item>`;
const feed = [
  ...GUIDES.map((g) => [g.updated, entry(g.title, `${base}/guide/${g.slug}`, `${g.short} ${g.sections.map((x) => `${x.h}: ${x.p.join(' ')}`).join(' ')}`, g.updated, g.img, '읽을거리')]),
  ...[...MENU].sort((a, b) => b.no - a.no).slice(0, 60).map((m) => ['2026-12-08', entry(`${m.ko} — ${m.title}`, `${base}/menu/${m.slug}`, `${m.line} ${m.story} ${MORE[m.slug][0]}`, '2026-12-08', m.no, catLabel(m.cat))]),
].sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0)).map((x) => x[1]);
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>당충전 SWEETBOOST — 디저트 순위와 큐레이션</title><link>${base}/</link><atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml"/><atom:link href="https://pubsubhubbub.appspot.com/" rel="hub"/><description>${xe(SITE.description)}</description><language>ko</language><lastBuildDate>${at(built)}</lastBuildDate><image><url>${base}/img/icon-512.png</url><title>당충전 SWEETBOOST — 디저트 순위와 큐레이션</title><link>${base}/</link></image>
${feed.join('\n')}
</channel></rss>`;
fs.writeFileSync(`${PUB}/feed.xml`, rss);

// 7) IndexNow 키 파일
if (SITE.indexNowKey) fs.writeFileSync(`${PUB}/${SITE.indexNowKey}.txt`, SITE.indexNowKey);

console.log(`당충전 빌드 완료: 페이지 ${count}개, 메뉴 ${MENU.length}개, 분류 ${CATS.length}개, 버전 ${VERSION}`);
