// 편집 화면과 홈 표지. 모든 링크와 메뉴 번호는 운영 도감 기준.
import { sitePage, esc } from './layout.mjs';
import { art as icon, cats, chapter } from './coral.mjs';
import { MENU, SETS, TEXTURES, img } from '../../content/menu.mjs';
import { GUIDES } from '../../content/guides.mjs';
import { SHOP_KINDS } from '../../content/shops.mjs';
import { BOARDS } from '../../content/levels.mjs';
import { BOOK_TYPES } from '../../src/sweet-labels.js';
import { PLAY_LIST } from './pages-play.mjs';
import { LANGS } from '../../content/i18n-core.mjs';
const byNo=Object.fromEntries(MENU.map(m=>[m.no,m]));
const photo=(n,alt)=>`<img src="${img(n)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const list=ids=>ids.map(n=>byNo[n]).filter(Boolean);
const findTex=key=>TEXTURES.find(t=>t.id===key)?.label||'';
const texName=m=>m.tex.map(findTex).join(' · ');
const nowIds=[123,129,113,133,119,127,131,121,135,115,117,125,137]
const collections = {
 berry:{title:'딸기가 가장 맛있는 계절',titleLines:'딸기가 가장<br>맛있는 계절',label:'SEASON PICK',line:'생크림 케이크부터 과일산도까지, 딸기 디저트 8선',detail:'바삭한 페이스트리 사이에 끼우거나, 말차 우유에 퐁당. 겨울의 딸기를 여덟 가지 방법으로 즐겨 보세요.',ids:[12,11,55,13,88,74,77,78],badge:'Berry<br>Sweet!'},
 latte:{title:'한 잔에 담은 색다른 라떼',titleLines:'한 잔에 담은<br>색다른 라떼',label:'DRINK PICK',line:'보랏빛 우베부터 달콤한 티라미수까지, 이색 라떼 7선',detail:'우유에 무엇을 섞느냐에 따라 이렇게 달라져요. 고소한 우도 땅콩부터 자줏빛 우베까지, 잔 안에서 겹쳐지는 맛과 색을 따라가 보세요.',ids:[119,121,115,117,88,87,84],badge:'Sip<br>Sip!'},
 choco:{title:'반으로 쪼개야 더 맛있지',titleLines:'반으로 쪼개야<br>더 맛있지',label:'TEXTURE PICK',line:'바삭한 카다이프와 쫀득한 모찌, 초콜릿의 여섯 얼굴',detail:'얇은 초콜릿 껍질을 깨면 고소한 카다이프가 쏟아지고, 말랑한 찹쌀 피를 가르면 가나슈가 나와요. 속까지 궁금한 여섯 가지를 모았어요.',ids:[17,40,127,69,70,106],badge:'Choco<br>Love!'},
}
const heroIds=['berry','latte','choco'];
const more=(path,label="전체보기")=>`<a class="more" href="/${path}">${label}${icon('next',15)}</a>`
const section=(title,path,cl='')=>`<div class="sectionHead"><h2 class="${cl}">${title}</h2>${path?more(path):''}</div>`
function heart(i){
 return `<button data-fav="${i.slug}" aria-label="${i.ko} 찜하기" aria-pressed="false" class="heart">${icon('heart',23)}</button>`
}
function card(i){
 return `<article class="sbCard"><a href="/menu/${i.slug}"><div class="thumb">${photo(i.no,'')}</div><h3>${i.ko}</h3><p>${i.c}<span>·</span>${texName(i)}</p></a>${heart(i)}</article>`
}
function cards(items,mode=''){return `<div class="cards ${mode}">${items.map(card).join('')}</div>`}
function categoryRow(){
 return `<div class="categories">${cats.map(([id,l,n])=>`<a href="/menu?cat=${id}"><img alt="" width="76" height="76" src="/img/coral/cat-${n}.webp"><span>${l}</span></a>`).join('')}</div>`
}
const burst=Array.from({length:40},(_,i)=>{const r=i%2?44:50;return [50+r*Math.cos(i*Math.PI/20),50+r*Math.sin(i*Math.PI/20)].join(',')}).join(' ')
function cover(index,detail=false){
 const id=heroIds[index], c=collections[id]
 return `<div class="sbHeroMain s${index} ${detail?'featureCover':''}">
 <img class="heroImage" src="/img/coral/cover${index}.webp" fetchpriority="high" alt="${byNo[c.ids[0]].ko}">
 <div class="doodles" aria-hidden="true"><i>${icon('shine',46)}</i><i>${icon('shine',20)}</i><i>${icon('shine',31)}</i>
 <svg class="rays" viewBox="0 0 62 62" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M7 34 14 6M22 43l21-26M34 53l22-9"/></svg></div>
 <div class="burst" aria-hidden="true"><svg viewBox="0 0 100 100"><polygon points="${burst}" fill="#fff8e9" stroke="#fff8e9" stroke-width="2.3" stroke-linejoin="round"/></svg><span>${c.badge}</span></div>
 <div class="heroCopy"><div class="kicker">${icon('shine',18)} ${c.label}</div>
 <h1>${c.titleLines}</h1><p class="longLine">${c.line}</p><p class="mobileLine">${["딸기 디저트 8선","이색 라떼 7선","초콜릿 디저트 6선"][index]}${detail?"":icon("next",14)}</p></div>
