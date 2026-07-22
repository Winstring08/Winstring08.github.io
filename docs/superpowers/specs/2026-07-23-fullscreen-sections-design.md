# 전체 화면 섹션 개편 설계

작성일: 2026-07-23
브랜치: `feat/portfolio-site`

## 배경

현재 사이트는 섹션마다 높이가 제각각이라, 스크롤을 멈춘 위치에서 한 섹션의 일부와 다음 섹션의 일부가 동시에 잘려 보인다. 검토자 입장에서 어수선하고, 각 섹션이 하나의 완결된 단위로 읽히지 않는다.

여기에 더해 콘텐츠 쪽 문제가 겹쳐 있다. Contact가 About과 분리되어 있어 인적사항이 페이지 끝까지 가야 나오고, Skills 칩이 섹션 배경과 같은 색이라 눈에 들어오지 않으며, Career는 항목이 하나뿐인데 타임라인 장식만 남아 있고 내용도 얇다.

## 목표

1. 모든 섹션이 최소 화면 높이만큼을 차지해, 스크롤 정지 위치와 무관하게 한 섹션이 온전히 보인다.
2. 늘어난 높이가 빈 여백으로 남지 않도록 각 섹션의 타이포와 레이아웃을 다시 짠다.
3. 이력서 원문의 내용을 살려 Career와 Hero의 정보량을 채운다.

## 비목표

- 다크 모드, 다국어, PDF 다운로드 등 새 기능 추가
- 프로젝트 데이터 내용 변경 (Compass / Fruit Fruit는 현행 유지)
- 배포 파이프라인 변경

---

## 1. 페이지 구조

```
Navbar (고정 64px)
  Hero      #top       요약 한 문장 + 핵심 이력 3문장 + CTA      surface
  About     #about     사진·인적사항 | 소개글                    surface
  Skills    #skills    기술 스택 4그룹                          neutral
  Career    #career    이노티움 경력 상세 + 학력                  surface
  Projects  #projects  Compass / Fruit Fruit 상세               neutral
Footer
```

기존 6개 앵커 섹션(about/skills/career/projects/education/contact)에서 4개로 줄어든다.

- **Contact → About 흡수.** `Contact.jsx`, `Contact.module.css`, `Contact.test.jsx` 삭제. `#contact` 앵커 제거.
- **Education → Career 안으로 이동.** `Education.jsx`는 파일로 유지하되 `Career` 섹션 본문 하단에서 렌더한다. 컴포넌트 자체는 "학력 목록을 그린다"는 단일 목적을 그대로 갖고, 조립 위치만 바뀐다.
- `sections.js`가 네비바·앵커·렌더 목록의 단일 출처이므로 모든 변경은 이 배열에서 출발한다.

배경 교차(surface/neutral)는 앵커 섹션 4개 사이에서 성립한다: About(surface) → Skills(neutral) → Career(surface) → Projects(neutral). Hero는 앵커 섹션이 아니고 이름·요약이 지배하는 첫 화면이라 교차 대상에서 제외하고 `surface`를 쓴다 — 현재 동작과 같다.

`ProjectDetail` 카드는 `neutral` 섹션 위의 `surface` 카드라는 관계가 유지된다. `CareerDetail`은 `surface` 섹션 위에 놓이므로 카드 배경을 `neutral`로 반전해 같은 한 단계 대비를 만든다.

## 2. 높이 정책

`ui/Section.jsx`의 CSS 모듈을 수정한다.

```css
.section {
  min-height: var(--space-screen);   /* 100svh */
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-block: var(--space-section);
  box-sizing: border-box;
}
```

