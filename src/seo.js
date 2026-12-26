// 검색 노출: 대표 주소, 사이트맵·robots, 소유 확인 값, 바뀐 주소 자동 알림(IndexNow·WebSub), 순위·커뮤니티 글의 첫 화면
import { SITE } from '../site.config.mjs';
import { PAGES, STAMPS, BUILT } from './generated/pages.js';
import { MENU_IMG, MENU_TXT, MENU_META } from './generated/meta.js';
import { altOf, LANGS } from '../content/i18n-core.mjs';
import { rankRow } from '../content/rank-row.mjs';
import { getSettings, setSetting, memberSchema, adminLog, one, all, run } from './members/db.js';
import { getPost } from './members/community.js';
import { itemStats } from './sweet.js';

export const BASE = SITE.url.replace(/\/$/, '');
export const HOST = new URL(BASE).host;
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const isLocal = (host) => /^(localhost|127\.0\.0\.1)(:|$)/.test(host);

// ───────── 주소 옮기기 ─────────
const MOVED = {
  '/ranking': '/rank', '/dessert': '/menu', '/desserts': '/menu', '/shops': '/shop', '/guides': '/guide', '/dictionary': '/glossary', '/terms': '/policy/terms', '/privacy': '/policy/privacy',
  '/rss': '/feed.xml', '/rss.xml': '/feed.xml', '/feed': '/feed.xml', '/sitemap': '/sitemap.xml', '/en': '/en/', '/zh': '/zh/', '/ja': '/ja/', '/th': '/th/', '/vi': '/vi/', '/ru': '/ru/',
};
// 한 번에 최종 주소로 보낸다(www → 대표 주소 → 끝 빗금 정리처럼 여러 번 건너뛰지 않게)
export function redirectTo(request, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return '';
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) return '';
  let path = url.pathname;
  if (/\/index(\.html)?$/.test(path)) path = path.replace(/index(\.html)?$/, '');
  else if (/\.html$/.test(path)) path = path.replace(/\.html$/, '');
  if (path.length > 1 && path.endsWith('/') && !/^\/(en|zh|ja|th|vi|ru)\/$/.test(path)) path = path.replace(/\/+$/, '') || '/';
  if (MOVED[path]) path = MOVED[path];
  const old = SITE.oldHosts.includes(url.host) || (url.host === HOST && url.protocol === 'http:');
  if (!old && path === url.pathname) return '';
  return `${old ? BASE : url.origin}${path}${url.search}`;
}

// ───────── 화면 공통 헤더 ─────────
export function dress(res, url) {
  const h = res.headers;
  h.set('x-content-type-options', 'nosniff');
  h.set('referrer-policy', 'strict-origin-when-cross-origin');
  h.set('x-frame-options', 'SAMEORIGIN');
  if (url.host === HOST) h.set('strict-transport-security', 'max-age=15552000');
  else if (!isLocal(url.host)) h.set('x-robots-tag', 'noindex'); // 미리보기 주소는 검색에 잡히지 않게
  return res;
}

// ───────── 사이트맵·robots ─────────
export async function sitemap(env) {
  const tag = (p) => {
    const a = altOf(p);
    const gm = p.match(/^(?:\/(?:en|zh|ja|th|vi|ru))?\/menu\/([\w-]+)$/);
    const img = gm && MENU_IMG[gm[1]] ? MENU_IMG[gm[1]].map((n) => `<image:image><image:loc>${BASE}/img/m/${n}.webp</image:loc></image:image>`).join('') : '';
    const hl = a && Object.keys(a).length > 1 ? Object.entries(a).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${LANGS[l].html}" href="${BASE}${h}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${BASE}${a.ko}"/>` : '';
    return `<url><loc>${BASE}${p}</loc><lastmod>${STAMPS[p][1]}</lastmod>${hl}${img}</url>`;
  };
  let posts = [];
  if (env.DB) {
    try {
      await memberSchema(env);
      posts = await all(env, `SELECT id, created, updated FROM posts WHERE status = 'ok' AND length(body) >= ${MIN_POST} ORDER BY id DESC LIMIT 2000`);
    } catch (e) {
      console.log('sitemap posts', String(e));
    }
  }
  const day = (t) => new Date(t + 9 * 3600 * 1000).toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${PAGES.map(tag).join('\n')}${posts.map((p) => `\n<url><loc>${BASE}/community/${p.id}</loc><lastmod>${day(p.updated || p.created)}</lastmod></url>`).join('')}\n</urlset>`;
}
export async function robots(env) {
  const dis = ['/api/', '/admin', '/auth/', '/me$', '/me/', '/login', '/join', '/reset', '/community/write', '/search?'].map((d) => `Disallow: ${d}`).join('\n');
  const bots = ['Googlebot', 'Googlebot-Image', 'Yeti', 'Daumoa', 'Daum', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Amazonbot', 'DuckDuckBot', 'YandexBot', 'Baiduspider', 'Sogou', 'CCBot'];
  const v = await verifyValues(env);
  return `${v.daum ? `${v.daum}\n` : ''}# 당충전 SWEETBOOST — 검색엔진과 AI 검색 모두 환영합니다. 요약은 /llms.txt, 전체는 /llms-full.txt\n${bots.map((a) => `User-agent: ${a}`).join('\n')}\nAllow: /\n${dis}\n\nUser-agent: *\nAllow: /\n${dis}\n\nSitemap: ${BASE}/sitemap.xml\n`;
}

