# 전체 화면 섹션 개편 + 다국어 · 다크 모드 · 이력서 PDF 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 모든 섹션이 최소 화면 높이를 채우도록 레이아웃을 재구성하고, 한국어/영어 전환·다크 모드·이력서 PDF 다운로드를 추가한다.

**Architecture:** 색·간격·타이포는 `DESIGN.md` frontmatter가 단일 출처이고 `scripts/build-tokens.mjs`가 CSS 변수를 생성한다. 다크 모드는 `colorsDark` 블록을 `[data-theme="dark"]`로 내보내 토큰 층에서만 해결한다. 다국어는 UI 문자열(`src/locales/*.json`, i18next)과 이력서 콘텐츠(`src/data/{ko,en}/*.js`, `content.js` 검증 seam)를 분리한다. 컴포넌트는 `useContent()`로 검증된 콘텐츠를, `useTranslation()`으로 UI 문자열을 받는다.

**Tech Stack:** React 18, Vite 5, CSS Modules + CSS 변수, i18next + react-i18next, Vitest + Testing Library, js-yaml

## Global Constraints

- 설계 원본: `docs/superpowers/specs/2026-07-23-fullscreen-sections-design.md`. 충돌 시 스펙이 우선한다.
- 색·간격·폰트 크기·모서리 값을 컴포넌트에 직접 쓰지 않는다. `var(--color-*)`, `var(--space-*)`, `var(--radius-*)`, `.type-*` 클래스만 쓴다.
- 새 색·간격 값이 필요하면 `DESIGN.md` frontmatter에 토큰을 먼저 추가한 뒤 참조한다.
- 한 화면에서 폰트 웨이트는 400/500/600/700 4종을 넘지 않는다.
- 본문 대비 4.5:1, 큰 텍스트 3:1(WCAG AA) 이상을 라이트·다크 **양쪽에서** 유지한다.
- 모든 인터랙션 요소에 `:focus-visible` 아웃라인과 키보드 접근을 보장한다. `global.css`가 전역으로 제공하므로 별도 해제하지 않는다.
- 시맨틱 태그(`header`/`nav`/`main`/`section`/`footer`)를 유지한다.
- 사이트 기본 언어는 한국어(`ko`). 지원 언어는 `ko`, `en` 두 개뿐이다.
- 외부 UI 컴포넌트 라이브러리를 도입하지 않는다. i18n(`i18next`, `react-i18next`)만 예외다.
- 테스트 실행: `npm test` (Vitest, jsdom, `globals: true`). 단일 파일은 `npx vitest run <path>`.
- CSS 린트: `npm run lint:css` (stylelint, `src/**/*.module.css` 대상).
- 커밋 메시지는 한국어 본문 + Conventional Commits 접두사(`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`)를 쓴다.
- 브레이크포인트: 모바일 `width <= 640px`, 낮은 화면 `height < 700px`.
- 배경 교차: About(surface) → Skills(neutral) → Career(surface) → Projects(neutral). `Section`의 `alt` prop이 `true`면 neutral이다.

---

## File Structure

**생성**

| 경로 | 책임 |
|---|---|
| `src/i18n.js` | i18next 초기화, 언어 감지 순서(`?lang=` → localStorage → navigator → ko) |
| `src/locales/ko.json` | 한국어 UI 문자열 |
| `src/locales/en.json` | 영어 UI 문자열 |
| `src/data/ko/*.js` | 한국어 이력서 콘텐츠 5개 파일 |
| `src/data/en/*.js` | 영어 이력서 콘텐츠 5개 파일 |
| `src/hooks/useContent.js` | 현재 언어의 검증된 콘텐츠를 반환 |
| `src/hooks/useLanguage.js` | 언어 전환 + `<html lang>`·title·URL·localStorage 동기화 |
| `src/hooks/useTheme.js` | 라이트/다크 상태 소유, `data-theme` 반영 |
| `src/components/ui/TechStack.jsx` (+`.module.css`) | 기술 스택 그룹 + 칩 렌더 (Project/Career 공유) |
| `src/components/ui/ProblemSolution.jsx` (+`.module.css`) | 문제/해결 쌍 렌더 (Project/Career 공유) |
| `src/components/Career/CareerDetail.jsx` (+`.module.css`) | 경력 1건의 상세 블록 |
| `src/components/Navbar/LanguageToggle.jsx` (+`.module.css`) | KO/EN 세그먼트 |
| `src/components/Navbar/ThemeToggle.jsx` (+`.module.css`) | 테마 아이콘 버튼 |

**수정**

| 경로 | 변경 |
|---|---|
| `DESIGN.md` | `colors.border-strong`, `spacing.screen`, `colorsDark` 블록, `components.chip`/`navbar` |
| `scripts/build-tokens.mjs` | `colorsDark` → `[data-theme="dark"]` 블록 생성 |
| `index.html` | FOUC 방지 인라인 스크립트, `<meta name="description">` |
| `src/main.jsx` | `./i18n.js` import |
| `src/content.js` | `getContent(lang)` + ko/en 이중 검증 |
| `src/sections.js` | 6개 → 4개, `label` → `labelKey` |
| `src/App.jsx` | `t(labelKey)`로 섹션 제목 렌더 |
| `src/test/setup.js` | `matchMedia` 스텁 |
| `src/components/ui/Section.module.css` | `min-height: 100svh` + 세로 중앙 정렬 |
| `src/components/ui/Chip.jsx` (+CSS) | `tone` prop, 6px 라운드, 대비 강화 |
| `src/components/Hero/*` | 요약 1문장 + 핵심 이력 3문장 3열 + CTA 3개 |
| `src/components/About/*` | 사진·인적사항 / 소개글 2단 |
| `src/components/Skills/*` | 2×2 그리드, 그룹 제목 확대 |
| `src/components/Career/Career.jsx` (+CSS) | 타임라인 → `CareerDetail` + 학력 |
| `src/components/Projects/ProjectDetail.jsx` (+CSS) | 공통 컴포넌트로 위임 |
| `src/components/Navbar/*` | 크기 확대, 토글 2개 |
| `src/components/Footer/Footer.jsx` | i18n 적용 |
| `AGENTS.md` | i18n 예외 한 줄 |

**삭제**: `src/components/Contact/` 전체 3개 파일, `src/data/*.js` 5개(하위 `ko/`·`en/`로 이동)

---

## Task 1: 디자인 토큰 이중화

**Files:**
- Modify: `DESIGN.md` (frontmatter)
- Modify: `scripts/build-tokens.mjs:19-57` (`tokensToCss`)
- Test: `scripts/build-tokens.test.js`

**Interfaces:**
- Consumes: 없음 (첫 태스크)
- Produces: CSS 변수 `--color-border-strong`, `--space-screen`, `[data-theme="dark"]` 블록 안의 모든 `--color-*`. 이후 모든 태스크가 이 변수들을 참조한다.

- [ ] **Step 1: 기존 테스트 내용 확인**

Run: `npx vitest run scripts/build-tokens.test.js`
Expected: PASS (현재 상태 기준선 확인)

- [ ] **Step 2: 실패하는 테스트 작성**

`scripts/build-tokens.test.js` 파일 끝에 추가한다. 파일 상단의 기존 import를 그대로 쓴다(`tokensToCss`가 이미 import되어 있다. 없으면 `import { tokensToCss } from './build-tokens.mjs';`를 추가한다).

```js
describe('다크 테마 토큰', () => {
  const tokens = {
    colors: { surface: '#FFFFFF', primary: '#111827' },
    colorsDark: { surface: '#0F1115', primary: '#E8EAED' },
    spacing: { md: '16px' },
    rounded: { sm: '6px' },
  };

  it('colorsDark를 [data-theme="dark"] 블록으로 내보낸다', () => {
    const css = tokensToCss(tokens);
    expect(css).toContain('[data-theme="dark"] {');
    expect(css).toContain('--color-surface: #0F1115;');
    expect(css).toContain('--color-primary: #E8EAED;');
  });

  it('라이트 값은 :root에 그대로 남는다', () => {
    const css = tokensToCss(tokens);
    const root = css.slice(css.indexOf(':root {'), css.indexOf('[data-theme="dark"] {'));
    expect(root).toContain('--color-surface: #FFFFFF;');
  });

  it('spacing과 rounded는 다크 블록에 중복되지 않는다', () => {
    const css = tokensToCss(tokens);
    const dark = css.slice(css.indexOf('[data-theme="dark"] {'));
    expect(dark).not.toContain('--space-md');
    expect(dark).not.toContain('--radius-sm');
  });

  it('colorsDark가 없으면 다크 블록을 만들지 않는다', () => {
    const css = tokensToCss({ colors: { surface: '#FFFFFF' } });
    expect(css).not.toContain('[data-theme="dark"]');
  });
});
```

- [ ] **Step 3: 테스트 실패 확인**

Run: `npx vitest run scripts/build-tokens.test.js`
Expected: FAIL — `expected '...' to contain '[data-theme="dark"] {'`

- [ ] **Step 4: `tokensToCss`에 다크 블록 생성 추가**

`scripts/build-tokens.mjs`의 `lines.push('}');`(42행, `:root` 블록을 닫는 줄) **바로 다음**에 아래를 삽입한다.

```js
  const dark = tokens.colorsDark ?? null;
  if (dark && Object.keys(dark).length > 0) {
    lines.push('', '[data-theme="dark"] {');
    for (const [name, value] of Object.entries(dark)) {
      lines.push(`  --color-${name}: ${resolveRef(value, tokens)};`);
    }
    lines.push('}');
  }
```

- [ ] **Step 5: 테스트 통과 확인**

Run: `npx vitest run scripts/build-tokens.test.js`
Expected: PASS (4 tests)

- [ ] **Step 6: `DESIGN.md` frontmatter 수정 — 라이트 팔레트**

`colors:` 블록의 `border: "#E5E7EB"` 줄 **바로 다음**에 추가한다.

```yaml
  border-strong: "#D1D5DB"
```

- [ ] **Step 7: `DESIGN.md` frontmatter 수정 — 다크 팔레트**

`colors:` 블록 전체가 끝난 직후(즉 `typography:` 줄 바로 앞)에 아래 블록을 삽입한다.

```yaml
colorsDark:
  primary: "#E8EAED"
  secondary: "#9BA1AC"
  tertiary: "#3B82F6"
  tertiary-hover: "#60A5FA"
  tertiary-soft: "#16233A"
  neutral: "#16181D"
  surface: "#0F1115"
  on-surface: "#E8EAED"
  on-primary: "#0F1115"
  border: "#2A2E37"
  border-strong: "#3A3F4A"
  text-muted: "#9BA1AC"
  text-subtle: "#7C8391"
  error: "#F87171"
```

- [ ] **Step 8: `DESIGN.md` frontmatter 수정 — spacing과 components**

`spacing:` 블록의 `container: 1080px` 줄 다음에 추가한다.

```yaml
  screen: 100svh
```

`components.chip` 블록 전체를 아래로 교체한다.

```yaml
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    border: "1px solid {colors.border-strong}"
    typography: "{typography.label-mono}"
    rounded: "{rounded.sm}"
    padding: 4px 12px
```

`components.navbar` 블록 전체를 아래로 교체한다.

```yaml
  navbar:
    backgroundColor: "{colors.surface}"
    height: 64px
    brandSize: 20px
    linkSize: 16px
```

- [ ] **Step 9: 토큰 재생성 및 확인**

Run: `npm run build:tokens`
Expected: `✓ src/styles/tokens.css 생성 완료`

Run: `grep -c "data-theme" src/styles/tokens.css`
Expected: `1`

Run: `grep "border-strong" src/styles/tokens.css`
Expected: `--color-border-strong: #D1D5DB;`와 `--color-border-strong: #3A3F4A;` 두 줄

- [ ] **Step 10: 전체 테스트 통과 확인**

Run: `npm test`
Expected: PASS (기존 테스트 모두 통과. `tokens.css`는 생성물이라 컴포넌트 테스트에 영향 없음)

- [ ] **Step 11: 커밋**

```bash
git add DESIGN.md scripts/build-tokens.mjs scripts/build-tokens.test.js src/styles/tokens.css
git commit -m "feat(tokens): 다크 팔레트 이중화와 칩·네비바 토큰 조정

colorsDark 블록을 [data-theme=\"dark\"]로 생성하고, border-strong·
space-screen 토큰을 추가한다. 칩은 캡슐에서 6px 라운드로 바꾼다."
```

---

## Task 2: i18n 인프라와 콘텐츠 ko/en 분리

**Files:**
- Create: `src/i18n.js`, `src/locales/ko.json`, `src/locales/en.json`
- Create: `src/data/ko/{profile,skills,career,education,projects}.js`
- Create: `src/data/en/{profile,skills,career,education,projects}.js`
- Create: `src/hooks/useContent.js`, `src/hooks/useLanguage.js`
- Delete: `src/data/{profile,skills,career,education,projects}.js`
- Modify: `src/content.js`, `src/main.jsx`, `src/sections.js`, `src/App.jsx`, `index.html`
- Modify: 모든 컴포넌트의 `content.js` import → `useContent()`
- Test: `src/content.test.js`

**Interfaces:**
- Consumes: Task 1의 토큰 (직접 참조 없음)
- Produces:
  - `src/i18n.js`: `default export i18n`, `SUPPORTED_LANGS: ['ko','en']`, `DEFAULT_LANG: 'ko'`, `normalizeLang(raw: string): 'ko'|'en'`, `detectLang(): 'ko'|'en'`
  - `src/content.js`: `getContent(lang: string): { profile, skills, career, projects, education }`, `content: { ko, en }`, `ContentError`
  - `src/hooks/useContent.js`: `useContent(): { profile, skills, career, projects, education }`
  - `src/hooks/useLanguage.js`: `useLanguage(): { lang: 'ko'|'en', setLang(next: 'ko'|'en'): void }`
  - `src/sections.js`: `sections: { id, labelKey, alt, Body }[]`, `sectionIds: string[]`

- [ ] **Step 1: 의존성 설치**

```bash
npm install i18next@^23.15.1 react-i18next@^15.0.2
```

Expected: `package.json`의 `dependencies`에 두 항목 추가

- [ ] **Step 2: 데이터 디렉터리 이동**

```bash
mkdir -p src/data/ko src/data/en
git mv src/data/profile.js src/data/ko/profile.js
git mv src/data/skills.js src/data/ko/skills.js
git mv src/data/career.js src/data/ko/career.js
git mv src/data/education.js src/data/ko/education.js
git mv src/data/projects.js src/data/ko/projects.js
```

