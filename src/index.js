// 당충전 Worker — 회원·포인트·커뮤니티, 메뉴 통계·순위, 신청, 방문 기록(KPI), 관리자, 사이트맵·robots
import { PAGES, BUILT } from './generated/pages.js';
import { MENU_META, MENU_IMG } from './generated/meta.js';
import { SITE } from '../site.config.mjs';
import { handleMembers, adminActor, handleAdmin } from './members/api.js';
import { memberPurge } from './members/db.js';
import { addReservation, myReservations, checkReservation, recordHit, kpi, adminBook, indexNow, sweetPurge, addFeedback, adminFeedback, itemStats, addCup, adminItems, clearStats } from './sweet.js';
import { altOf, LANGS, setSlugs } from '../content/i18n-core.mjs';

setSlugs(Object.keys(MENU_META), Object.keys(MENU_META).filter((s) => MENU_META[s][4]));

function sameKey(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
const text = (body, type) => new Response(body, { headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'public, max-age=3600' } });
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

// html_handling 이 auto-trailing-slash 라서 확장자 없이 요청해야 리다이렉트 없이 바로 받는다.
async function page(env, request, name) {
  const url = new URL(request.url);
  url.pathname = `/${name}`;
  url.search = '';
  const res = await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET' }));
  const out = new Response(res.body, res);
  out.headers.set('cache-control', 'no-cache');
  return out;
}
const sameOrigin = (request, url) => {
  const o = request.headers.get('origin');
  if (!o) return true;
  try {
    return new URL(o).host === url.host;
  } catch {
    return false;
  }
};

function sitemap(url) {
  const base = (SITE.url || url.origin).replace(/\/$/, '');
  const urlTag = (p) => {
    const a = altOf(p);
    const gm = p.match(/^(?:\/(?:en|zh|ja|th|vi|ru))?\/menu\/([\w-]+)$/);
    const img = gm && MENU_IMG[gm[1]] ? MENU_IMG[gm[1]].map((n) => `<image:image><image:loc>${base}/img/m/${n}.webp</image:loc></image:image>`).join('') : '';
    const hl = a && Object.keys(a).length > 1 ? Object.entries(a).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${LANGS[l].html}" href="${base}${h}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${base}${a.ko}"/>` : '';
    const pr = p === '/' ? '1.0' : /^\/(rank|menu|now|trend)$/.test(p) ? '0.9' : /^\/menu\//.test(p) ? '0.8' : '';
    return `<url><loc>${base}${p}</loc><lastmod>${BUILT}</lastmod>${pr ? `<priority>${pr}</priority>` : ''}${hl}${img}</url>`;
  };
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${PAGES.map(urlTag).join('\n')}\n</urlset>`;
}
function robots(url) {
  const base = (SITE.url || url.origin).replace(/\/$/, '');
  const dis = ['/api/', '/admin', '/auth/', '/me$', '/me/', '/login', '/join', '/reset', '/community/write', '/search?'].map((d) => `Disallow: ${d}`).join('\n');
  const ai = ['Googlebot', 'Googlebot-Image', 'Yeti', 'Daumoa', 'Daum', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Amazonbot', 'DuckDuckBot', 'YandexBot', 'Baiduspider', 'Sogou', 'CCBot'];
  return `# 당충전 SWEETBOOST — 검색엔진과 AI 검색 모두 환영합니다. 요약은 /llms.txt, 전체는 /llms-full.txt\n${ai.map((a) => `User-agent: ${a}`).join('\n')}\nAllow: /\n${dis}\n\nUser-agent: *\nAllow: /\n${dis}\n\nSitemap: ${base}/sitemap.xml\n`;
}

