// 여러 페이지가 같이 쓰는 조각
import { art } from './coral.mjs';
import { esc, icon, BASE } from './layout.mjs';
import { MENU, catLabel, texLabel, img } from '../../content/menu.mjs';

export const josa = (w, a, b) => {
  const c = String(w).trim().slice(-1).charCodeAt(0);
  if (c < 0xac00 || c > 0xd7a3) return /[0-9]$/.test(w) ? (/[013678]$/.test(w) ? a : b) : b;
  return (c - 0xac00) % 28 ? a : b;
};
export const dots = (n) => `<span class="sw" aria-label="당도 ${n}/5">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
export const SW_WORD = ['', '담백해요', '은은해요', '적당히 달아요', '달아요', '아주 달아요'];

// 메뉴 카드
export function mcard(m, { rank = 0, lazy = true, big = false } = {}) {
  return `<article class="mcard${big ? ' big' : ''}" data-slug="${m.slug}" data-cat="${m.cat}" data-tex="${m.tex.join(' ')}" data-rg="${m.rg}" data-sw="${m.sw}" data-yr="${m.yr}" data-set="${m.set}" data-corner="${m.corner}" data-name="${esc(`${m.ko} ${m.en} ${m.aka.join(' ')} ${m.c}`.toLowerCase())}">
  <a href="/menu/${m.slug}"><span class="ph"><img src="${img(m.no, 's')}" alt="${esc(m.ko)} — ${esc(m.line)}" width="560" height="560" ${lazy ? 'loading="lazy" ' : ''}decoding="async">${rank ? `<em class="rk">${rank}</em>` : ''}<span class="cn">${esc(m.cornerLabel)}</span></span>
  <span class="bd"><span class="mt">${esc(m.c)}${m.when ? ` · ${esc(m.when)}` : ''}</span><b>${esc(m.ko)}</b><span class="ln">${esc(m.line)}</span>
  <span class="tg"><span class="chip">${esc(catLabel(m.cat))}</span>${m.tex.slice(0, 2).map((t) => `<span class="chip t-${t}">${esc(texLabel(t))}</span>`).join('')}${dots(m.sw)}</span></span>
</a><button type="button" class="cc-fav" data-fav="${m.slug}" aria-pressed="false" aria-label="${esc(m.ko)} 찜하기">${art('heart',23)}</button></article>`;
}
export const mgrid = (list, opt) => `<div class="mgrid">${list.map((m) => mcard(m, opt)).join('')}</div>`;

export const crumbs = (items) =>
  `<nav class="crumbs" aria-label="현재 위치">${items.map(([href, label], i) => (i < items.length - 1 ? `<a href="${href}">${esc(label)}</a><span>›</span>` : `<span aria-current="page">${esc(label)}</span>`)).join('')}</nav>`;
export const crumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([href, label], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: `${BASE}${href}` })),
});
export const faqLd = (faq) =>
  faq && faq.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null;
export const faqHtml = (faq) =>
  faq && faq.length ? `<section class="faq"><h2>자주 묻는 것</h2>${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</section>` : '';
export const listLd = (name, list, pathOf = (m) => `/menu/${m.slug}`) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  numberOfItems: list.length,
  itemListElement: list.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.ko || m.name || m.title, url: `${BASE}${pathOf(m)}` })),
});
// 화면 스크립트가 쓰는 메뉴 요약(짧은 배열)
export const compact = (list = MENU) => list.map((m) => [m.slug, m.ko, m.no, m.cat, m.tex.join(' '), m.sw, m.rg, m.yr, m.set, m.corner, m.line, m.c]);
export const sechead = (title, sub, more, href) => `<div class="sec-h"><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${more ? `<a class="more" href="${href}">${esc(more)} ›</a>` : ''}</div>`;
export { icon, esc };