- [ ] **Step 3: `src/data/ko/profile.js`를 최종 shape로 교체**

레거시 `tagline`·`about`은 이후 태스크에서 컴포넌트가 전환될 때까지 남겨둔다.

```js
export const profile = {
  name: '권승현',
  title: '풀스택 개발자',

  heroSummary:
    '서버 API부터 웹 화면, 인프라 운영까지 직접 다루며, 문제의 원인을 구조적으로 분석해 개선합니다.',
  heroHighlights: [
    '보안 플랫폼 기업 이노티움에서 1년 7개월간 서버 API와 관리자 웹을 개발했습니다.',
    '인증·보안 SaaS Compass를 2인 팀에서 서버·웹·인프라를 전담해 운영 중입니다.',
    'Refresh Token 재사용 탐지와 복합 인덱스로 보안과 성능을 구조적으로 개선했습니다.',
  ],
  aboutParagraphs: [
    '단순 구현에 그치지 않고 문제의 원인을 분석해 구조적으로 개선하는 개발자입니다.',
    '보안 플랫폼 기업 이노티움에서 Spring Boot 기반 서버 API와 관리자 웹을 개발하며 실제 운영 환경에서 발생하는 문제를 해결해왔습니다. 현재는 인증·보안 중심 SaaS를 Docker 기반 인프라와 CI/CD 위에서 직접 설계하고 운영하고 있습니다.',
  ],
  photo: '/profile.jpg',
  resumePdf: null,

  interests: ['인증·보안', '서버 성능 개선', 'DevOps·인프라'],
  email: 'r46t8yh547@gmail.com',
  phone: '010-6732-0826',
  location: '인천광역시 부평구',
  github: 'https://github.com/Winstring08',

  // 레거시: Task 6(Hero)·Task 7(About)에서 제거된다.
  tagline: '서버·웹·인프라를 아우르며, 문제를 구조적으로 분석하고 개선합니다.',
  about:
    '보안 플랫폼 기업에서 Spring Boot 기반 서버 API와 관리자 웹을 개발하며 실제 운영 환경의 문제를 해결해왔습니다. 단순 구현에 그치지 않고 문제의 원인을 분석해 구조적으로 개선하는 방식을 중요하게 생각하며, 현재는 인증·보안 중심 SaaS를 Docker·CI/CD 기반으로 직접 설계하고 운영하고 있습니다.',
};
```

- [ ] **Step 4: `src/data/en/profile.js` 작성**

```js
export const profile = {
  name: 'Seunghyun Kwon',
  title: 'Full-Stack Developer',

  heroSummary:
    'I work across server APIs, web interfaces, and infrastructure operations, tracing problems to their root cause and fixing them structurally.',
  heroHighlights: [
    'Built server APIs and admin web systems for 1 year and 7 months at Innotium, a security platform company.',
    'Currently own the server, web, and infrastructure of Compass, an authentication-focused SaaS, on a two-person team.',
    'Hardened security and cut query cost through refresh token reuse detection and composite indexing.',
  ],
  aboutParagraphs: [
    'I am a developer who traces problems to their root cause and fixes them structurally, rather than stopping at code that merely works.',
    'At Innotium, a security platform company, I built Spring Boot server APIs and admin web systems, resolving problems that surfaced in live production environments. I now design and operate an authentication-focused SaaS on Docker-based infrastructure with a CI/CD pipeline.',
  ],
  photo: '/profile.jpg',
  resumePdf: null,

  interests: ['Auth & Security', 'Server Performance', 'DevOps & Infrastructure'],
  email: 'r46t8yh547@gmail.com',
  phone: '010-6732-0826',
  location: 'Bupyeong-gu, Incheon, South Korea',
  github: 'https://github.com/Winstring08',

  // 레거시: Task 6(Hero)·Task 7(About)에서 제거된다.
  tagline: 'Server, web, and infrastructure — analyzing problems structurally and improving them.',
  about:
    'At a security platform company I built Spring Boot server APIs and admin web systems, resolving problems that surfaced in live production environments. I care about tracing problems to their root cause rather than stopping at a working implementation, and I now design and operate an authentication-focused SaaS on Docker and CI/CD.',
};
```

- [ ] **Step 5: `src/data/en/skills.js` 작성**

```js
export const skills = [
  { group: 'Backend', items: ['Java', 'Spring Boot', 'Spring Security', 'JPA', 'MyBatis', 'JWT', 'Lua'] },
  { group: 'Frontend', items: ['JavaScript', 'React', 'Next.js', 'jQuery', 'JSP/JSTL'] },
  { group: 'Database', items: ['MySQL', 'MariaDB', 'Redis', 'Oracle'] },
  { group: 'Infra & DevOps', items: ['Linux', 'Docker', 'Nginx', 'GitHub Actions', 'GCP'] },
];
```

- [ ] **Step 6: `src/data/en/career.js` 작성**

Task 10에서 양쪽 언어가 상세 shape로 교체된다. 지금은 현재 shape를 유지한다.

```js
export const career = [
  {
    period: '2023.06 – 2024.12',
    role: 'Backend & Admin Web Developer',
    org: 'Innotium',
    desc: 'Developed Spring Boot agent server REST APIs and a policy management web system. Designed CRUD APIs for collected process data, built VirusTotal-linked automatic scanning, implemented policy CSV import/export, and reduced repeated DB round-trips and full-scan LIKE searches.',
  },
];
```

- [ ] **Step 7: `src/data/en/education.js` 작성**

```js
export const education = [
  {
    period: '2022.09 – 2023.02',
    name: 'KOSTA',
    desc: 'Completed the Spring Framework developer training program with a front-end track',
  },
  {
    period: '2013.03 – 2016.02',
    name: 'Seoincheon High School',
    desc: 'Graduated',
  },
];
```

- [ ] **Step 8: `src/data/en/projects.js` 작성**

```js
export const projects = [
  {
    title: 'Compass',
    period: '2025.07 – present',
    team: '2 people',
    role: 'Server · Web · Infra',
    summary: 'A password manager built around credential sharing',
    links: [{ label: 'Service', url: 'https://compasslock.com/v1' }],
    stack: [
      {
        group: 'Backend',
        items: [
          'Java 17',
          'Spring Boot 3.4.1',
          'Spring Security 6',
          'JWT',
          'JPA 3.4.1',
          'MyBatis 3',
          'Lua 5.1',
          'Flyway 10.20.1',
          'Swagger 2.7.0',
        ],
      },
      { group: 'Frontend', items: ['JavaScript', 'React', 'Next.js', 'i18n'] },
      { group: 'Database', items: ['MySQL 8.0', 'Redis 7'] },
      { group: 'Infra', items: ['Ubuntu 22.04', 'Docker 29.1.3', 'Nginx', 'GCP'] },
    ],
    highlights: [
      'Implemented JWT authentication and authorization on Spring Security, with API access control through a JwtFilter',
      'Kept schema history consistent across deployment environments with Flyway-based versioning',
      'Ran a multi-container stack (mysql · redis · api · nginx · web) with Docker Compose on GCP Linux',
    ],
    problems: [
      {
        problem: 'A stolen refresh token could be replayed against the service',
        solution:
          'Implemented atomic rotate and reuse-detection operations in Redis Lua so that a detected replay immediately revokes the session, containing the blast radius',
      },
      {
        problem: 'Bulk sharing and notification writes multiplied JPA calls and DB round-trips',
        solution: 'Moved multi-row work to MyBatis batch insert/delete, cutting round-trips and raising throughput',
      },
      {
        problem: 'Expired credential-sharing rows accumulated without bound',
        solution: 'Added a scheduled batch deletion job that clears expired rows automatically',
      },
      {
        problem: 'Friend, notification, and credential list queries fell back to full table scans',
        solution: 'Introduced composite indexes derived from the actual query patterns, improving list latency and response stability',
      },
      {
        problem: 'Every GitHub Release required editing the download link by hand',
        solution:
          'Introduced a latest.json metadata file that the landing page fetches, so the installer URL always resolves to the newest release',
      },
    ],
    thumbnail: null,
  },
  {
    title: 'Fruit Fruit',
    period: '2022.12 – 2023.02',
    team: '6 people',
    role: 'Backend · Web',
    summary: 'A direct-trade marketplace for agricultural products',
    links: [],
    stack: [
      { group: 'Backend', items: ['Java 17', 'Spring Boot 3.2', 'MyBatis 3'] },
      { group: 'Frontend', items: ['JavaScript', 'JSP', 'Thymeleaf'] },
      { group: 'Database', items: ['Oracle'] },
    ],
    highlights: [
      'Built sign-up, login, and account management',
      'Developed the order lifecycle including order requests and seller acceptance',
      'Implemented customer support and admin features: notices, events, reports, and inquiries',
      'Added event-driven user notifications on transaction state changes',
    ],
    problems: [],
    thumbnail: null,
  },
];
```

- [ ] **Step 9: `src/locales/ko.json` 작성**

```json
{
  "meta": {
    "title": "권승현 · 풀스택 개발자 포트폴리오",
    "description": "서버 API부터 웹 화면, 인프라 운영까지 직접 다루는 풀스택 개발자 권승현의 포트폴리오입니다."
  },
  "section": {
    "about": "About",
    "skills": "Skills",
    "career": "Career",
    "projects": "Projects"
  },
  "nav": {
    "label": "주요 메뉴",
    "menuOpen": "메뉴 열기",
    "menuClose": "메뉴 닫기",
    "language": "언어 선택",
    "themeToDark": "다크 모드로 전환",
    "themeToLight": "라이트 모드로 전환"
  },
  "hero": {
    "contact": "연락하기",
    "github": "GitHub",
    "resume": "이력서 PDF"
  },
  "about": {
    "photoAlt": "권승현 프로필 사진",
    "email": "EMAIL",
    "phone": "PHONE",
    "location": "LOCATION",
    "github": "GitHub ↗",
    "resume": "이력서 PDF ↓",
    "phoneAria": "전화 {{phone}}"
  },
  "block": {
    "stack": "기술 스택",
    "duties": "담당 업무",
    "highlights": "구현",
    "issues": "이슈 & 해결",
    "problem": "문제",
    "solution": "해결",
    "education": "학력"
  },
  "footer": {
    "toTop": "맨 위로 ↑"
  }
}
```

- [ ] **Step 10: `src/locales/en.json` 작성**

```json
{
  "meta": {
    "title": "Seunghyun Kwon · Full-Stack Developer Portfolio",
    "description": "Portfolio of Seunghyun Kwon, a full-stack developer working across server APIs, web interfaces, and infrastructure operations."
  },
  "section": {
    "about": "About",
    "skills": "Skills",
    "career": "Career",
    "projects": "Projects"
  },
  "nav": {
    "label": "Main menu",
    "menuOpen": "Open menu",
    "menuClose": "Close menu",
    "language": "Select language",
    "themeToDark": "Switch to dark mode",
    "themeToLight": "Switch to light mode"
  },
  "hero": {
    "contact": "Get in touch",
    "github": "GitHub",
    "resume": "Resume PDF"
  },
  "about": {
    "photoAlt": "Profile photo of Seunghyun Kwon",
    "email": "EMAIL",
    "phone": "PHONE",
    "location": "LOCATION",
    "github": "GitHub ↗",
    "resume": "Resume PDF ↓",
    "phoneAria": "Phone {{phone}}"
  },
  "block": {
    "stack": "Tech Stack",
    "duties": "Responsibilities",
    "highlights": "Implementation",
    "issues": "Issues & Solutions",
    "problem": "Issue",
    "solution": "Solution",
    "education": "Education"
  },
  "footer": {
    "toTop": "Back to top ↑"
  }
}
```

- [ ] **Step 11: `src/i18n.js` 작성**

```js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ko from './locales/ko.json';
import en from './locales/en.json';

export const SUPPORTED_LANGS = ['ko', 'en'];
export const DEFAULT_LANG = 'ko';
const STORAGE_KEY = 'lang';

// i18next는 'en-US' 같은 지역 코드를 그대로 넘겨줄 수 있다.
// 콘텐츠 조회 키는 항상 2글자로 좁힌다.
export function normalizeLang(raw) {
  const short = typeof raw === 'string' ? raw.slice(0, 2).toLowerCase() : '';
  return SUPPORTED_LANGS.includes(short) ? short : DEFAULT_LANG;
}

// 우선순위: ?lang= → localStorage → 브라우저 언어 → ko
// localStorage는 시크릿 모드나 저장소 차단 환경에서 접근만으로 예외를 던진다.
export function detectLang() {
  if (typeof window === 'undefined') return DEFAULT_LANG;

  const query = new URLSearchParams(window.location.search).get(STORAGE_KEY);
  if (SUPPORTED_LANGS.includes(query)) return query;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // 저장소 접근 불가 — 다음 단계로 넘어간다.
  }

  const nav = window.navigator?.language;
  const short = typeof nav === 'string' ? nav.slice(0, 2).toLowerCase() : '';
  if (SUPPORTED_LANGS.includes(short)) return short;

  return DEFAULT_LANG;
}

i18n.use(initReactI18next).init({
  resources: {
    ko: { translation: ko },
    en: { translation: en },
  },
  lng: detectLang(),
  fallbackLng: DEFAULT_LANG,
  interpolation: { escapeValue: false },
});

export default i18n;
```

- [ ] **Step 12: `src/content.js`를 ko/en 이중 검증으로 교체**

기존 헬퍼(`str`, `strArray`, `optStr`, `validateStack`, `validateProblems`, `validateLinks`)와 `ContentError`는 그대로 둔다. `validateProfile`을 아래로 교체하고, 파일 **맨 끝의 export 5줄**을 아래 블록으로 교체한다.