${detail?'':`<a class="hit" href="/collection/${id}" aria-label="${c.title} 기획전 보기"></a>
 <div class="controller"><button aria-label="이전 기획전" data-slide="-1">${icon('back',17)}</button><span class="count">0${index+1}</span><span class="rail"><i style="left:${index*100/3}%"></i></span><span class="count total">03</span><button data-slide="1" aria-label="다음 기획전">${icon('next',17)}</button></div>`}
 </div>`
}
function teaser(id,n,title,line){
 return `<a class="teaser" href="/${id}">${photo(n,title)}<div><small>${line}</small><h3>${title}</h3></div></a>`
}
export function opening(){
 return `<div class="wrap sbEdit"><div id="showcase" aria-live="polite">${cover(0)}${[1,2].map(i=>`<template data-cover="${i}">${cover(i).replaceAll("h1>","h2>")}</template>`).join("")}</div>${categoryRow()}
 <section class="hot" id="now">${section(`${icon('bolt',30)}지금 뜨는 디저트`,'now')}${cards(list(nowIds.slice(0,5)),'five carousel')}</section>
 <section class="edit">${section('당충전 매거진','magazine')}
 <div class="stories">${teaser('cut',124,'반으로 갈라야 보이는 맛','단면 노트')}${teaser('world',64,'레몬 한 알에 담은 파리','세계 디저트 여행')}${teaser('trend',40,'우리가 줄 섰던 디저트들','유행 연대기')}</div></section>
 <section><div class="sectionHead"><h2>오늘은 어떤 식감?</h2>${more('texture','식감 탐색')}</div><div class="tabs homeTex">${TEXTURES.map((t,i)=>`<button data-tex="${t.id}" aria-pressed="${!i}">${t.label}</button>`).join('')}</div><div id="byTexture">${TEXTURES.map((t,i)=>`<div data-texture-row="${t.id}" ${i?'hidden':''}>${textureRow(t.id)}</div>`).join('')}</div></section>
 <section class="duo"><a class="duoCard" href="/play/type"><div><small>9문항 취향 테스트</small><h2>내 취향에 딱 맞는<br>디저트는?</h2><p>테스트 시작하기</p></div><img src="/img/coral/cat-7.webp" alt=""></a><a class="duoCard" href="/play/today"><div><small>오늘의 한입 뽑기</small><h2>고민될 땐<br>하나만 뽑아 봐!</h2><p>랜덤으로 뽑기</p></div><img src="/img/coral/cat-8.webp" alt=""></a></section>
