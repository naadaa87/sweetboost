// 회원(로그인·내 것·회원 랭킹·등급 안내)과 커뮤니티 페이지
import { esc, icon, sitePage } from './layout.mjs';
import { SITE } from '../../site.config.mjs';
import { MENU } from '../../content/menu.mjs';
import { LEVELS, RULES, BADGES, BOARDS, MISSIONS } from '../../content/levels.mjs';
import { crumbs, crumbLd, faqLd, faqHtml, compact } from './parts.mjs';

const menuOptions = () => MENU.map((m) => [m.slug, m.ko]);
const authShell = (path, title, app) => ({
  path,
  html: sitePage({ path, title, desc: title, active: 'me', app, noindex: true, body: `<div class="wrap"><div class="sign-shell">
    <div class="sign-art" aria-hidden="true"><img src="/img/coral/cover0.webp" alt=""><strong>Sweetboost!</strong><svg viewBox="0 0 48 48" fill="currentColor"><path d="M24 0C26 19 29 22 48 24C29 26 26 29 24 48C22 29 19 26 0 24C19 22 22 19 24 0Z"/></svg></div>
    <div class="auth-box" id="auth" data-email="${esc(SITE.email)}"><p class="muted">불러오는 중이에요…</p></div></div></div>` }),
});

function levelPage() {
  const items = [['/', '홈'], ['/level', '등급·포인트·뱃지']];
  const groups = [...new Set(BADGES.map((b) => b.group))];
  const order = ['attend', 'streak7', 'ate', 'want', 'play', 'solo', 'best', 'vote', 'mission', 'mission_all', 'post', 'comment', 'liked', 'join'];
  const faq = [
    { q: '포인트로 무엇을 할 수 있나요?', a: '포인트는 등급과 회원 랭킹을 정하는 데만 쓰여요. 돈이나 상품으로 바꿀 수 없고, 다른 사람에게 줄 수도 없어요.' },
    { q: '도장을 많이 찍으면 디저트 순위에도 영향이 있나요?', a: '네. 도장과 찜은 메뉴의 충전 지수에 더해져요. 다만 메뉴마다 한 번씩만 할 수 있어요.' },
    { q: '주간 랭킹은 언제 새로 시작하나요?', a: '매주 월요일 0시(한국 시간)에 새로 시작해요. 전체 랭킹은 가입한 뒤로 모은 포인트로 정해요.' },
    { q: '탈퇴하면 포인트는 어떻게 되나요?', a: '탈퇴하면 포인트, 등급, 뱃지, 도장 기록이 모두 지워지고 되살릴 수 없어요.' },
  ];
  const body = `<div class="wrap mid">${crumbs(items)}
<article class="doc">
  <header class="ghead"><h1>등급·포인트·뱃지</h1><p class="one">먹어 본 만큼 쌓이고, 쌓인 만큼 올라가요. 당충전에서 포인트를 받는 방법과 등급, 뱃지를 한 번에 정리했어요.</p></header>
  <div class="rank-me" id="lv-me" style="margin:14px 0"><span>로그인하면 내 등급이 여기에 나와요.</span><a class="btn sm red" href="/login?next=/level">로그인</a></div>
  <div class="answer"><b>짧게 답하면</b><p>로그인한 채로 출석하고, 먹어 본 디저트에 도장을 찍고, 놀이와 퀴즈를 하고, 커뮤니티에 글을 쓰면 포인트를 받아요. 누적 포인트에 따라 ‘빈 접시’부터 ‘전설의 당충전러’까지 여덟 등급이 있고, 뱃지 ${BADGES.length}개를 모을 수 있어요. 포인트는 돈이나 상품과 관계가 없어요.</p></div>

  <h2 id="points">포인트 받는 법</h2>
  <div class="tbl"><table><thead><tr><th>활동</th><th>포인트</th><th>하루 한도</th><th>조건</th></tr></thead><tbody>
  ${order.map((k) => `<tr><td>${esc(RULES[k].label)}</td><td><b>+${RULES[k].pts}P</b></td><td>${RULES[k].cap ? `${RULES[k].cap}번` : '-'}</td><td>${esc(RULES[k].how)}</td></tr>`).join('')}
  <tr><td>뱃지 받기</td><td><b>+10~200P</b></td><td>-</td><td>뱃지를 처음 받을 때 한 번</td></tr>
  </tbody></table></div>
  <p>하루 한도를 넘겨도 도장과 놀이, 글쓰기는 계속할 수 있어요. 포인트만 더 쌓이지 않아요.</p>

  <h2 id="mission">오늘의 미션</h2>
  <p>매일 미션 세 개가 나와요. 첫 번째는 늘 출석이고, 나머지 둘은 날마다 바뀌어요. 하나를 끝낼 때마다 ${RULES.mission.pts}P, 세 개를 모두 끝내면 ${RULES.mission_all.pts}P를 더 받아요.</p>
  <ul class="tips">${Object.values(MISSIONS).map((m) => `<li>${esc(m.label)}</li>`).join('')}</ul>

  <h2 id="levels">등급 여덟 단계</h2>
  <ol class="lv-list">${LEVELS.map((l) => `<li data-lv="${l.lv}"><span class="lvtag lv${l.lv}">Lv.${l.lv}</span><b>${esc(l.name)}</b><span>${esc(l.desc)}</span><em>${l.min.toLocaleString()}P부터</em></li>`).join('')}</ol>

  <h2 id="badges">뱃지 ${BADGES.length}개</h2>
  ${groups.map((g) => `<h3>${esc(g)}</h3><ul class="badge-list">${BADGES.filter((b) => b.group === g).map((b) => `<li><span class="badge t${b.tier}">${icon(b.icon)}</span><span><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></span><em>+${b.pts}P</em></li>`).join('')}</ul>`).join('')}

  <h2 id="fair">공정하게 겨루기 위한 약속</h2>
  <ul class="tips"><li>퀴즈 기록은 사람이 낼 수 없는 값이면 저장되지 않아요.</li><li>프로그램으로 조작한 기록이나 도배로 받은 포인트는 운영자가 지울 수 있어요.</li><li>순위는 재미로 겨루는 것이고, 순위에 따른 상금·상품은 없어요.</li></ul>
  ${faqHtml(faq)}
</article></div>`;
  return { path: '/level', html: sitePage({ path: '/level', title: '등급·포인트·뱃지 안내', desc: `당충전에서 포인트를 받는 방법, 여덟 단계 등급, 뱃지 ${BADGES.length}개, 오늘의 미션과 회원 랭킹 기준을 정리했어요.`, body, active: '', app: 'level', jsonld: [crumbLd(items), faqLd(faq)] }) };
}

