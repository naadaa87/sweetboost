// 당충전 회원 제도 — 포인트 규칙, 등급, 뱃지, 오늘의 미션, 게시판 목록.
// 서버(점수 계산)와 화면(안내 페이지)이 같은 파일을 봅니다. 숫자를 고치면 양쪽에 함께 반영돼요.

// 등급: 누적 포인트로만 오릅니다. 포인트는 쓰거나 바꿀 수 없고, 돈·상품과 무관합니다.
export const LEVELS = [
  { lv: 1, name: '빈 접시', min: 0, desc: '이제 막 자리에 앉았어요' },
  { lv: 2, name: '한입', min: 100, desc: '맛을 보기 시작했어요' },
  { lv: 3, name: '한 조각', min: 300, desc: '좋아하는 디저트가 생겼어요' },
  { lv: 4, name: '한 접시', min: 800, desc: '주말마다 디저트를 찾아다녀요' },
  { lv: 5, name: '한 판', min: 1800, desc: '홀케이크도 혼자 고를 줄 알아요' },
  { lv: 6, name: '2단 케이크', min: 3500, desc: '친구들이 디저트를 물어봐요' },
  { lv: 7, name: '디저트 뷔페', min: 6500, desc: '유행이 오기 전에 먼저 먹어 봐요' },
  { lv: 8, name: '전설의 당충전러', min: 12000, desc: '이름만 들어도 단맛이 도는 사람' },
];

export function levelOf(points) {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (points >= l.min) cur = l;
  const next = LEVELS.find((l) => l.lv === cur.lv + 1) || null;
  return { lv: cur.lv, name: cur.name, min: cur.min, next: next ? { lv: next.lv, name: next.name, min: next.min } : null };
}

// 포인트 규칙. cap = 하루에 포인트를 받는 횟수 한도(0이면 한도 없음).
export const RULES = {
  join: { pts: 50, cap: 0, label: '가입 축하', how: '처음 가입했을 때 한 번' },
  attend: { pts: 10, cap: 1, label: '출석', how: '하루 한 번, 로그인한 채로 들어오면 자동으로' },
  streak7: { pts: 30, cap: 0, label: '7일 연속 출석', how: '연속 출석이 7일, 14일, 21일…이 될 때마다' },
  ate: { pts: 3, cap: 10, label: '먹어봤어요 도장', how: '도감에서 먹어 본 디저트에 도장을 찍을 때. 같은 메뉴는 한 번만' },
  want: { pts: 1, cap: 10, label: '먹고 싶어요', how: '먹고 싶은 디저트를 찜할 때. 같은 메뉴는 한 번만' },
  play: { pts: 5, cap: 6, label: '놀이 참여', how: '디저트 월드컵·취향 테스트·오늘의 한입 같은 놀이를 할 때. 같은 놀이는 하루 한 번만 계산' },
  solo: { pts: 3, cap: 10, label: '퀴즈 기록', how: '사진 퀴즈·스피드 퀴즈·짝 맞추기를 끝까지 해서 기록을 남길 때' },
  best: { pts: 10, cap: 3, label: '내 최고 기록 경신', how: '퀴즈에서 내 기록을 새로 세울 때' },
  vote: { pts: 3, cap: 1, label: '오늘의 밸런스', how: '오늘의 밸런스 질문에 답할 때' },
  post: { pts: 10, cap: 2, label: '글 쓰기', how: '커뮤니티에 글을 쓸 때' },
  comment: { pts: 3, cap: 5, label: '댓글 쓰기', how: '댓글을 달 때' },
  liked: { pts: 2, cap: 10, label: '좋아요 받기', how: '내 글에 좋아요가 달릴 때' },
  mission: { pts: 10, cap: 3, label: '오늘의 미션', how: '미션 하나를 끝낼 때마다' },
  mission_all: { pts: 15, cap: 1, label: '미션 올클리어', how: '오늘의 미션 세 개를 모두 끝냈을 때' },
};