```js
export function validateProfile(raw) {
  if (raw == null || typeof raw !== 'object') {
    throw new ContentError('content: profile 은 객체여야 합니다');
  }
  const email = str(raw.email, 'profile.email');
  if (!email.includes('@')) {
    throw new ContentError(`content: profile.email 은 이메일 형식이어야 합니다 (받은 값: ${email})`);
  }
  return {
    name: str(raw.name, 'profile.name'),
    title: str(raw.title, 'profile.title'),
    heroSummary: str(raw.heroSummary, 'profile.heroSummary'),
    heroHighlights: strArray(raw.heroHighlights, 'profile.heroHighlights', { min: 3 }),
    aboutParagraphs: strArray(raw.aboutParagraphs, 'profile.aboutParagraphs', { min: 2 }),
    photo: str(raw.photo, 'profile.photo'),
    resumePdf: optStr(raw.resumePdf),
    interests: strArray(raw.interests ?? [], 'profile.interests'),
    email,
    github: str(raw.github, 'profile.github'),
    phone: optStr(raw.phone),
    location: optStr(raw.location),
    // 레거시: Task 6·7에서 제거된다.
    tagline: str(raw.tagline, 'profile.tagline'),
    about: str(raw.about, 'profile.about'),
  };
}
```

파일 맨 끝의 기존 export 5줄을 지우고 아래로 교체한다. 상단의 `import { profile as rawProfile } from './data/profile.js';` 등 5줄도 아래 import로 교체한다.

```js
// 파일 상단 import 교체
import { profile as koProfile } from './data/ko/profile.js';
import { skills as koSkills } from './data/ko/skills.js';
import { career as koCareer } from './data/ko/career.js';
import { projects as koProjects } from './data/ko/projects.js';
import { education as koEducation } from './data/ko/education.js';
import { profile as enProfile } from './data/en/profile.js';
import { skills as enSkills } from './data/en/skills.js';
import { career as enCareer } from './data/en/career.js';
import { projects as enProjects } from './data/en/projects.js';
import { education as enEducation } from './data/en/education.js';
```

```js
// 파일 맨 끝 export 교체
function validateAll(raw, lang) {
  try {
    return {
      profile: validateProfile(raw.profile),
      skills: validateSkills(raw.skills),
      career: validateCareer(raw.career),
      projects: validateProjects(raw.projects),
      education: validateEducation(raw.education),
    };
  } catch (e) {
    // 어느 언어에서 깨졌는지 모르면 5개 파일을 다 뒤져야 한다.
    throw new ContentError(`[${lang}] ${e.message}`);
  }
}

// ko/en 두 벌을 모듈 로드 시점에 모두 검증한다.
// 한국어만 고치고 영어를 빠뜨리면 dev/build/test가 즉시 실패한다.
export const content = {
  ko: validateAll(
    { profile: koProfile, skills: koSkills, career: koCareer, projects: koProjects, education: koEducation },
    'ko',
  ),
  en: validateAll(
    { profile: enProfile, skills: enSkills, career: enCareer, projects: enProjects, education: enEducation },
    'en',
  ),
};

export function getContent(lang) {
  const short = typeof lang === 'string' ? lang.slice(0, 2).toLowerCase() : '';
  return content[short] ?? content.ko;
}
```

- [ ] **Step 13: `src/hooks/useContent.js` 작성**

```js
import { useTranslation } from 'react-i18next';
import { getContent } from '../content.js';

// 현재 언어의 검증된 이력서 콘텐츠를 반환한다.
// UI 문자열은 이 훅이 아니라 useTranslation()의 t()를 쓴다.
export function useContent() {
  const { i18n } = useTranslation();
  return getContent(i18n.language);
}
```

- [ ] **Step 14: `src/hooks/useLanguage.js` 작성**

```js
import { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { normalizeLang } from '../i18n.js';

const STORAGE_KEY = 'lang';

// 언어 상태의 소유자는 i18next다. 이 훅은 전환 함수와,
// 전환에 딸려와야 하는 문서 수준 부수효과(html lang·title·description·URL·저장소)를 담당한다.
export function useLanguage() {
  const { i18n, t } = useTranslation();
  const lang = normalizeLang(i18n.language);

  const setLang = useCallback(
    (next) => {
      i18n.changeLanguage(next);
    },
    [i18n],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('meta.title');

    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('meta.description'));

    // pushState가 아닌 replaceState를 쓴다. 뒤로 가기가 언어 전환 이력으로 채워지면 안 된다.
    const url = new URL(window.location.href);
    url.searchParams.set(STORAGE_KEY, lang);
    window.history.replaceState(null, '', url);

    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // 저장소 접근 불가 — 이번 세션에서만 언어가 유지된다.
    }
  }, [lang, t]);

  return { lang, setLang };
}
```

- [ ] **Step 15: `src/main.jsx`에 i18n import 추가**

기존 import 목록의 마지막 줄 다음에 추가한다. 부수효과 import이므로 다른 import보다 뒤에 두되 `App` 렌더보다는 앞이어야 한다.

```js
import './i18n.js';
```

- [ ] **Step 16: `index.html`에 description 메타 추가**

`<title>` 줄 바로 다음에 추가한다.

```html
    <meta name="description" content="서버 API부터 웹 화면, 인프라 운영까지 직접 다루는 풀스택 개발자 권승현의 포트폴리오입니다." />
```

- [ ] **Step 17: `src/sections.js`의 label을 labelKey로 교체**

`sections` 배열을 아래로 교체한다. 주석은 유지하되 `label` 설명 부분만 고친다.

```js
export const sections = [
  { id: 'about', labelKey: 'section.about', alt: false, Body: About },
  { id: 'skills', labelKey: 'section.skills', alt: true, Body: Skills },
  { id: 'career', labelKey: 'section.career', alt: false, Body: Career },
  { id: 'projects', labelKey: 'section.projects', alt: true, Body: Projects },
  { id: 'education', labelKey: 'section.education', alt: false, Body: Education },
  { id: 'contact', labelKey: 'section.contact', alt: true, Body: Contact },
];
```

`education`·`contact`는 Task 7에서 제거된다. 지금은 남겨두므로 `ko.json`·`en.json`의 `section` 객체에 임시 키 2개를 추가한다.

`src/locales/ko.json`의 `section` 객체에 추가:
```json
    "education": "Education",
    "contact": "Contact"
```

`src/locales/en.json`의 `section` 객체에 동일하게 추가:
```json
    "education": "Education",
    "contact": "Contact"
```

- [ ] **Step 18: `src/App.jsx`에서 labelKey 번역**

```jsx
import { useTranslation } from 'react-i18next';
import { Navbar } from './components/Navbar/Navbar.jsx';
import { Hero } from './components/Hero/Hero.jsx';
import { Footer } from './components/Footer/Footer.jsx';
import { Section } from './components/ui/Section.jsx';
import { sections } from './sections.js';

export default function App() {
  const { t } = useTranslation();
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {sections.map(({ id, labelKey, alt, Body }) => (
          <Section key={id} id={id} title={t(labelKey)} alt={alt}>
            <Body />
          </Section>
        ))}
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 19: 컴포넌트 6개를 `useContent()`로 전환**

각 파일에서 `import { X } from '../../content.js';`를 지우고 `useContent()` 호출로 바꾼다.

`src/components/About/About.jsx`:
```jsx
import { useContent } from '../../hooks/useContent.js';
import { Chip } from '../ui/Chip.jsx';
import styles from './About.module.css';

export function About() {
  const { profile } = useContent();
  return (
    <>
      <p className={`${styles.lead} type-body-lg`}>{profile.about}</p>
      <div className={styles.interests}>
        {profile.interests.map((it) => <Chip key={it}>{it}</Chip>)}
      </div>
    </>
  );
}
```

`src/components/Skills/Skills.jsx`: 1행을 `import { useContent } from '../../hooks/useContent.js';`로 바꾸고 함수 첫 줄에 `const { skills } = useContent();`를 넣는다.

`src/components/Career/Career.jsx`: 동일하게 `const { career } = useContent();`.

`src/components/Education/Education.jsx`: 동일하게 `const { education } = useContent();`.

`src/components/Projects/Projects.jsx`: 동일하게 `const { projects } = useContent();`.

`src/components/Footer/Footer.jsx`:
```jsx
import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import styles from './Footer.module.css';

export function Footer() {
  const { t } = useTranslation();
  const { profile } = useContent();
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className="type-body-sm">© {new Date().getFullYear()} {profile.name}</span>
        <a href="#top" className="type-body-sm">{t('footer.toTop')}</a>
      </div>
    </footer>
  );
}
```

`src/components/Contact/Contact.jsx`: 모듈 레벨 `telHref` 계산이 `profile`을 참조하므로 함수 안으로 옮긴다. Task 7에서 삭제될 파일이지만 그때까지 동작해야 한다.
```jsx
import { useContent } from '../../hooks/useContent.js';
import { Button } from '../ui/Button.jsx';
import styles from './Contact.module.css';

export function Contact() {
  const { profile } = useContent();
  const telHref = profile.phone ? `tel:${profile.phone.replace(/[^0-9+]/g, '')}` : null;
  // 이하 기존 JSX 그대로. profile.resumeUrl 참조는 profile.resumePdf로 바꾼다.
}
```
`Contact.jsx` 안의 `profile.resumeUrl` 두 곳을 `profile.resumePdf`로 바꾼다.

`src/components/Hero/Hero.jsx`: `const { profile } = useContent();`로 바꾸고 `href="#contact"`는 이 태스크에서 유지한다(Task 7에서 `#about`으로 바뀐다).

- [ ] **Step 19-a: 테스트 기본 언어를 한국어로 고정**

**이 단계를 빠뜨리면 이후 모든 테스트가 영어로 돌아간다.** jsdom의 `navigator.language`는 `'en-US'`이고 `window.location.search`는 비어 있으므로, `detectLang()`이 영어를 고른다. 테스트는 한국어를 기준으로 문자열을 검증하므로 명시적으로 고정한다.

`src/test/setup.js`를 아래로 교체한다.

```js
import { beforeEach } from 'vitest';
import '@testing-library/jest-dom';

// jsdom의 navigator.language는 'en-US'다. 고정하지 않으면 detectLang()이
// 영어를 골라 모든 한국어 문자열 검증이 깨진다.
// setupFiles는 테스트 모듈 그래프보다 먼저 실행되므로, 여기서 저장값을 심으면
// i18n.js가 초기화될 때 이 값을 읽는다.
window.localStorage.setItem('lang', 'ko');

const i18n = (await import('../i18n.js')).default;

// localStorage를 비우는 테스트가 있으므로 매 테스트 전에 언어를 되돌린다.
beforeEach(async () => {
  await i18n.changeLanguage('ko');
});
```

- [ ] **Step 19-b: 기존 테스트의 content.js import 전환**

`content.js`에서 `profile`·`skills`·`career`·`projects`·`education` named export가 사라졌다. 이를 import하는 파일 6개를 `getContent('ko')`로 바꾼다.

`src/components/About/About.test.jsx`, `Career.test.jsx`, `Contact.test.jsx`, `Education.test.jsx`, `Hero.test.jsx`, `Projects.test.jsx`의 4행을 각각 아래 형태로 교체한다.

```jsx
// About.test.jsx / Contact.test.jsx / Hero.test.jsx
import { getContent } from '../../content.js';
const profile = getContent('ko').profile;
```

```jsx
// Career.test.jsx
import { getContent } from '../../content.js';
const career = getContent('ko').career;
```

```jsx
// Education.test.jsx
import { getContent } from '../../content.js';
const education = getContent('ko').education;
```

```jsx
// Projects.test.jsx
import { getContent } from '../../content.js';
const projects = getContent('ko').projects;
```

`const` 선언은 `import` 줄들 다음, `describe` 앞에 둔다.

- [ ] **Step 19-c: `content.test.js`의 기존 테스트 수정**

`src/content.test.js`의 import 블록(1–11행)을 아래로 교체한다.

```js
import { describe, it, expect } from 'vitest';
import { getContent, validateProfile, validateProjects, ContentError } from './content.js';

const { profile, skills, career, projects, education } = getContent('ko');
```

`'선택 필드가 없으면 null 로 정규화한다'` 테스트 본문을 아래로 교체한다. 새 필수 필드(`heroSummary`·`heroHighlights`·`aboutParagraphs`·`photo`)가 없으면 검증이 먼저 throw하므로 채워야 한다. `resumeUrl`은 `resumePdf`로 바뀌었다.

```js
  it('선택 필드가 없으면 null 로 정규화한다', () => {
    const p = validateProfile({
      name: 'n',
      title: 't',
      heroSummary: 's',
      heroHighlights: ['a', 'b', 'c'],
      aboutParagraphs: ['p1', 'p2'],
      photo: '/x.jpg',
      tagline: 'g',
      about: 'a',
      interests: [],
      email: 'x@y.com',
      github: 'https://github.com/x',
      // phone, location, resumePdf 없음
    });
    expect(p.phone).toBeNull();
    expect(p.location).toBeNull();
    expect(p.resumePdf).toBeNull();
  });
```

`tagline`·`about`은 Task 6·7에서 검증이 빠지므로, 그때 이 테스트 객체에서도 두 줄을 지운다.

- [ ] **Step 20: 실패하는 테스트 작성 — 두 언어 키 일치**

`src/content.test.js` 파일 끝에 추가한다.

```js
import { content, getContent } from './content.js';

describe('ko/en 콘텐츠 대칭성', () => {
  it('두 언어가 같은 최상위 키를 갖는다', () => {
    expect(Object.keys(content.ko).sort()).toEqual(Object.keys(content.en).sort());
  });

  it('profile이 두 언어에서 같은 필드 집합을 갖는다', () => {
    expect(Object.keys(content.ko.profile).sort()).toEqual(Object.keys(content.en.profile).sort());
  });

  it('projects 개수와 순서가 두 언어에서 같다', () => {
    expect(content.en.projects).toHaveLength(content.ko.projects.length);
    expect(content.en.projects.map((p) => p.title)).toEqual(content.ko.projects.map((p) => p.title));
  });

  it('education 개수가 두 언어에서 같다', () => {
    expect(content.en.education).toHaveLength(content.ko.education.length);
  });

  it('getContent는 지역 코드를 2글자로 좁힌다', () => {
    expect(getContent('en-US')).toBe(content.en);
    expect(getContent('ko-KR')).toBe(content.ko);
  });

  it('getContent는 모르는 언어에서 한국어로 폴백한다', () => {
    expect(getContent('fr')).toBe(content.ko);
    expect(getContent(undefined)).toBe(content.ko);
  });
});

describe('locale 리소스 대칭성', () => {
  const flatten = (obj, prefix = '') =>
    Object.entries(obj).flatMap(([k, v]) =>
      typeof v === 'object' && v !== null ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`],
    );

  it('ko.json과 en.json이 같은 키 집합을 갖는다', async () => {
    const ko = (await import('./locales/ko.json')).default;
    const en = (await import('./locales/en.json')).default;
    expect(flatten(en).sort()).toEqual(flatten(ko).sort());
  });
});
```

- [ ] **Step 21: 테스트 실행**

Run: `npm test`
Expected: PASS. 실패하면 메시지가 어느 언어·어느 필드가 어긋났는지 알려주므로 그대로 고친다. `About.test.jsx`는 `profile.about`을 계속 쓰므로 통과한다.

- [ ] **Step 22: 개발 서버로 육안 확인**

Run: `npm run dev`
브라우저에서 `http://localhost:5173/?lang=en` 접속.
Expected: 섹션 제목과 푸터가 영어, 본문 콘텐츠가 영어. `?lang=ko`로 바꾸면 한국어.

