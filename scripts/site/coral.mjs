// 당충전 공통 그래픽과 코너 타이틀
const paths = {
 search:'<circle cx="10.8" cy="10.8" r="7.3"/><path d="m16.2 16.2 5 5"/>',
 heart:'<path d="M20.8 5.8c-2.2-2.4-6.1-2.4-8.8.6C9.2 3.4 5.5 3.4 3.2 5.8.7 8.4 1.3 12 4 14.8c1.5 1.6 5.5 5 8 6.5 2.5-1.5 6.5-4.9 8-6.5 2.7-2.8 3.3-6.4.8-9z"/>',
 person:'<circle cx="12" cy="7.5" r="4.3"/><path d="M3.8 21c0-4.2 3.7-7 8.2-7s8.2 2.8 8.2 7"/>',
 back:'<path d="m14.5 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',check:'<path d="m4.5 12.4 4.9 5L20 6.7"/>',
 arrow:'<path d="M3 12h18M14 5l7 7-7 7"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 home:'<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3Z"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 shop:'<path d="M3 10v11h18V10M5 3h14l3 7q-2.5 4-5 0-2.5 4-5 0-2.5 4-5 0-2.5 4-5 0ZM9 21v-6h6v6"/>',
 game:'<path d="M8 6h8q4 0 5 6l1 6q-1.5 4-6-1H8q-4.5 5-6 1l1-6q1-6 5-6Z"/><path d="M6 11.5h4M8 9.5v4M15 12h.2M18 10h.2"/>',
 rank:'<path d="M3 20V10h6v10M9 20V4h6v16M15 20v-7h6v7Z"/>',
 stamp:'<circle cx="12" cy="12" r="9.4"/><path d="m8 12 2.7 2.6 5.4-5.4"/>',
 bolt:'<path d="M13 1 3 14h8l-1.5 9L21 9h-8l2-8Z" fill="currentColor" stroke-width="1"/>',
 shine:'<path d="M12 1c0 7.1-3.9 11-11 11 7.1 0 11 3.9 11 11 0-7.1 3.9-11 11-11-7.1 0-11-3.9-11-11Z" fill="currentColor" stroke="none"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v9q0 2 3 2"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
 star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
 down:'<path d="m6 9 6 6 6-6"/>'
}
export const art = (k,s=22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[k]}</svg>`

export const cats=[['cake','케이크',1],['pastry','빵·페이스트리',2],['bake','쿠키·구움과자',3],['ice','아이스크림',4],['rice','떡·한과',5],['choco','초콜릿',9],['drink','음료',6],['sweet','한입 간식',7]]

const chapters={
  menu:['DESSERT INDEX',1,'디저트와 음료 117가지, 오늘 끌리는 맛을 찾아보세요.'],
  glossary:['SWEET DICTIONARY',3,'메뉴판에 자주 등장하는 디저트 용어를 모았어요.'],
  shop:['SWEET SPOTS',2,'동네 빵집부터 해외 명소까지, 한 가지 메뉴로 기억되는 40곳'],
  rank:['SWEET RANKING',7,'도장과 찜, 월드컵 우승으로 정하는 디저트 순위'],
  level:['SWEET LEVEL',4], league:['MEMBER RANKING',3,'이번 주에 가장 많이 활동한 회원을 만나보세요.'],
  play:['SWEET PLAY',7], community:['SWEET TALK',6,'맛본 이야기부터 나만 아는 가게까지'],
  request:['GET IN TOUCH',1,'케이크 찾기, 단체 주문 상담, 가게 제보와 제휴 문의'],
  guide:['SWEET GUIDE',3,'카페에서 한 번쯤 궁금했던 이야기'],
  search:['SEARCH',9], season:['IN SEASON',1], about:['ABOUT US',1], policy:['OUR POLICY',3],
  now:['TRENDING',5],cut:['INSIDE',3],sns:['SOCIAL PICKS',7],world:['WORLD TOUR',8],
  trend:['TIMELINE',2],texture:['TEXTURE',5],pick:['EDITOR’S PICK',3],drink:['DRINK PAIRING',6],
  magazine:['SWEET STORIES',1],all:['EXPLORE',1],saved:['MY FAVORITES',4],
};
export function chapter(path,label,desc=''){
 const [kicker,no,copy]=chapters[path.split('/')[1]]||['SWEETBOOST',1];
 const side=[[3,6],[6,1],[4,9],[5,3],[7,1],[1,3],[5,4],[1,9],[2,3]][no-1];
 const caption=path.startsWith('/play/')?desc:copy||desc;
 return `<header class="sbCover"><div><div class="sbEyebrow">${art('shine',15)}${kicker}</div><h1>${label}</h1>${caption?'<p>'+caption+'</p>':''}</div><div class="sbArt" aria-hidden="true">${[side[0],no,side[1]].map(i=>'<img alt="" src="/img/coral/cat-'+i+'.webp">').join('')}${art('shine',36)+art('shine',22)+art('shine',18)}</div></header>`;
}
export function decorate(path,html){
 if(path==='/community'||path==='/league') return html.replace(/<div class="sec-h"[^>]*><div><h1[^>]*>(.*?)<\/h1>.*?<\/div>(.*?)<\/div>/,(_,label,more)=>chapter(path,label)+more)
 return html.replace(/<header class="(page-h[^"]*|ghead)">([\s\S]*?)<\/header>/, (whole,cls,inner)=>{
  if(path.startsWith('/guide/')) return whole;
  const label=inner.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1];
  if(!label)return whole;
  const desc=inner.match(/<p class="(?:lead|one)">(.*?)<\/p>/)?.[1]||'';
  const rest=inner.replace(/<span class="eyebrow">.*?<\/span>|<h1[^>]*>.*?<\/h1>|<p class="(?:lead|one)">.*?<\/p>/g,'').trim();
  return chapter(path,label,desc)+rest
 });
}
