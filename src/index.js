// 당충전 Worker — 회원·포인트·커뮤니티, 메뉴 통계·순위, 신청, 방문 기록(KPI), 관리자, 사이트맵·robots
import { MENU_META } from './generated/meta.js';
import { redirectTo, dress, sitemap, robots, fillPage, fillPost, announce, announceIfNew, seoState, saveVerify } from './seo.js';
import { handleMembers, adminActor, handleAdmin } from './members/api.js';
import { memberPurge } from './members/db.js';
import { addReservation, myReservations, checkReservation, recordHit, kpi, adminBook, sweetPurge, addFeedback, adminFeedback, itemStats, addCup, adminItems, clearStats } from './sweet.js';
import { setSlugs } from '../content/i18n-core.mjs';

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
  out.headers.delete('etag'); // 순위·글처럼 서버가 내용을 채우는 화면은 파일 지문으로 '안 바뀜'을 판단하면 안 된다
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

export default {
  // 매일 한 번 보관 기간이 지난 기록을 지우고, 내용이 바뀐 주소를 검색엔진에 알림 (wrangler.toml 의 crons)
  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    ctx.waitUntil(Promise.allSettled([memberPurge(env), sweetPurge(env), announce(env, { how: 'daily' })]));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      const to = redirectTo(request, url);
      if (to) return new Response(null, { status: 301, headers: { location: to, 'cache-control': 'public, max-age=3600' } });
      if (path === '/sitemap.xml') {
        ctx.waitUntil(announceIfNew(env, url.host).catch((e) => console.log('announce', String(e))));
        return text(await sitemap(env), 'application/xml');
      }
      if (path === '/robots.txt') return new Response(await robots(env), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300' } });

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
        if (sub === 'seo') return json(await seoState(env));
        if (sub === 'seo/verify' && request.method === 'POST') {
          const r = await saveVerify(env, actor, await request.json().catch(() => null));
          return json(r.err ? { error: r.err } : r, r.err ? 400 : 200);
        }
        if (sub === 'indexnow' && request.method === 'POST') {
          const r = await announce(env, { force: true, how: 'admin' });
          return json(r.err ? { error: r.err } : r, r.err ? 400 : 200);
        }
        return json({ error: 'not found' }, 404);
      }
      const cp = path.match(/^\/community\/(\d{1,12})$/);
      if (cp) return dress(await fillPost(await page(env, request, 'community/post'), env, Number(cp[1])), url);
      if (path.startsWith('/api/')) return json({ error: 'not found' }, 404);
      if ((path === '/' || path === '/rank') && (request.method === 'GET' || request.method === 'HEAD')) return dress(await fillPage(await page(env, request, path.slice(1)), env, request, path), url);
      const res = await env.ASSETS.fetch(request);
      if (res.status === 404 && (request.method === 'GET' || request.method === 'HEAD')) {
        const nf = await env.ASSETS.fetch(new Request(`${url.origin}/404`, { method: 'GET' }));
        return dress(new Response(request.method === 'HEAD' ? null : nf.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }), url);
      }
      if (res.status >= 300) return res; // 304(바뀐 것 없음)와 주소 정리는 그대로
      const out = new Response(res.body, res);
      if (!(out.headers.get('content-type') || '').includes('text/html')) return out;
      return dress(out, url);
    } catch (err) {
      console.log('error', path, String(err && err.stack ? err.stack : err));
      return json({ error: '잠시 문제가 생겼어요. 다시 시도해 주세요.' }, 500);
    }
  },
};