// ───────── 소유 확인 값 ─────────
const ENGINES = { google: '구글', naver: '네이버', bing: '빙', daum: '다음' };
const META = { google: 'google-site-verification', naver: 'naver-site-verification', bing: 'msvalidate.01' };
// 받은 태그를 통째로 붙여 넣어도 값만 골라낸다. 못 알아보면 null, 비우면 ''.
export function parseVerify(engine, raw) {
  const t = String(raw || '').trim();
  if (!t) return '';
  if (engine === 'daum') {
    const m = t.match(/#?\s*DaumWebMasterTool:([A-Za-z0-9]{16,128}):([A-Za-z0-9+/=]{8,128})/);
    return m ? `#DaumWebMasterTool:${m[1]}:${m[2]}` : null;
  }
  if (/<meta/i.test(t)) {
    const name = (t.match(/name\s*=\s*["']([^"']+)["']/i) || [])[1];
    if (name && name.toLowerCase() !== META[engine]) return null;
    const c = (t.match(/content\s*=\s*["']([^"']+)["']/i) || [])[1];
    return c && /^[\w-]{10,120}$/.test(c) ? c : null;
  }
  const c = t.replace(/^(google-site-verification|naver-site-verification|msvalidate\.01)\s*[=:]\s*/i, '');
  return /^[\w-]{10,120}$/.test(c) ? c : null;
}
export async function verifyValues(env) {
  let st = {};
  if (env.DB) {
    try {
      await memberSchema(env);
      st = await getSettings(env);
    } catch (e) {
      console.log('verify', String(e));
    }
  }
  return Object.fromEntries(Object.keys(ENGINES).map((k) => [k, SITE.verify[k] || st[`v_${k}`] || '']));
}
export async function saveVerify(env, actor, b) {
  const next = {};
  for (const k of Object.keys(ENGINES)) {
    if (!b || b[k] == null) continue;
    next[k] = parseVerify(k, b[k]);
    if (next[k] === null) return { err: `${ENGINES[k]} 값을 알아보지 못했어요. 받은 태그나 문장을 그대로 붙여 넣어 주세요.` };
  }
  for (const [k, v] of Object.entries(next)) {
    await setSetting(env, `v_${k}`, v);
    await adminLog(env, actor.name, '검색 소유 확인', ENGINES[k], v ? '넣음' : '지움');
  }
  return { ok: true, verify: await verifyValues(env) };
}

// ───────── 첫 화면에 넣어 주는 내용 ─────────
const score = (s) => s[1] * 2 + s[0] + s[2] * 3;
async function topItems(env, request, n) {
  if (!env.DB) return [];
  const { stats } = await itemStats(env, request);
  const l = Object.entries(stats).map(([slug, s]) => ({ slug, s, v: score(s) })).filter((x) => x.v > 0 && MENU_TXT[x.slug]);
  l.sort((a, b) => b.v - a.v || b.s[1] - a.s[1] || MENU_IMG[a.slug][0] - MENU_IMG[b.slug][0]);
  const max = l.length ? l[0].v : 1;
  return l.slice(0, n).map((x) => ({ slug: x.slug, ko: MENU_TXT[x.slug][0], line: MENU_TXT[x.slug][1], no: MENU_IMG[x.slug][0], v: x.v, w: Math.round((x.v / max) * 100) }));
}
export async function fillPage(res, env, request, path) {
  if (path !== '/' && path !== '/rank') return res;
  try {
    const top = await topItems(env, request, path === '/' ? 5 : 50);
    let rw = new HTMLRewriter();
    if (path === '/') {
      const v = await verifyValues(env);
      const metas = Object.entries(META).filter(([k]) => v[k] && !SITE.verify[k]).map(([k, name]) => `<meta name="${name}" content="${esc(v[k])}">`).join('\n');
      if (metas) rw = rw.on('head', { element: (e) => { e.append(`${metas}\n`, { html: true }); } });
    }
    if (top.length) {
      rw = rw.on(path === '/' ? '#home-rank' : '#rank-items', { element: (e) => { e.setInnerContent(top.map((m, i) => rankRow(m, i)).join(''), { html: true }); } });
      if (path === '/') rw = rw.on('#home-rank-note', { element: (e) => { e.setAttribute('hidden', ''); } });
      else {
        rw = rw.on('#rk-note', { element: (e) => { e.setInnerContent('충전 지수 = 먹어봤어요×2 + 먹고 싶어요×1 + 월드컵 우승×3'); } })
          .on('head', { element: (e) => { e.append(ld({ '@context': 'https://schema.org', '@type': 'ItemList', name: '디저트 순위', itemListOrder: 'https://schema.org/ItemListOrderDescending', numberOfItems: top.length, itemListElement: top.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.ko, url: `${BASE}/menu/${m.slug}` })) }), { html: true }); } });
      }
    }
    return rw.transform(res);
  } catch (e) {
    console.log('fill', path, String(e));
    return res;
  }
}
// 커뮤니티 글: 제목·본문을 첫 화면에 넣고, 내용이 충분한 공개 글만 검색에 열어 둔다.
export const MIN_POST = 60;
export async function fillPost(res, env, id) {
  let r = null;
  if (env.DB) {
    try {
      await memberSchema(env);
      r = await getPost(env, null, id, false);
    } catch (e) {
      console.log('post', String(e));
      return res;
    }
  }
  if (!r) return new Response(res.body, { status: 404, headers: res.headers });
  const p = r.post;
  const link = `${BASE}/community/${id}`;
  const flat = p.body.replace(/\s+/g, ' ').trim();
  const desc = flat.slice(0, 150) || p.title;
  const title = `${p.title} · 당충전 커뮤니티`;
  const open = p.body.length >= MIN_POST;
  const iso = (t) => new Date(t).toISOString();
  const data = {
    '@context': 'https://schema.org', '@type': 'DiscussionForumPosting', '@id': link, url: link, mainEntityOfPage: link, headline: p.title.slice(0, 110), text: p.body.slice(0, 5000), datePublished: iso(p.created), ...(p.updated ? { dateModified: iso(p.updated) } : {}),
    author: { '@type': 'Person', name: p.author.nick, url: `${BASE}/community?user=${p.author.id}` }, publisher: { '@id': `${BASE}/#org` },
    interactionStatistic: [{ '@type': 'InteractionCounter', interactionType: 'https://schema.org/LikeAction', userInteractionCount: p.likes }, { '@type': 'InteractionCounter', interactionType: 'https://schema.org/CommentAction', userInteractionCount: p.comments }],
    comment: r.comments.filter((c) => !c.hidden).slice(0, 20).map((c) => ({ '@type': 'Comment', text: c.body, datePublished: iso(c.created), author: { '@type': 'Person', name: c.author.nick } })),
    ...(MENU_META[p.game] ? { about: { '@type': 'Thing', name: MENU_TXT[p.game][0], url: `${BASE}/menu/${p.game}` } } : {}),
  };
  const set = (v) => ({ element: (e) => { e.setAttribute('content', v); } });
  return new HTMLRewriter()
    .on('title', { element: (e) => { e.setInnerContent(title); } })
    .on('meta[name="description"]', set(desc)).on('meta[property="og:title"]', set(p.title)).on('meta[property="og:description"]', set(desc)).on('meta[property="og:url"]', set(link)).on('meta[name="twitter:title"]', set(p.title)).on('meta[name="twitter:description"]', set(desc))
    .on('meta[name="robots"]', set(open ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow'))
    .on('head', { element: (e) => { if (open) e.append(`<link rel="canonical" href="${link}">\n${ld(data)}`, { html: true }); } })
    .on('#com-post', { element: (e) => { e.setInnerContent(`<article class="post"><h1>${esc(p.title)}</h1><div class="post-body">${esc(p.body).replace(/\n/g, '<br>')}</div></article>`, { html: true }); } })
    .transform(res);
}

// ───────── 바뀐 주소 알리기 ─────────
let seoReady = false;
async function seoSchema(env) {
  if (seoReady) return;
  await memberSchema(env);
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS seo_sent (path TEXT PRIMARY KEY, hash TEXT NOT NULL, at INTEGER NOT NULL)'),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS seo_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, how TEXT NOT NULL, n INTEGER NOT NULL, result TEXT NOT NULL DEFAULT '')`),
  ]);
  seoReady = true;
}
const good = (s) => s === 200 || s === 202;
async function post(ep, body, type) {
  const r = await fetch(ep, { method: 'POST', headers: { 'content-type': type }, body, signal: AbortSignal.timeout(15000) }).catch((e) => ({ status: 0, why: String(e) }));
  return r.status;
}
// force 가 아니면 지난번에 알린 뒤로 내용이 바뀐 주소만 보낸다.
export async function announce(env, { force = false, how = 'auto' } = {}) {
  if (isLocal(HOST)) return { err: '실제 주소에서만 보낼 수 있어요.' };
  await seoSchema(env);
  const sent = Object.fromEntries((await all(env, 'SELECT path, hash FROM seo_sent')).map((r) => [r.path, r.hash]));
  const list = PAGES.filter((p) => force || sent[p] !== STAMPS[p][0]);
  if (!list.length) return { ok: true, count: 0, out: [] };
  const key = SITE.indexNowKey;
  const body = JSON.stringify({ host: HOST, key, keyLocation: `${BASE}/${key}.txt`, urlList: list.map((p) => `${BASE}${p}`) });
  const json = 'application/json; charset=utf-8';
  const [naver, indexnow, hub] = await Promise.all([
    post('https://searchadvisor.naver.com/indexnow', body, json),
    post('https://api.indexnow.org/indexnow', body, json),
    post('https://pubsubhubbub.appspot.com/', new URLSearchParams({ 'hub.mode': 'publish', 'hub.url': `${BASE}/feed.xml` }).toString(), 'application/x-www-form-urlencoded'),
  ]);
  const now = Date.now();
  // 둘 다 받아 준 때에만 '알렸다'고 적는다. 하나라도 실패하면 다음 날 다시 보낸다.
  if (good(naver) && good(indexnow)) {
    const st = env.DB.prepare('INSERT INTO seo_sent (path, hash, at) VALUES (?1, ?2, ?3) ON CONFLICT(path) DO UPDATE SET hash = excluded.hash, at = excluded.at');
    for (let i = 0; i < list.length; i += 90) await env.DB.batch(list.slice(i, i + 90).map((p) => st.bind(p, STAMPS[p][0], now)));
  }
  const out = [['네이버', naver], ['IndexNow(빙 등)', indexnow], ['RSS 허브', hub]];
  await run(env, 'INSERT INTO seo_log (at, how, n, result) VALUES (?1, ?2, ?3, ?4)', now, how, list.length, JSON.stringify(out));
  return { ok: true, count: list.length, out };
}
// 새로 배포된 뒤 검색 로봇이 사이트맵을 처음 읽을 때도 한 번 알린다. 실패가 이어져도 한 시간에 한 번을 넘지 않는다.
let triedAt = 0;
export async function announceIfNew(env, host) {
  if (!env.DB || host !== HOST || Date.now() - triedAt < 3600 * 1000) return;
  triedAt = Date.now();
  await seoSchema(env);
  const last = await one(env, 'SELECT at FROM seo_log ORDER BY id DESC LIMIT 1');
  if (last && Date.now() - last.at < 3600 * 1000) return;
  await announce(env);
}
export async function seoState(env) {
  await seoSchema(env);
  const [sent, log] = await Promise.all([all(env, 'SELECT path, hash FROM seo_sent'), all(env, 'SELECT at, how, n, result FROM seo_log ORDER BY id DESC LIMIT 10')]);
  const map = Object.fromEntries(sent.map((r) => [r.path, r.hash]));
  return {
    url: BASE, verify: await verifyValues(env), fixed: Object.fromEntries(Object.keys(ENGINES).map((k) => [k, !!SITE.verify[k]])), pages: PAGES.length, built: BUILT, key: SITE.indexNowKey,
    waiting: PAGES.filter((p) => map[p] !== STAMPS[p][0]).length, log: log.map((r) => ({ ...r, result: JSON.parse(r.result || '[]') })),
  };
}
