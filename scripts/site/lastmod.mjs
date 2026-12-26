// 페이지마다 '정말로 내용이 바뀐 날'을 기록합니다. 사이트맵 lastmod, 구조화 데이터의 dateModified, 화면의 고친 날짜가 모두 이 값을 씁니다.
// 본문·제목·설명의 지문(해시)이 지난번과 같으면 날짜를 그대로 두고, 달라졌을 때만 오늘 날짜로 바꿉니다.
// 지난 기록은 저장소의 content/lastmod.json 과 운영 중인 사이트의 /lastmod.json 두 곳에서 읽습니다(Cloudflare 빌드는 저장소에 다시 저장하지 못하기 때문).
import crypto from 'node:crypto';
import fs from 'node:fs';

const FILE = 'content/lastmod.json';
export const LM = '@@LM@@';
export const kstToday = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
export function fingerprint(html, base = '') {
  const pick = (re) => (html.match(re) || ['', ''])[1];
  let t = [pick(/<title>([\s\S]*?)<\/title>/), pick(/<meta name="description" content="([^"]*)"/), pick(/<main[^>]*>([\s\S]*?)<\/main>/)].join('\n');
  if (base) t = t.split(base).join('');
  t = t.replace(/\?v=[a-z0-9]+/g, '').replace(/\s+/g, ' ');
  return crypto.createHash('sha1').update(t).digest('hex').slice(0, 12);
}
export async function loadHistory(base) {
  const local = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
  let live = {};
  if (base) {
    try {
      const r = await fetch(`${base}/lastmod.json`, { signal: AbortSignal.timeout(6000), headers: { 'cache-control': 'no-cache' } });
      if (r.ok) live = await r.json();
    } catch {
      console.log('운영 중인 lastmod.json 을 읽지 못해 저장소 기록만 씁니다.');
    }
  }
  return [local, live];
}
const okDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '');
export function dateFor(path, hash, history, today = kstToday()) {
  const same = history.map((h) => h[path]).filter((x) => Array.isArray(x) && x[0] === hash && okDate(x[1])).map((x) => x[1]);
  return same.length ? same.sort()[0] : today;
}
export function saveHistory(map) {
  fs.writeFileSync(FILE, `{\n${Object.keys(map).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(map[k])}`).join(',\n')}\n}\n`);
}
