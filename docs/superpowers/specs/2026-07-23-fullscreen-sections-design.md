# 전체 화면 섹션 개편 + 다크 모드 · 다국어 · 이력서 다운로드 설계

작성일: 2026-07-23
브랜치: `feat/portfolio-site`

## 배경

현재 사이트는 섹션마다 높이가 제각각이라, 스크롤을 멈춘 위치에서 한 섹션의 일부와 다음 섹션의 일부가 동시에 잘려 보인다. 검토자 입장에서 어수선하고, 각 섹션이 하나의 완결된 단위로 읽히지 않는다.

여기에 콘텐츠 문제가 겹쳐 있다. Contact가 About과 분리되어 있어 인적사항이 페이지 끝까지 가야 나오고, Skills 칩이 섹션 배경과 같은 색이라 눈에 들어오지 않으며, Career는 항목이 하나뿐인데 타임라인 장식만 남아 있고 내용도 얇다.

여기에 더해 다크 모드, 한국어/영어 다국어, 이력서 PDF 다운로드를 함께 넣는다.

## 목표

1. 모든 섹션이 최소 화면 높이만큼을 차지해, 스크롤 정지 위치와 무관하게 한 섹션이 온전히 보인다.
2. 늘어난 높이가 빈 여백으로 남지 않도록 각 섹션의 타이포와 레이아웃을 다시 짠다.
3. 이력서 원문의 내용을 살려 Career와 Hero의 정보량을 채운다.
4. 한국어/영어를 전환할 수 있고, 영문 링크를 따로 공유할 수 있다.
5. 시스템 설정을 따르는 다크 모드를 제공하고, 수동으로 덮어쓸 수 있다.
6. 저장소 Releases에 올린 이력서 PDF를 사이트 수정 없이 최신본으로 내려받을 수 있다.

## 비목표

- 프로젝트 데이터 내용 변경 (Compass / Fruit Fruit는 현행 유지)
- 배포 파이프라인 변경
- 검색 노출(SEO) 최적화를 위한 언어별 정적 경로 분리

## 작업 순서

레이아웃 개편과 다국어를 **한 번에** 진행한다. 다국어는 `profile.js`·`career.js`의 모든 문자열을 건드리고 레이아웃 개편도 같은 파일을 새로 쓰기 때문에, 나눠서 하면 데이터 파일을 두 번 재작성하게 된다. 다크 모드와 PDF는 데이터 shape와 무관하므로 그 뒤에 얹는다.

```
1. 디자인 토큰 (라이트 + 다크 이중화)
2. 레이아웃 + 다국어 (데이터 재작성, 한 번에)
3. 다크 모드 배선 (토글, FOUC 방지)
4. 이력서 PDF 다운로드
```

---

## 1. 페이지 구조

