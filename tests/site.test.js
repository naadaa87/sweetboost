// 빌드한 화면 점검: 제목·설명·대표 주소, 구조화 데이터, 내부 링크, 사진, 사이트맵 날짜, 주소 옮기기, 소유 확인 값
// npm run build 를 먼저 해 주세요.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SITE } from '../site.config.mjs';
import { MENU, bySlug } from '../content/menu.mjs';
import { MORE, KEEP } from '../content/menu-more.mjs';
import { GLOSSARY } from '../content/glossary.mjs';
import { GUIDES, guideBySlug } from '../content/guides.mjs';
import { STAMPS, PAGES } from '../src/generated/pages.js';
import { parseVerify, redirectTo } from '../src/seo.js';

const files = fs.readdirSync('public', { recursive: true }).filter((f) => f.endsWith('.html'));
const pathOf = (f) => `/${f.replace(/\.html$/, '')}`.replace(/\/index$/, '/').replace(/^\/index$/, '/');
const pages = Object.fromEntries(files.map((f) => [pathOf(f), fs.readFileSync(`public/${f}`, 'utf8')]));
const un = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

test('검색에 여는 화면: 제목·설명이 있고 서로 다르며 대표 주소가 맞다', () => {
  const titles = new Map();
  for (const p of PAGES) {
    const h = pages[p];
    assert.ok(h, `${p} 화면이 없음`);
    const title = un(h.match(/<title>(.*?)<\/title>/)[1]);
    const desc = un(h.match(/<meta name="description" content="([^"]*)"/)[1]);
    assert.ok(title.length >= 5 && title.length <= 110, `${p} 제목 길이 ${title.length}: ${title}`);
    assert.ok(desc.length >= 12, `${p} 설명이 짧음: ${desc}`);
    assert.ok(!titles.has(title), `${p} 와 ${titles.get(title)} 의 제목이 같음: ${title}`);
    titles.set(title, p);
    assert.equal(h.match(/<link rel="canonical" href="([^"]+)"/)[1], `${SITE.url}${p}`);
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, `${p} 큰제목 개수`);
    assert.ok(!/noindex/.test(h.match(/<meta name="robots"[^>]*>/)[0]), p);
    assert.ok(!h.includes('@@LM@@') && !h.includes('undefined') && !h.includes('workers.dev'), `${p} 에 빈 값이나 예전 주소`);
  }
});
test('구조화 데이터를 읽을 수 있고, FAQ 답이 화면에도 있다', () => {
  for (const p of PAGES) {
    const main = un(pages[p].match(/<main[^>]*>([\s\S]*)<\/main>/)[1].replace(/<[^>]+>/g, ''));
    for (const [, raw] of pages[p].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const d = JSON.parse(raw);
      assert.equal(d['@context'], 'https://schema.org');
      if (d['@type'] === 'FAQPage') for (const q of d.mainEntity) assert.ok(main.includes(q.acceptedAnswer.text.trim()), `${p} FAQ 답이 화면에 없음: ${q.name}`);
      if (d.url) assert.ok(d.url.startsWith(SITE.url), `${p} ${d.url}`);
    }
  }
});
test('내부 링크와 사진이 모두 있다', () => {
  const ids = {};
  const bad = new Set();
  for (const [p, h] of Object.entries(pages)) {
    for (const [, href] of h.matchAll(/ href="(\/[^"]*)"/g)) {
      const [path, hash] = un(href).split('#');
      const clean = path.split('?')[0];
      if (/\.(css|js|xml|png|ico|webmanifest|txt|webp|woff2|svg|jpg|ttf)$/.test(clean)) {
        if (!fs.existsSync(`public${clean}`)) bad.add(`${p} → ${href}`);
        continue;
      }
      if (!pages[clean]) bad.add(`${p} → ${href}`);
      else if (hash) {
        ids[clean] ||= new Set([...pages[clean].matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
        if (!ids[clean].has(hash)) bad.add(`${p} → ${href}`);
      }
    }
    for (const [, src] of h.matchAll(/ src="(\/img\/[^"]+)"/g)) if (!fs.existsSync(`public${src}`)) bad.add(`${p} 사진 ${src}`);
  }
  assert.deepEqual([...bad], []);
});
test('깊은 설명·용어 사전·읽을거리의 연결', () => {
  for (const m of MENU) {
    const x = MORE[m.slug];
    assert.ok(x && x.length === 5 && x.every(Boolean), m.slug);
    assert.ok(bySlug[x[2]] && x[2] !== m.slug && KEEP[x[4]], m.slug);
  }
  assert.equal(new Set(GLOSSARY.map((g) => g.id)).size, GLOSSARY.length);
  GLOSSARY.forEach((g) => { g.menu.forEach((k) => assert.ok(bySlug[k], `${g.id} ${k}`)); assert.ok(!g.guide || guideBySlug[g.guide], g.id); });
  assert.equal(new Set(GUIDES.map((g) => g.slug)).size, GUIDES.length);
  GUIDES.forEach((g) => { g.menu.forEach((k) => assert.ok(bySlug[k], `${g.slug} ${k}`)); if (g.table) g.table.rows.forEach((r) => assert.equal(r.length, g.table.head.length, g.slug)); });
});
test('사이트맵 날짜와 피드·AI 안내 파일', () => {
  for (const p of PAGES) assert.match(STAMPS[p][1], /^\d{4}-\d{2}-\d{2}$/, p);
  for (const f of ['feed.xml', 'llms.txt', 'llms-full.txt']) {
    const t = fs.readFileSync(`public/${f}`, 'utf8');
    assert.ok(t.includes(SITE.url) && !t.includes('workers.dev') && !t.includes('undefined'), f);
  }
});
test('주소 옮기기: 한 번에 최종 주소로', () => {
  const go = (u, method = 'GET') => redirectTo({ method }, new URL(u));
  assert.equal(go('https://sweetboost.life/menu'), '');
  assert.equal(go('https://sweetboost.life/en/'), '');
  assert.equal(go('https://sweetboost.life/'), '');
  assert.equal(go('https://www.sweetboost.life/menu/croffle/?a=1'), 'https://sweetboost.life/menu/croffle?a=1');
  assert.equal(go('https://sweetboost.naadaa87.workers.dev/ranking'), 'https://sweetboost.life/rank');
  assert.equal(go('http://sweetboost.life/index.html'), 'https://sweetboost.life/');
  assert.equal(go('https://sweetboost.life/menu.html'), 'https://sweetboost.life/menu');
  assert.equal(go('https://www.sweetboost.life/api/items/stats'), '');
  assert.equal(go('https://www.sweetboost.life/rank', 'POST'), '');
  assert.equal(go('http://127.0.0.1:8787/rank'), '');
});
test('소유 확인 값: 붙여 넣은 태그에서 값만 고른다', () => {
  assert.equal(parseVerify('google', '<meta name="google-site-verification" content="AbC_123-xyz0987654321" />'), 'AbC_123-xyz0987654321');
  assert.equal(parseVerify('naver', '0123456789abcdef0123456789abcdef01234567'), '0123456789abcdef0123456789abcdef01234567');
  assert.equal(parseVerify('naver', '<meta name="google-site-verification" content="AbC_123-xyz0987654321">'), null);
  assert.equal(parseVerify('bing', '"><script>alert(1)</script>'), null);
  assert.equal(parseVerify('daum', '#DaumWebMasterTool:f0ba7127e9b3faf7:NL+/hHI9BCi+CkEzk7qTug=='), '#DaumWebMasterTool:f0ba7127e9b3faf7:NL+/hHI9BCi+CkEzk7qTug==');
  assert.equal(parseVerify('daum', 'Disallow: /\nUser-agent: *'), null);
  assert.equal(parseVerify('google', ''), '');
});

test('코랄 에디션 페이지, 내비게이션과 이미지가 연결된다', () => {
  for (const p of ['/','/all','/menu','/magazine','/saved','/collection/berry','/collection/latte','/collection/choco','/request','/play','/join','/admin','/community','/en/','/ja/','/ru/','/vi/','/zh/','/th/']) {
    assert.ok(pages[p]?.includes('/css/coral.css?v='),p);
    assert.ok(pages[p]?.includes('/img/coral/mark.svg'),p);
  }
  for (const h of Object.values(pages)) {
    for (const [,src] of h.matchAll(/(?:property="og:image" content="https:\/\/sweetboost.life|src=")(\/img\/[^"]+)"/g))
      assert.ok(fs.existsSync('public'+src), src);
    assert.ok(!h.includes('boost2.') && !h.includes('href="#/'));
  }
  assert.equal((pages['/menu'].match(/class="cc-fav"/g)||[]).length,117);
  assert.equal((pages['/shop'].match(/class="cc-store"/g)||[]).length,40);
  assert.equal(Object.keys(pages).filter(p=>p.startsWith('/shop/')).length,40);
  for(const id of ['home-rank','daily','home-posts','today','now','showcase','byTexture'])
    assert.ok(pages['/'].includes('id="'+id+'"'),id);
});