- [ ] **Step 23: 커밋**

```bash
git add -A
git commit -m "feat(i18n): react-i18next 기반 한국어/영어 이중 콘텐츠 구조

UI 문자열은 locales/*.json, 이력서 콘텐츠는 data/{ko,en}/*.js로 나눈다.
content.js가 두 언어를 모듈 로드 시점에 모두 검증해 번역 누락을 빌드에서 잡는다."
```

---

## Task 3: 다크 모드 상태와 FOUC 방지

**Files:**
- Create: `src/hooks/useTheme.js`, `src/hooks/useTheme.test.jsx`
- Modify: `index.html`, `src/test/setup.js`

**Interfaces:**
- Consumes: Task 1의 `[data-theme="dark"]` CSS 블록
- Produces: `src/hooks/useTheme.js`: `useTheme(): { theme: 'light'|'dark', toggle(): void }`. `document.documentElement.dataset.theme`을 항상 현재 테마로 유지한다.

- [ ] **Step 1: 테스트 환경에 matchMedia 스텁 추가**

jsdom은 `window.matchMedia`를 구현하지 않는다. Task 2에서 만든 언어 고정 로직을 유지한 채 스텁을 더한다. `src/test/setup.js` 전체를 아래로 교체한다.

```js
import { beforeEach } from 'vitest';
import '@testing-library/jest-dom';

// jsdom의 navigator.language는 'en-US'다. 고정하지 않으면 detectLang()이
// 영어를 골라 모든 한국어 문자열 검증이 깨진다.
window.localStorage.setItem('lang', 'ko');

// jsdom에는 matchMedia가 없다. useTheme·useReveal이 이 API를 쓰므로 최소 스텁을 심는다.
// 기본값은 라이트(matches: false). 다크를 테스트할 때는 개별 테스트에서 덮어쓴다.
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}

const i18n = (await import('../i18n.js')).default;

beforeEach(async () => {
  await i18n.changeLanguage('ko');
});
```

- [ ] **Step 2: 실패하는 테스트 작성**

`src/hooks/useTheme.test.jsx` 생성.

```jsx
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme.js';

function mockMatchMedia(matches) {
  const listeners = new Set();
  window.matchMedia = vi.fn(() => ({
    matches,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (_, cb) => listeners.add(cb),
    removeEventListener: (_, cb) => listeners.delete(cb),
  }));
  return {
    emit(next) {
      listeners.forEach((cb) => cb({ matches: next }));
    },
  };
}

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('저장값이 없으면 시스템 설정을 따른다', () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('저장값이 있으면 시스템 설정보다 우선한다', () => {
    mockMatchMedia(true);
    localStorage.setItem('theme', 'light');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
  });

  it('토글하면 테마가 뒤집히고 저장된다', () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');

    act(() => result.current.toggle());

    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('저장값이 없는 동안에는 시스템 설정 변화를 따라간다', () => {
    const mq = mockMatchMedia(false);
    const { result } = renderHook(() => useTheme());

    act(() => mq.emit(true));

    expect(result.current.theme).toBe('dark');
  });

  it('토글로 고정한 뒤에는 시스템 설정 변화를 무시한다', () => {
    const mq = mockMatchMedia(false);
    const { result } = renderHook(() => useTheme());

    act(() => result.current.toggle());
    act(() => mq.emit(false));

    expect(result.current.theme).toBe('dark');
  });

  it('localStorage 접근이 막혀도 라이트로 동작한다', () => {
    mockMatchMedia(false);
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    spy.mockRestore();
  });
});
```

- [ ] **Step 3: 테스트 실패 확인**

Run: `npx vitest run src/hooks/useTheme.test.jsx`
Expected: FAIL — `Failed to resolve import "./useTheme.js"`

- [ ] **Step 4: `src/hooks/useTheme.js` 구현**

```js
import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'theme';
const QUERY = '(prefers-color-scheme: dark)';

// localStorage는 시크릿 모드나 저장소 차단 환경에서 접근만으로 예외를 던진다.
function readStored() {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === 'dark' || v === 'light' ? v : null;
  } catch {
    return null;
  }
}

function systemTheme() {
  return window.matchMedia?.(QUERY).matches ? 'dark' : 'light';
}

// 저장값이 없으면 시스템 설정을 실시간으로 따라가고,
// 사용자가 한 번이라도 토글하면 그 선택을 고정한다(pinned).
// 3상태(system/light/dark) UI는 만들지 않는다 — 이력서 사이트에서 과한 결정이다.
export function useTheme() {
  const [pinned, setPinned] = useState(() => readStored() !== null);
  const [theme, setTheme] = useState(() => readStored() ?? systemTheme());

  useEffect(() => {
    if (pinned) return undefined;
    const mq = window.matchMedia?.(QUERY);
    if (!mq?.addEventListener) return undefined;
    const onChange = (e) => setTheme(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [pinned]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // 저장 실패 — 이번 세션에서만 유지된다.
      }
      return next;
    });
    setPinned(true);
  }, []);

  return { theme, toggle };
}
```

- [ ] **Step 5: 테스트 통과 확인**

Run: `npx vitest run src/hooks/useTheme.test.jsx`
Expected: PASS (6 tests)

- [ ] **Step 6: `index.html`에 FOUC 방지 스크립트 추가**

`<head>`의 마지막 `<link ... JetBrains+Mono ...>` 줄 다음에 추가한다.

```html
    <!-- React 마운트 전에 테마를 확정한다. 이 스크립트가 없으면
         다크 모드 사용자가 흰 화면 한 프레임을 보게 된다.
         localStorage 접근은 저장소 차단 환경에서 예외를 던지므로 감싼다. -->
    <script>
      (function () {
        try {
          var saved = localStorage.getItem('theme');
          var dark = saved
            ? saved === 'dark'
            : window.matchMedia('(prefers-color-scheme: dark)').matches;
          document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        } catch (e) {
          document.documentElement.dataset.theme = 'light';
        }
      })();
    </script>
```

- [ ] **Step 7: 전체 테스트 통과 확인**

Run: `npm test`
Expected: PASS

- [ ] **Step 8: 커밋**

```bash
git add src/hooks/useTheme.js src/hooks/useTheme.test.jsx src/test/setup.js index.html
git commit -m "feat(theme): 다크 모드 상태 훅과 FOUC 방지 스크립트

저장값이 없으면 시스템 설정을 따라가고, 토글하면 그 선택을 고정한다.
React 마운트 전에 data-theme을 확정해 흰 화면 깜빡임을 막는다."
```

---

## Task 4: 네비바 확대와 토글 2개

**Files:**
- Create: `src/components/Navbar/LanguageToggle.jsx`, `LanguageToggle.module.css`
- Create: `src/components/Navbar/ThemeToggle.jsx`, `ThemeToggle.module.css`
- Modify: `src/components/Navbar/Navbar.jsx`, `Navbar.module.css`
- Test: `src/components/Navbar/Navbar.test.jsx`

**Interfaces:**
- Consumes: `useTheme()` (Task 3), `useLanguage()` (Task 2), `sections[].labelKey` (Task 2)
- Produces: `LanguageToggle` (props 없음), `ThemeToggle` (props 없음). 둘 다 자체적으로 훅을 호출한다.

- [ ] **Step 1: 실패하는 테스트 작성**

`src/components/Navbar/Navbar.test.jsx`를 아래로 교체한다.

```jsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Navbar } from './Navbar.jsx';
import i18n from '../../i18n.js';

describe('Navbar', () => {
  beforeEach(async () => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    await i18n.changeLanguage('ko');
  });

  it('이름과 섹션 링크를 렌더한다', () => {
    render(<Navbar />);
    expect(screen.getByRole('link', { name: '권승현' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Projects' })).toBeInTheDocument();
  });

  it('EN 버튼을 누르면 언어가 영어로 바뀐다', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: 'EN' }));

    expect(i18n.language).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('현재 언어 버튼에 aria-current를 단다', () => {
    render(<Navbar />);
    expect(screen.getByRole('button', { name: 'KO' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'EN' })).not.toHaveAttribute('aria-current');
  });

  it('테마 토글을 누르면 data-theme이 바뀐다', async () => {
    const user = userEvent.setup();
    render(<Navbar />);

    await user.click(screen.getByRole('button', { name: '다크 모드로 전환' }));

    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
```

`@testing-library/user-event`가 없으면 설치한다.

```bash
npm install --save-dev @testing-library/user-event@^14.5.2
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Navbar/Navbar.test.jsx`
Expected: FAIL — `Unable to find an accessible element with the role "button" and name "EN"`

- [ ] **Step 3: `LanguageToggle` 구현**

`src/components/Navbar/LanguageToggle.jsx`:
```jsx
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../hooks/useLanguage.js';
import { SUPPORTED_LANGS } from '../../i18n.js';
import styles from './LanguageToggle.module.css';

export function LanguageToggle() {
  const { t } = useTranslation();
  const { lang, setLang } = useLanguage();

  return (
    <div className={styles.group} role="group" aria-label={t('nav.language')}>
      {SUPPORTED_LANGS.map((code) => (
        <button
          key={code}
          type="button"
          className={`${styles.item} type-label-mono ${lang === code ? styles.active : ''}`}
          aria-current={lang === code ? 'true' : undefined}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
```

`src/components/Navbar/LanguageToggle.module.css`:
```css
.group {
  display: flex;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  overflow: hidden;
}

.item {
  padding: var(--space-xs) var(--space-sm);
  background: transparent;
  border: none;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.item:hover {
  background: var(--color-neutral);
}

.active {
  background: var(--color-tertiary-soft);
  color: var(--color-tertiary);
}
```

- [ ] **Step 4: `ThemeToggle` 구현**

`src/components/Navbar/ThemeToggle.jsx`:
```jsx
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme.js';
import styles from './ThemeToggle.module.css';

export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={isDark ? t('nav.themeToLight') : t('nav.themeToDark')}
      onClick={toggle}
    >
      <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
    </button>
  );
}
```

`src/components/Navbar/ThemeToggle.module.css`:
```css
.toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--space-lg);
  height: var(--space-lg);
  padding: 0;
  background: transparent;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-primary);
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.18s ease;
}

.toggle:hover {
  background: var(--color-neutral);
}
```

- [ ] **Step 5: `Navbar.jsx` 교체**

```jsx
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sections, sectionIds } from '../../sections.js';
import { useActiveSection } from '../../hooks/useActiveSection.js';
import { useContent } from '../../hooks/useContent.js';
import { LanguageToggle } from './LanguageToggle.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import styles from './Navbar.module.css';

export function Navbar() {
  const { t } = useTranslation();
  const { profile } = useContent();
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);

  // active는 스크롤에 따라 자주 바뀌므로 Navbar도 자주 리렌더된다.
  // 링크마다 새 클로저를 만들지 않도록 핸들러를 안정적으로 유지한다.
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label={t('nav.label')}>
        <a href="#top" className={styles.brand}>{profile.name}</a>

        <div className={styles.right}>
          <ul className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
            {sections.map(({ id, labelKey }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`type-body-md ${active === id ? styles.active : ''}`}
                  aria-current={active === id ? 'true' : undefined}
                  onClick={close}
                >
                  {t(labelKey)}
                </a>
              </li>
            ))}
            {/* 모바일 메뉴 안의 언어 토글. 열렸을 때만 렌더한다 —
                CSS로 숨기기만 하면 DOM에 두 벌이 남아 getByRole이 중복 매칭된다. */}
            {open ? (
              <li className={styles.langInMenu}>
                <LanguageToggle />
              </li>
            ) : null}
          </ul>

          <div className={styles.controls}>
            <div className={styles.langOnDesktop}>
              <LanguageToggle />
            </div>
            <ThemeToggle />
          </div>

          <button
            className={`${styles.toggle} type-body-lg`}
            aria-expanded={open}
            aria-label={open ? t('nav.menuClose') : t('nav.menuOpen')}
            onClick={toggle}
          >
            ☰
          </button>
        </div>
      </nav>
    </header>
  );
}
```

- [ ] **Step 6: `Navbar.module.css` 교체**

```css
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--space-xl);
  background: color-mix(in srgb, var(--color-surface) 88%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--color-border);
  z-index: 50;
}

.inner {
  max-width: var(--space-container);
  height: 100%;
  margin-inline: auto;
  padding-inline: clamp(var(--space-md), 5vw, var(--space-lg));
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.right {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.links {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  margin: 0;
}

.links a {
  color: var(--color-text-muted);
  transition: color 0.18s ease;
}

.links a:hover,
.links a.active {
  color: var(--color-tertiary);
}

.controls {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding-left: var(--space-md);
  border-left: 1px solid var(--color-border);
}

.langInMenu {
  display: none;
}

.toggle {
  display: none;
  background: none;
  border: none;
  color: var(--color-primary);
  cursor: pointer;
}

@media (width <= 640px) {
  .toggle {
    display: block;
  }

  .langOnDesktop {
    display: none;
  }

  .langInMenu {
    display: block;
    margin-top: var(--space-sm);
  }

  .controls {
    padding-left: 0;
    border-left: none;
  }

  .links {
    position: absolute;
    top: var(--space-xl);
    left: 0;
    right: 0;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-md);
    padding: var(--space-md);
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
    display: none;
  }

  .linksOpen {
    display: flex;
  }
}
```

- [ ] **Step 7: 테스트 통과 확인**

Run: `npx vitest run src/components/Navbar/Navbar.test.jsx`
Expected: PASS (4 tests)

- [ ] **Step 8: 전체 테스트와 CSS 린트**

Run: `npm test`
Expected: PASS

Run: `npm run lint:css`
Expected: 오류 없음

- [ ] **Step 9: 커밋**