export default {
  // 매일 한 번 보관 기간이 지난 기록을 지움 (wrangler.toml 의 crons)
  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    ctx.waitUntil(Promise.allSettled([memberPurge(env), sweetPurge(env)]));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path === '/sitemap.xml') return text(sitemap(url), 'application/xml');
      if (path === '/robots.txt') return text(robots(url), 'text/plain');

      // 회원·포인트·커뮤니티·소셜 로그인
      const mem = await handleMembers(request, env, ctx, url);
      if (mem) {
        if (path === '/api/mark') clearStats();
        return mem;
      }

      if (path.startsWith('/api/') && request.method !== 'GET' && !path.startsWith('/api/admin/') && !sameOrigin(request, url)) return json({ error: '잘못된 요청이에요.' }, 403);

      // 방문 기록
      if (path === '/api/hit' && request.method === 'POST') {
        const body = await request.json().catch(() => null);
        ctx.waitUntil(recordHit(env, request, body).catch((e) => console.log('hit', String(e))));
        return new Response(null, { status: 204 });
      }
      // 메뉴 통계·월드컵
      if (path === '/api/items/stats') return json(env.DB ? await itemStats(env, request) : { stats: {}, mine: null });
      if (path === '/api/cup' && request.method === 'POST') {
        if (!env.DB) return json({ ok: true, counted: false });
        const r = await addCup(env, request, await request.json().catch(() => null));
        return json(r.err ? { error: r.err } : r, r.err ? 400 : 200);
      }
      // 신청
      if (path === '/api/book' && request.method === 'POST') {
        if (!env.DB) return json({ error: '저장소가 연결되지 않았어요.' }, 503);
        const r = await addReservation(env, request, await request.json().catch(() => null), ctx);
        return json(r.err ? { error: r.err } : r, r.err ? 400 : 200);
      }
      if (path === '/api/book/mine') return json(env.DB ? await myReservations(env, request) : { rows: [] });
      if (path === '/api/book/check') {
        const r = await checkReservation(env, request, url.searchParams.get('code'), url.searchParams.get('tail'));
        return json(r.err ? { error: r.err } : r, r.err ? 404 : 200);
      }
      if (path === '/api/feedback' && request.method === 'POST') {
        if (!env.DB) return json({ error: '저장소가 연결되지 않았어요.' }, 503);
        const r = await addFeedback(env, request, await request.json().catch(() => null));
        return json(r.err ? { error: r.err } : r, r.err ? 400 : 200);
      }

      if (path.startsWith('/api/admin/')) {
        if (!env.DB) return json({ error: 'D1 저장소가 연결되지 않았어요.' }, 503);
        if (request.method !== 'GET' && !request.headers.get('x-admin-key') && !sameOrigin(request, url)) return json({ error: '잘못된 요청이에요.' }, 403);
        const actor = await adminActor(env, request, sameKey);
        if (!actor) {
          if (!env.ADMIN_KEY && !request.headers.get('cookie')) return json({ error: '관리자 비밀번호(ADMIN_KEY)가 아직 설정되지 않았어요. Cloudflare 설정에서 먼저 넣어 주세요.' }, 503);
          return json({ error: request.headers.get('x-admin-key') ? '비밀번호가 맞지 않아요.' : '관리자 권한이 필요해요.' }, 401);
        }
        const sub = path.slice('/api/admin/'.length);
        const handled = await handleAdmin(request, env, url, actor, sub);
        if (handled) return handled;
        if (actor.role !== 'admin') return json({ error: '관리자만 볼 수 있어요.' }, 403);
        if (sub === 'kpi') return json(await kpi(env, url));
        if (sub === 'items') return json(await adminItems(env));
        if (sub === 'book' || sub.startsWith('book/')) {
          const r = await adminBook(request, env, url, actor, sub);
          if (r) return json(r.err ? { error: r.err } : r, r.err ? 400 : 200);
        }
        if (sub === 'feedback' || sub.startsWith('feedback/')) {
          const r = await adminFeedback(request, env, sub);
          if (r) return json(r);
        }
        if (sub === 'seo') return json({ url: SITE.url || url.origin, fixed: !!SITE.url, verify: SITE.verify, pages: PAGES.length, built: BUILT, key: SITE.indexNowKey });
        if (sub === 'indexnow' && request.method === 'POST') {
          const r = await indexNow(env, url);
          return json(r.err ? { error: r.err } : r, r.err ? 400 : 200);
        }
        return json({ error: 'not found' }, 404);
      }
      if (path === '/admin/') return page(env, request, 'admin');
      if (/^\/community\/\d+\/?$/.test(path)) return page(env, request, 'community/post');
      // 예전 주소·흔한 오타
      if (path === '/ranking') return Response.redirect(`${url.origin}/rank`, 301);
      if (path === '/dessert' || path === '/desserts') return Response.redirect(`${url.origin}/menu`, 301);

      if (path.startsWith('/api/')) return json({ error: 'not found' }, 404);
      const res = await env.ASSETS.fetch(request);
      if (res.status === 404 && request.method === 'GET') {
        const nf = await env.ASSETS.fetch(new Request(`${url.origin}/404`, { method: 'GET' }));
        return new Response(nf.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
      return res;
    } catch (err) {
      console.log('error', path, String(err && err.stack ? err.stack : err));
      return json({ error: '잠시 문제가 생겼어요. 다시 시도해 주세요.' }, 500);
    }
  },
};
