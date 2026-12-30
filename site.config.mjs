// 당충전 사이트 설정 — GitHub 화면에서 이 파일만 고쳐도 사이트 전체에 반영됩니다(고친 뒤 자동으로 다시 빌드돼요).
export const SITE = {
  name: '당충전',
  nameEn: 'SWEETBOOST',
  tagline: '오늘 먹을 달콤한 것, 근거 있게 고르는 곳',
  description:
    '당충전은 케이크·디저트·달콤한 음료를 메뉴 단위로 정리한 순위·큐레이션 플랫폼이에요. 지금 뜨는 디저트, 단면 노트, 식감 탐색, 유행 연대기, 세계 디저트와 이색 음료 117가지를 사진과 함께 보고, 먹어 본 메뉴에 도장을 찍고 순위에 참여할 수 있어요.',
  // 정식 도메인. 대표 주소(canonical)·사이트맵·공유 주소가 모두 이 값을 쓰고, 다른 주소로 들어오면 여기로 옮겨 줍니다.
  url: 'https://sweetboost.life',
  // 정식 도메인으로 옮겨 줄 예전 주소
  oldHosts: ['www.sweetboost.life', 'sweetboost.naadaa87.workers.dev'],
  email: 'spaceblank0100@gmail.com',
  // 운영자 정보(푸터·약관·개인정보 처리방침에 표시)
  operator: {
    company: '주식회사 블랭크',
    ceo: '최시준',
    bizNo: '161-86-03494',
    address: '서울특별시 강남구 영동대로 602, 6층 제트71(삼성동)',
  },
  // 검색 엔진 소유 확인 값. 보통은 관리 화면 → 검색 노출에 붙여 넣으면 되고, 여기에 적어 두면 그 값이 먼저 쓰입니다.
  // google·naver·bing 은 태그의 content 값, daum 은 robots.txt 에 넣으라고 받은 '#DaumWebMasterTool:…' 한 줄
  verify: { google: 'cmet2JBXhBRMLhVZuoZsMgR4hzYbei-ZKuOokAj2pwA', naver: '', bing: 'BB1935EA7E3DF89AE563A8741F8649C0', daum: '' },
  // IndexNow(네이버·빙 새 주소 알림) 확인 키 — 공개돼도 되는 값
  indexNowKey: '5372f94aac5e08cad47cca857e5f45ab',
  // 정책 시행일
  policyDate: '2026년 12월 8일',
  // 색
  color: { point: '#D7263D', charge: '#1E7A45', paper: '#FBF8F3' },
};
