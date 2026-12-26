// 디저트 용어 사전 /glossary
import { esc, sitePage, BASE } from './layout.mjs';
import { GLOSSARY, GLOSS_GROUPS } from '../../content/glossary.mjs';
import { guideBySlug } from '../../content/guides.mjs';
import { bySlug } from '../../content/menu.mjs';
import { crumbs, crumbLd, faqHtml, faqLd } from './parts.mjs';
import { pageLd } from './ld.mjs';

const links = (g) => [...g.menu.map((k) => `<a class="chip" href="/menu/${k}">${esc(bySlug[k].ko)}</a>`), ...(g.guide ? [`<a class="chip red" href="/guide/${g.guide}">${esc(guideBySlug[g.guide].title.split(' — ')[0])}</a>`] : [])].join('');
export function glossaryPage() {
  const path = '/glossary';
  const items = [['/', '홈'], [path, '디저트 용어 사전']];
  const title = `디저트 용어 사전 — 휘낭시에·까눌레·가나슈까지 ${GLOSSARY.length}가지 뜻`;
  const desc = `휘낭시에, 까눌레, 몽블랑, 다쿠아즈, 가나슈, 카다이프, 오픈런처럼 카페와 SNS에서 만나는 디저트 말 ${GLOSSARY.length}가지의 뜻과 특징을 짧게 풀었어요.`;
  const pick = (id) => GLOSSARY.find((g) => g.id === id);
  const faq = [
    { q: '휘낭시에와 마들렌은 어떻게 다른가요?', a: '휘낭시에는 태운 버터와 아몬드 가루, 달걀흰자로 만들어 고소하고 겉이 바삭하고, 마들렌은 녹인 버터와 달걀 전체, 레몬 껍질로 만들어 폭신하고 향긋해요.' },
    { q: '까눌레는 무슨 맛인가요?', a: pick('canele').text },
    { q: '제누아즈와 시폰은 무엇이 다른가요?', a: '제누아즈는 달걀을 통째로 거품 낸 스펀지 시트라 생크림 케이크에 많이 쓰고, 시폰은 식물성 기름과 머랭을 넣어 더 가볍고 촉촉해요.' },
    { q: '동물성 크림과 식물성 크림은 어떻게 구분하나요?', a: '포장 제품은 원재료명에서 유크림이라고 적혀 있으면 동물성, 팜유나 야자유 같은 식물성 유지가 앞에 있으면 식물성이에요. 가게에서는 직접 물어보는 게 가장 정확해요.' },
  ];
  const body = `<div class="wrap">${crumbs(items)}
  <header class="page-h"><span class="eyebrow">뜻만 빠르게</span><h1>디저트 용어 사전</h1><p class="lead">카페 메뉴판과 원재료명, SNS에서 자주 만나는 말 ${GLOSSARY.length}가지를 한 문단씩 풀었어요. 사진으로 보고 싶은 디저트는 <a href="/menu">도감</a>에 있어요.</p>
  <nav class="anchor-row" aria-label="사전 분류">${GLOSS_GROUPS.map((g) => `<a class="chip" href="#g-${g.id}">${esc(g.label)}</a>`).join('')}</nav></header>
  ${GLOSS_GROUPS.map((gr) => { const l = GLOSSARY.filter((g) => g.group === gr.id); return `<section class="grp" id="g-${gr.id}"><h2>${esc(gr.label)} <small>${l.length}가지</small></h2><p class="muted">${esc(gr.desc)}</p>
  <div class="gl-list">${l.map((g) => `<article class="gl" id="${g.id}"><h3>${esc(g.name)}<small lang="${/^[\x00-\x7f]*$/.test(g.en) ? 'en' : 'fr'}">${esc(g.en)}</small></h3><p>${esc(g.text)}</p>${g.aka.length ? `<p class="muted">다른 이름: ${esc(g.aka.join(', '))}</p>` : ''}${links(g) ? `<div class="more-links">${links(g)}</div>` : ''}</article>`).join('')}</div></section>`; }).join('')}
  <article class="doc" style="max-width:820px">${faqHtml(faq)}<p class="muted">빠진 말이 있으면 페이지 아래 ‘의견 보내기’로 알려 주세요.</p></article>
</div>`;
  const set = {
    '@context': 'https://schema.org', '@type': 'DefinedTermSet', '@id': `${BASE}${path}#terms`, name: '당충전 디저트 용어 사전', url: `${BASE}${path}`, inLanguage: 'ko',
    hasDefinedTerm: GLOSSARY.map((g) => ({ '@type': 'DefinedTerm', '@id': `${BASE}${path}#${g.id}`, name: g.name, alternateName: [g.en, ...g.aka], description: g.text, url: `${BASE}${path}#${g.id}`, inDefinedTermSet: `${BASE}${path}#terms` })),
  };
  return { path, html: sitePage({ path, title, desc, body, active: 'guide', app: 'glossary', keywords: '디저트 용어, 디저트 종류, 휘낭시에 뜻, 까눌레 뜻, 가나슈 뜻, 카다이프, 케이크 시트 종류', jsonld: [crumbLd(items), pageLd(path, title, desc), set, faqLd(faq)] }) };
}
