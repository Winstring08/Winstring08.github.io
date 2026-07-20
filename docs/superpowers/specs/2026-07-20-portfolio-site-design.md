# 포트폴리오 사이트 구현 스펙

- **작성일:** 2026-07-20
- **디자인 시스템:** `DESIGN.md` (DESIGN.md alpha 규격) — 이 스펙과 함께 원본으로 간주
- **상태:** 설계 승인 완료, 구현 계획 대기

---

## 1. 목적 & 성공 기준

풀스택(웹 + 백엔드) 개발자의 **이력서 제출용 개인 포트폴리오**. 사이트 자체가 프론트 역량의 증거가 되도록 완성도로 승부한다.

**성공 기준**
- 이력서 검토자가 30초 안에 "누구·무엇·어떻게"를 파악할 수 있다.
- 모바일·태블릿·데스크톱 모두에서 레이아웃이 깨지지 않는다.
- `git push` 한 번으로 `https://Winstring08.github.io` 에 자동 배포된다.
- 모든 UI 값이 `DESIGN.md` 토큰에서 나온다(하드코딩된 색·간격 없음).
- Lighthouse 접근성·베스트프랙티스 90점 이상.

## 2. 범위 (Scope)

**포함**
- 단일 페이지 스크롤형 사이트: Navbar → Hero → About → Skills → Career → Projects → Contact → Footer
- 한국어 콘텐츠
- 반응형, 가벼운 스크롤 등장 애니메이션
- 디자인 토큰 파이프라인(DESIGN.md → CSS 변수) + 하드코딩 차단 린트
- GitHub Actions 자동 배포

**비포함 (YAGNI)**
- 다국어/i18n, 다크 모드, 블로그/CMS, 백엔드 API, 폼 전송 서버(Contact는 mailto 링크)
- 프로젝트는 현재 1개(완성) + 1개(예정). 데이터 구조는 N개 확장 가능하게 하되 지금 콘텐츠는 1개로 시작.

## 3. 기술 스택

- **React 18 + Vite** (빌드 도구)
- **CSS Modules + CSS 변수(디자인 토큰)** — 컴포넌트별 스코프 스타일
- 외부 UI 라이브러리 없음. 아이콘은 인라인 SVG 또는 경량 셋.
- **Node ≥ 18**, 패키지 매니저는 npm.

## 4. 디렉터리 구조

```
PORTFOLIO/
├─ CLAUDE.md            # @AGENTS.md 임포트
├─ AGENTS.md            # 작업 규약 + @DESIGN.md 임포트
├─ DESIGN.md            # 디자인 시스템 (토큰 원본)
├─ index.html
├─ package.json
├─ vite.config.js
├─ .stylelintrc.json    # 하드코딩 색·px 차단
├─ scripts/
│  └─ build-tokens.mjs  # DESIGN.md frontmatter → src/styles/tokens.css 생성
├─ .github/workflows/
│  └─ deploy.yml        # push → build → Pages 배포
├─ src/
│  ├─ main.jsx
│  ├─ App.jsx
│  ├─ styles/
│  │  ├─ tokens.css     # ⚠️ 자동 생성물 (직접 수정 금지)
│  │  └─ global.css     # reset, base, 폰트 로드
│  ├─ data/
│  │  ├─ profile.js     # 이름, 한 줄 소개, 연락처
│  │  ├─ skills.js      # 그룹별 기술 목록
│  │  ├─ career.js      # 경력 타임라인 항목
│  │  └─ projects.js    # 프로젝트 카드 데이터
│  ├─ hooks/
│  │  └─ useReveal.js   # IntersectionObserver 스크롤 등장
│  └─ components/
│     ├─ Navbar/
│     ├─ Hero/
│     ├─ About/
│     ├─ Skills/
│     ├─ Career/
│     ├─ Projects/       # Projects + ProjectCard
│     ├─ Contact/
│     ├─ Footer/
│     └─ ui/             # Button, Chip 등 공용 원자
```

각 컴포넌트 폴더는 `Component.jsx` + `Component.module.css` 쌍으로 둔다.

## 5. 디자인 토큰 파이프라인 (핵심 보장 장치)

`DESIGN.md`를 UI 값의 **유일한 원본**으로 강제한다.

1. **생성:** `scripts/build-tokens.mjs`가 `DESIGN.md`의 YAML frontmatter를 파싱해 `src/styles/tokens.css`를 만든다.
   - `colors.tertiary: "#2563EB"` → `--color-tertiary: #2563EB;`
   - `spacing.lg: 32px` → `--space-lg: 32px;`
   - `rounded.md: 10px` → `--radius-md: 10px;`
   - `typography.body-md` → `--font-body-md-*` 개별 속성 변수(또는 유틸 클래스)
   - `{colors.tertiary}` 같은 토큰 참조는 해당 값으로 해석해 출력.