```bash
git add -A
git commit -m "feat(navbar): 이름·링크 확대와 언어·테마 토글 추가

이름 14px→20px, 링크 14px→16px로 키우고 우측에 KO/EN 세그먼트와
테마 아이콘 버튼을 붙인다. 모바일에서는 테마 토글만 햄버거 밖에 남긴다."
```

---

## Task 5: 섹션 높이 정책

**Files:**
- Modify: `src/components/ui/Section.module.css`, `src/components/Hero/Hero.module.css`

**Interfaces:**
- Consumes: `--space-screen` (Task 1)
- Produces: 모든 `<Section>`과 Hero가 최소 화면 높이를 차지하고 내용을 세로 중앙에 둔다.

- [ ] **Step 1: `Section.module.css` 교체**

```css
.section {
  /* 화면보다 짧은 섹션이 다음 섹션과 한 화면에 걸쳐 잘려 보이는 것을 막는다.
     min-height이므로 내용이 화면보다 길면(Projects) 자연스럽게 넘어간다.
     vh가 아니라 svh를 쓴다 — 모바일에서 100vh는 주소창이 접힌 상태 기준이라
     실제 보이는 영역보다 크게 잡히고, 스크롤 중 높이가 튄다. */
  min-height: var(--space-screen);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-block: var(--space-section);
  box-sizing: border-box;
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.visible {
  opacity: 1;
  transform: none;
}

.alt {
  background: var(--color-neutral);
}

.inner {
  width: 100%;
  max-width: var(--space-container);
  margin-inline: auto;
  padding-inline: clamp(var(--space-md), 5vw, var(--space-lg));
}

.title {
  margin-bottom: var(--space-lg);
}

/* 가로 모드 모바일이나 낮은 노트북에서 100svh를 강제하면 글자가 뭉치고 잘린다. */
@media (height < 700px) {
  .section {
    min-height: auto;
    padding-block: var(--space-xl);
  }
}
```

- [ ] **Step 2: `Hero.module.css`에 같은 정책 적용**

`.hero` 규칙만 교체한다. 나머지 규칙은 Task 6에서 다시 쓴다.

```css
.hero {
  min-height: var(--space-screen);
  max-width: var(--space-container);
  margin-inline: auto;
  padding: var(--space-xl) clamp(var(--space-md), 5vw, var(--space-lg)) var(--space-section);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-md);
}

@media (height < 700px) {
  .hero {
    min-height: auto;
    padding-block: var(--space-xl);
  }
}
```

- [ ] **Step 3: CSS 린트와 테스트**

Run: `npm run lint:css`
Expected: 오류 없음

Run: `npm test`
Expected: PASS (높이는 CSS라 단위 테스트 영향 없음)

- [ ] **Step 4: 개발 서버로 육안 확인**

Run: `npm run dev`
브라우저에서 스크롤하며 확인.
Expected: 각 섹션이 최소 한 화면을 차지하고, 섹션 경계가 화면 중간에서 잘리지 않는다. Projects는 내용이 많아 한 화면을 넘어간다.

- [ ] **Step 5: 커밋**

```bash
git add src/components/ui/Section.module.css src/components/Hero/Hero.module.css
git commit -m "feat(layout): 섹션 최소 높이를 화면 높이로 고정

min-height: 100svh와 세로 중앙 정렬로 섹션 경계가 화면 중간에서
잘리지 않게 한다. 낮은 화면(height < 700px)에서는 정책을 푼다."
```

---

## Task 6: Hero 재구성

**Files:**
- Modify: `src/components/Hero/Hero.jsx`, `Hero.module.css`
- Modify: `src/data/ko/profile.js`, `src/data/en/profile.js` (레거시 `tagline` 제거)
- Modify: `src/content.js` (`tagline` 검증 제거)
- Test: `src/components/Hero/Hero.test.jsx`

**Interfaces:**
- Consumes: `profile.heroSummary`, `profile.heroHighlights` (Task 2), `--space-screen` (Task 5)
- Produces: Hero가 요약 1문장 + 핵심 이력 3문장 3열 그리드 + CTA 2개를 렌더한다. PDF 버튼은 Task 11에서 추가된다.

- [ ] **Step 1: 실패하는 테스트 작성**

`src/components/Hero/Hero.test.jsx`를 아래로 교체한다.

```jsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero.jsx';
import { getContent } from '../../content.js';
import i18n from '../../i18n.js';

const profile = getContent('ko').profile;

describe('Hero', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('이름과 타이틀을 렌더한다', () => {
    render(<Hero />);
    expect(screen.getByRole('heading', { level: 1, name: profile.name })).toBeInTheDocument();
    expect(screen.getByText(profile.title)).toBeInTheDocument();
  });

  it('요약 한 문장을 렌더한다', () => {
    render(<Hero />);
    expect(screen.getByText(profile.heroSummary)).toBeInTheDocument();
  });

  it('핵심 이력 세 문장을 모두 렌더한다', () => {
    render(<Hero />);
    profile.heroHighlights.forEach((line) => {
      expect(screen.getByText(line)).toBeInTheDocument();
    });
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('연락하기 CTA가 About 섹션을 가리킨다', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: '연락하기' })).toHaveAttribute('href', '#about');
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Hero/Hero.test.jsx`
Expected: FAIL — `Unable to find an element with the text: 서버 API부터 웹 화면…`

- [ ] **Step 3: `Hero.jsx` 교체**

```jsx
import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import { Button } from '../ui/Button.jsx';
import styles from './Hero.module.css';

export function Hero() {
  const { t } = useTranslation();
  const { profile } = useContent();

  return (
    <section id="top" className={styles.hero}>
      <p className={`${styles.eyebrow} type-label-mono`}>{profile.title}</p>
      <h1 className={`${styles.name} type-display`}>{profile.name}</h1>
      <p className={`${styles.summary} type-body-lg`}>{profile.heroSummary}</p>

      <ul className={styles.highlights}>
        {profile.heroHighlights.map((line) => (
          <li key={line} className={`${styles.highlight} type-body-md`}>
            {line}
          </li>
        ))}
      </ul>

      <div className={styles.actions}>
        <Button as="a" href="#about">{t('hero.contact')}</Button>
        <Button as="a" href={profile.github} variant="secondary" target="_blank" rel="noreferrer">
          {t('hero.github')}
        </Button>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: `Hero.module.css` 교체**

```css
.hero {
  min-height: var(--space-screen);
  max-width: var(--space-container);
  margin-inline: auto;
  padding: var(--space-xl) clamp(var(--space-md), 5vw, var(--space-lg)) var(--space-section);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-md);
}

.eyebrow {
  color: var(--color-tertiary);
}

.name {
  font-size: clamp(2.25rem, 6vw, 3rem);
}

.summary {
  color: var(--color-text-muted);
  max-width: 44ch;
}

/* 세 문장을 세로로 쌓으면 화면 중앙에 좁은 기둥만 남아 오히려 비어 보인다.
   3열로 펼쳐 늘어난 세로 여백을 소비한다. */
.highlights {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-lg);
  margin-top: var(--space-lg);
}

/* 위아래 선만 남긴다. '경력·프로젝트·성과' 같은 이름표는 붙이지 않는다 —
   세 문장은 분류 체계를 읽히지 않고 그냥 읽히면 된다. */
.highlight {
  padding-block: var(--space-md);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-primary);
}

.actions {
  display: flex;
  gap: var(--space-md);
  margin-top: var(--space-lg);
  flex-wrap: wrap;
}

@media (width <= 640px) {
  .highlights {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .highlight {
    border-top: none;
  }

  .highlight:first-child {
    border-top: 1px solid var(--color-border);
  }
}

@media (height < 700px) {
  .hero {
    min-height: auto;
    padding-block: var(--space-xl);
  }
}
```

- [ ] **Step 5: 테스트 통과 확인**

Run: `npx vitest run src/components/Hero/Hero.test.jsx`
Expected: PASS (4 tests)

- [ ] **Step 6: 레거시 `tagline` 제거**

`src/data/ko/profile.js`와 `src/data/en/profile.js`에서 `tagline` 줄을 삭제한다(`about`은 Task 7까지 남긴다).

`src/content.js`의 `validateProfile`에서 아래 줄을 삭제한다.
```js
    tagline: str(raw.tagline, 'profile.tagline'),
```

- [ ] **Step 7: 전체 테스트와 린트**

Run: `npm test`
Expected: PASS

Run: `npm run lint:css`
Expected: 오류 없음

- [ ] **Step 8: 커밋**

```bash
git add -A
git commit -m "feat(hero): 요약 한 문장과 핵심 이력 3문장 구성

세 문장을 3열 그리드로 펼쳐 화면을 채우고, 위아래 선만으로 병렬 관계를
표시한다. 연락하기 CTA는 About 섹션을 가리킨다."
```

---

## Task 7: About 통합과 Contact 삭제

**Files:**
- Modify: `src/components/About/About.jsx`, `About.module.css`
- Delete: `src/components/Contact/Contact.jsx`, `Contact.module.css`, `Contact.test.jsx`
- Modify: `src/sections.js`, `src/locales/ko.json`, `src/locales/en.json`
- Modify: `src/data/{ko,en}/profile.js`, `src/content.js` (레거시 `about` 제거)
- Create: `public/profile.jpg`
- Test: `src/components/About/About.test.jsx`, `src/App.test.jsx`

**Interfaces:**
- Consumes: `profile.aboutParagraphs`, `profile.photo`, `profile.email/phone/location/github` (Task 2)
- Produces: `sections`가 4개 항목(`about`, `skills`, `career`, `projects`)만 갖는다. `#contact` 앵커가 사라진다.

- [ ] **Step 1: 프로필 사진 배치**

```bash
cp "C:/Users/r46t8/OneDrive/바탕 화면/집/짤/재료/KakaoTalk_20250630_011716595.jpg" public/profile.jpg
```

`public/` 디렉터리가 없으면 먼저 만든다: `mkdir -p public`

Run: `ls -l public/profile.jpg`
Expected: 파일이 존재하고 크기가 0이 아니다

- [ ] **Step 2: 실패하는 테스트 작성**

`src/components/About/About.test.jsx`를 아래로 교체한다.

```jsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { About } from './About.jsx';
import { getContent } from '../../content.js';
import i18n from '../../i18n.js';

const profile = getContent('ko').profile;

describe('About', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('프로필 사진을 alt와 함께 렌더한다', () => {
    render(<About />);
    const img = screen.getByAltText('권승현 프로필 사진');
    expect(img).toHaveAttribute('src', profile.photo);
  });

  it('소개 두 문단을 모두 렌더한다', () => {
    render(<About />);
    profile.aboutParagraphs.forEach((p) => {
      expect(screen.getByText(p)).toBeInTheDocument();
    });
  });

  it('이메일·전화·주소를 렌더한다', () => {
    render(<About />);
    expect(screen.getByRole('link', { name: profile.email })).toHaveAttribute(
      'href',
      `mailto:${profile.email}`,
    );
    expect(screen.getByText(profile.phone)).toBeInTheDocument();
    expect(screen.getByText(profile.location)).toBeInTheDocument();
  });

  it('GitHub 링크를 렌더한다', () => {
    render(<About />);
    expect(screen.getByRole('link', { name: 'GitHub ↗' })).toHaveAttribute('href', profile.github);
  });

  it('관심 분야 칩을 렌더한다', () => {
    render(<About />);
    expect(screen.getByText(profile.interests[0])).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: 테스트 실패 확인**

Run: `npx vitest run src/components/About/About.test.jsx`
Expected: FAIL — `Unable to find an element with the alt text: 권승현 프로필 사진`

- [ ] **Step 4: `About.jsx` 교체**

```jsx
import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import { Chip } from '../ui/Chip.jsx';
import { Button } from '../ui/Button.jsx';
import styles from './About.module.css';

export function About() {
  const { t } = useTranslation();
  const { profile } = useContent();
  const telHref = profile.phone ? `tel:${profile.phone.replace(/[^0-9+]/g, '')}` : null;

  return (
    <div className={styles.grid}>
      <aside className={styles.card}>
        <img
          className={styles.photo}
          src={profile.photo}
          alt={t('about.photoAlt')}
          width="280"
          height="373"
          loading="eager"
        />
        <h3 className={`${styles.name} type-headline-sm`}>{profile.name}</h3>

        <dl className={styles.facts}>
          <dt className={`${styles.factLabel} type-label-mono`}>{t('about.email')}</dt>
          <dd className={styles.factValue}>
            <a className="type-body-sm" href={`mailto:${profile.email}`}>{profile.email}</a>
          </dd>

          {profile.phone ? (
            <>
              <dt className={`${styles.factLabel} type-label-mono`}>{t('about.phone')}</dt>
              <dd className={styles.factValue}>
                <a
                  className="type-body-sm"
                  href={telHref}
                  aria-label={t('about.phoneAria', { phone: profile.phone })}
                >
                  {profile.phone}
                </a>
              </dd>
            </>
          ) : null}

          {profile.location ? (
            <>
              <dt className={`${styles.factLabel} type-label-mono`}>{t('about.location')}</dt>
              <dd className={`${styles.factValue} type-body-sm`}>{profile.location}</dd>
            </>
          ) : null}
        </dl>

        <div className={styles.actions}>
          <Button as="a" href={profile.github} variant="secondary" target="_blank" rel="noreferrer">
            {t('about.github')}
          </Button>
        </div>
      </aside>

      <div className={styles.body}>
        <p className={`${styles.lead} type-body-lg`}>{profile.aboutParagraphs[0]}</p>
        {profile.aboutParagraphs.slice(1).map((p) => (
          <p key={p} className={`${styles.paragraph} type-body-md`}>{p}</p>
        ))}
        <div className={styles.interests}>
          {profile.interests.map((it) => <Chip key={it}>{it}</Chip>)}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: `About.module.css` 교체**

```css
.grid {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: var(--space-xl);
  align-items: start;
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

/* 다크 모드에서 흰 배경 증명사진이 밝은 사각형으로 튄다.
   테두리로 감싸 의도된 요소처럼 보이게 한다. 사진 자체에 필터를 걸지 않는다 —
   얼굴 색이 왜곡된다. */
.photo {
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.name {
  color: var(--color-primary);
}

.facts {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: var(--space-xs) var(--space-md);
  align-items: baseline;
  margin: 0;
}

.factLabel {
  color: var(--color-text-muted);
}

.factValue {
  margin: 0;
  color: var(--color-primary);
}

.factValue a:hover {
  color: var(--color-tertiary);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.body {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.lead {
  color: var(--color-primary);
  max-width: 50ch;
}

.paragraph {
  color: var(--color-text-muted);
  max-width: 60ch;
}

.interests {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  margin-top: var(--space-md);
}

@media (width <= 640px) {
  .grid {
    grid-template-columns: 1fr;
    gap: var(--space-lg);
  }

  .photo {
    max-width: 200px;
  }
}
```

- [ ] **Step 6: Contact 삭제와 sections 정리**

```bash
git rm -r src/components/Contact
```

`src/sections.js`의 `sections` 배열을 아래로 교체하고, 파일 상단의 `Education`·`Contact` import 2줄을 삭제한다. `Education`은 Task 10에서 `Career` 안으로 들어가므로 여기서는 앵커 목록에서만 뺀다.

```js
export const sections = [
  { id: 'about', labelKey: 'section.about', alt: false, Body: About },
  { id: 'skills', labelKey: 'section.skills', alt: true, Body: Skills },
  { id: 'career', labelKey: 'section.career', alt: false, Body: Career },
  { id: 'projects', labelKey: 'section.projects', alt: true, Body: Projects },
];
```

`src/locales/ko.json`과 `en.json`의 `section` 객체에서 `education`·`contact` 키 2개를 삭제한다.

- [ ] **Step 7: 레거시 `about` 필드 제거**

`src/data/ko/profile.js`와 `src/data/en/profile.js`에서 `about` 필드와 그 위의 레거시 주석을 삭제한다.

`src/content.js`의 `validateProfile`에서 아래 줄과 그 위 주석을 삭제한다.
```js
    about: str(raw.about, 'profile.about'),
```

- [ ] **Step 8: `App.test.jsx` 갱신**

`src/App.test.jsx`에 아래 테스트를 추가한다(기존 테스트는 유지하되, 섹션 개수를 검사하는 부분이 있으면 4로 고친다).

```jsx
it('앵커 섹션 4개를 렌더하고 contact 앵커는 없다', () => {
  const { container } = render(<App />);
  ['about', 'skills', 'career', 'projects'].forEach((id) => {
    expect(container.querySelector(`#${id}`)).not.toBeNull();
  });
  expect(container.querySelector('#contact')).toBeNull();
});
```

- [ ] **Step 9: `useActiveSection.test.jsx` 확인 (수정 불필요)**

이 테스트는 `Probe` 컴포넌트에 `ids`를 직접 주입하고 `sections.js`를 import하지 않는다. 섹션 개수 변경의 영향을 받지 않으므로 수정할 것이 없다. 회귀만 확인한다.

Run: `npx vitest run src/hooks/useActiveSection.test.jsx`
Expected: PASS

- [ ] **Step 10: 전체 테스트와 린트**

Run: `npm test`
Expected: PASS

Run: `npm run lint:css`
Expected: 오류 없음

- [ ] **Step 11: 개발 서버로 육안 확인**

Run: `npm run dev`
Expected: About 섹션 좌측에 사진·이름·연락처·GitHub, 우측에 소개 2문단과 칩. 네비바 링크가 4개. 페이지 끝에 Contact 섹션이 없다.

- [ ] **Step 12: 커밋**

```bash
git add -A
git commit -m "feat(about): 사진·인적사항을 About으로 통합하고 Contact 섹션 제거