</div>`;
}
function textureRow(k){return cards(MENU.filter(i=>i.tex.includes(k)).slice(0,5),'five carousel')}
function magazine(){
 return (chapter('/magazine','매거진','계절과 식감, 도시로 만나는 디저트 이야기')+
 `<div class="stories">${teaser('collection/berry',1,'딸기가 가장 맛있는 계절','제철 큐레이션')}${teaser('cut',124,'잘라 봐야 아는 것','단면 노트')}${teaser('collection/latte',119,'보랏빛 우베를 마시는 법','한잔과 한입')}</div>
 <section>${section('테마별로 골라보기')}<div class="themeGrid">${[['pick','에디터 픽',11],['trend','유행 연대기',40],['now','지금 뜨는 디저트',133],['world','세계 디저트 여행',64],['texture','식감 탐색',10],['season','제철 달력',4],['sns','SNS 화제작',79],['drink','한잔과 한입',94],['collection/choco','초콜릿 특집',17],['glossary','디저트 사전',7],['cut','단면 노트',124],['collection/latte','이색 라떼',119]].map(([p,l,n])=>`<a href="/${p}">${photo(n,'')}<span>${l}</span>${icon('next',17)}</a>`).join('')}</div></section><section>${section('읽을거리','guide')}${guides(GUIDES.slice(0,6))}</section>`)
}
function guides(items){
 return `<div class="articleGrid">${items.map(g=>`<a class="articleLink" href="/guide/${g.slug}"><div class="articleImg">${photo(g.img,g.title)}</div><h3>${g.title.split(' — ')[0]}</h3><p>${g.desc}</p></a>`).join('')}</div>`
}

function directory(){
 const groups=[
  ['book','디저트 도감',[['/menu','도감 전체'],['/texture','식감 탐색'],['/search','통합 검색'],['/glossary','디저트 사전'],...cats.map(([id,l])=>['/menu?cat='+id,l])]],
  ['star','매거진',[['/magazine','매거진 홈'],['/guide','읽을거리'],['/season','제철 달력'],...SETS.filter(s=>s.path!='/texture').map(s=>[s.path,s.label]),...heroIds.map(id=>['/collection/'+id,collections[id].title])]],
  ['pin','가게 찾기',[['/shop','가게 전체'],...SHOP_KINDS.map(k=>['/shop#'+k.id,k.label])]],
  ['game','놀이터',[['/play','놀이터 홈'],...PLAY_LIST.map(p=>[p.path,p.name])]],
  ['rank','랭킹과 커뮤니티',[['/rank','디저트 랭킹'],['/league','회원 랭킹'],['/level','등급·포인트·배지'],['/community','전체 게시판'],...BOARDS.map(b=>['/community?board='+b.id,b.name]),['/community/write','글쓰기']]],
  ['person','나의 당충전',[['/me','마이페이지'],['/saved','먹고 싶은 디저트'],['/login','로그인'],['/join','회원가입'],['/reset','비밀번호 찾기']]],
  ['shop','문의와 제보',[...Object.entries(BOOK_TYPES).map(([id,n])=>['/request?type='+id,n]),['/request#book-check','접수 확인']]],
  ['stamp','당충전 안내',[['/about','당충전 소개'],['/policy','순위·편집 원칙'],['/policy/terms','이용약관'],['/policy/privacy','개인정보 처리방침']]],
  ['shine','Language',Object.values(LANGS).map(l=>[l.home,l.label])]
 ];
 return chapter('/all','전체 메뉴','궁금한 메뉴를 바로 찾아보세요.')+`<div class="sbDirectory">${groups.map(([ic,t,links])=>`<div><h2>${icon(ic)}${t}</h2><div>${links.map(([url,name])=>`<a href="${esc(url)}">${esc(name)}</a>`).join('')}</div></div>`).join('')}</div>`;
}

export const editorialIndex = ['/magazine', ...heroIds.map(k=>'/collection/'+k)];
export function editorialPages(){
 function page(path,title,desc,content,extra={}){
  const body=`<div class="wrap sbEdit sbSub">${content}</div>`;
  return {path,html:sitePage({path,title,desc,body,active:'magazine',app:'edition',...extra})}
 }
 return [
  page('/magazine','당충전 매거진 — 제철과 식감으로 고르는 디저트','계절의 재료와 맛, 도시를 따라 발견하는 당충전의 디저트 특집과 이야기.',magazine()),
  page('/all','전체 메뉴','당충전의 모든 메뉴를 한곳에서 골라보세요.',directory(),{noindex:true,active:''}),
  page('/saved','찜한 디저트','먹고 싶은 메뉴를 모아 다시 찾아보세요.',chapter('/saved','찜한 디저트','하트를 누른 메뉴를 모아 봐요.')+`<div id="saved-state" role="status"><p>찜한 메뉴를 불러오고 있어요.</p></div><div id="saved-items" hidden>${cards(MENU)}</div>`,{noindex:true,active:'me'}),
  ...heroIds.map((key,i)=>{
   const c=collections[key];
   return page('/collection/'+key,c.title+' — '+c.label,c.detail,cover(i,true)+`<p class="foreword">${esc(c.detail)}</p>`+cards(list(c.ids))+`<section>${section('다음으로 읽을 이야기','magazine')}${guides(GUIDES.filter(g=>g.menu.some(slug=>list(c.ids).some(m=>m.slug===slug))).slice(0,4))}</section>`,{image:img(c.ids[0])});
  })
 ];
}
