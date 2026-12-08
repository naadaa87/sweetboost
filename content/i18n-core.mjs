// 언어 목록과 짝 페이지(hreflang) 규칙. 서버(사이트맵)와 빌드가 같이 씁니다.
export const LANGS = {
  ko: { html: 'ko', label: '한국어', short: 'KO', home: '/', og: 'ko_KR' },
  en: { html: 'en', label: 'English', short: 'EN', home: '/en/', og: 'en_US' },
  zh: { html: 'zh-Hans', label: '简体中文', short: '中文', home: '/zh/', og: 'zh_CN' },
  ja: { html: 'ja', label: '日本語', short: '日本語', home: '/ja/', og: 'ja_JP' },
  th: { html: 'th', label: 'ภาษาไทย', short: 'ไทย', home: '/th/', og: 'th_TH' },
  vi: { html: 'vi', label: 'Tiếng Việt', short: 'VI', home: '/vi/', og: 'vi_VN' },
  ru: { html: 'ru', label: 'Русский', short: 'RU', home: '/ru/', og: 'ru_RU' },
};
export const FOREIGN = ['en', 'zh', 'ja', 'th', 'vi', 'ru'];
// 한국에서 시작했거나 한국에서 먹는 메뉴(외국어 상세 페이지를 만드는 메뉴). 빌드 때 채워집니다.
let K_SLUGS = new Set();
let ALL_SLUGS = new Set();
export function setSlugs(all, k) {
  ALL_SLUGS = new Set(all);
  K_SLUGS = new Set(k);
}
// 한국어 경로 → 언어별 경로 묶음. 짝이 없으면 null.
export function altOf(path) {
  const m = path.match(/^\/(en|zh|ja|th|vi|ru)(\/.*)?$/);
  const base = m ? m[2] || '/' : path;
  const norm = base === '/' ? '/' : base.replace(/\/$/, '');
  const set = { ko: norm === '/k-dessert' ? '/trend' : norm };
  const fixed = ['/', '/menu', '/k-dessert', '/about'];
  const im = norm.match(/^\/menu\/([\w-]+)$/);
  if (fixed.includes(norm) || norm === '/trend') {
    const f = norm === '/trend' ? '/k-dessert' : norm;
    for (const l of FOREIGN) set[l] = f === '/' ? `/${l}/` : `/${l}${f}`;
    return set;
  }
  if (im && ALL_SLUGS.has(im[1])) {
    set.en = `/en/menu/${im[1]}`;
    if (K_SLUGS.has(im[1])) for (const l of FOREIGN) set[l] = `/${l}/menu/${im[1]}`;
    return set;
  }
  return null;
}
