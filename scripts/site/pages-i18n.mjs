// 외국어 페이지(영·중·일·태·베·러): 홈, 전체 목록, 한국 디저트 가이드, 소개, 메뉴 상세
import { SITE } from '../../site.config.mjs';
import { esc, icon, headTags, sprite, langMenu, WORDMARK, VERSION, BASE } from './layout.mjs';
import { MENU, CATS, TEXTURES, bySlug, inSet, img } from '../../content/menu.mjs';
import { LANGS, FOREIGN, altOf } from '../../content/i18n-core.mjs';
import { UI, K_LINE, ROMAN, placeOf } from '../../content/i18n.mjs';
import { NAMES, EN_LINE } from '../../content/i18n-menu.mjs';
import { dots } from './parts.mjs';
import { photoLd, PUBLISHED, ORG_ID, SITE_ID, orgLd } from './ld.mjs';
import { LM } from './lastmod.mjs';

const isK = (m) => m.rg === 'kr';
const nameOf = (m, l) => (l === 'en' ? m.en : (NAMES[m.slug] || {})[l] || m.en);
const lineOf = (m, l) => (l === 'en' ? EN_LINE[m.slug] : (K_LINE[m.slug] || {})[l] || '');
const hrefOf = (m, l) => (l === 'en' || isK(m) ? `/${l}/menu/${m.slug}` : `/en/menu/${m.slug}`);
const texOf = (m, l) => m.tex.map((t) => UI[l].tex[TEXTURES.findIndex((x) => x.id === t)]).join(' · ');
const catOf = (m, l) => UI[l].cats[CATS.findIndex((x) => x.id === m.cat)];
const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);

const words = {
  en:['Home','Menu','Guide','About','Language','Search desserts','All','No matches','First photo','Second photo'],
  zh:['首页','甜点','指南','关于','语言','搜索甜点','全部','没有结果','第一张照片','第二张照片'],
  ja:['ホーム','一覧','ガイド','紹介','言語','スイーツを検索','すべて','見つかりませんでした','1枚目','2枚目'],
  th:['หน้าแรก','เมนู','คู่มือ','เกี่ยวกับ','ภาษา','ค้นหาขนม','ทั้งหมด','ไม่พบรายการที่ตรงกัน','รูปแรก','รูปที่สอง'],
  vi:['Trang chủ','Món ngọt','Cẩm nang','Giới thiệu','Ngôn ngữ','Tìm món ngọt','Tất cả','Không tìm thấy','Ảnh đầu tiên','Ảnh thứ hai'],
  ru:['Главная','Меню','Гид','О нас','Язык','Поиск десертов','Все','Ничего не найдено','Первое фото','Второе фото']
};

