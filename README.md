# 당충전 SWEETBOOST

케이크·디저트·달콤한 음료를 가게가 아니라 메뉴 단위로 정리한 순위·큐레이션 플랫폼입니다. 도감 117가지를 사진과 함께 보고, 먹어 본 메뉴에 도장을 찍으면 순위(충전 지수)에 반영됩니다. 회원 등급·포인트·뱃지, 놀이 9가지, 커뮤니티, 신청·제보, 관리자 KPI, 외국어 6개 언어 페이지가 들어 있습니다.

Cloudflare Workers 하나로 돌아갑니다. 화면 파일은 `public`, 서버 코드는 `src`, 회원·게시판·통계는 D1에 들어갑니다.

- 디자인: 흰색 바탕, 살구색(#FFB054)에서 코랄(#FF7050)과 코랄핑크(#FA485C)로 이어지는 그라데이션, Pretendard와 Oleo Script
- 사진: `public/img/m`(큰 사진), `public/img/s`(카드용). 번호는 구글 드라이브 편집 폴더의 사진 번호와 같습니다. 모두 당충전이 AI로 재현한 편집 이미지입니다.

---

## 들어 있는 것

| 주소 | 내용 |
|---|---|
| `/` | 표지, 지금 뜨는 한입, 실시간 순위, 제철 기상대, 코너, 오늘의 밸런스, 유행 연대기, 놀이터, 가게, 커뮤니티 새 글 |
| `/all` `/magazine` `/collection/{berry,latte,choco}` `/saved` | 전체 메뉴, 매거진, 제철·음료·초콜릿 특집, 회원의 찜 목록 |
| `/menu`, `/menu/{slug}` | 도감(분류·식감·나라·당도·내 도장 필터)과 메뉴 상세(한 줄 답, 식감·당도, 이야기, 참고 자료, 도장·찜, FAQ) |
| `/rank` | 디저트 순위. 충전 지수 = 먹어봤어요×2 + 먹고 싶어요×1 + 월드컵 우승×3 (기준 공개) |
| `/now` `/cut` `/texture` `/pick` `/trend` `/sns` `/world` `/drink` | 코너 8개 |
| `/season` | 제철 디저트 달력 |
| `/shop`, `/shop/{slug}` | 이름난 가게 40곳(순위가 아닌 소개) |
| `/play`, `/play/...` | 디저트 월드컵, 유형 테스트, 오늘의 한입 뽑기, 밸런스 게임, 사진 퀴즈, 60초 스피드 퀴즈, 짝 맞추기, 케이크 호수 계산기, 레터링 문구 |
| `/guide`, `/guide/{slug}` | 읽을거리 21편(비교·종류 글에는 표가 들어감) |
| `/glossary` | 디저트 용어 사전 53가지 |
| `/login` `/join` `/reset` `/me` | 로그인(이메일·카카오·구글), 가입, 비밀번호 다시 정하기, 내 것(등급·뱃지·내 도감) |
| `/league`, `/level` | 회원 랭킹(이번 주·전체·퀴즈 기록), 등급·포인트·뱃지 안내 |
| `/community` | 게시판 7개, 글·댓글·좋아요·신고·검색 |
| `/request` | 케이크 찾아 드려요, 단체 디저트 상담, 가게 제보, 사장님 정보 수정, 제휴 문의 + 접수 확인 |
| `/search` | 디저트·가게·글 검색(초성 검색), 검색어는 KPI에 기록 |
| `/en/` `/zh/` `/ja/` `/th/` `/vi/` `/ru/` | 외국어 홈, 전체 목록, 한국 디저트 가이드, 소개, 메뉴 상세(영어 117개, 그 밖의 언어는 한국 메뉴 31개) |
| `/admin` | 관리 화면 |
| `/sitemap.xml` `/robots.txt` `/llms.txt` `/llms-full.txt` `/feed.xml` | 검색·AI 검색용 파일 |

### 회원 제도 (`content/levels.mjs`)

- 포인트: 출석 10, 도장 3, 찜 1, 놀이 5, 퀴즈 기록 3, 최고 기록 10, 오늘의 밸런스 3, 글 10, 댓글 3, 좋아요 받기 2, 미션 10(올클리어 +15). 하루 한도가 있습니다.
- 등급 8단계: 빈 접시 → 한입 → 한 조각 → 한 접시 → 한 판 → 2단 케이크 → 디저트 뷔페 → 전설의 당충전러
- 뱃지 28개, 오늘의 미션 3개(매일 바뀜), 주간·전체 랭킹
- 포인트는 등급과 랭킹에만 쓰이고 돈·상품과 무관합니다.

### 관리 화면 (`/admin`)

KPI(방문자·신규·세션·페이지뷰·이탈·가입 전환, 도장·찜·놀이·월드컵·검색·신청, 앞 기간 비교, 날짜·시간대·요일 그래프, 유입 경로·기기·언어·나라, 많이 본 메뉴, 검색어, 단계별 전환, CSV 내려받기) · 신청·제보 관리 · 메뉴 통계(충전 지수) · 회원 요약·회원 관리 · 게시판·신고 · 퀴즈 기록 · 의견 · 검색 노출(소유 확인 값, 바뀐 주소 알림) · 설정 · 관리 기록

---

## 배포하기 (브라우저만으로)

### 1. Cloudflare에 연결하기

1. Cloudflare 대시보드 → **Workers & Pages** → **Create** → **Import a repository**
2. 저장소 `sweetboost`를 고르고 아래처럼 넣습니다.
   - Project name: **`sweetboost`** (wrangler.toml의 `name`과 같아야 해요)
   - Build command: **`npm run build`**
   - Deploy command: `npx wrangler deploy` (기본값)
3. **Deploy**를 누르면 `https://sweetboost.{계정}.workers.dev` 주소가 생깁니다.

정식 도메인 `sweetboost.life`와 `www`는 `wrangler.toml`의 `routes`로 연결됩니다. 배포할 때 DNS 레코드와 인증서가 함께 만들어지고, `www`와 예전 workers.dev 주소로 들어오면 서버가 `https://sweetboost.life`로 옮겨 줍니다(301).

D1 데이터베이스 `sweetboost`는 첫 배포 때 자동으로 만들어지고, 표는 첫 요청 때 서버가 만듭니다.

> "database_id" 오류가 나면: **Storage & Databases → D1 → Create**에서 `sweetboost`를 만들고, Database ID를 `wrangler.toml`의 `database_name = "sweetboost"` 아래에 `database_id = "복사한 값"`으로 넣어 커밋하세요.

### 2. 비밀 값 넣기

Workers & Pages → `sweetboost` → **Settings** → **Variables and Secrets** → **Add** → Type은 **Secret**.

| 이름 | 꼭 필요? | 내용 |
|---|---|---|
| `ADMIN_KEY` | 필수 | 관리 화면 비밀번호. 길고 어렵게 |
| `KAKAO_REST_KEY` | 카카오 로그인을 쓸 때 | 카카오 디벨로퍼스의 REST API 키 |
| `KAKAO_CLIENT_SECRET` | 카카오 콘솔에서 클라이언트 시크릿이 켜져 있으면 | |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | 구글 로그인을 쓸 때 | Google Cloud의 OAuth 클라이언트(웹 애플리케이션) |
| `RESEND_API_KEY`, `MAIL_FROM` | 선택 | 비밀번호 재설정·새 신청 알림 메일 |

비밀 값은 저장소에 넣지 마세요. 값을 넣지 않은 로그인 방법은 버튼이 보이지 않습니다.

로그인 콜백 주소(개발자 콘솔에 등록):

- 카카오: `https://{사이트 주소}/auth/kakao/callback`
- 구글: `https://{사이트 주소}/auth/google/callback`

### 3. 검색 등록

관리 화면 → **검색 노출**에서 끝낼 수 있습니다. 코드를 고칠 필요가 없습니다.

| 검색엔진 | 소유 확인 방법 | 제출할 것 |
|---|---|---|
| 구글 | 서치 콘솔에서 **도메인** `sweetboost.life`로 등록 → Cloudflare 로그인으로 확인 | `/sitemap.xml` |
| 빙 | 웹마스터 도구에서 **Google Search Console에서 가져오기** | 자동으로 넘어옴 |
| 네이버 | HTML 태그를 관리 화면에 붙여 넣기 | `/sitemap.xml`, `/feed.xml` |
| 다음 | 받은 `#DaumWebMasterTool:…` 한 줄을 관리 화면에 붙여 넣기(robots.txt에 자동으로 들어감) | `/sitemap.xml` |

내용이 바뀐 주소는 배포한 뒤와 매일 새벽 4시에 네이버와 빙(IndexNow)에 자동으로 알립니다. 보낸 기록은 같은 화면에 남습니다.

### 4. 고친 날짜(lastmod)

사이트맵과 화면의 고친 날짜는 본문이 정말로 바뀐 페이지만 새 날짜가 됩니다. 기록은 `content/lastmod.json`과 운영 중인 `/lastmod.json`에 있고 빌드가 알아서 관리하니 손대지 않아도 됩니다.

---

## 내용 고치기

| 고칠 것 | 파일 |
|---|---|
| 메뉴(이름·설명·식감·당도·유행 시기) | `content/menu.mjs` |
| 참고 자료 링크 | `content/sources.mjs` |
| 가게 목록 | `content/shops.mjs` |
| 읽을거리 | `content/guides.mjs`, 비교·종류 글은 `content/guides-more.mjs` |
| 메뉴의 만드는 법·먹는 법·차이·보관법 | `content/menu-more.mjs` (메뉴를 새로 더하면 여기도 한 줄 추가) |
| 디저트 용어 사전 | `content/glossary.mjs` |
| 포인트·등급·뱃지·게시판 | `content/levels.mjs` |
| 밸런스 질문·유형 테스트·케이크 호수·레터링 문구 | `content/play.mjs` |
| 외국어 문구·메뉴 이름 | `content/i18n.mjs`, `content/i18n-menu.mjs` |
| 운영자 정보·사이트 주소·검색 소유 확인 | `site.config.mjs` |

GitHub 화면에서 파일을 고쳐 커밋하면 Cloudflare가 다시 빌드해 반영합니다. 새 메뉴 사진은 `public/img/m/{번호}.webp`(긴 변 1280px)와 `public/img/s/{번호}.webp`(560px)로 올립니다.

## 내 컴퓨터에서 돌려 보기(선택)

```
npm install
npm run build
npm run dev      # http://127.0.0.1:8787  (.dev.vars 파일에 ADMIN_KEY="아무 값")
npm test
```