```
Navbar (고정 64px)   ← 언어 토글 · 테마 토글 추가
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

## 3. 디자인 토큰

컴포넌트에 임의 값을 넣지 않기 위해 `DESIGN.md` frontmatter를 먼저 고친다.

### 3-1. 라이트 팔레트 변경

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

### 3-2. 다크 팔레트 (신규 `colorsDark` 블록)

| 토큰 | 라이트 | 다크 |
|---|---|---|
| `surface` | #FFFFFF | **#0F1115** |
| `neutral` | #F7F8FA | **#16181D** |
| `primary` | #111827 | **#E8EAED** |
| `secondary` | #6B7280 | **#9BA1AC** |
| `on-surface` | #111827 | **#E8EAED** |
| `on-primary` | #FFFFFF | **#0F1115** |
| `text-muted` | #6B7280 | **#9BA1AC** |
| `text-subtle` | #9CA3AF | **#7C8391** |
| `border` | #E5E7EB | **#2A2E37** |
| `border-strong` | #D1D5DB | **#3A3F4A** |
| `tertiary` | #2563EB | **#3B82F6** |
| `tertiary-hover` | #1D4ED8 | **#60A5FA** |
| `tertiary-soft` | #EFF4FE | **#16233A** |
| `error` | #DC2626 | **#F87171** |

방향은 **짙은 차콜**이다. 순수 검정이 아닌 이유는 흰 텍스트와의 대비가 과해 장문 가독성이 떨어지고, 간격으로 만든 여백감이 사라지기 때문이다. `tertiary`는 어두운 배경에서 #2563EB의 대비가 부족해 한 단계 밝힌다.

`scripts/build-tokens.mjs`의 `tokensToCss()`가 `colors` → `:root`, `colorsDark` → `[data-theme="dark"]` 두 벌의 CSS 변수를 생성하도록 확장한다. `spacing`·`rounded`·`typography`는 테마와 무관하므로 `:root`에만 남긴다. `scripts/build-tokens.test.js`에 다크 블록 생성 검증을 추가한다.

**다크 모드에 한해 컴포넌트 CSS는 한 줄도 바뀌지 않는다** — 이미 전부 `var(--color-*)`를 쓰고 있어 토큰 층에서만 처리하면 끝난다. 디자인 토큰을 강제한 규약의 배당금이다.

### 3-3. 주의: `components` 블록은 CSS를 생성하지 않는다

`tokensToCss()`는 `colors`·`spacing`·`rounded`·`typography`만 CSS로 내보낸다. `DESIGN.md`의 `components` 블록(chip, button, card 등)은 **문서일 뿐 자동 반영되지 않는다.** 따라서 3-1의 칩 변경은 두 곳을 함께 고쳐야 한다.

1. `DESIGN.md`의 `components.chip.*` — 문서상의 단일 출처
2. `src/components/ui/Chip.module.css` — 실제 적용

`border-strong`은 신규 색 토큰이므로 `colors` 블록에 추가되어 자동으로 `--color-border-strong` 변수가 생성된다. `Chip.module.css`는 그 변수를 참조하면 된다.

`DESIGN.md` 본문의 Colors·Components·Layout 절도 위 내용에 맞춰 갱신한다.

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

     [ 연락하기 ]  [ GitHub ]  [ 이력서 PDF ]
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
- CTA 3개 중 파란 primary는 `연락하기` 하나뿐이다. `GitHub`·`이력서 PDF`는 보조(ghost) 버튼으로, "액센트는 화면당 가장 중요한 액션 하나에만"이라는 규칙을 지킨다.

## 5. About

좌 고정 `280px` / 우 가변 2단 그리드, `gap: var(--space-xl)`.

**좌 컬럼**
- 증명사진: 3:4 비율, `rounded.md`, `1px solid var(--color-border)`
- 이름: `headline-sm`
- 인적사항 3줄: `label-mono` 라벨(EMAIL / PHONE / LOCATION) + `body-sm` 값
- `GitHub ↗` · `이력서 PDF ↓` 보조 버튼 2개

**우 컬럼**
- 1문단(`body-lg`): 정체성 — 문제를 구조적으로 분석하고 개선하는 개발자
- 2문단(`body-md`): 이력서 지원 동기 기반. 이노티움 경력과 현재 Compass 운영을 잇는 서술
- 관심 영역 칩 3개(`인증·보안`, `서버 성능 개선`, `DevOps·인프라`)

**사진 처리**
- 원본: `C:/Users/r46t8/OneDrive/바탕 화면/집/짤/재료/KakaoTalk_20250630_011716595.jpg`
- 배치: `public/profile.jpg`로 복사
- `<img>`에 `width`/`height` 속성을 명시해 레이아웃 시프트를 막고, `alt`는 i18n 키로 처리한다
- `loading="eager"` — 첫 화면 근처라 지연 로딩하지 않는다
- **다크 모드**: 흰 배경 증명사진이 밝은 사각형으로 튄다. `border` + `border-radius`로 감싸 의도된 요소처럼 보이게 한다. 사진 자체에 필터를 걸어 어둡게 만들지 않는다 — 얼굴 색이 왜곡된다.

**모바일**: 1열로 붕괴. 사진이 위, 소개글이 아래. 사진 최대 폭 `200px`로 제한해 화면을 잡아먹지 않게 한다.

## 6. Skills

**그리드**: `repeat(auto-fit, minmax(220px, 1fr))` → `repeat(2, 1fr)`.

데스크톱에서 4열로 납작하게 퍼지던 것을 2×2로 바꾸면 세로 높이가 두 배가 되어 화면을 채우고, 각 그룹이 덩어리로 읽힌다. 태블릿·모바일(`width <= 640px`)에서는 1열.

**그룹 제목**: 작은 회색 라벨 → `headline-sm`(25px), `primary` 색.

**칩** (3절 토큰 변경의 결과):
- 모양: 6px 라운드 사각형 (캡슐 아님)
- 배경 `surface`, 텍스트 `primary`, 테두리 `border-strong`

**`Chip`에 `tone` prop 추가**: 기본값은 `surface` 배경, `tone="soft"`는 `neutral` 배경으로 반전한다. **규칙은 하나다 — 칩 배경은 자기 부모 배경과 한 단계 차이가 나야 한다.**

| 위치 | 부모 배경 | 칩 `tone` | 칩 배경 |
|---|---|---|---|
| Skills 섹션 | `neutral` | 기본 | `surface` |
| ProjectDetail 카드 | `surface` | `soft` | `neutral` |
| CareerDetail 카드 | `neutral` (7절 참조) | 기본 | `surface` |

이 관계는 다크 팔레트에서도 그대로 성립한다 — `surface`(#0F1115)와 `neutral`(#16181D)이 라이트와 같은 방향의 한 단계 차이를 유지하기 때문이다.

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

- `TechStack`: `{ group, items }[]`와 `tone`을 받아 그룹 라벨 + 칩 목록을 그린다
- `ProblemSolution`: `{ problem, solution }[]`를 받아 좌측 border가 있는 문제/해결 쌍을 그린다. `해결` 라벨에 `tertiary` 강조

**학력**: 구분선 아래 2행. KOSTA를 위에 두는 현재 순서를 유지한다 — 시간 역순이지만 개발과 직접 연관된 항목이 먼저 오는 것이 검토자에게 유용하다.

## 8. Navbar

| 요소 | 현재 | 변경 후 |
|---|---|---|
| 이름(brand) | 14px / 700 | **20px / 700** |
| 링크 | 14px / 500 | **16px / 500** |
| 높이 | 64px | 유지 |
| 언어 토글 | — | **`KO / EN` 세그먼트 신규** |
| 테마 토글 | — | **아이콘 버튼 신규** |

20px 텍스트는 64px 높이 안에서 여유롭다. 링크가 4개(About/Skills/Career/Projects)로 줄어 16px로 키워도 데스크톱 가로 폭이 넘치지 않는다. 폰트 웨이트는 400/500/600/700 4종 제한을 계속 지킨다.

컨트롤 2개는 링크 그룹과 `1px` 세로 구분선(`border`)으로 나눈다.

**모바일**: 링크와 언어 토글은 햄버거 메뉴 안으로 들어간다. **테마 토글만 햄버거 밖에 남긴다** — 눈이 부신 상태에서 메뉴를 열어 찾게 하는 것은 가혹하다.

두 토글 모두 `:focus-visible` 아웃라인과 `aria-label`(i18n 처리)을 갖는다. 언어 세그먼트는 `role="group"`, 현재 언어 버튼에 `aria-current="true"`를 단다.

---

## 9. 다국어 (react-i18next)

**추가 의존성**: `i18next`, `react-i18next`

`AGENTS.md`의 "외부 UI 라이브러리 없이 직접 구현"은 UI 컴포넌트를 뜻하므로 충돌은 아니다. 오해를 막기 위해 규약에 "i18n은 예외로 `react-i18next`를 쓴다" 한 줄을 추가한다.

### 9-1. 두 층 분리

| 층 | 내용 | 위치 |
|---|---|---|
| UI 문자열 | 버튼 라벨, 섹션 제목, `기술 스택`·`담당 업무`·`이슈 & 해결`·`학력` 같은 고정 문구, `aria-label`, `alt` | `src/locales/{ko,en}.json` — i18next 리소스 |
| 이력서 콘텐츠 | Hero 문장, About 문단, Career 업무·이슈, 프로젝트 상세, 학력 | `src/data/{ko,en}/*.js` |

이력서 콘텐츠를 i18next 평면 키에 밀어넣지 않는 이유는, `career.duties[0].items[2]` 같은 중첩 구조가 번역 키로 바뀌면 읽을 수도 고칠 수도 없어지기 때문이다. `content.js`의 fail-fast 검증도 유지하고 싶다.

### 9-2. 디렉터리 구조

```
src/
  locales/
    ko.json          UI 문자열
    en.json
  data/
    ko/  profile.js career.js education.js projects.js skills.js
    en/  profile.js career.js education.js projects.js skills.js
  content.js         getContent(lang) — ko/en 두 벌을 모듈 로드 시점에 검증
  i18n.js            i18next 초기화
```

`skills.js`는 기술명 목록이라 번역이 거의 필요 없지만(`Java`, `Docker` 등), 그룹 라벨(`Backend`, `Infra & DevOps`)이 있으므로 동일하게 언어별로 둔다. 구조의 일관성이 예외를 두는 이득보다 크다.

### 9-3. `content.js` 변경

현재는 모듈 로드 시 단일 언어를 검증해 re-export한다. 이걸 언어별로 확장한다.

```js
export const content = {
  ko: validateAll(koData),
  en: validateAll(enData),
};
export function getContent(lang) { … }
```

- **ko/en 두 벌 모두 모듈 로드 시점에 검증한다.** 한국어만 고치고 영어를 빠뜨리면 dev/build/test가 즉시 `ContentError`로 실패한다. 두 언어가 어긋나는 것을 막는 게 이 구조의 핵심이다.
- validator 시그니처 변경:
  - `validateProfile`: `tagline`·`about` 검사 제거. `heroSummary`(문자열), `heroHighlights`(문자열 배열, `min: 3`), `aboutParagraphs`(문자열 배열, `min: 2`), `photo`(문자열) 검사 추가
  - `validateCareer`: `desc` 검사 제거. `durationLabel`(문자열), `stack`(기존 `validateStack` 재사용), `duties`(`{ title, items }` 배열 — 새 `validateDuties` 헬퍼 추가), `problems`(기존 `validateProblems` 재사용) 검사 추가
  - `validateStack` / `validateProblems`는 이미 파일 스코프 헬퍼라 그대로 재사용한다
- 컴포넌트는 `useContent()` 훅으로 현재 언어의 검증된 콘텐츠를 받는다. `useTranslation()`은 UI 문자열에만 쓴다.

### 9-4. 언어 결정과 동기화

**결정 순서**: `?lang=` → `localStorage` → `navigator.language` → `ko`

`?lang=`에 `ko`/`en` 외의 값이 오면 무시하고 다음 단계로 넘어간다.

**전환 시 함께 갱신하는 것**
- `<html lang>` 속성
- `document.title`, `<meta name="description">`
- URL 쿼리 — `history.replaceState`로 `?lang=`을 갱신한다. `pushState`가 아닌 이유는 뒤로 가기가 언어 전환 이력으로 채워지면 안 되기 때문이다.
- `localStorage`

### 9-5. 영문 번역

영문판은 초벌 번역 후 사용자 검토를 거친다. 분량은 Hero 4문장 + About 2문단 + Career 업무·이슈 10여 개 + 프로젝트 2개 상세.

번역 원칙:
- 회사명·서비스명은 영문 표기 유지 (`Innotium`, `Compass`, `KOSTA`)
- 기술명은 번역하지 않는다
- 학교명은 로마자 표기 + 괄호 원어 병기 (`Seoincheon High School`)
- 성과 문장은 직역하지 않고 영문 이력서 관용 표현으로 옮긴다 (예: "…를 개선했습니다" → "Reduced … by …")

## 10. 다크 모드

### 10-1. 적용 방식

`<html data-theme="dark">` 속성으로 전환한다. `scripts/build-tokens.mjs`가 생성한 `[data-theme="dark"]` 블록이 `:root` 변수를 덮어쓴다.

### 10-2. 초기값과 FOUC 방지

`index.html` `<head>`에 인라인 스크립트를 둔다. React 마운트 전에 `data-theme`을 확정해야 다크 사용자가 흰 화면 한 프레임을 맞지 않는다.

```html
<script>
  (function () {
    try {
      var saved = localStorage.getItem('theme');
      var dark = saved ? saved === 'dark'
        : matchMedia('(prefers-color-scheme: dark)').matches;
      if (dark) document.documentElement.dataset.theme = 'dark';
    } catch (e) {}
  })();
</script>
```

`try/catch`로 감싸는 이유는 시크릿 모드나 저장소 차단 환경에서 `localStorage` 접근이 예외를 던지기 때문이다. 실패해도 라이트 모드로 정상 동작한다.

### 10-3. 토글 동작

- `localStorage.theme`에 값이 **없으면** 시스템 설정(`prefers-color-scheme`)을 따르고, 시스템 설정이 바뀌면 실시간으로 따라간다(`matchMedia` 리스너).
- 토글을 누르면 그 시점의 선택이 `localStorage`에 **명시적으로 저장**되고, 이후 시스템 설정 변화를 무시한다.
- 3상태(system/light/dark) UI는 만들지 않는다. 이력서 사이트에서 검토자가 마주칠 결정으로는 과하다.

`useTheme()` 훅이 이 상태를 소유하고, 네비바 토글 버튼이 소비한다.

### 10-4. 다크 모드 대비 재검증

라이트에서 통과한 대비가 다크에서 자동으로 통과하지는 않는다. 아래 조합을 실측한다.

- `text-muted`(#9BA1AC) on `surface`(#0F1115) — 소형 12px 메타 텍스트
- `text-muted` on `neutral`(#16181D) — 카드 안 메타 텍스트
- `primary`(#E8EAED) on `neutral` — 칩 텍스트
- `tertiary`(#3B82F6) on `surface` — 링크·활성 네비 링크
- `on-primary`(#0F1115) on `tertiary` — primary 버튼 텍스트

기준은 라이트와 동일하다: 본문 4.5:1, 큰 텍스트 3:1.

## 11. 이력서 PDF 다운로드

### 11-1. 구조

PDF는 **이 저장소(`Winstring08/Winstring08.github.io`)의 Releases**에 올린다. 별도 저장소도, `latest.json`도, `fetch`도 만들지 않는다.

GitHub이 최신 릴리스 자산에 대한 고정 URL을 이미 제공하기 때문이다.

```
https://github.com/Winstring08/Winstring08.github.io/releases/latest/download/resume-ko.pdf
https://github.com/Winstring08/Winstring08.github.io/releases/latest/download/resume-en.pdf
```

이 URL은 항상 최신 릴리스에서 해당 파일명을 가진 자산으로 리다이렉트된다. 새 이력서를 올릴 때 **같은 파일명으로 새 릴리스를 만들면** 링크가 자동으로 최신본을 가리킨다. 사이트 코드도, 재배포도 필요 없다.

Compass에서 `latest.json`이 필요했던 것은 설치 파일명에 버전이 박혀 있어(`compass-1.2.0.exe`) 고정 URL을 쓸 수 없었기 때문이다. 이력서 PDF는 파일명을 고정할 수 있으므로 그 제약이 없다.

**제약**: 화면에 버전이나 갱신일을 표시할 수 없다. 이력서 다운로드 버튼에 그 정보가 필요하지 않다고 판단해 받아들인다.

### 11-2. 사이트 동작

네트워크 요청이 없다. 버튼은 위 URL을 가리키는 평범한 `<a>`다.

- 링크 대상이 GitHub 도메인이므로 `download` 속성은 동작하지 않는다(교차 오리진). 대신 `target="_blank" rel="noreferrer"`로 새 탭에서 열고, GitHub의 `Content-Disposition`이 다운로드를 처리하게 둔다.
- **언어 연동**: 현재 언어에 맞는 파일명을 쓴다. 링크는 `src/data/{ko,en}/profile.js`의 `resumePdf` 필드가 갖는다.
- **파일이 아직 없는 언어**: `resumePdf`를 `null`로 두면 그 언어에서 버튼을 렌더하지 않는다. 영문 PDF가 준비되기 전에는 EN 모드에서 버튼이 사라진다. 존재하지 않는 자산의 고정 URL은 GitHub 404 페이지로 가므로, 깨진 링크를 보여주느니 숨기는 쪽이 낫다.

`validateProfile`은 `resumePdf`를 `optStr`로 검증한다 — 기존 `resumeUrl`이 쓰던 것과 같은 헬퍼다.

### 11-3. 릴리스 준비 (이 저장소 밖 작업)

사용자가 이 저장소에 릴리스를 만들고 `resume-ko.pdf`(및 준비되면 `resume-en.pdf`)를 자산으로 올린다. 파일명은 릴리스마다 동일하게 유지해야 고정 URL이 계속 동작한다.

구현과 순서 의존성이 없다 — 릴리스가 없으면 링크가 404로 갈 뿐, 사이트는 정상 동작한다.

---

## 12. 데이터 변경

**`src/data/{ko,en}/profile.js`**
```js
{
  name, title,
  heroSummary: '서버 API부터 웹 화면, 인프라 운영까지 …',
  heroHighlights: [ '보안 플랫폼 기업 …', 'Compass를 …', 'Refresh Token …' ],
  aboutParagraphs: [ '<정체성 문단>', '<경력·현재 문단>' ],
  photo: '/profile.jpg',
  resumePdf: 'https://github.com/…/releases/latest/download/resume-ko.pdf',
  interests, email, phone, location, github,
}
```
기존 `tagline`, `about`은 제거된다. `resumeUrl`은 `resumePdf`로 이름이 바뀌고, 값이 `null`이면 그 언어에서 PDF 버튼을 렌더하지 않는다(11-2절).

**`src/data/{ko,en}/career.js`**
```js
[{
  period, durationLabel, role, org,
  stack:   [{ group, items }],
  duties:  [{ title, items: [] }],
  problems:[{ problem, solution }],
}]
```

**`src/data/{ko,en}/education.js`**: 필드 구조 변경 없음. 영문판 추가.

**`src/data/{ko,en}/projects.js`**, **`skills.js`**: 필드 구조 변경 없음. 영문판 추가.

**`src/sections.js`**: 6개 → 4개. `label`은 i18n 키로 바뀐다(네비바 링크 텍스트와 `<Section>` 제목이 언어를 따라야 함).

## 13. 테스트

- `Contact.test.jsx` 삭제. 연락처(이메일·전화·주소·GitHub) 렌더 검증을 `About.test.jsx`로 이관
- `About.test.jsx`: 사진 `alt`, 소개 2문단, 인적사항 3줄, GitHub·PDF 링크 `href` 검증
- `Hero.test.jsx`: 요약 문장 1개 + 핵심 이력 3개 + CTA 3개 렌더 검증
- `Career.test.jsx`: 기술 스택 그룹, 담당 업무 대분류, 이슈&해결 쌍, 학력 2행 렌더 검증
- `Education.test.jsx`: 유지. Career 안에서 렌더되더라도 컴포넌트 자체 테스트는 독립적이다
- `Navbar.test.jsx`: 언어 토글 클릭 시 언어 전환, 테마 토글 클릭 시 `data-theme` 변경 검증
- `ui.test.jsx`: `Chip`의 `tone` 분기, 새 `TechStack`·`ProblemSolution` 렌더 검증
- `useActiveSection.test.jsx`: 섹션 목록 4개 기준으로 갱신
- `App.test.jsx`: 앵커 섹션 4개 렌더, `#contact` 부재 검증
- `src/content.test.js`: 새 필드 누락 시 `ContentError` 검증. **ko/en 두 벌이 같은 키 집합을 갖는지 검증하는 테스트를 추가한다** — 번역 누락을 잡는 가장 값싼 안전망이다
- `src/hooks/useTheme.test.jsx` (신규): `localStorage` 없을 때 시스템 설정 추종, 토글 후 명시적 저장, `localStorage` 접근 예외 시 라이트 폴백
- `Hero.test.jsx` / `About.test.jsx`: `resumePdf`가 `null`인 언어에서 PDF 버튼이 렌더되지 않는지 검증
- `scripts/build-tokens.test.js`: `colorsDark`에서 `[data-theme="dark"]` 블록이 생성되는지, `spacing`·`rounded`가 다크 블록에 중복되지 않는지 검증
- 높이 정책은 순수 CSS라 단위 테스트하지 않는다. 브라우저 스크린샷으로 확인한다

## 14. 검증 방법

1. `npm test` 전체 통과
2. `npm run lint:css` 통과
3. 개발 서버에서 **라이트/다크 × 한국어/영어 4가지 조합**으로, 데스크톱(1280×720)·모바일(375×812)·낮은 화면(1280×600) 3개 뷰포트 스크린샷. 스크롤 정지 위치와 무관하게 한 섹션이 온전히 보이는지 육안 확인
4. 대비 실측: 라이트·다크 각각에서 칩 텍스트, 학력 소형 텍스트, `text-muted` 메타 텍스트가 4.5:1 이상인지 확인 (10-4절 목록)
5. 키보드 Tab 순회로 네비바 링크 → 언어 토글 → 테마 토글 → Hero CTA 3개 → About 버튼 2개 → 프로젝트 링크까지 `:focus-visible` 아웃라인 확인
6. `?lang=en`으로 직접 접속 시 영문으로 뜨는지, 토글 후 새로고침해도 유지되는지 확인
7. 다크 모드로 로드 시 흰 화면 깜빡임(FOUC)이 없는지 확인
8. PDF 버튼의 `href`가 `releases/latest/download/resume-{lang}.pdf`를 가리키는지, EN 모드에서 `resumePdf`가 `null`일 때 버튼이 사라지는지 확인

## 미결 사항

- **영문 번역 검토**: 초벌 번역 후 사용자 확인이 필요하다. 구현을 막지는 않는다.
- **이력서 릴리스 업로드**: 사용자가 이 저장소에 릴리스를 만들고 `resume-ko.pdf`를 올린다. 영문 PDF가 준비되기 전까지 `en/profile.js`의 `resumePdf`는 `null`로 둔다.
- **원격 저장소 미설정**: 현재 로컬 저장소에 `git remote`가 없다. PDF 고정 URL은 `Winstring08/Winstring08.github.io`를 전제로 적었다(`CLAUDE.md`의 배포 대상 기준). 실제 저장소 이름이 다르면 `profile.js`의 `resumePdf` 값만 고치면 된다.
