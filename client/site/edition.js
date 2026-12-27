
import { api, me, needLogin, showReward } from './api.js';
import { $, $$, toast } from './util.js';
import { stats, track } from './sweet.js';

function covers(el) {
  const slides = [el.firstElementChild, ...$$('template[data-cover]',el).map(t=>t.content.firstElementChild)];
  let pos = 0;
  const turn = delta => {
    const key = document.activeElement?.dataset.slide;
    const next = (pos+delta+slides.length)%slides.length;
    const page = slides[next];
    const title = $('h2',page);
    if(title){
      const heading=document.createElement('h1');
      heading.replaceChildren(...title.childNodes);
      title.replaceWith(heading);
    }
    slides[pos].replaceWith(page);
    pos = next;
    if (key) $(`[data-slide="${key}"]`,page)?.focus({preventScroll:true});
  };
  el.addEventListener('click',(e)=>{
    const step = e.target.closest('[data-slide]');
    if(step)turn(Number(step.dataset.slide));
  });
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4)turn(dx<0?1:-1);
    start=null;
  },{passive:true});
}

async function favorites(){
 const buttons=$$('button[data-fav]');
 const state=$('#saved-state');
 const dot=$('.saveDot');
 const account=await me();
 if(!account.user){
   if(state)state.innerHTML='<p>로그인하면 찜한 디저트를 기기마다 이어서 볼 수 있어요.</p><a class="btn red" href="/login?next=%2Fsaved">로그인</a> <a class="btn" href="/menu">도감 둘러보기</a>';
   return;
 }
 if(!buttons.length&&!dot)return;
 const paint = ({mine})=>{
   if(!mine){
    if(state)state.textContent='지금은 찜한 목록을 불러올 수 없어요. 잠시 후 다시 열어주세요.';
    return;
   }
   const want=new Set(mine.want);
   if(dot)dot.hidden=!want.size;
   buttons.forEach(b=>{
    const on=want.has(b.dataset.fav);
    b.setAttribute('aria-pressed',String(on));
    b.closest('.mcard')?.classList.toggle('want',on);
    if(state)b.closest('.sbCard').hidden=!on;
   });
   if(state){
     $('#saved-items').hidden=!want.size;
     if(want.size)state.textContent=`${want.size}가지 메뉴`;
     else state.innerHTML='<p>아직 찜한 메뉴가 없어요. 마음에 드는 디저트의 하트를 눌러보세요.</p><a class="btn red" href="/menu">디저트 도감 보기</a>';
   }
 };
 paint(await stats());
 document.addEventListener('coral:refresh', e=>paint(e.detail));
}
async function toggle(button){
 const slug=button.dataset.fav;
 if(button.disabled||!await needLogin('찜한 메뉴를 내 도감에서 모아 볼 수 있어요.'))return;
 const choice=await stats();
 if(!choice.mine)return toast('잠시 후 다시 시도해 주세요.');
 const on=!choice.mine.want.includes(slug);
 const same=$$('button[data-fav]').filter(b=>b.dataset.fav===slug);
 same.forEach(b=>{b.disabled=true});
 try{
  const r=await api('/api/mark',{method:'POST',body:{slug,kind:'want',on}});
  if(r.error)return toast(r.error);
  track('mark','want:'+slug);
  if(r.reward)showReward(r.reward);
  else toast(on?'찜했어요.':'찜을 취소했어요.');
  document.dispatchEvent(new CustomEvent('coral:refresh',{detail:await stats(true)}));
 }finally{same.forEach(b=>{b.disabled=false});}
}

export function initEdition(){
 if(!$('#header'))return;
 const box=$('#showcase');
 if(box)covers(box);
 $$('.homeTex button').forEach(btn=>btn.onclick=()=>{
   $$('.homeTex button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   $$('[data-texture-row]').forEach(row=>{row.hidden=row.dataset.textureRow!==btn.dataset.tex});
 });
 document.addEventListener('click',e=>{
   const btn=e.target.closest('button[data-fav]');
   if(btn)toggle(btn);
 });
 favorites();
}