2. **연결:** `package.json`의 `predev`/`prebuild`에서 `build-tokens`를 먼저 실행 → dev·build 시 항상 최신 토큰 반영.
3. **소비:** 컴포넌트는 `var(--color-*)`, `var(--space-*)` 등 **생성된 변수만** 사용.
4. **차단:** `.stylelintrc.json`에서 `*.module.css` 내 원시 hex(`#rrggbb`)·px 리터럴 사용을 에러 처리(`tokens.css`는 예외). `color-no-hex`, 커스텀 `declaration-property-value-disallowed-list` 등으로 구성.
5. **에이전트 규약:** `CLAUDE.md → AGENTS.md → DESIGN.md` 임포트 체인으로 세션마다 토큰이 컨텍스트에 로드됨(이미 구성됨).

> 결과: UI 값이 나올 곳은 토큰뿐. "DESIGN.md를 안 보고 구현"이 구조적으로 불가능해진다.

## 6. 데이터 모델

콘텐츠를 코드와 분리해 수정을 쉽게 한다. 실제 텍스트는 플레이스홀더로 시작하고 이후 채운다.

```js
// profile.js
export const profile = {
  name: "이름",
  title: "풀스택 개발자",
  tagline: "한 줄 소개",
  email: "r46t8yh547@gmail.com",
  github: "https://github.com/Winstring08",
  resumeUrl: null, // 선택: 이력서 PDF 경로
};

// skills.js
export const skills = [
  { group: "Frontend", items: ["React", "JavaScript", "CSS"] },
  { group: "Backend",  items: ["Node.js", "..."] },
  { group: "Tools",    items: ["Git", "Vite", "..."] },
];

// career.js
export const career = [
  { period: "2024.01 – 현재", role: "역할", org: "회사/소속", desc: "설명" },
];

// projects.js
export const projects = [
  {
    title: "프로젝트명",
    summary: "한 줄 요약",
    description: "상세 설명",
    tech: ["React", "Node.js"],
    github: "https://github.com/...",
    demo: null,
    thumbnail: null,
  },
  // 예정 프로젝트는 추후 추가
];
```

## 7. 컴포넌트 명세

- **Navbar** — 상단 고정(64px), 섹션 앵커 스크롤, 현재 섹션 링크 액센트 강조, 모바일 햄버거 드롭다운. 접근성: `nav` + `aria-current`.
- **Hero** — `profile.name`(display) · `title`/`tagline` · Primary 버튼(Contact로 스크롤) + Secondary 버튼(GitHub). 배경 무채색.
- **About** — 자기소개 문단 + 관심 분야. `body-lg` 리드 문장 1개.
- **Skills** — `skills` 데이터를 그룹별로 렌더, 각 항목은 Chip(pill, mono).
- **Career** — `career` 데이터를 좌측 세로선 타임라인으로. 기간은 `label-mono`.
- **Projects** — `projects` 데이터를 반응형 그리드(`auto-fit minmax(280px,1fr)`)로. ProjectCard: 썸네일(선택)→제목→요약→Chip→GitHub/Demo 링크. 호버 상승.
- **Contact** — 이메일(`mailto:`), GitHub 링크, (선택) 이력서 PDF 다운로드. 서버 전송 없음.
- **Footer** — 저작권/이름, 상단 이동 링크.
- **ui/Button, ui/Chip** — DESIGN.md 컴포넌트 토큰 기반 공용 원자.

**공통 동작**
- `useReveal` 훅으로 각 섹션 진입 시 `opacity`+`translateY` 1회 등장. `prefers-reduced-motion`에서 비활성.
- `html { scroll-behavior: smooth }` 로 앵커 부드러운 이동.
- 시맨틱 태그, `:focus-visible` 아웃라인, 키보드 내비게이션 보장.

## 8. 배포

- **레포:** `Winstring08.github.io` (user page, 루트 도메인)
- **Vite:** `base: '/'`
- **GitHub Actions** `deploy.yml`: `main` push 트리거 → `npm ci` → `npm run build` → `actions/upload-pages-artifact` → `actions/deploy-pages`.
- Pages 설정은 "GitHub Actions" 소스로 지정.

## 9. 테스트 / 검증

- **빌드 검증:** `npm run build` 성공.
- **린트:** `stylelint`가 하드코딩 값에서 실패하는지 확인(가드레일 동작 증명).
- **토큰 동기화:** `build-tokens` 재실행 후 `tokens.css` 변화 없음 = DESIGN.md와 일치.
- **반응형 QA:** mobile(375)/tablet(768)/desktop(1280) 레이아웃 육안 확인.
- **접근성:** Lighthouse 접근성 ≥ 90, 키보드만으로 전체 내비게이션.

## 10. 미결/플레이스홀더

- 실제 자기소개·경력·프로젝트 상세 텍스트 (사용자가 `src/data/`에서 채움)
- 이력서 PDF 포함 여부 (`profile.resumeUrl`)
- 프로젝트 썸네일 이미지
- 포인트 컬러 최종 확정 (현재 딥 블루 #2563EB, `DESIGN.md`에서 변경 가능)
- GitHub 프로필 실제 표시 이름 확인