// 오늘의 미션: 첫 칸은 늘 출석, 나머지 두 칸은 날짜에 따라 바뀝니다.
export const MISSIONS = {
  attend: { label: '출석하기', kind: 'attend', need: 1 },
  ate1: { label: '먹어 본 디저트에 도장 1개 찍기', kind: 'ate', need: 1, href: '/menu' },
  want2: { label: '먹고 싶은 디저트 2개 찜하기', kind: 'want', need: 2, href: '/menu' },
  play2: { label: '서로 다른 놀이 2가지 해 보기', kind: 'play', need: 2, href: '/play' },
  solo1: { label: '퀴즈 기록 1번 남기기', kind: 'solo', need: 1, href: '/play/quiz' },
  vote: { label: '오늘의 밸런스 고르기', kind: 'vote', need: 1, href: '/#today' },
  comment1: { label: '댓글 1개 남기기', kind: 'comment', need: 1, href: '/community' },
  like1: { label: '마음에 드는 글에 좋아요 누르기', kind: 'like', need: 1, href: '/community' },
};
const ROTATE = ['ate1', 'play2', 'vote', 'comment1', 'want2', 'solo1', 'like1', 'play2'];
export function missionsOf(day) {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000);
  const a = ROTATE[n % ROTATE.length];
  let b = ROTATE[(n * 3 + 2) % ROTATE.length];
  if (b === a || MISSIONS[b].kind === MISSIONS[a].kind) b = ROTATE[(ROTATE.indexOf(a) + 3) % ROTATE.length];
  if (b === a) b = 'vote';
  return ['attend', a, b];
}

// 뱃지. tier: 1 동 · 2 은 · 3 금. icon 은 사이트 아이콘 이름.
export const BADGES = [
  { id: 'hello', name: '첫 한입', desc: '당충전에 가입했어요', pts: 20, tier: 1, icon: 'cake', group: '시작' },
  { id: 'profile', name: '자기소개', desc: '한 줄 소개를 적었어요', pts: 10, tier: 1, icon: 'user', group: '시작' },
  { id: 'streak3', name: '사흘 개근', desc: '3일 연속 출석', pts: 20, tier: 1, icon: 'flame', group: '출석' },
  { id: 'streak7', name: '일주일 개근', desc: '7일 연속 출석', pts: 50, tier: 2, icon: 'flame', group: '출석' },
  { id: 'streak30', name: '한 달 개근', desc: '30일 연속 출석', pts: 200, tier: 3, icon: 'flame', group: '출석' },
  { id: 'ate5', name: '맛보기', desc: '도감에 도장 5개를 찍었어요', pts: 20, tier: 1, icon: 'stamp', group: '도감' },
  { id: 'ate20', name: '디저트 탐험가', desc: '도감에 도장 20개를 찍었어요', pts: 60, tier: 2, icon: 'stamp', group: '도감' },
  { id: 'ate50', name: '걸어 다니는 도감', desc: '도감에 도장 50개를 찍었어요', pts: 200, tier: 3, icon: 'stamp', group: '도감' },
  { id: 'world6', name: '세계 일주', desc: '여섯 권역(한국·아시아·유럽·아메리카·중동아프리카·오세아니아)의 디저트를 모두 먹어 봤어요', pts: 80, tier: 2, icon: 'globe', group: '도감' },
  { id: 'drink10', name: '한잔의 달인', desc: '음료 10가지에 도장을 찍었어요', pts: 50, tier: 2, icon: 'cup', group: '도감' },
  { id: 'trend8', name: '유행 사냥꾼', desc: '유행 연대기의 디저트 8가지를 먹어 봤어요', pts: 60, tier: 2, icon: 'bolt', group: '도감' },
  { id: 'cut10', name: '단면 수집가', desc: '단면 노트의 디저트 10가지를 먹어 봤어요', pts: 50, tier: 2, icon: 'grid', group: '도감' },
  { id: 'want10', name: '위시리스트', desc: '먹고 싶은 디저트 10가지를 찜했어요', pts: 20, tier: 1, icon: 'heart', group: '도감' },
  { id: 'play4', name: '놀 줄 아는 사람', desc: '놀이 4가지를 해 봤어요', pts: 30, tier: 1, icon: 'dice', group: '놀이' },
  { id: 'cup1', name: '월드컵 개최국', desc: '디저트 월드컵에서 우승 메뉴를 뽑았어요', pts: 20, tier: 1, icon: 'crown', group: '놀이' },
  { id: 'night', name: '야식파', desc: '자정부터 새벽 4시 사이에 놀이를 했어요', pts: 20, tier: 1, icon: 'moon', group: '놀이' },
  { id: 'solo1', name: '첫 기록', desc: '퀴즈에 첫 기록을 남겼어요', pts: 10, tier: 1, icon: 'timer', group: '기록' },
  { id: 'quiz900', name: '단면 박사', desc: '사진 퀴즈에서 900점 이상', pts: 60, tier: 2, icon: 'star', group: '기록' },
  { id: 'memory40', name: '눈썰미', desc: '짝 맞추기를 40초 안에 끝냈어요', pts: 60, tier: 2, icon: 'cards', group: '기록' },
  { id: 'top10', name: '순위권', desc: '퀴즈 랭킹 10위 안에 들었어요(참가자 20명 이상)', pts: 100, tier: 3, icon: 'score', group: '기록' },
  { id: 'post1', name: '첫 글', desc: '커뮤니티에 첫 글을 썼어요', pts: 20, tier: 1, icon: 'pen', group: '커뮤니티' },
  { id: 'post10', name: '이야기꾼', desc: '글 10개를 썼어요', pts: 60, tier: 2, icon: 'pen', group: '커뮤니티' },
  { id: 'cmt10', name: '맞장구', desc: '댓글 10개를 달았어요', pts: 30, tier: 1, icon: 'chat', group: '커뮤니티' },
  { id: 'cmt50', name: '리액션 장인', desc: '댓글 50개를 달았어요', pts: 100, tier: 2, icon: 'chat', group: '커뮤니티' },
  { id: 'liked10', name: '공감 받는 사람', desc: '좋아요를 10번 받았어요', pts: 50, tier: 2, icon: 'heart', group: '커뮤니티' },
  { id: 'liked50', name: '인기 글쟁이', desc: '좋아요를 50번 받았어요', pts: 150, tier: 3, icon: 'heart', group: '커뮤니티' },
  { id: 'vote7', name: '오늘의 선택', desc: '오늘의 밸런스에 7번 답했어요', pts: 30, tier: 1, icon: 'sliders', group: '활동' },
  { id: 'mission10', name: '미션 클리어', desc: '오늘의 미션을 10번 올클리어했어요', pts: 80, tier: 2, icon: 'star', group: '활동' },
];
export const badgeById = Object.fromEntries(BADGES.map((b) => [b.id, b]));