- `min-height`이므로 내용이 화면보다 길면(Projects) 자연스럽게 넘어간다. 섹션 내부 스크롤은 만들지 않는다.
- 단위는 `vh`가 아니라 `svh`를 쓴다. 모바일에서 `100vh`는 주소창이 접힌 상태 기준이라 실제 보이는 영역보다 크게 잡히고, 스크롤 중 주소창이 접히고 펴질 때 섹션 높이가 튄다.
- Hero는 `Section` 래퍼를 쓰지 않으므로 `Hero.module.css`에 같은 정책을 직접 적용한다.
- **낮은 화면 예외**: `@media (height < 700px)`에서 `min-height: auto`, `padding-block: var(--space-xl)`로 푼다. 가로 모드 모바일이나 작은 노트북에서 100svh를 강제하면 글자가 뭉치고 잘린다.
- `prefers-reduced-motion` 및 기존 IntersectionObserver 진입 애니메이션은 그대로 유지한다.

## 3. 디자인 토큰 변경 (`DESIGN.md`)

컴포넌트에 임의 값을 넣지 않기 위해 토큰을 먼저 고친다.

| 항목 | 현재 | 변경 후 | 이유 |
|---|---|---|---|
| `colors.border-strong` | (없음) | `#D1D5DB` 추가 | 칩 테두리 강화용. `border`(#E5E7EB)는 너무 옅어 칩 경계가 보이지 않음 |
| `spacing.screen` | (없음) | `100svh` 추가 | 높이 정책을 컴포넌트에 하드코딩하지 않기 위해 |
| `components.chip.rounded` | `full` (9999px) | `sm` (6px) | 캡슐 형태 제거 |
| `components.chip.backgroundColor` | `neutral` | `surface` | Skills 섹션(neutral 배경)에서 칩이 배경에 묻힘 |
| `components.chip.textColor` | `text-muted` | `primary` | 12px 소형 텍스트 대비 강화 (4.83:1 → 16.1:1) |
| `components.chip.border` | `1px solid {colors.border}` | `1px solid {colors.border-strong}` | 위와 동일 |
| `components.navbar.brandSize` | (없음) | `20px` 추가 | 이름 버튼 확대 |
| `components.navbar.linkSize` | (없음) | `16px` 추가 | 이름과의 균형 |

`rounded.sm`(6px)은 이미 정의된 토큰이라 새 값 추가가 아니다. "각진 모서리와 둥근 모서리를 섞지 않는다"는 규칙과 충돌하지 않는다 — 6px도 둥근 계열이고, 카드 10px와는 위계 차이만 갖는다.

`DESIGN.md` 본문의 Components 절(Chip, Navbar 설명)과 Layout 절(섹션 높이 정책)도 같이 갱신한다.

## 4. Hero

```
                  풀스택 개발자                    label-mono, tertiary
                  권승현                          display

   서버 API부터 웹 화면, 인프라 운영까지 직접
   다루며, 문제의 원인을 구조적으로 분석해 개선합니다.   body-lg

   ─────────────    ─────────────    ─────────────
   보안 플랫폼 기업     인증·보안 SaaS      Refresh Token 재사용
   이노티움에서 1년     Compass를 2인      탐지와 복합 인덱스로
   7개월간 서버 API와   팀에서 서버·웹·     보안과 성능을
   관리자 웹을 개발      인프라를 전담해     구조적으로 개선
   했습니다.           운영 중입니다.      했습니다.
   ─────────────    ─────────────    ─────────────

        [ 연락하기 ]  [ GitHub ]
```

**요약 문장 확정본**

> 서버 API부터 웹 화면, 인프라 운영까지 직접 다루며, 문제의 원인을 구조적으로 분석해 개선합니다.

`풀스택 개발자`라는 타이틀이 문장 안에서 증명되도록 서버·웹·인프라를 모두 명시한다. 특정 종류의 웹(관리자 웹 등)으로 한정하지 않는다.

**핵심 이력 3문장 확정본**

1. 보안 플랫폼 기업 이노티움에서 1년 7개월간 서버 API와 관리자 웹을 개발했습니다.
2. 인증·보안 SaaS Compass를 2인 팀에서 서버·웹·인프라를 전담해 운영 중입니다.
3. Refresh Token 재사용 탐지와 복합 인덱스로 보안과 성능을 구조적으로 개선했습니다.

**레이아웃 규칙**

- 3문장은 3열 그리드(`repeat(3, 1fr)`, `gap: var(--space-lg)`)로 펼친다. 세로로 쌓으면 화면 중앙에 좁은 기둥만 남아 오히려 비어 보인다.
- 각 칸은 위아래 `1px solid var(--color-border)` 구분선만 갖는다. `경력·프로젝트·성과` 같은 이름표는 붙이지 않는다 — 세 문장은 분류 체계를 읽히지 않고 그냥 읽히면 된다.
- 모바일(`width <= 640px`)에서 1열로 붕괴하고, 이때 칸 사이 구분선은 아래쪽만 남긴다.
- CTA `연락하기`는 `#about`을 가리킨다 (`#contact` 소멸).

## 5. About

좌 고정 `280px` / 우 가변 2단 그리드, `gap: var(--space-xl)`.

**좌 컬럼**
- 증명사진: 3:4 비율, `rounded.md`, `1px solid var(--color-border)`
- 이름: `headline-sm`
- 인적사항 3줄: `label-mono` 라벨(EMAIL / PHONE / LOCATION) + `body-sm` 값
- GitHub 보조 버튼(ghost)

**우 컬럼**
- 1문단(`body-lg`): 정체성 — 문제를 구조적으로 분석하고 개선하는 개발자
- 2문단(`body-md`): 이력서 지원 동기 기반. 이노티움 경력과 현재 Compass 운영을 잇는 서술
- 관심 영역 칩 3개(`인증·보안`, `서버 성능 개선`, `DevOps·인프라`)

**사진 처리**
- 원본: `C:\Users\r46t8\OneDrive\바탕 화면\집\짤\재료\KakaoTalk_20250630_011716595.jpg`
- 배치: `public/profile.jpg`로 복사
- `<img>`에 `width`/`height` 속성을 명시해 레이아웃 시프트를 막고, `alt="권승현 프로필 사진"`을 단다
- `loading="eager"` — 첫 화면 근처라 지연 로딩하지 않는다

**모바일**: 1열로 붕괴. 사진이 위, 소개글이 아래. 사진 최대 폭 `200px`로 제한해 화면을 잡아먹지 않게 한다.

## 6. Skills

**그리드**: `repeat(auto-fit, minmax(220px, 1fr))` → `repeat(2, 1fr)`.

데스크톱에서 4열로 납작하게 퍼지던 것을 2×2로 바꾸면 세로 높이가 두 배가 되어 화면을 채우고, 각 그룹이 덩어리로 읽힌다. 태블릿·모바일(`width <= 640px`)에서는 1열.

**그룹 제목**: 작은 회색 라벨 → `headline-sm`(25px), `primary` 색.

**칩** (3절 토큰 변경의 결과):
- 모양: 6px 라운드 사각형 (캡슐 아님)
- 배경 `surface`(#FFFFFF), 텍스트 `primary`, 테두리 `border-strong`(#D1D5DB)
- Skills 섹션 배경이 `neutral`이라 흰 칩이 확실히 떠오른다

**`Chip`에 `tone` prop 추가**: 기본값은 `surface` 배경, `tone="soft"`는 `neutral` 배경으로 반전한다. **규칙은 하나다 — 칩 배경은 자기 부모 배경과 한 단계 차이가 나야 한다.**

| 위치 | 부모 배경 | 칩 `tone` | 칩 배경 |
|---|---|---|---|
| Skills 섹션 | `neutral` | 기본 | `surface` |
| ProjectDetail 카드 | `surface` | `soft` | `neutral` |
| CareerDetail 카드 | `neutral` (7절 참조) | 기본 | `surface` |

## 7. Career

타임라인(좌측 세로선 + 노드)을 제거하고 `ProjectDetail`과 같은 **전체 폭 상세 블록**으로 바꾼다. 경력 항목이 하나뿐인데 세로선과 노드를 그리는 것은 형식만 남은 장식이다.

Career 섹션은 `surface` 배경이므로 `CareerDetail` 카드 배경은 `neutral` + `1px solid border`로 한다 (`ProjectDetail`이 `neutral` 섹션 위 `surface` 카드인 것의 반전). 카드 안 칩은 기본 `tone`(surface)을 쓴다.

```
┌──────────────────────────────────────────────────┐
│ 이노티움 (Innotium)                 백엔드 · 관리자 웹 │
│ 2023.06 – 2024.12 · 1년 7개월                        │
│                                                    │
│ 기술 스택                                            │
│   Backend   [Java 8][Spring Boot 1.5.7][MyBatis 3.4.5]
│             [MariaDB][Swagger 1.5.22]              │
│   Frontend  [JavaScript ES6][jQuery 3.4.1]         │
│             [Handlebars 4.7.6][i18n][Webpack 4]    │
│   Infra     [Ubuntu][CentOS][VMware][Git][Yona]    │
│                                                    │
│ 담당 업무                                            │
│   관리자 웹 시스템 및 서버 API 개발                     │
│     · 정책 CSV Import/Export 기능 개발 및 데이터        │
│       검증·중복 검사 구현으로 대량 정책 등록 자동화       │
│   에이전트 서버 API 개발                              │
│     · 프로세스 데이터 전체 CRUD REST API 설계·개발      │
│     · VirusTotal 외부 API 연계 검사 상태 관리 및        │
│       스케줄러 기반 자동 검사 기능 개발                  │
│   서버 구축 및 운영 지원                               │
│     · HTTP/SOAP 기반 공공 행정 HR 연계 스케줄 구현      │
│                                                    │
│ 이슈 & 해결                                          │
│   문제  정책 항목 변경 즉시 DB 반영으로 round-trip 반복  │
│   해결  수정 버튼 기반 일괄 저장으로 DB 처리 횟수 감소    │
│   문제  JS DOM 직접 조작으로 정책 화면 코드 복잡도 증가   │
│   해결  HBS 템플릿 기반 렌더링으로 전환, 유지보수성 향상  │
│   문제  인터넷 차단 고객사 환경에서 패키지 설치 불가       │
│   해결  deb 의존 패키지 사전 수집·오프라인 설치 환경 구성 │
└──────────────────────────────────────────────────┘
────────────────────────────────────────────────────
학력
KOSTA           2022.09 – 2023.02   Spring Framework 개발자 양성과정 수료
서인천고등학교     2013.03 – 2016.02   졸업
```

**공통 컴포넌트 추출**: `기술 스택` 렌더와 `이슈 & 해결` 렌더는 `ProjectDetail`과 완전히 동일하다. `ui/TechStack.jsx`, `ui/ProblemSolution.jsx`로 추출해 `ProjectDetail`과 `CareerDetail`이 공유한다. `ProjectDetail.jsx`가 이미 커진 상태라 분리 신호로 본다.

- `TechStack`: `{ group, items }[]`를 받아 그룹 라벨 + 칩 목록을 그린다
- `ProblemSolution`: `{ problem, solution }[]`를 받아 좌측 border가 있는 문제/해결 쌍을 그린다. `해결` 라벨에 `tertiary` 강조

**학력**: 구분선 아래 2행. KOSTA를 위에 두는 현재 순서를 유지한다 — 시간 역순이지만 개발과 직접 연관된 항목이 먼저 오는 것이 검토자에게 유용하다.

## 8. Navbar

| 요소 | 현재 | 변경 후 |
|---|---|---|
| 이름(brand) | 14px / 700 | **20px / 700** |
| 링크 | 14px / 500 | **16px / 500** |
| 높이 | 64px | 유지 |

20px 텍스트는 64px 높이 안에서 여유롭다. 링크가 4개(About/Skills/Career/Projects)로 줄어 16px로 키워도 데스크톱 가로 폭이 넘치지 않는다. 폰트 웨이트는 400/500/600/700 4종 제한을 계속 지킨다.

## 9. 데이터 변경

**`src/data/profile.js`**
```js
{
  name, title,
  heroSummary: '서버 API부터 웹 화면, 인프라 운영까지 …',
  heroHighlights: [ '보안 플랫폼 기업 …', 'Compass를 …', 'Refresh Token …' ],
  aboutParagraphs: [ '<정체성 문단>', '<경력·현재 문단>' ],
  photo: '/profile.jpg',
  interests, email, phone, location, github,
}
```
기존 `tagline`, `about`은 위 필드로 대체되어 제거된다.

**`src/data/career.js`**
```js
[{
  period, durationLabel, role, org,
  stack:   [{ group, items }],
  duties:  [{ title, items: [] }],
  problems:[{ problem, solution }],
}]
```

**`src/data/education.js`**: 변경 없음.

**`src/sections.js`**: 6개 → 4개 (`about`, `skills`, `career`, `projects`).

### `src/content.js` (검증 seam)

`src/content.js`는 `src/data/*.js`를 검증·정규화해 re-export하는 단일 통로다. 컴포넌트는 raw data가 아니라 이 파일이 내보낸 모델만 소비하므로, 데이터 shape 변경은 반드시 여기 validator를 함께 고쳐야 한다. 고치지 않으면 dev/build/test 시작 시점에 `ContentError`로 즉시 실패한다 — 이 fail-fast 동작은 유지한다.

- `validateProfile`: `tagline`·`about` 검사 제거. `heroSummary`(문자열), `heroHighlights`(문자열 배열, `min: 3`), `aboutParagraphs`(문자열 배열, `min: 2`), `photo`(문자열) 검사 추가
- `validateCareer`: `desc` 검사 제거. `durationLabel`(문자열), `stack`(기존 `validateStack` 재사용), `duties`(`{ title, items }` 배열 — 새 `validateDuties` 헬퍼 추가), `problems`(기존 `validateProblems` 재사용) 검사 추가
- `validateStack` / `validateProblems`는 이미 파일 스코프 헬퍼라 그대로 재사용한다. 프로젝트 전용이 아니므로 이름 변경 없음
- `src/content.test.js`에 새 필드 누락 시 `ContentError`가 나는지 검증을 추가한다

## 10. 테스트

- `Contact.test.jsx` 삭제. 연락처(이메일·전화·주소·GitHub) 렌더 검증을 `About.test.jsx`로 이관
- `About.test.jsx`: 사진 `alt` 텍스트, 소개 2문단, 인적사항 3줄, GitHub 링크 `href` 검증 추가
- `Hero.test.jsx`: 요약 문장 1개 + 핵심 이력 3개 렌더 검증
- `Career.test.jsx`: 기술 스택 그룹, 담당 업무 대분류, 이슈&해결 쌍, 학력 2행 렌더 검증
- `ui.test.jsx`: `Chip`의 `tone="soft"` 분기 검증. 새 `TechStack`, `ProblemSolution` 렌더 검증 추가
- `useActiveSection.test.jsx`: 섹션 목록 4개 기준으로 갱신
- `Education.test.jsx`: 유지. Career 안에서 렌더되더라도 컴포넌트 자체 테스트는 독립적이다
- `App.test.jsx`: 앵커 섹션 4개가 렌더되고 `#contact`가 없는지 검증하도록 갱신
- `src/content.test.js`: 위 검증 seam 절 참조
- 높이 정책은 순수 CSS라 단위 테스트하지 않는다. 브라우저에서 데스크톱·모바일 뷰포트 스크린샷으로 확인한다

## 11. 검증 방법

1. `npm test` 전체 통과
2. `npm run lint:css` 통과
3. 개발 서버에서 데스크톱(1280×720)·모바일(375×812)·낮은 화면(1280×600) 3개 뷰포트로 각 섹션 스크린샷을 찍어, 스크롤 정지 위치와 무관하게 한 섹션이 온전히 보이는지 육안 확인
4. 대비 확인: 칩 텍스트, 학력 소형 텍스트가 4.5:1 이상인지 확인
5. 키보드 Tab 순회로 네비바 → Hero CTA → About GitHub → 프로젝트 링크까지 `:focus-visible` 아웃라인이 보이는지 확인

## 미결 사항

없음. 구현 착수 가능.