export function memberPages() {
  const H1 = 'font-size:clamp(28px,6vw,40px)';
  const me = { path: '/me', html: sitePage({ path: '/me', title: '내 것', desc: '내 등급, 포인트, 뱃지, 도장', active: 'me', app: 'me', noindex: true, data: { games: MENU.map((m) => ({ s: m.slug, n: m.ko })), items: compact() }, body: `<div class="wrap narrow me-wrap" id="me"><p class="muted" style="padding:40px 0">불러오는 중이에요…</p></div><div class="wrap narrow" id="me-extra" style="display:grid;gap:12px;margin-top:12px"></div>` }) };
  const li = [['/', '홈'], ['/league', '회원 랭킹']];
  const league = { path: '/league', html: sitePage({ path: '/league', title: '회원 랭킹 — 이번 주 포인트 순위와 퀴즈 기록', desc: '당충전 회원들의 이번 주 포인트 순위, 전체 순위, 사진 퀴즈·스피드 퀴즈·짝 맞추기 기록 순위.', active: '', app: 'rank', jsonld: [crumbLd(li)], body: `<div class="wrap narrow">${crumbs(li)}<div class="sec-h" style="margin-top:12px"><div><h1 style="${H1}">회원 랭킹</h1><p>출석하고, 도장을 찍고, 퀴즈를 풀면 포인트가 쌓여요. 순위는 재미로만 겨뤄요. 상금이나 상품은 없어요.</p></div><a class="more" href="/level">포인트 받는 법 ›</a></div><div id="rank"><p class="muted">불러오는 중이에요…</p></div></div>` }) };
  const ci = [['/', '홈'], ['/community', '커뮤니티']];
  const list = {
    path: '/community',
    html: sitePage({
      path: '/community', title: '커뮤니티 — 디저트 후기와 가게 제보', desc: '먹어 본 디저트 후기, 우리 동네 가게 제보, 케이크 주문 팁, 홈베이킹 이야기를 나누는 당충전 커뮤니티.', active: 'community', app: 'community', data: { games: menuOptions() }, jsonld: [crumbLd(ci)],
      body: `<div class="wrap mid">${crumbs(ci)}<div class="sec-h" style="margin-top:12px"><div><h1 style="${H1}">커뮤니티</h1></div></div>
<div id="com"><p class="muted">불러오는 중이에요…</p></div>
<section class="com-rules"><h2>커뮤니티 약속</h2><ul><li><b>먹어 본 대로 쓰기</b><span>직접 사 먹은 경험을 적어 주세요. 대가를 받았다면 밝혀 주세요.</span></li><li><b>서로 존중하기</b><span>욕설, 비방, 차별하는 말은 가려져요.</span></li><li><b>연락처 올리지 않기</b><span>전화번호·이메일·메신저 아이디는 올릴 수 없어요.</span></li><li><b>가게를 깎아내리지 않기</b><span>확인되지 않은 사실이나 근거 없는 비방은 지워질 수 있어요.</span></li></ul><p class="hint">게시판은 ${BOARDS.map((b) => b.name).join(', ')}로 나뉘어 있어요. 글을 쓰면 포인트를 받아요. <a href="/level#points">포인트 안내 ›</a></p></section></div>`,
    }),
  };
  const write = { path: '/community/write', html: sitePage({ path: '/community/write', title: '글쓰기', desc: '커뮤니티 글쓰기', active: 'community', app: 'com-write', noindex: true, data: { games: menuOptions() }, body: `<div class="wrap narrow"><div class="write-box" id="com-write"><p class="muted">불러오는 중이에요…</p></div></div>` }) };
  const post = { path: '/community/post', html: sitePage({ path: '/community/post', title: '커뮤니티', desc: '당충전 커뮤니티 글', active: 'community', app: 'com-post', noindex: true, data: { games: menuOptions() }, body: `<div class="wrap narrow"><div id="com-post" class="post-wrap"><p class="muted" style="padding:40px 0">불러오는 중이에요…</p></div></div>` }) };
  return [authShell('/login', '로그인', 'login'), authShell('/join', '회원가입', 'join'), authShell('/reset', '비밀번호 다시 정하기', 'reset'), me, league, levelPage(), list, write, post];
}
export const memberIndexable = () => ['/league', '/level', '/community'];