// 게시판
export const BOARDS = [
  { id: 'notice', name: '공지', desc: '당충전 소식과 업데이트', admin: true },
  { id: 'free', name: '자유 수다', desc: '오늘 먹은 것, 먹고 싶은 것, 아무 이야기나' },
  { id: 'review', name: '먹어봤어요', desc: '직접 사 먹어 본 디저트 후기. 가게와 메뉴 이름을 함께 적어 주세요' },
  { id: 'shop', name: '가게 제보·추천', desc: '우리 동네 디저트 가게, 새로 생긴 곳, 유행 메뉴 파는 곳' },
  { id: 'cake', name: '케이크 이야기', desc: '기념일 케이크 고르기, 레터링 문구, 주문·예약 팁' },
  { id: 'bake', name: '홈베이킹·레시피', desc: '집에서 만든 디저트와 실패담, 레시피 질문' },
  { id: 'ask', name: '질문·건의', desc: '궁금한 것, 당충전에 바라는 점' },
];
export const boardById = Object.fromEntries(BOARDS.map((b) => [b.id, b]));

// 기록이 남는 놀이. better: low = 낮을수록 좋음, high = 높을수록 좋음.
export const SOLO = [
  { id: 'quiz', name: '사진 퀴즈', unit: '점', better: 'high', min: 0, max: 1500, fmt: 'pt' },
  { id: 'speed', name: '60초 스피드 퀴즈', unit: '개', better: 'high', min: 0, max: 80, fmt: 'count' },
  { id: 'memory', name: '디저트 짝 맞추기', unit: '초', better: 'low', min: 5000, max: 600000, fmt: 'sec1' },
];
export const soloById = Object.fromEntries(SOLO.map((s) => [s.id, s]));
export function fmtScore(id, v) {
  const s = soloById[id];
  if (!s || v == null) return '-';
  switch (s.fmt) {
    case 'sec1': return `${(v / 1000).toFixed(1)}초`;
    case 'pt': return `${v}점`;
    default: return `${v}개`;
  }
}

// 포인트를 주는 놀이(기록 놀이 포함). k: play = 놀이, tool = 도구
export const PLAYS = {
  worldcup: { name: '디저트 월드컵', k: 'play' },
  type: { name: '당충전 유형 테스트', k: 'play' },
  today: { name: '오늘의 한입 뽑기', k: 'play' },
  balance: { name: '디저트 밸런스 게임', k: 'play' },
  'cake-size': { name: '케이크 호수 계산기', k: 'tool' },
  lettering: { name: '레터링 문구 추천', k: 'tool' },
  quiz: { name: '사진 퀴즈', k: 'play' },
  speed: { name: '60초 스피드 퀴즈', k: 'play' },
  memory: { name: '디저트 짝 맞추기', k: 'play' },
};

// 프로필 색(아바타)
export const AV_COLORS = ['#d7263d', '#23262b', '#f2a102', '#2d6cdf', '#1e7a45', '#8a5cf6', '#e0457b', '#0ea5b7', '#6b7079', '#b45309', '#0f766e', '#7c3aed'];