const gleam = '<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12 0C13 8 16 11 24 12 16 13 13 16 12 24 11 16 8 13 0 12 8 11 11 8 12 0Z"/></svg>';
const hero = (kicker, heading, desc, art, actions = '') => `<section class="sbg-hero${art ? '' : ' sbg-cover'}">
  <div><span class="sbg-cap">${gleam}${esc(kicker)}</span><h1>${heading}</h1>${desc ? `<p>${esc(desc)}</p>` : ''}${actions}</div>
  <figure aria-hidden="true"><img src="/img/coral/${art ? 'cat-' + art : 'cover0'}.webp" alt="" fetchpriority="high">${gleam}${gleam}</figure>
</section>`;
const meter = (m,l) => dots(m.sw).replace('당도 ', esc(UI[l].sweet) + ' ');
function page(l, { path, title, desc, body, jsonld, image, ogType, active }) {
  const u = UI[l];
  const nav = [[`/${l}/`, u.nav[0], 'home'], [`/${l}/menu`, u.nav[1], 'menu'], [`/${l}/k-dessert`, u.nav[2], 'guide'], [`/${l}/about`, u.nav[3], 'about'], ['/rank', u.nav[4], 'rank']];
  const alts = altOf(path) || {};
  const dockIcons = ['home','book','star','user'];
  return `<!doctype html>
<html lang="${LANGS[l].html}">
<head>
${headTags({ title, desc, path, jsonld, image, ogType, lang: l })}
</head>
<body class="site i18n" data-app="i18n">
${sprite()}
<header class="top"><div class="wrap sbg-top">
<a class="brand" href="/${l}/" aria-label="Dangchungjeon SWEETBOOST">${WORDMARK}</a>
<nav class="nav" aria-label="Menu">${nav.map(([h, t, k]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ''}>${esc(t)}</a>`).join('')}</nav>
<div class="top-right">${langMenu(path, l).replace(LANGS[l].short + '</span>', LANGS[l].label + '</span>')}</div>
</div></header>
<main id="main" class="sbg">
${body}
</main>
<footer class="foot"><div class="wrap">
<div class="cols"><div><a class="brand" href="/${l}/">${WORDMARK}</a><p style="margin-top:10px">${esc(u.noteAi)}</p><p style="margin-top:8px">${esc(u.noteKo)}</p></div>
<div><b>${esc(u.nav[1])}</b><ul>${nav.map(([h, t]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}<li><a href="/">한국어 홈</a></li></ul></div>
<div><b>Language</b><ul class="langs">${Object.entries(LANGS).map(([k, v]) => `<li><a href="${alts[k] || v.home}" hreflang="${v.html}" lang="${v.html}">${v.label}</a></li>`).join('')}</ul></div></div>
<div class="biz">${esc(SITE.operator.company)} (Blank Inc.) · Seoul, Korea · <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a><br>© 당충전 SWEETBOOST</div>
</div></footer>
<nav class="tabbar" aria-label="Quick menu">${nav.slice(0,4).map(([h, t, k],i) => `<a href="${h}" aria-label="${esc(t)}"${k === active ? ' aria-current="page"' : ''}>${icon(dockIcons[i])}<span>${esc(words[l][i])}</span></a>`).join('')}<a lang="ko" href="${alts.ko || '/'}">${icon('globe')}<span>한국어</span></a></nav>
<script src="/js/coral-intl.js?v=${VERSION}" defer></script>
<script src="/js/site.js?v=${VERSION}" defer></script>
<script defer src=https://choisijun.com/k1.js integrity=sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6 crossorigin=anonymous></script></body>
</html>`;
}
const card = (m, l, searchable = false) => `<a class="mcard"${searchable ? ` data-terms="${esc([nameOf(m,l), m.ko, m.en, ROMAN[m.slug] || '', placeOf(m.c,l), catOf(m,l), texOf(m,l)].join(' '))}"` : ''} href="${hrefOf(m, l)}"><span class="ph"><img src="${img(m.no, 's')}" alt="${esc(nameOf(m, l))}" width="560" height="560" loading="lazy" decoding="async"><span class="cn">${esc(placeOf(m.c, l))}${l !== 'en' && !isK(m) ? ' · EN' : ''}</span></span><span class="bd"><b>${esc(nameOf(m, l))}</b><span class="kname" lang="ko">${esc(m.ko)}</span>${lineOf(m, l) ? `<span class="ln">${esc(lineOf(m, l))}</span>` : ''}<span class="tg"><span class="chip">${esc(catOf(m, l))}</span>${meter(m,l)}</span></span></a>`;
const row = (m, l, yr) => `<a class="k-row" href="${hrefOf(m, l)}"><img src="${img(m.no, 's')}" alt="${esc(nameOf(m, l))}" width="560" height="560" loading="lazy"><span>${yr && m.yr ? `<small>${m.yr}</small>` : ''}<b>${esc(nameOf(m, l))}</b><span class="kname" lang="ko">${esc(m.ko)}${ROMAN[m.slug] ? ` · ${esc(ROMAN[m.slug])}` : ''}</span>${lineOf(m, l) ? `<span>${esc(lineOf(m, l))}</span>` : ''}</span></a>`;
const crumbLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([h, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: `${BASE}${h}` })) });
const listLd = (name, list, l) => ({ '@context': 'https://schema.org', '@type': 'ItemList', name, itemListElement: list.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: nameOf(m, l), url: `${BASE}${hrefOf(m, l)}` })) });

function home(l) {
  const u = UI[l];
  const now = inSet('now');
  const ks = MENU.filter(isK);
  const world = ['basque-cheesecake', 'dubai-chocolate', 'pastel-de-nata', 'egg-coffee', 'cronut', 'souffle-pancake', 'tanghulu', 'mango-sticky-rice', 'melon-cream-soda', 'maritozzo', 'taiyaki', 'kunefe'].map((s) => bySlug[s]);
  const actions = `<div class="sbg-actions"><a class="sbg-action sbg-primary" href="/${l}/menu">${esc(u.allCta)}</a><a class="sbg-action" href="/${l}/k-dessert">${esc(u.guideCta)}</a></div>`;
  const body = `<div class="wrap">${hero('Sweetboost',u.h1.map(h => esc(h)).join('<br>'),u.lead,0,actions)}</div>
<section class="wrap sec"><div class="sec-h"><div><h2>${esc(u.nowH)}</h2><p>${esc(u.nowSub)}</p></div></div><div class="mgrid">${now.map((m) => card(m, l)).join('')}</div></section>
<section class="wrap sec"><div class="sec-h"><div><h2>${esc(u.kH)}</h2><p>${esc(u.kSub)}</p></div><a class="more" href="/${l}/k-dessert">${esc(u.nav[2])}</a></div><div class="mgrid">${ks.slice(0, 16).map((m) => card(m, l)).join('')}</div></section>
<section class="wrap sec"><div class="sec-h"><div><h2>${esc(u.worldH)}</h2><p>${esc(u.worldSub)}</p></div><a class="more" href="/${l}/menu">${esc(u.allCta)}</a></div><div class="mgrid">${world.map((m) => card(m, l)).join('')}</div></section>
<section class="wrap sec narrowish">${actions}<p class="i18n-note">${esc(u.noteAi)} ${esc(u.noteKo)}</p></section>`;
  return { path: `/${l}/`, html: page(l, { path: `/${l}/`, title: u.homeTitle, desc: u.homeDesc, body, active: 'home', jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Dangchungjeon SWEETBOOST', alternateName: '당충전', url: `${BASE}/${l}/`, inLanguage: LANGS[l].html }, listLd(u.kH, ks, l)] }) };
}
function menu(l) {
  const u = UI[l];
  const items = [[`/${l}/`, u.nav[0]], [`/${l}/menu`, u.nav[1]]];
  const body = `<div class="wrap">${hero('Sweetboost · ' + MENU.length,esc(u.nav[1]),u.menuDesc,2)}
  <nav class="anchor-row" aria-label="${esc(u.nav[1])}">${CATS.map((c, i) => `<a class="chip" href="#${c.id}">${esc(u.cats[i])}</a>`).join('')}</nav>
  <div class="sbg-tools" hidden><h2>${esc(words[l][6])} <span id="sbg-count" aria-live="polite">${MENU.length}</span></h2>
    <label>${icon('search')}<input type="search" id="sbg-query" placeholder="${esc(words[l][5])}" aria-label="${esc(words[l][5])}"></label>
  </div>
  <p id="sbg-empty" hidden>${esc(words[l][7])}</p>
  ${CATS.map((c, i) => `<section class="grp" id="${c.id}"><h2>${esc(u.cats[i])} <small>${MENU.filter((m) => m.cat === c.id).length}</small></h2><div class="mgrid">${MENU.filter((m) => m.cat === c.id).map((m) => card(m, l, true)).join('')}</div></section>`).join('')}
  <p class="i18n-note">${esc(u.noteAi)}</p></div>`;
  return { path: `/${l}/menu`, html: page(l, { path: `/${l}/menu`, title: u.menuTitle, desc: u.menuDesc, body, active: 'menu', jsonld: [crumbLd(items), listLd(u.nav[1], MENU, l)] }) };
}
function guide(l) {
  const u = UI[l];
  const items = [[`/${l}/`, u.nav[0]], [`/${l}/k-dessert`, u.nav[2]]];
  const trend = inSet('ktrend').slice().sort((a, b) => a.yr - b.yr);
  const local = ['sipwon-bread', 'chuncheon-potato-bread', 'mango-siru', 'injeolmi', 'gaeseong-juak', 'bam-yanggaeng', 'dalgona-candy', 'croongji', 'greek-momo', 'chestnut-tiramisu-cup', 'berry-meringue-roll', 'pizza-seolgi', 'praline-chocolate-mochi', 'cat-pudding'].map((s) => bySlug[s]);
  const drink = MENU.filter((m) => isK(m) && m.cat === 'drink');
  const faq = [[fill(u.q[0], { n: nameOf(bySlug['dubai-chewy-cookie'], l) }), lineOf(bySlug['dubai-chewy-cookie'], l)], [fill(u.q[0], { n: nameOf(bySlug['salt-bread'], l) }), lineOf(bySlug['salt-bread'], l)], [fill(u.q[0], { n: nameOf(bySlug['peach-asachu'], l) }), lineOf(bySlug['peach-asachu'], l)]];
  const body = `<div class="wrap">${hero('K-dessert',esc(u.nav[2]),u.kdLead,5)}
  <section class="sbg-tips"><h2>${esc(u.kdOrder)}</h2><ol>${u.orderTips.map((t,i) => `<li><b>${String(i+1).padStart(2,'0')}</b>${esc(t)}</li>`).join('')}</ol></section>
  <section class="grp"><h2>${esc(u.kdYear)}</h2><div class="k-list">${trend.map((m) => row(m, l, true)).join('')}</div></section>
  <section class="grp"><h2>${esc(u.kdLocal)}</h2><div class="k-list">${local.map((m) => row(m, l)).join('')}</div></section>
  <section class="grp"><h2>${esc(u.kdDrink)}</h2><div class="k-list">${drink.map((m) => row(m, l)).join('')}</div></section>
  <section class="grp doc">
  <section class="faq"><h2>${esc(u.faqH)}</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
  <p class="i18n-note">${esc(u.noteAi)} ${esc(u.noteKo)}</p></section></div>`;
  return { path: `/${l}/k-dessert`, html: page(l, { path: `/${l}/k-dessert`, title: u.kdTitle, desc: u.kdDesc, body, active: 'guide', ogType: 'article', image: img(40), jsonld: [crumbLd(items), listLd(u.kdYear, trend, l), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, { '@context': 'https://schema.org', '@type': 'Article', headline: u.kdTitle, description: u.kdDesc, inLanguage: LANGS[l].html, datePublished: PUBLISHED, dateModified: LM, publisher: { '@id': ORG_ID, '@type': 'Organization', name: 'Dangchungjeon (당충전)' }, image: `${BASE}${img(40)}`, author: { '@type': 'Organization', name: 'Dangchungjeon (당충전)', url: `${BASE}/${l}/about` } }] }) };
}
function about(l) {
  const u = UI[l];
  const body = `<div class="wrap">${hero('Sweetboost',esc(u.aboutTitle),'',4)}<article class="doc sbg-about">${u.about.map((p) => `<p>${esc(p)}</p>`).join('')}<p class="i18n-note">${esc(u.noteAi)}</p><p>${esc(SITE.operator.company)} (Blank Inc.) · ${esc(SITE.operator.address)} · <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p><p><a class="btn red" href="/${l}/k-dessert">${esc(u.guideCta)}</a> <a class="btn" href="/about">${esc(u.seeKo)}</a></p></article></div>`;
  return { path: `/${l}/about`, html: page(l, { path: `/${l}/about`, title: u.aboutTitle, desc: u.about[0], body, active: 'about', jsonld: [orgLd()] }) };
}
function item(m, l) {
  const u = UI[l];
  const n = nameOf(m, l);
  const line = lineOf(m, l) || EN_LINE[m.slug];
  const place = placeOf(m.c, l);
  const items = [[`/${l}/`, u.nav[0]], [`/${l}/menu`, u.nav[1]], [`/${l}/menu/${m.slug}`, n]];
  const faq = [[fill(u.q[0], { n }), line], [fill(u.q[1], { n }), fill(u.a2, { n, c: place })], [fill(u.q[2], { n }), fill(u.a3, { s: `${m.sw}/5`, w: u.sw[m.sw] })]];
  const rel = MENU.filter((x) => x.slug !== m.slug && (l === 'en' || isK(x)) && (x.cat === m.cat || x.set === m.set)).slice(0, 6);
  const room = Math.min(70, 100 - n.length - m.ko.length);
  const title = `${n} (${m.ko}) — ${line.length > room ? `${line.slice(0, room - 2)}…` : line}`;
  const body = `<div class="wrap"><nav class="crumbs">${items.map(([h, t], i) => (i < 2 ? `<a href="${h}">${esc(t)}</a><span>›</span>` : `<span aria-current="page">${esc(t)}</span>`)).join('')}</nav>
<article class="item"><div class="item-top">
  <figure class="item-ph"><img src="${img(m.no)}" alt="${esc(n)}" width="1280" height="1280" fetchpriority="high">${m.no2 ? `<img src="${img(m.no2)}" alt="${esc(n)}" width="1280" height="1280" loading="lazy">` : ''}${m.no2 ? `<div class="sbg-switch" hidden>${[m.no,m.no2].map((no,i) => `<button type="button" aria-pressed="${i === 0}" aria-label="${esc(words[l][8+i])}"><img src="${img(no,'s')}" width="70" height="70" alt=""></button>`).join('')}</div>` : ''}<figcaption>${esc(u.noteAi)}</figcaption></figure>
  <div class="item-hd"><span class="eyebrow">${esc(catOf(m, l))}</span><h1>${esc(n)}</h1><p class="en"><span lang="ko">${esc(m.ko)}</span>${ROMAN[m.slug] ? ` · ${esc(ROMAN[m.slug])}` : l !== 'en' ? ` · ${esc(m.en)}` : ''}</p>
  <p class="sbg-lede">${esc(line)}</p>
  <dl class="facts2"><div><dt>${esc(u.from)}</dt><dd>${esc(place)}</dd></div><div><dt>${esc(u.texture)}</dt><dd>${esc(texOf(m, l))}</dd></div><div><dt>${esc(u.sweet)}</dt><dd>${meter(m,l)} <small>${esc(u.sw[m.sw])}</small></dd></div>${m.yr ? `<div><dt>${esc(u.when)}</dt><dd>${m.yr}</dd></div>` : ''}<div><dt>${esc(u.kname)}</dt><dd lang="ko">${esc(m.ko)}</dd></div></dl>
  <div class="sbg-order"><b>${esc(u.say)}</b><p lang="ko">${esc(m.ko)} 주세요.</p>${isK(m) ? `<small>${esc(ROMAN[m.slug] || m.en)} juseyo.</small>` : ''}</div>
  <div class="sbg-actions"><a class="sbg-action sbg-primary" href="/menu/${m.slug}">${esc(u.seeKo)}</a>${m.src ? `<a class="sbg-action" href="${esc(m.src[1])}" target="_blank" rel="noopener nofollow">${esc(u.source)} ↗</a>` : ''}</div></div>
</div>
<div class="item-body doc"><section class="faq"><h2>${esc(u.faqH)}</h2>${faq.map(([q, a]) => `<details open><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
${rel.length ? `<h2>${esc(u.related)}</h2><div class="mgrid">${rel.map((x) => card(x, l)).join('')}</div>` : ''}</div></article></div>`;
  return { path: `/${l}/menu/${m.slug}`, html: page(l, { path: `/${l}/menu/${m.slug}`, title, desc: `${n} (${m.ko}): ${line} ${u.from}: ${place}. ${u.sweet}: ${m.sw}/5.`, body, active: 'menu', ogType: 'article', image: img(m.no), jsonld: [crumbLd(items), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: line, inLanguage: LANGS[l].html, datePublished: PUBLISHED, dateModified: LM, publisher: { '@id': ORG_ID, '@type': 'Organization', name: 'Dangchungjeon (당충전)' }, isPartOf: { '@id': SITE_ID }, mainEntityOfPage: `${BASE}/${l}/menu/${m.slug}`, image: photoLd(img(m.no), n), author: { '@type': 'Organization', name: 'Dangchungjeon (당충전)' }, about: { '@type': 'DefinedTerm', name: n, alternateName: [m.ko, m.en] } }] }) };
}
const itemsFor = (l) => (l === 'en' ? MENU : MENU.filter(isK));
export const i18nPages = () => FOREIGN.flatMap((l) => [home(l), menu(l), guide(l), about(l), ...itemsFor(l).map((m) => item(m, l))]);
export const i18nIndexable = () => FOREIGN.flatMap((l) => [`/${l}/`, `/${l}/menu`, `/${l}/k-dessert`, `/${l}/about`, ...itemsFor(l).map((m) => `/${l}/menu/${m.slug}`)]);
