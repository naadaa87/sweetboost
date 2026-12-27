// 검색엔진과 AI 검색이 읽는 구조화 데이터(JSON-LD) 조각
import { SITE } from '../../site.config.mjs';
import { BASE } from './layout.mjs';
import { imgSize } from './imgsize.mjs';
import { LM } from './lastmod.mjs';

const C = { '@context': 'https://schema.org' };
export const ORG_ID = `${BASE}/#org`;
export const SITE_ID = `${BASE}/#website`;
export const PUBLISHED = '2026-12-08';
const o = SITE.operator;
export const orgLd = () => ({
  ...C, '@type': 'Organization', '@id': ORG_ID, name: '당충전', alternateName: ['SWEETBOOST', '당충전 SWEETBOOST', 'Dangchungjeon'], legalName: o.company, url: `${BASE}/`,
  logo: { '@type': 'ImageObject', url: `${BASE}/img/icon-512.png`, width: 512, height: 512 }, image: `${BASE}/img/coral/share.jpg`, email: SITE.email, description: SITE.description,
  founder: { '@type': 'Person', name: o.ceo },
  address: { '@type': 'PostalAddress', streetAddress: '영동대로 602, 6층 제트71(삼성동)', addressLocality: '강남구', addressRegion: '서울특별시', addressCountry: 'KR' },
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SITE.email, availableLanguage: ['ko', 'en'] },
  publishingPrinciples: `${BASE}/policy`, knowsAbout: ['디저트', '케이크', '한국 디저트 유행', '세계 디저트', '디저트 음료'],
});
export const siteLd = () => ({
  ...C, '@type': 'WebSite', '@id': SITE_ID, name: '당충전', alternateName: ['SWEETBOOST', 'sweetboost.life'], url: `${BASE}/`, description: SITE.description, publisher: { '@id': ORG_ID }, inLanguage: ['ko', 'en', 'zh-Hans', 'ja', 'th', 'vi', 'ru'],
  potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${BASE}/search?q={search_term_string}` }, 'query-input': 'required name=search_term_string' },
});
const pub = { '@type': 'Organization', '@id': ORG_ID, name: '당충전', url: `${BASE}/`, logo: { '@type': 'ImageObject', url: `${BASE}/img/icon-512.png` } };
const author = { '@type': 'Organization', name: '당충전 편집부', url: `${BASE}/about` };
// 사진은 모두 AI로 재현한 편집 이미지라서 출처 유형을 그대로 밝힌다(IPTC 표준값).
export const photoLd = (path, caption) => {
  const [width, height] = imgSize(path);
  return { '@type': 'ImageObject', url: `${BASE}${path}`, contentUrl: `${BASE}${path}`, ...(width ? { width, height } : {}), caption, creditText: '당충전', creator: { '@id': ORG_ID, '@type': 'Organization', name: '당충전' }, digitalSourceType: 'https://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia' };
};
export const articleLd = ({ path, title, desc, image, caption, about, published = PUBLISHED, lang = 'ko', cite }) => ({
  ...C, '@type': 'Article', '@id': `${BASE}${path}#article`, headline: title.slice(0, 110), description: desc, inLanguage: lang, datePublished: published, dateModified: LM,
  mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE}${path}` }, isPartOf: { '@id': SITE_ID }, author, publisher: pub, image: photoLd(image, caption || title),
  speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.answer'] }, ...(about ? { about } : {}), ...(cite ? { citation: { '@type': 'CreativeWork', name: cite[0], url: cite[1] } } : {}),
});
// 목록·안내 페이지
export const pageLd = (path, title, desc, type = 'CollectionPage') => ({ ...C, '@type': type, '@id': `${BASE}${path}`, url: `${BASE}${path}`, name: title, description: desc, inLanguage: 'ko', isPartOf: { '@id': SITE_ID }, publisher: { '@id': ORG_ID }, dateModified: LM });