좌측에 증명사진과 연락처, 우측에 소개 2문단을 두는 2단 구성으로 바꾼다.
앵커 섹션이 6개에서 4개로 줄어든다."
```

---

## Task 8: 칩 대비 개선과 Skills 2×2

**Files:**
- Modify: `src/components/ui/Chip.jsx`, `Chip.module.css`
- Modify: `src/components/Skills/Skills.jsx`, `Skills.module.css`
- Test: `src/components/ui/ui.test.jsx`, `src/components/Skills/Skills.test.jsx`

**Interfaces:**
- Consumes: `--color-border-strong` (Task 1)
- Produces: `Chip({ children, tone })` — `tone`은 `'default'`(기본, `surface` 배경) 또는 `'soft'`(`neutral` 배경). 규칙: **칩 배경은 자기 부모 배경과 한 단계 차이가 나야 한다.**

- [ ] **Step 1: 실패하는 테스트 작성**

`src/components/ui/ui.test.jsx` 끝에 추가한다.

```jsx
import { Chip } from './Chip.jsx';

describe('Chip', () => {
  it('기본 tone에서는 soft 클래스를 붙이지 않는다', () => {
    const { container } = render(<Chip>Java</Chip>);
    const chip = container.firstChild;
    expect(chip.className).not.toMatch(/soft/);
  });

  it('tone="soft"에서 soft 클래스를 붙인다', () => {
    const { container } = render(<Chip tone="soft">Java</Chip>);
    expect(container.firstChild.className).toMatch(/soft/);
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/ui/ui.test.jsx`
Expected: FAIL — `expected '…chip type-label-mono' to match /soft/`

- [ ] **Step 3: `Chip.jsx` 교체**

```jsx
import styles from './Chip.module.css';

// 칩 배경은 자기 부모 배경과 한 단계 차이가 나야 한다.
//   neutral 섹션 위      → tone 기본 (surface 배경)
//   surface 카드 안      → tone="soft" (neutral 배경)
export function Chip({ children, tone = 'default' }) {
  const toneClass = tone === 'soft' ? styles.soft : '';
  return <span className={`${styles.chip} ${toneClass} type-label-mono`}>{children}</span>;
}
```

- [ ] **Step 4: `Chip.module.css` 교체**

```css
.chip {
  display: inline-block;
  padding: var(--space-xs) var(--space-control);
  background: var(--color-surface);
  color: var(--color-primary);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
}

.soft {
  background: var(--color-neutral);
}
```

- [ ] **Step 5: 칩 테스트 통과 확인**

Run: `npx vitest run src/components/ui/ui.test.jsx`
Expected: PASS

- [ ] **Step 6: Skills 실패 테스트 작성**

`src/components/Skills/Skills.test.jsx`를 아래로 교체한다.

```jsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skills } from './Skills.jsx';
import { getContent } from '../../content.js';
import i18n from '../../i18n.js';

const skills = getContent('ko').skills;

describe('Skills', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('그룹 제목을 heading으로 렌더한다', () => {
    render(<Skills />);
    skills.forEach((g) => {
      expect(screen.getByRole('heading', { name: g.group })).toBeInTheDocument();
    });
  });

  it('모든 기술 항목을 렌더한다', () => {
    render(<Skills />);
    skills[0].items.forEach((it) => {
      expect(screen.getByText(it)).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 7: `Skills.jsx` 교체**

`groupTitle`의 타이포를 `type-label-md`에서 `type-headline-sm`으로 키운다.

```jsx
import { useContent } from '../../hooks/useContent.js';
import { Chip } from '../ui/Chip.jsx';
import styles from './Skills.module.css';

export function Skills() {
  const { skills } = useContent();
  return (
    <div className={styles.groups}>
      {skills.map((g) => (
        <div key={g.group} className={styles.group}>
          <h3 className={`${styles.groupTitle} type-headline-sm`}>{g.group}</h3>
          <div className={styles.chips}>
            {g.items.map((it) => <Chip key={it}>{it}</Chip>)}
          </div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 8: `Skills.module.css` 교체**

```css
/* 4열로 납작하게 퍼지면 세로가 비어 보인다.
   2×2로 바꾸면 높이가 두 배가 되고 각 그룹이 덩어리로 읽힌다. */
.groups {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-xl) var(--space-lg);
}

.group {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.groupTitle {
  color: var(--color-primary);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

@media (width <= 640px) {
  .groups {
    grid-template-columns: 1fr;
    gap: var(--space-lg);
  }
}
```

- [ ] **Step 9: ProjectDetail의 칩에 soft tone 적용**

`src/components/Projects/ProjectDetail.jsx`의 32행 칩 렌더를 바꾼다. `ProjectDetail`은 `neutral` 섹션 위 `surface` 카드이므로 칩이 `neutral`이어야 한 단계 차이가 난다.

```jsx
                {g.items.map((it) => <Chip key={it} tone="soft">{it}</Chip>)}
```

- [ ] **Step 10: 전체 테스트와 린트**

Run: `npm test`
Expected: PASS

Run: `npm run lint:css`
Expected: 오류 없음

- [ ] **Step 11: 개발 서버로 대비 확인**

Run: `npm run dev`
Expected: Skills 섹션(회색 배경) 위에서 흰 칩이 뚜렷하게 뜬다. Projects 카드(흰 배경) 안에서는 회색 칩이 뜬다. 모서리는 캡슐이 아니라 6px 라운드 사각형.

브라우저 개발자 도구로 다크 모드(`data-theme="dark"`)에서도 같은 관계가 유지되는지 확인한다.

- [ ] **Step 12: 커밋**

```bash
git add -A
git commit -m "feat(skills): 칩 대비 강화와 2x2 그리드 재배치

칩을 캡슐에서 6px 라운드로 바꾸고 배경·테두리·글자색을 조정해
배경에 묻히지 않게 한다. tone prop으로 부모 배경과 한 단계 차이를 유지한다."
```

---

## Task 9: 공통 상세 블록 컴포넌트 추출

**Files:**
- Create: `src/components/ui/TechStack.jsx`, `TechStack.module.css`
- Create: `src/components/ui/ProblemSolution.jsx`, `ProblemSolution.module.css`
- Modify: `src/components/Projects/ProjectDetail.jsx`, `ProjectDetail.module.css`
- Test: `src/components/ui/ui.test.jsx`

**Interfaces:**
- Consumes: `Chip` (Task 8), `block.*` 번역 키 (Task 2)
- Produces:
  - `TechStack({ groups, tone })` — `groups: { group: string, items: string[] }[]`, `tone: 'default'|'soft'`(기본 `'default'`)
  - `ProblemSolution({ items })` — `items: { problem: string, solution: string }[]`
  - 두 컴포넌트 모두 제목(`기술 스택`, `이슈 & 해결`)은 렌더하지 않는다. 제목은 호출부가 담당한다.

- [ ] **Step 1: 실패하는 테스트 작성**

`src/components/ui/ui.test.jsx` 끝에 추가한다.

```jsx
import { TechStack } from './TechStack.jsx';
import { ProblemSolution } from './ProblemSolution.jsx';

describe('TechStack', () => {
  const groups = [{ group: 'Backend', items: ['Java 17', 'Spring Boot'] }];

  it('그룹 라벨과 항목 칩을 렌더한다', () => {
    render(<TechStack groups={groups} />);
    expect(screen.getByText('Backend')).toBeInTheDocument();
    expect(screen.getByText('Java 17')).toBeInTheDocument();
    expect(screen.getByText('Spring Boot')).toBeInTheDocument();
  });

  it('tone을 칩에 전달한다', () => {
    const { container } = render(<TechStack groups={groups} tone="soft" />);
    const chips = container.querySelectorAll('dd > span');
    expect(chips[0].className).toMatch(/soft/);
  });
});

describe('ProblemSolution', () => {
  const items = [{ problem: '문제 문장', solution: '해결 문장' }];

  it('문제와 해결을 라벨과 함께 렌더한다', () => {
    render(<ProblemSolution items={items} />);
    expect(screen.getByText('문제 문장')).toBeInTheDocument();
    expect(screen.getByText('해결 문장')).toBeInTheDocument();
    expect(screen.getByText('문제')).toBeInTheDocument();
    expect(screen.getByText('해결')).toBeInTheDocument();
  });
});
```

`ui.test.jsx` 상단에 `screen` import가 없으면 `import { render, screen } from '@testing-library/react';`로 고친다.

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/ui/ui.test.jsx`
Expected: FAIL — `Failed to resolve import "./TechStack.jsx"`

- [ ] **Step 3: `TechStack` 구현**

`src/components/ui/TechStack.jsx`:
```jsx
import { Chip } from './Chip.jsx';
import styles from './TechStack.module.css';

// ProjectDetail과 CareerDetail이 공유한다. 제목('기술 스택')은 호출부가 렌더한다.
export function TechStack({ groups, tone = 'default' }) {
  return (
    <dl className={styles.stack}>
      {groups.map((g) => (
        <div key={g.group} className={styles.row}>
          <dt className={`${styles.group} type-label-md`}>{g.group}</dt>
          <dd className={styles.items}>
            {g.items.map((it) => <Chip key={it} tone={tone}>{it}</Chip>)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
```

`src/components/ui/TechStack.module.css`:
```css
.stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin: 0;
}

.row {
  display: grid;
  grid-template-columns: minmax(72px, 96px) 1fr;
  gap: var(--space-md);
  align-items: start;
}

.group {
  color: var(--color-text-muted);
  padding-top: var(--space-xs);
}

.items {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs);
  margin: 0;
}

@media (width <= 640px) {
  .row {
    grid-template-columns: 1fr;
    gap: var(--space-xs);
  }
}
```

- [ ] **Step 4: `ProblemSolution` 구현**

`src/components/ui/ProblemSolution.jsx`:
```jsx
import { useTranslation } from 'react-i18next';
import styles from './ProblemSolution.module.css';

// ProjectDetail과 CareerDetail이 공유한다. 제목('이슈 & 해결')은 호출부가 렌더한다.
export function ProblemSolution({ items }) {
  const { t } = useTranslation();

  return (
    <div className={styles.problems}>
      {items.map((pr) => (
        <div key={pr.problem} className={styles.problem}>
          <p className={styles.row}>
            <span className={`${styles.tagProblem} type-label-mono`}>{t('block.problem')}</span>
            <span className="type-body-md">{pr.problem}</span>
          </p>
          <p className={styles.row}>
            <span className={`${styles.tagSolution} type-label-mono`}>{t('block.solution')}</span>
            <span className="type-body-md">{pr.solution}</span>
          </p>
        </div>
      ))}
    </div>
  );
}
```

`src/components/ui/ProblemSolution.module.css`:
```css
.problems {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.problem {
  border-left: 2px solid var(--color-border);
  padding-left: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.row {
  display: flex;
  gap: var(--space-sm);
  align-items: baseline;
}

.tagProblem {
  color: var(--color-text-muted);
  flex-shrink: 0;
}

.tagSolution {
  color: var(--color-tertiary);
  flex-shrink: 0;
}
```

- [ ] **Step 5: 테스트 통과 확인**

Run: `npx vitest run src/components/ui/ui.test.jsx`
Expected: PASS

- [ ] **Step 6: `ProjectDetail.jsx`를 공통 컴포넌트로 위임**

```jsx
import { useTranslation } from 'react-i18next';
import { TechStack } from '../ui/TechStack.jsx';
import { ProblemSolution } from '../ui/ProblemSolution.jsx';
import styles from './ProjectDetail.module.css';

export function ProjectDetail({ project }) {
  const { t } = useTranslation();
  const meta = [project.period, project.team, project.role].filter(Boolean).join(' · ');

  return (
    <article className={styles.project}>
      <header className={styles.header}>
        <div>
          <h3 className={`${styles.title} type-headline-sm`}>{project.title}</h3>
          {meta ? <p className={`${styles.meta} type-label-mono`}>{meta}</p> : null}
        </div>
        {project.links.length > 0 ? (
          <div className={styles.links}>
            {project.links.map((l) => (
              <a key={l.url} className="type-label-md" href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>
            ))}
          </div>
        ) : null}
      </header>

      <p className={`${styles.summary} type-body-lg`}>{project.summary}</p>

      <section className={styles.block}>
        <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.stack')}</h4>
        <TechStack groups={project.stack} tone="soft" />
      </section>

      {project.highlights.length > 0 ? (
        <section className={styles.block}>
          <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.highlights')}</h4>
          <ul className={styles.highlights}>
            {project.highlights.map((h) => (
              <li key={h} className="type-body-md">{h}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {project.problems.length > 0 ? (
        <section className={styles.block}>
          <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.issues')}</h4>
          <ProblemSolution items={project.problems} />
        </section>
      ) : null}
    </article>
  );
}
```

- [ ] **Step 7: `ProjectDetail.module.css`에서 이동한 규칙 삭제**

아래 클래스 규칙을 삭제한다(이제 `TechStack.module.css`·`ProblemSolution.module.css`가 소유한다).

`.stack`, `.stackRow`, `.stackGroup`, `.stackItems`, `.problems`, `.problem`, `.problemRow`, `.tagProblem`, `.tagSolution`, 그리고 파일 끝의 `@media (width <= 640px) { .stackRow { … } }` 블록.

남는 규칙: `.project`, `.header`, `.meta`, `.links`, `.links a`, `.summary`, `.block`, `.blockTitle`, `.highlights`, `.highlights li`, `.highlights li::before`.

- [ ] **Step 8: 전체 테스트와 린트**

Run: `npm test`
Expected: PASS

Run: `npm run lint:css`
Expected: 오류 없음

- [ ] **Step 9: 개발 서버로 육안 확인**

Run: `npm run dev`
Expected: Projects 섹션의 기술 스택과 이슈&해결이 이전과 동일하게 보인다(리팩터링이므로 시각적 변화 없음).

- [ ] **Step 10: 커밋**

```bash
git add -A
git commit -m "refactor(ui): 기술 스택·문제해결 렌더를 공통 컴포넌트로 추출

ProjectDetail이 커져 분리 신호로 본다. CareerDetail이 같은 구조를
쓰게 되므로 TechStack·ProblemSolution을 ui/로 올린다."
```

---

## Task 10: Career 상세 블록과 학력 통합

**Files:**
- Create: `src/components/Career/CareerDetail.jsx`, `CareerDetail.module.css`
- Modify: `src/components/Career/Career.jsx`, `Career.module.css`
- Modify: `src/data/ko/career.js`, `src/data/en/career.js`
- Modify: `src/content.js` (`validateCareer`, `validateDuties`)
- Test: `src/components/Career/Career.test.jsx`

**Interfaces:**
- Consumes: `TechStack`, `ProblemSolution` (Task 9), `Education` 컴포넌트 (기존)
- Produces:
  - `career[]` 항목 shape: `{ period, durationLabel, role, org, stack: {group,items}[], duties: {title,items:string[]}[], problems: {problem,solution}[] }`
  - `CareerDetail({ item })` — 위 shape 하나를 받아 상세 블록을 렌더한다

- [ ] **Step 1: `src/data/ko/career.js` 교체**

```js
export const career = [
  {
    period: '2023.06 – 2024.12',
    durationLabel: '1년 7개월',
    role: '백엔드 · 관리자 웹',
    org: '이노티움 (Innotium)',
    stack: [
      {
        group: 'Backend',
        items: ['Java 8', 'Spring Boot 1.5.7', 'MyBatis 3.4.5', 'MariaDB', 'Swagger 1.5.22'],
      },
      {
        group: 'Frontend',
        items: ['JavaScript ES6', 'jQuery 3.4.1', 'Handlebars 4.7.6', 'i18n', 'Webpack 4'],
      },
      {
        group: 'Infra',
        items: ['Ubuntu', 'CentOS', 'VMware', 'Git', 'Yona', 'Sourcetree'],
      },
    ],
    duties: [
      {
        title: '관리자 웹 시스템 및 서버 API 개발',
        items: [
          '정책 CSV Import/Export 기능을 개발하고 데이터 검증·중복 검사 로직을 구현해 대량 정책 등록을 자동화',
          '정책 수정 화면의 데이터 바인딩을 HBS 템플릿 기반 렌더링 구조로 전환',
        ],
      },
      {
        title: '에이전트 서버 API 개발',
        items: [
          '에이전트가 수집한 프로세스 데이터의 전체 CRUD REST API를 설계·개발',
          'VirusTotal 외부 API 기반 검사 상태 관리 로직과 스케줄러 기반 자동 검사 기능을 개발',
        ],
      },
      {
        title: '서버 구축 및 운영 지원',
        items: [
          'HTTP/SOAP 통신으로 부서·직원 정보를 조회해 XML로 저장하는 공공 행정 HR 연계 스케줄을 구현',
        ],
      },
    ],
    problems: [
      {
        problem: '정책 설정 시 항목 변경이 즉시 DB에 반영되어 불필요한 round-trip이 반복',
        solution: '수정 버튼 기반 일괄 저장 방식으로 개선해 정책 변경 단위를 명확히 하고 DB 처리 횟수를 줄임',
      },
      {
        problem: '정책 수정 화면을 JavaScript DOM 직접 조작으로 채워 코드 복잡도가 높음',
        solution: 'HBS 템플릿 기반 렌더링 구조로 전환해 복잡도를 낮추고 유지보수성을 높임',
      },
      {
        problem: '인터넷이 차단된 고객사 환경에서 패키지 설치가 불가능',
        solution: '필요한 의존 패키지를 사전 수집해 deb 기반 오프라인 설치 환경을 구성하고 서버 구축을 수행',
      },
    ],
  },
];
```

- [ ] **Step 2: `src/data/en/career.js` 교체**

```js
export const career = [
  {
    period: '2023.06 – 2024.12',
    durationLabel: '1 year 7 months',
    role: 'Backend · Admin Web',
    org: 'Innotium',
    stack: [
      {
        group: 'Backend',
        items: ['Java 8', 'Spring Boot 1.5.7', 'MyBatis 3.4.5', 'MariaDB', 'Swagger 1.5.22'],
      },
      {
        group: 'Frontend',
        items: ['JavaScript ES6', 'jQuery 3.4.1', 'Handlebars 4.7.6', 'i18n', 'Webpack 4'],
      },
      {
        group: 'Infra',
        items: ['Ubuntu', 'CentOS', 'VMware', 'Git', 'Yona', 'Sourcetree'],
      },
    ],
    duties: [
      {
        title: 'Admin web system and server API development',
        items: [
          'Built policy CSV import/export with validation and duplicate checking, automating bulk policy registration',
          'Migrated the policy edit screen from direct DOM manipulation to Handlebars template rendering',
        ],
      },
      {
        title: 'Agent server API development',
        items: [
          'Designed and built the full CRUD REST API for process data collected by agents',
          'Implemented VirusTotal-linked scan state management and a scheduler-driven automatic scan feature',
        ],
      },
      {
        title: 'Server deployment and operations support',
        items: [
          'Implemented an HR integration schedule that pulls department and employee data over HTTP/SOAP and stores it as XML for a public administration system',
        ],
      },
    ],
    problems: [
      {
        problem: 'Every policy field change wrote to the database immediately, repeating round-trips',
        solution: 'Switched to explicit save-button batching, making the unit of change clear and cutting database writes',
      },
      {
        problem: 'The policy edit screen was populated by direct DOM manipulation, driving up complexity',
        solution: 'Moved to Handlebars template rendering, lowering complexity and improving maintainability',
      },
      {
        problem: 'Packages could not be installed in customer environments without internet access',
        solution: 'Collected the required dependencies in advance and built a deb-based offline installation setup, then completed the server deployment',
      },
    ],
  },
];
```

- [ ] **Step 3: `src/content.js`의 `validateCareer` 교체**

`validateProblems` 함수 정의 바로 다음에 `validateDuties`를 추가한다.

```js
function validateDuties(raw, path) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ContentError(`content: ${path} 는 비어있지 않은 배열이어야 합니다`);
  }
  return raw.map((d, i) => ({
    title: str(d?.title, `${path}[${i}].title`),
    items: strArray(d?.items, `${path}[${i}].items`, { min: 1 }),
  }));
}
```

`validateCareer`를 아래로 교체한다.

```js
export function validateCareer(raw) {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new ContentError('content: career 는 비어있지 않은 배열이어야 합니다');
  }
  return raw.map((c, i) => ({
    period: str(c?.period, `career[${i}].period`),
    durationLabel: str(c?.durationLabel, `career[${i}].durationLabel`),
    role: str(c?.role, `career[${i}].role`),
    org: str(c?.org, `career[${i}].org`),
    stack: validateStack(c?.stack, `career[${i}].stack`),
    duties: validateDuties(c?.duties, `career[${i}].duties`),
    problems: validateProblems(c?.problems ?? [], `career[${i}].problems`),
  }));
}
```

`validateStack`·`validateProblems`는 `validateCareer`보다 아래에 정의되어 있다. 함수 선언은 호이스팅되므로 순서를 바꿀 필요는 없다.

- [ ] **Step 4: 실패하는 테스트 작성**

`src/components/Career/Career.test.jsx`를 아래로 교체한다.

```jsx
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Career } from './Career.jsx';
import { getContent } from '../../content.js';
import i18n from '../../i18n.js';

const { career, education } = getContent('ko');
const item = career[0];

describe('Career', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('회사명과 기간·역할 메타를 렌더한다', () => {
    render(<Career />);
    expect(screen.getByRole('heading', { name: item.org })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(item.durationLabel))).toBeInTheDocument();
    expect(screen.getByText(item.role)).toBeInTheDocument();
  });

  it('기술 스택 그룹을 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText('기술 스택')).toBeInTheDocument();
    expect(screen.getByText(item.stack[0].items[0])).toBeInTheDocument();
  });

  it('담당 업무 대분류와 항목을 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText('담당 업무')).toBeInTheDocument();
    item.duties.forEach((d) => {
      expect(screen.getByText(d.title)).toBeInTheDocument();
      expect(screen.getByText(d.items[0])).toBeInTheDocument();
    });
  });

  it('이슈와 해결 쌍을 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText('이슈 & 해결')).toBeInTheDocument();
    expect(screen.getByText(item.problems[0].problem)).toBeInTheDocument();
    expect(screen.getByText(item.problems[0].solution)).toBeInTheDocument();
  });

  it('학력을 같은 섹션 안에 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText('학력')).toBeInTheDocument();
    education.forEach((e) => {
      expect(screen.getByRole('heading', { name: e.name })).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 5: 테스트 실패 확인**

Run: `npx vitest run src/components/Career/Career.test.jsx`
Expected: FAIL — `Unable to find an accessible element with the role "heading" and name "이노티움 (Innotium)"`

- [ ] **Step 6: `CareerDetail` 구현**

`src/components/Career/CareerDetail.jsx`:
```jsx
import { useTranslation } from 'react-i18next';
import { TechStack } from '../ui/TechStack.jsx';
import { ProblemSolution } from '../ui/ProblemSolution.jsx';
import styles from './CareerDetail.module.css';

export function CareerDetail({ item }) {
  const { t } = useTranslation();
  const meta = [item.period, item.durationLabel].filter(Boolean).join(' · ');

  return (
    <article className={styles.career}>
      <header className={styles.header}>
        <div>
          <h3 className={`${styles.org} type-headline-sm`}>{item.org}</h3>
          <p className={`${styles.meta} type-label-mono`}>{meta}</p>
        </div>
        <p className={`${styles.role} type-label-md`}>{item.role}</p>
      </header>

      <section className={styles.block}>
        <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.stack')}</h4>
        <TechStack groups={item.stack} />
      </section>

      <section className={styles.block}>
        <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.duties')}</h4>
        <div className={styles.duties}>
          {item.duties.map((d) => (
            <div key={d.title} className={styles.duty}>
              <h5 className={`${styles.dutyTitle} type-label-md`}>{d.title}</h5>
              <ul className={styles.dutyItems}>
                {d.items.map((line) => (
                  <li key={line} className="type-body-md">{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {item.problems.length > 0 ? (
        <section className={styles.block}>
          <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.issues')}</h4>
          <ProblemSolution items={item.problems} />
        </section>
      ) : null}
    </article>
  );
}
```

`src/components/Career/CareerDetail.module.css`:
```css
/* Career 섹션은 surface 배경이므로 카드는 neutral로 반전한다.
   (ProjectDetail이 neutral 섹션 위 surface 카드인 것의 반대) */
.career {
  background: var(--color-neutral);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-md);
  flex-wrap: wrap;
}

.org {
  color: var(--color-primary);
}

.meta {
  color: var(--color-text-muted);
  margin-top: var(--space-xs);
}

.role {
  color: var(--color-text-muted);
  flex-shrink: 0;
}

.block {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.blockTitle {
  color: var(--color-text-muted);
}

.duties {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.duty {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.dutyTitle {
  color: var(--color-primary);
}

.dutyItems {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  color: var(--color-primary);
}

.dutyItems li {
  position: relative;
  padding-left: var(--space-md);
}

.dutyItems li::before {
  content: '·';
  position: absolute;
  left: 0;
  color: var(--color-text-subtle);
}
```

- [ ] **Step 7: `Career.jsx` 교체**

```jsx
import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import { Education } from '../Education/Education.jsx';
import { CareerDetail } from './CareerDetail.jsx';
import styles from './Career.module.css';

export function Career() {
  const { t } = useTranslation();
  const { career } = useContent();

  return (
    <div className={styles.wrap}>
      {career.map((item) => (
        <CareerDetail key={item.org} item={item} />
      ))}

      <section className={styles.education}>
        <h3 className={`${styles.educationTitle} type-label-md`}>{t('block.education')}</h3>
        <Education />
      </section>
    </div>
  );
}
```

- [ ] **Step 8: `Career.module.css` 교체**

```css
.wrap {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.education {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--color-border);
}

.educationTitle {
  color: var(--color-text-muted);
}
```

- [ ] **Step 9: `Education.module.css`의 제목 크기 축소**

학력은 Career 안의 부속 정보이므로 `headline-sm`(25px)은 과하다. `Education.jsx`의 `type-headline-sm`을 `type-label-md`로 바꾸고, `.name` 규칙에 `color: var(--color-primary);`를 유지한다.

`src/components/Education/Education.jsx`의 해당 줄:
```jsx
            <h3 className={`${styles.name} type-label-md`}>{item.name}</h3>
```

- [ ] **Step 10: 테스트 통과 확인**

Run: `npx vitest run src/components/Career/Career.test.jsx`
Expected: PASS (5 tests)

- [ ] **Step 11: 전체 테스트와 린트**

Run: `npm test`
Expected: PASS

Run: `npm run lint:css`
Expected: 오류 없음

- [ ] **Step 12: 개발 서버로 육안 확인**

Run: `npm run dev`
Expected: Career 섹션에 회색 카드 하나(이노티움 상세)와 그 아래 구분선 + 학력 2행. 타임라인 세로선과 노드가 사라졌다.

- [ ] **Step 13: 커밋**

```bash
git add -A
git commit -m "feat(career): 타임라인을 상세 블록으로 바꾸고 학력을 통합

경력이 한 건뿐인데 세로선과 노드는 형식만 남은 장식이다. 기술 스택·
담당 업무·이슈&해결을 갖춘 상세 블록으로 바꾸고 학력을 같은 섹션에 둔다."
```

---

## Task 11: 이력서 PDF 다운로드 버튼

**Files:**
- Modify: `src/data/ko/profile.js`, `src/data/en/profile.js`
- Modify: `src/components/Hero/Hero.jsx`, `src/components/About/About.jsx`
- Test: `src/components/Hero/Hero.test.jsx`, `src/components/About/About.test.jsx`

**Interfaces:**
- Consumes: `profile.resumePdf` (Task 2에서 `null`로 선언, `optStr` 검증)
- Produces: `resumePdf`가 문자열이면 Hero와 About에 PDF 버튼을 렌더하고, `null`이면 렌더하지 않는다.

- [ ] **Step 1: 실패하는 테스트 작성**

`src/components/Hero/Hero.test.jsx`에 추가한다.

```jsx
it('resumePdf가 있으면 이력서 PDF 링크를 렌더한다', () => {
  render(<Hero />);
  const link = screen.getByRole('link', { name: '이력서 PDF' });
  expect(link).toHaveAttribute('href', profile.resumePdf);
  expect(link).toHaveAttribute('target', '_blank');
});

it('영어 모드에서 resumePdf가 null이면 링크를 렌더하지 않는다', async () => {
  await i18n.changeLanguage('en');
  render(<Hero />);
  expect(screen.queryByRole('link', { name: 'Resume PDF' })).toBeNull();
});
```

`src/components/About/About.test.jsx`에 추가한다.

```jsx
it('resumePdf가 있으면 이력서 PDF 링크를 렌더한다', () => {
  render(<About />);
  expect(screen.getByRole('link', { name: '이력서 PDF ↓' })).toHaveAttribute(
    'href',
    profile.resumePdf,
  );
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Hero/Hero.test.jsx`
Expected: FAIL — `Unable to find an accessible element with the role "link" and name "이력서 PDF"`

- [ ] **Step 3: `resumePdf` 값 채우기**

`src/data/ko/profile.js`:
```js
  resumePdf:
    'https://github.com/Winstring08/Winstring08.github.io/releases/latest/download/resume-ko.pdf',
```

`src/data/en/profile.js`: 영문 PDF가 준비되기 전까지 `null`을 유지한다.
```js
  // 영문 이력서 PDF가 릴리스에 올라가면 아래 주소로 바꾼다.
  // 'https://github.com/Winstring08/Winstring08.github.io/releases/latest/download/resume-en.pdf'
  resumePdf: null,
```

- [ ] **Step 4: `Hero.jsx`에 PDF 버튼 추가**

`.actions` div 안, GitHub 버튼 다음에 추가한다.

```jsx
        {profile.resumePdf ? (
          <Button
            as="a"
            href={profile.resumePdf}
            variant="secondary"
            target="_blank"
            rel="noreferrer"
          >
            {t('hero.resume')}
          </Button>
        ) : null}
```

`href` 대상이 GitHub 도메인이라 `download` 속성은 교차 오리진에서 무시된다. 새 탭에서 열고 GitHub의 `Content-Disposition`이 다운로드를 처리하게 둔다.

- [ ] **Step 5: `About.jsx`에 PDF 버튼 추가**

`.actions` div 안, GitHub 버튼 다음에 추가한다.

```jsx
          {profile.resumePdf ? (
            <Button
              as="a"
              href={profile.resumePdf}
              variant="secondary"
              target="_blank"
              rel="noreferrer"
            >
              {t('about.resume')}
            </Button>
          ) : null}
```

- [ ] **Step 6: 테스트 통과 확인**

Run: `npx vitest run src/components/Hero/Hero.test.jsx src/components/About/About.test.jsx`
Expected: PASS

- [ ] **Step 7: 전체 테스트**

Run: `npm test`
Expected: PASS

- [ ] **Step 8: 커밋**

```bash
git add -A
git commit -m "feat(resume): 릴리스 고정 URL로 이력서 PDF 다운로드 추가

releases/latest/download 고정 URL을 profile.resumePdf에 두고 Hero와
About에 보조 버튼을 붙인다. 값이 null이면 그 언어에서 버튼을 숨긴다."
```

---

## Task 12: 문서 갱신과 전체 검증

**Files:**
- Modify: `DESIGN.md` (본문), `AGENTS.md`

**Interfaces:**
- Consumes: 앞선 모든 태스크
- Produces: 없음 (문서와 검증)

- [ ] **Step 1: `AGENTS.md`에 i18n 예외 명시**

"## 기술 스택" 절의 `- 외부 UI 라이브러리 없이 직접 구현` 줄을 아래로 교체한다.

```markdown
- 외부 UI 라이브러리 없이 직접 구현 (다국어는 예외: `i18next` + `react-i18next`)
- 다국어: UI 문자열은 `src/locales/{ko,en}.json`, 이력서 콘텐츠는 `src/data/{ko,en}/*.js`
```

- [ ] **Step 2: `DESIGN.md` 본문 Colors 절 갱신**

`- **Border (#E5E7EB):** 카드·구분선의 얇은 경계.` 줄 다음에 추가한다.

```markdown
- **Border-strong (#D1D5DB):** 칩처럼 배경과 한 단계 차이만으로는 형태가 드러나지 않는 요소의 테두리.

다크 모드는 `colorsDark` 블록이 담당한다. 짙은 차콜(`surface` #0F1115, `neutral` #16181D)을 기반으로 라이트의 무채색 구조를 반전한다. 순수 검정을 쓰지 않는 이유는 흰 텍스트와의 대비가 과해 장문 가독성이 떨어지고 간격으로 만든 여백감이 사라지기 때문이다. 액센트는 어두운 배경에서 대비가 부족한 #2563EB 대신 #3B82F6을 쓴다. 테마 전환은 `<html data-theme="dark">` 속성으로 이뤄지며, 컴포넌트 CSS는 토큰 변수만 참조하므로 수정 대상이 아니다.
```

- [ ] **Step 3: `DESIGN.md` 본문 Layout 절 갱신**

`섹션 순서:` 줄을 아래로 교체한다.

```markdown
모든 섹션은 `min-height: 100svh`(토큰 `spacing.screen`)로 최소 화면 높이를 차지하고 내용을 세로 중앙에 둔다. 내용이 화면보다 길면 자연스럽게 넘어가며, 섹션 내부 스크롤은 만들지 않는다. `vh`가 아니라 `svh`를 쓰는 이유는 모바일에서 주소창 접힘에 따라 높이가 튀기 때문이다. `height < 700px`에서는 이 정책을 풀고 `spacing.xl` 여백으로 돌아간다.

섹션 순서: Navbar(고정) → Hero → About → Skills → Career(학력 포함) → Projects → Footer.
```

- [ ] **Step 4: `DESIGN.md` 본문 Components 절 갱신**

`- **Navbar:**` 항목과 `- **Chip (기술 뱃지):**` 항목을 아래로 교체하고, `- **Career 타임라인:**` 항목을 `- **Career 상세:**`로 교체한다.

```markdown
- **Navbar:** 상단 고정, 높이 64px, 반투명 `surface` 배경 + 하단 `border`. 이름(20px/700)과 섹션 앵커 링크(16px/500), 우측에 세로 구분선으로 나뉜 `KO/EN` 세그먼트와 테마 토글. 현재 섹션 링크는 `tertiary`로 강조. 모바일은 햄버거 → 드롭다운이며, 테마 토글만 햄버거 밖에 남긴다.
- **Chip (기술 뱃지):** `surface` 배경 + `primary` 텍스트 + `1px solid border-strong`, `label-mono` 타이포, `rounded.sm`(6px). 캡슐 형태는 쓰지 않는다. 규칙은 하나다 — **칩 배경은 자기 부모 배경과 한 단계 차이가 나야 한다.** `neutral` 섹션 위에서는 기본(surface), `surface` 카드 안에서는 `tone="soft"`(neutral)를 쓴다.
- **Career 상세:** 항목이 하나뿐이라 타임라인 대신 전체 폭 상세 블록을 쓴다. Career 섹션이 `surface` 배경이므로 카드는 `neutral` + `1px solid border`로 반전한다(Project 상세의 반대). 구성: 헤더(회사 · 기간·기간길이 · 역할) → 기술 스택 → 담당 업무(대분류 + 불릿) → 이슈 & 해결. 하단에 구분선과 학력 2행.
```

- [ ] **Step 5: 전체 자동 검증**

Run: `npm test`
Expected: PASS (전부)

Run: `npm run lint:css`
Expected: 오류 없음

Run: `npm run build`
Expected: 빌드 성공, `dist/` 생성

- [ ] **Step 6: 4가지 조합 육안 검증**

Run: `npm run dev`

아래 4개 조합을 각각 확인한다. 테마는 브라우저 개발자 도구에서 `document.documentElement.dataset.theme`을 바꾸거나 네비바 토글로 전환한다.

| 조합 | URL | 확인 항목 |
|---|---|---|
| 라이트 · 한국어 | `/?lang=ko` | 모든 섹션이 한 화면 이상, 칩이 배경과 구분됨 |
| 라이트 · 영어 | `/?lang=en` | 모든 텍스트 영어, EN 모드에서 PDF 버튼 없음 |
| 다크 · 한국어 | `/?lang=ko` + 토글 | 사진 테두리, 칩 대비, 액센트 밝기 |
| 다크 · 영어 | `/?lang=en` + 토글 | 위 둘의 조합 |

각 조합에서 뷰포트 3개(데스크톱 1280×720, 모바일 375×812, 낮은 화면 1280×600)를 확인한다. 낮은 화면에서는 `min-height`가 풀려 글자가 뭉치지 않아야 한다.

- [ ] **Step 7: 대비 실측**

브라우저 개발자 도구의 대비 검사기로 다크 모드에서 아래 5개 조합을 측정한다.

| 전경 | 배경 | 기준 |
|---|---|---|
| `text-muted` #9BA1AC | `surface` #0F1115 | 4.5:1 |
| `text-muted` #9BA1AC | `neutral` #16181D | 4.5:1 |
| `primary` #E8EAED | `neutral` #16181D | 4.5:1 |
| `tertiary` #3B82F6 | `surface` #0F1115 | 4.5:1 |
| `on-primary` #0F1115 | `tertiary` #3B82F6 | 4.5:1 |

기준 미달이 나오면 `DESIGN.md`의 `colorsDark` 값을 조정하고 `npm run build:tokens`를 다시 돌린다.

- [ ] **Step 8: 키보드 접근성 확인**

페이지 최상단에서 Tab을 반복해 아래 순서로 `:focus-visible` 아웃라인이 보이는지 확인한다.

네비바 이름 → 섹션 링크 4개 → KO → EN → 테마 토글 → Hero 연락하기 → GitHub → 이력서 PDF → About 이메일 → 전화 → GitHub → 이력서 PDF → 프로젝트 링크 → 푸터 맨 위로

- [ ] **Step 9: FOUC 확인**

브라우저 개발자 도구에서 네트워크를 `Slow 3G`로 제한하고 다크 모드 상태로 새로고침한다.
Expected: 흰 화면 깜빡임 없이 처음부터 어두운 배경

- [ ] **Step 10: 언어 유지 확인**

`/?lang=en`으로 접속 → 네비바에서 KO로 전환 → 새로고침
Expected: 한국어 유지, URL이 `?lang=ko`

- [ ] **Step 11: 커밋**

```bash
git add DESIGN.md AGENTS.md
git commit -m "docs: 디자인 시스템과 작업 규약을 구현에 맞춰 갱신

다크 팔레트, 섹션 높이 정책, 칩 대비 규칙, Career 상세 블록,
네비바 컨트롤을 DESIGN.md에 반영하고 i18n 예외를 AGENTS.md에 적는다."
```

---

## 남은 수동 작업 (구현 밖)

- **이력서 PDF 릴리스**: 이 저장소에 릴리스를 만들고 `resume-ko.pdf`를 자산으로 올린다. 파일명은 릴리스마다 동일해야 고정 URL이 계속 동작한다.
- **원격 저장소**: 현재 `git remote`가 없다. 저장소 이름이 `Winstring08/Winstring08.github.io`가 아니면 `src/data/ko/profile.js`의 `resumePdf` 값을 고친다.
- **영문 번역 검토**: Task 2·10에서 작성한 영문 콘텐츠는 초벌이다. 특히 이름 표기(`Seunghyun Kwon`)와 성과 문장의 영문 이력서 관용 표현을 확인한다.
- **영문 PDF**: 준비되면 `src/data/en/profile.js`의 `resumePdf`를 주석에 적힌 URL로 바꾼다.
