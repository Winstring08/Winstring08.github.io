# 포트폴리오 사이트 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** React + Vite 단일 페이지 포트폴리오를 만들고, `DESIGN.md` 토큰을 유일한 UI 값 원본으로 강제하며, GitHub Pages에 자동 배포한다.

**Architecture:** `DESIGN.md`의 YAML frontmatter를 빌드 스크립트가 `src/styles/tokens.css`(CSS 변수 + 타이포 유틸 클래스)로 변환한다. 컴포넌트는 이 변수만 참조하고, stylelint가 하드코딩 색·px를 차단한다. 콘텐츠는 `src/data/`로 분리하고, 섹션 컴포넌트가 이를 렌더한다. GitHub Actions가 push마다 빌드·배포한다.

**Tech Stack:** React 18, Vite 5, CSS Modules, Vitest + @testing-library/react, stylelint, js-yaml, GitHub Actions.

## Global Constraints

- Node ≥ 18, 패키지 매니저 npm.
- 사이트 언어: 한국어.
- 배포 대상: `Winstring08.github.io` (user page) → Vite `base: '/'`.
- 모든 UI 색·간격·폰트·모서리 값은 `src/styles/tokens.css`의 CSS 변수(또는 타이포 유틸 클래스)만 사용. `*.module.css`에 원시 hex/px 리터럴 금지.
- `src/styles/tokens.css`는 자동 생성물 — 직접 수정 금지, git에는 커밋(빌드 재현성).
- 연락처: email `r46t8yh547@gmail.com`, GitHub `https://github.com/Winstring08`.
- 외부 UI 컴포넌트 라이브러리 사용 금지.

---

## 토큰 네이밍 규칙 (Task 2가 생성, 모든 컴포넌트가 소비)

`build-tokens.mjs`가 `DESIGN.md` frontmatter를 아래 규칙으로 `tokens.css`에 출력한다:

- `colors.<name>: <value>` → `--color-<name>: <value>;`
- `spacing.<name>: <value>` → `--space-<name>: <value>;`
- `rounded.<name>: <value>` → `--radius-<name>: <value>;`
- `typography.<level>` → 유틸 클래스 `.type-<level> { font-family; font-size; font-weight; line-height; letter-spacing }` (없는 속성은 생략) + `--font-sans`/`--font-mono`는 각각 `typography.body-md.fontFamily` / `typography.label-mono.fontFamily`에서 도출.
- `{colors.tertiary}` 형태의 토큰 참조는 대상 원시값으로 치환해 출력(컬러만 참조 사용).

예: `--color-tertiary: #2563EB;`, `--space-lg: 32px;`, `--radius-md: 10px;`, `.type-body-md { font-family: Pretendard; font-size: 16px; font-weight: 400; line-height: 1.6; }`

---

## File Structure

```
package.json, vite.config.js, index.html, .stylelintrc.json, vitest.config.js
scripts/build-tokens.mjs          # DESIGN.md → tokens.css
scripts/build-tokens.test.js      # 파이프라인 단위테스트
.github/workflows/deploy.yml
src/main.jsx, src/App.jsx
src/styles/tokens.css (생성물), src/styles/global.css
src/data/{profile,skills,career,projects}.js
src/hooks/useReveal.js
src/test/setup.js
src/components/ui/{Button,Chip}.{jsx,module.css}
src/components/{Navbar,Hero,About,Skills,Career,Projects,Contact,Footer}/…
src/components/Projects/{Projects.jsx,Projects.module.css,ProjectCard.jsx,ProjectCard.module.css}
```

---

### Task 1: 프로젝트 스캐폴딩 + 툴체인

**Files:**
- Create: `package.json`, `vite.config.js`, `vitest.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/test/setup.js`, `src/styles/global.css`

**Interfaces:**
- Consumes: 없음
- Produces: 부팅 가능한 Vite 앱, `npm run dev` / `npm run build` / `npm test` 스크립트.

- [ ] **Step 1: package.json 작성**

```json
{
  "name": "portfolio",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "build:tokens": "node scripts/build-tokens.mjs",
    "predev": "npm run build:tokens",
    "prebuild": "npm run build:tokens",
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "lint:css": "stylelint \"src/**/*.module.css\""
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.8",
    "@testing-library/react": "^16.0.1",
    "@vitejs/plugin-react": "^4.3.1",
    "js-yaml": "^4.1.0",
    "jsdom": "^25.0.0",
    "stylelint": "^16.8.2",
    "stylelint-config-standard": "^36.0.1",
    "vite": "^5.4.0",
    "vitest": "^2.0.5"
  }
}
```

- [ ] **Step 2: vite.config.js + vitest.config.js 작성**

`vite.config.js`:
```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  plugins: [react()],
});
```

`vitest.config.js`:
```js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}', 'scripts/**/*.test.js'],
  },
});
```

- [ ] **Step 3: index.html + 폰트 로드**

```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Winstring · 풀스택 개발자 포트폴리오</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 4: src/main.jsx, src/App.jsx, global.css, test/setup.js 작성**

`src/main.jsx`:
```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

`src/App.jsx` (임시 부트 확인용, Task 14에서 최종 조립):
```jsx
export default function App() {
  return <main>포트폴리오 부트 성공</main>;
}
```

`src/styles/global.css`:
```css
*, *::before, *::after { box-sizing: border-box; }
* { margin: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: var(--font-sans);
  color: var(--color-primary);
  background: var(--color-surface);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; text-decoration: none; }
ul { list-style: none; padding: 0; }
img { max-width: 100%; display: block; }
:focus-visible { outline: 2px solid var(--color-tertiary); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

`src/test/setup.js`:
```js
import '@testing-library/jest-dom';
```

- [ ] **Step 5: 설치 후 부팅 검증**

Run: `npm install && npm run build:tokens || true && npm run dev`
Expected: (tokens.css는 아직 없어 build:tokens가 실패할 수 있음 — Task 2에서 구현. 여기선 dev 서버가 뜨는지만 확인하되, Task 2 완료 전에는 tokens.css import 에러가 날 수 있으므로 임시로 `src/styles/tokens.css`에 빈 파일을 두고 확인.)
임시: `echo "" > src/styles/tokens.css` 후 `npm run dev` → 브라우저에 "포트폴리오 부트 성공" 표시.

- [ ] **Step 6: Commit**

```bash
git add package.json vite.config.js vitest.config.js index.html src/main.jsx src/App.jsx src/styles/global.css src/test/setup.js
git commit -m "chore: scaffold vite + react + vitest toolchain"
```

---

### Task 2: 디자인 토큰 파이프라인 (DESIGN.md → tokens.css)

**Files:**
- Create: `scripts/build-tokens.mjs`, `scripts/build-tokens.test.js`
- Test: `scripts/build-tokens.test.js`

**Interfaces:**
- Consumes: `DESIGN.md` frontmatter (js-yaml로 파싱).
- Produces: 순수 함수 `tokensToCss(tokens: object): string` (export), 그리고 실행 시 `src/styles/tokens.css` 파일 생성. CSS 변수 네이밍은 상단 "토큰 네이밍 규칙" 참조.

- [ ] **Step 1: 실패 테스트 작성**

`scripts/build-tokens.test.js`:
```js
import { describe, it, expect } from 'vitest';
import { tokensToCss } from './build-tokens.mjs';

describe('tokensToCss', () => {
  it('colors를 --color-* 변수로 변환한다', () => {
    const css = tokensToCss({ colors: { tertiary: '#2563EB', primary: '#111827' } });
    expect(css).toContain('--color-tertiary: #2563EB;');
    expect(css).toContain('--color-primary: #111827;');
  });

  it('spacing과 rounded를 각각 --space-*, --radius-*로 변환한다', () => {
    const css = tokensToCss({ spacing: { lg: '32px' }, rounded: { md: '10px' } });
    expect(css).toContain('--space-lg: 32px;');
    expect(css).toContain('--radius-md: 10px;');
  });

  it('{colors.x} 참조를 원시값으로 치환한다', () => {
    const css = tokensToCss({
      colors: { tertiary: '#2563EB' },
      components: { 'button-primary': { backgroundColor: '{colors.tertiary}' } },
    });
    expect(css).not.toContain('{colors.tertiary}');
  });

  it('typography level을 .type-* 유틸 클래스로 변환한다', () => {
    const css = tokensToCss({
      typography: { 'body-md': { fontFamily: 'Pretendard', fontSize: '16px', fontWeight: 400, lineHeight: 1.6 } },
    });
    expect(css).toContain('.type-body-md {');
    expect(css).toContain('font-size: 16px;');
    expect(css).toContain('font-family: Pretendard;');
  });

  it('--font-sans와 --font-mono를 도출한다', () => {
    const css = tokensToCss({
      typography: {
        'body-md': { fontFamily: 'Pretendard', fontSize: '16px' },
        'label-mono': { fontFamily: 'JetBrains Mono', fontSize: '12px' },
      },
    });
    expect(css).toContain('--font-sans: Pretendard');
    expect(css).toContain('--font-mono: JetBrains Mono');
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run scripts/build-tokens.test.js`
Expected: FAIL — `build-tokens.mjs`에 `tokensToCss` 없음.

- [ ] **Step 3: build-tokens.mjs 구현**

`scripts/build-tokens.mjs`:
```js
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function resolveRef(value, tokens) {
  if (typeof value !== 'string') return value;
  const m = value.match(/^\{([^}]+)\}$/);
  if (!m) return value;
  const path = m[1].split('.');
  let cur = tokens;
  for (const key of path) cur = cur?.[key];
  return cur ?? value;
}

export function tokensToCss(tokens) {
  const lines = [
    '/* AUTO-GENERATED from DESIGN.md — do not edit directly. */',
    '/* Run: npm run build:tokens */',
    ':root {',
  ];

  for (const [name, value] of Object.entries(tokens.colors ?? {})) {
    lines.push(`  --color-${name}: ${resolveRef(value, tokens)};`);
  }
  for (const [name, value] of Object.entries(tokens.spacing ?? {})) {
    lines.push(`  --space-${name}: ${value};`);
  }
  for (const [name, value] of Object.entries(tokens.rounded ?? {})) {
    lines.push(`  --radius-${name}: ${value};`);
  }
  const typo = tokens.typography ?? {};
  if (typo['body-md']?.fontFamily) {
    lines.push(`  --font-sans: ${typo['body-md'].fontFamily}, -apple-system, BlinkMacSystemFont, system-ui, sans-serif;`);
  }
  if (typo['label-mono']?.fontFamily) {
    lines.push(`  --font-mono: ${typo['label-mono'].fontFamily}, ui-monospace, SFMono-Regular, Menlo, monospace;`);
  }
  lines.push('}');

  const cssProp = {
    fontFamily: 'font-family', fontSize: 'font-size', fontWeight: 'font-weight',
    lineHeight: 'line-height', letterSpacing: 'letter-spacing',
    fontFeature: 'font-feature-settings', fontVariation: 'font-variation-settings',
  };
  for (const [level, props] of Object.entries(typo)) {
    lines.push('', `.type-${level} {`);
    for (const [k, v] of Object.entries(props)) {
      if (cssProp[k]) lines.push(`  ${cssProp[k]}: ${v};`);
    }
    lines.push('}');
  }
  return lines.join('\n') + '\n';
}

export function parseDesignTokens(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---/);
  if (!m) throw new Error('DESIGN.md: YAML frontmatter를 찾을 수 없습니다.');
  return yaml.load(m[1]);
}

// 직접 실행 시 파일 생성
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('build-tokens.mjs')) {
  const md = readFileSync(resolve(ROOT, 'DESIGN.md'), 'utf8');
  const tokens = parseDesignTokens(md);
  const out = resolve(ROOT, 'src/styles/tokens.css');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, tokensToCss(tokens));
  console.log('✓ src/styles/tokens.css 생성 완료');
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run scripts/build-tokens.test.js`
Expected: PASS (5 tests)

- [ ] **Step 5: 실제 생성 실행 및 검증**

Run: `npm run build:tokens`
Expected: `✓ src/styles/tokens.css 생성 완료`, 파일에 `--color-tertiary: #2563EB;` 등이 포함됨.

- [ ] **Step 6: Commit**

```bash
git add scripts/build-tokens.mjs scripts/build-tokens.test.js src/styles/tokens.css
git commit -m "feat: DESIGN.md token pipeline generating tokens.css"
```

---

### Task 3: Stylelint 하드코딩 차단 가드레일

**Files:**
- Create: `.stylelintrc.json`

**Interfaces:**
- Consumes: `npm run lint:css` 스크립트(Task 1에 정의됨).
- Produces: `*.module.css`에서 원시 hex/px 사용 시 lint 에러.

- [ ] **Step 1: 실패 케이스용 임시 파일 작성**

`src/components/_lintcheck.module.css` (임시):
```css
.bad { color: #ff0000; padding: 10px; }
```

- [ ] **Step 2: .stylelintrc.json 작성**

```json
{
  "extends": "stylelint-config-standard",
  "rules": {
    "color-no-hex": true,
    "declaration-property-value-disallowed-list": {
      "/^(margin|padding|gap|width|height|top|right|bottom|left|font-size|border-radius)/": ["/\\d+px/"]
    },
    "custom-property-pattern": null,
    "selector-class-pattern": null
  }
}
```

- [ ] **Step 3: lint가 실패하는지 확인 (가드레일 동작 증명)**

Run: `npm run lint:css`
Expected: FAIL — `_lintcheck.module.css`의 `#ff0000`(color-no-hex)와 `10px`(disallowed-list)에서 에러.

- [ ] **Step 4: 임시 파일 삭제 후 통과 확인**

```bash
rm src/components/_lintcheck.module.css
npm run lint:css
```
Expected: PASS (검사 대상 없음 또는 위반 없음).

- [ ] **Step 5: Commit**

```bash
git add .stylelintrc.json
git commit -m "chore: stylelint guardrail blocking hardcoded colors and px"
```

---

### Task 4: 콘텐츠 데이터 파일

**Files:**
- Create: `src/data/profile.js`, `src/data/skills.js`, `src/data/career.js`, `src/data/projects.js`

**Interfaces:**
- Produces: named export `profile`, `skills`, `career`, `projects`. 형태는 아래 코드가 계약이다.

- [ ] **Step 1: 데이터 파일 작성 (플레이스홀더 콘텐츠)**

`src/data/profile.js`:
```js
export const profile = {
  name: 'Winstring',
  title: '풀스택 개발자',
  tagline: '웹 프론트엔드와 백엔드를 아우르며 제품을 완성합니다.',
  about:
    '프론트엔드와 백엔드를 함께 다루는 풀스택 개발자입니다. 사용자에게 닿는 화면부터 데이터를 다루는 서버까지, 하나의 흐름으로 문제를 해결하는 것을 좋아합니다.',
  interests: ['웹 애플리케이션', 'API 설계', '개발 생산성'],
  email: 'r46t8yh547@gmail.com',
  github: 'https://github.com/Winstring08',
  resumeUrl: null,
};
```

`src/data/skills.js`:
```js
export const skills = [
  { group: 'Frontend', items: ['React', 'JavaScript', 'HTML', 'CSS'] },
  { group: 'Backend', items: ['Node.js', 'REST API'] },
  { group: 'Tools', items: ['Git', 'Vite'] },
];
```

`src/data/career.js`:
```js
export const career = [
  {
    period: '2024.01 – 현재',
    role: '역할을 입력하세요',
    org: '소속/회사',
    desc: '담당한 일과 성과를 한두 문장으로 적으세요.',
  },
];
```

`src/data/projects.js`:
```js
export const projects = [
  {
    title: '프로젝트명을 입력하세요',
    summary: '한 줄 요약',
    description: '어떤 문제를 어떻게 풀었는지 2~3문장으로 설명하세요.',
    tech: ['React', 'Node.js'],
    github: 'https://github.com/Winstring08',
    demo: null,
    thumbnail: null,
  },
];
```

- [ ] **Step 2: import 검증 테스트**

`src/data/data.test.js`:
```js
import { describe, it, expect } from 'vitest';
import { profile } from './profile.js';
import { skills } from './skills.js';
import { career } from './career.js';
import { projects } from './projects.js';

describe('data', () => {
  it('profile은 필수 필드를 가진다', () => {
    expect(profile.name).toBeTruthy();
    expect(profile.email).toContain('@');
    expect(profile.github).toContain('github.com');
  });
  it('skills/career/projects는 비어있지 않은 배열이다', () => {
    expect(skills.length).toBeGreaterThan(0);
    expect(career.length).toBeGreaterThan(0);
    expect(projects.length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 3: 테스트 통과 확인**

Run: `npx vitest run src/data/data.test.js`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/data
git commit -m "feat: content data files with placeholders"
```

---

### Task 5: useReveal 훅

**Files:**
- Create: `src/hooks/useReveal.js`
- Test: `src/hooks/useReveal.test.jsx`

**Interfaces:**
- Produces: `useReveal(): { ref, visible }` — `ref`를 요소에 걸면 뷰포트 진입 시 `visible`이 true가 되는 훅. IntersectionObserver 미지원/reduced-motion 시 즉시 true.

- [ ] **Step 1: 실패 테스트 작성**

`src/hooks/useReveal.test.jsx`:
```jsx
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useReveal } from './useReveal.js';

function Probe() {
  const { ref, visible } = useReveal();
  return <div ref={ref} data-testid="box">{visible ? 'visible' : 'hidden'}</div>;
}

describe('useReveal', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb) { this.cb = cb; }
      observe() { this.cb([{ isIntersecting: true }]); }
      disconnect() {}
    });
  });
  it('요소가 교차하면 visible이 된다', () => {
    render(<Probe />);
    expect(screen.getByTestId('box')).toHaveTextContent('visible');
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/hooks/useReveal.test.jsx`
Expected: FAIL — `useReveal` 없음.

- [ ] **Step 3: useReveal 구현**

`src/hooks/useReveal.js`:
```js
import { useEffect, useRef, useState } from 'react';

export function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!el || reduce || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return { ref, visible };
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/hooks/useReveal.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/hooks
git commit -m "feat: useReveal scroll-in hook"
```

---

### Task 6: 공용 UI 원자 (Button, Chip)

**Files:**
- Create: `src/components/ui/Button.jsx`, `src/components/ui/Button.module.css`, `src/components/ui/Chip.jsx`, `src/components/ui/Chip.module.css`
- Test: `src/components/ui/ui.test.jsx`

**Interfaces:**
- Produces:
  - `Button({ as, variant, href, children, ...rest })` — `variant`: `'primary' | 'secondary'`(기본 primary). `as='a'`면 링크로 렌더.
  - `Chip({ children })` — pill 뱃지.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/ui/ui.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from './Button.jsx';
import { Chip } from './Chip.jsx';

describe('ui atoms', () => {
  it('Button은 자식 텍스트를 렌더한다', () => {
    render(<Button>연락하기</Button>);
    expect(screen.getByRole('button', { name: '연락하기' })).toBeInTheDocument();
  });
  it('as="a"이면 링크로 렌더한다', () => {
    render(<Button as="a" href="#contact">GitHub</Button>);
    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', '#contact');
  });
  it('Chip은 텍스트를 렌더한다', () => {
    render(<Chip>React</Chip>);
    expect(screen.getByText('React')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/ui/ui.test.jsx`
Expected: FAIL — 컴포넌트 없음.

- [ ] **Step 3: Button/Chip 구현**

`src/components/ui/Button.jsx`:
```jsx
import styles from './Button.module.css';

export function Button({ as = 'button', variant = 'primary', children, ...rest }) {
  const Tag = as;
  return (
    <Tag className={`${styles.btn} ${styles[variant]} type-label-md`} {...rest}>
      {children}
    </Tag>
  );
}
```

`src/components/ui/Button.module.css`:
```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-sm) var(--space-gutter);
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color var(--dur, 0.18s) ease, transform 0.18s ease;
}
.btn:hover { transform: translateY(-1px); }
.primary { background: var(--color-tertiary); color: var(--color-on-primary); }
.primary:hover { background: var(--color-tertiary-hover); }
.secondary { background: transparent; color: var(--color-primary); border-color: var(--color-border); }
.secondary:hover { background: var(--color-neutral); }
```

`src/components/ui/Chip.jsx`:
```jsx
import styles from './Chip.module.css';

export function Chip({ children }) {
  return <span className={`${styles.chip} type-label-mono`}>{children}</span>;
}
```

`src/components/ui/Chip.module.css`:
```css
.chip {
  display: inline-block;
  padding: var(--space-xs) var(--space-md);
  background: var(--color-neutral);
  color: var(--color-text-muted);
  border-radius: var(--radius-full);
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/ui/ui.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/ui
git commit -m "feat: Button and Chip ui atoms"
```

---

### Task 7: Navbar

**Files:**
- Create: `src/components/Navbar/Navbar.jsx`, `src/components/Navbar/Navbar.module.css`
- Test: `src/components/Navbar/Navbar.test.jsx`

**Interfaces:**
- Produces: `Navbar()` — 섹션 앵커(`#about`,`#skills`,`#career`,`#projects`,`#contact`) 링크를 가진 고정 헤더, 모바일 토글.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/Navbar/Navbar.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Navbar } from './Navbar.jsx';

describe('Navbar', () => {
  it('주요 섹션 앵커 링크를 렌더한다', () => {
    render(<Navbar />);
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#projects');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '#contact');
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Navbar/Navbar.test.jsx`
Expected: FAIL

- [ ] **Step 3: Navbar 구현**

`src/components/Navbar/Navbar.jsx`:
```jsx
import { useState } from 'react';
import styles from './Navbar.module.css';

const LINKS = [
  ['About', '#about'],
  ['Skills', '#skills'],
  ['Career', '#career'],
  ['Projects', '#projects'],
  ['Contact', '#contact'],
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label="주요 메뉴">
        <a href="#top" className={`${styles.brand} type-label-md`}>Winstring</a>
        <button
          className={styles.toggle}
          aria-expanded={open}
          aria-label="메뉴 열기"
          onClick={() => setOpen((v) => !v)}
        >
          ☰
        </button>
        <ul className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
          {LINKS.map(([label, href]) => (
            <li key={href}>
              <a href={href} className="type-label-md" onClick={() => setOpen(false)}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
```

`src/components/Navbar/Navbar.module.css`:
```css
.navbar {
  position: fixed;
  top: 0; left: 0; right: 0;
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
.brand { font-weight: 700; }
.links { display: flex; gap: var(--space-lg); }
.links a { color: var(--color-text-muted); }
.links a:hover { color: var(--color-tertiary); }
.toggle { display: none; background: none; border: none; font-size: 1.25rem; cursor: pointer; }
@media (max-width: 640px) {
  .toggle { display: block; }
  .links {
    position: absolute; top: var(--space-xl); left: 0; right: 0;
    flex-direction: column; gap: var(--space-md);
    padding: var(--space-md);
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
    display: none;
  }
  .linksOpen { display: flex; }
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/Navbar/Navbar.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/Navbar
git commit -m "feat: fixed Navbar with anchor links and mobile toggle"
```

---

### Task 8: Hero

**Files:**
- Create: `src/components/Hero/Hero.jsx`, `src/components/Hero/Hero.module.css`
- Test: `src/components/Hero/Hero.test.jsx`

**Interfaces:**
- Consumes: `profile` (Task 4), `Button` (Task 6).
- Produces: `Hero()` — 이름/타이틀/태그라인 + Contact·GitHub 버튼.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/Hero/Hero.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero.jsx';
import { profile } from '../../data/profile.js';

describe('Hero', () => {
  it('이름과 타이틀을 렌더한다', () => {
    render(<Hero />);
    expect(screen.getByRole('heading', { name: new RegExp(profile.name) })).toBeInTheDocument();
    expect(screen.getByText(profile.tagline)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Hero/Hero.test.jsx`
Expected: FAIL

- [ ] **Step 3: Hero 구현**

`src/components/Hero/Hero.jsx`:
```jsx
import { profile } from '../../data/profile.js';
import { Button } from '../ui/Button.jsx';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <section id="top" className={styles.hero}>
      <p className={`${styles.eyebrow} type-label-mono`}>{profile.title}</p>
      <h1 className={`${styles.name} type-display`}>{profile.name}</h1>
      <p className={`${styles.tagline} type-body-lg`}>{profile.tagline}</p>
      <div className={styles.actions}>
        <Button as="a" href="#contact">연락하기</Button>
        <Button as="a" href={profile.github} variant="secondary" target="_blank" rel="noreferrer">
          GitHub
        </Button>
      </div>
    </section>
  );
}
```

`src/components/Hero/Hero.module.css`:
```css
.hero {
  max-width: var(--space-container);
  margin-inline: auto;
  padding: calc(var(--space-xl) * 2.5) clamp(var(--space-md), 5vw, var(--space-lg)) var(--space-section);
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}
.eyebrow { color: var(--color-tertiary); }
.name { font-size: clamp(2.25rem, 6vw, 3rem); }
.tagline { color: var(--color-text-muted); max-width: 40ch; }
.actions { display: flex; gap: var(--space-md); margin-top: var(--space-md); flex-wrap: wrap; }
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/Hero/Hero.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/Hero
git commit -m "feat: Hero section"
```

---

### Task 9: About + Section 래퍼

**Files:**
- Create: `src/components/ui/Section.jsx`, `src/components/ui/Section.module.css`, `src/components/About/About.jsx`, `src/components/About/About.module.css`
- Test: `src/components/About/About.test.jsx`

**Interfaces:**
- Produces:
  - `Section({ id, title, alt, children })` — 공통 섹션 래퍼. `title`은 `h2`, `alt`면 `--color-neutral` 배경, `useReveal`로 등장.
  - `About()` — 자기소개 + 관심 분야.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/About/About.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { About } from './About.jsx';
import { profile } from '../../data/profile.js';

describe('About', () => {
  it('제목과 소개 문구를 렌더한다', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText(profile.about)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/About/About.test.jsx`
Expected: FAIL

- [ ] **Step 3: Section + About 구현**

`src/components/ui/Section.jsx`:
```jsx
import { useReveal } from '../../hooks/useReveal.js';
import styles from './Section.module.css';

export function Section({ id, title, alt = false, children }) {
  const { ref, visible } = useReveal();
  return (
    <section
      id={id}
      ref={ref}
      className={`${styles.section} ${alt ? styles.alt : ''} ${visible ? styles.visible : ''}`}
    >
      <div className={styles.inner}>
        {title && <h2 className={`${styles.title} type-headline-lg`}>{title}</h2>}
        {children}
      </div>
    </section>
  );
}
```

`src/components/ui/Section.module.css`:
```css
.section {
  padding-block: var(--space-section);
  opacity: 0;
  transform: translateY(16px);
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.visible { opacity: 1; transform: none; }
.alt { background: var(--color-neutral); }
.inner {
  max-width: var(--space-container);
  margin-inline: auto;
  padding-inline: clamp(var(--space-md), 5vw, var(--space-lg));
}
.title { margin-bottom: var(--space-lg); }
```

`src/components/About/About.jsx`:
```jsx
import { profile } from '../../data/profile.js';
import { Section } from '../ui/Section.jsx';
import { Chip } from '../ui/Chip.jsx';
import styles from './About.module.css';

export function About() {
  return (
    <Section id="about" title="About">
      <p className={`${styles.lead} type-body-lg`}>{profile.about}</p>
      <div className={styles.interests}>
        {profile.interests.map((it) => <Chip key={it}>{it}</Chip>)}
      </div>
    </Section>
  );
}
```

`src/components/About/About.module.css`:
```css
.lead { max-width: 60ch; color: var(--color-primary); }
.interests { display: flex; flex-wrap: wrap; gap: var(--space-sm); margin-top: var(--space-lg); }
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/About/About.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/Section.jsx src/components/ui/Section.module.css src/components/About
git commit -m "feat: Section wrapper and About section"
```

---

### Task 10: Skills

**Files:**
- Create: `src/components/Skills/Skills.jsx`, `src/components/Skills/Skills.module.css`
- Test: `src/components/Skills/Skills.test.jsx`

**Interfaces:**
- Consumes: `skills` (Task 4), `Section`, `Chip`.
- Produces: `Skills()` — 그룹별 기술 칩.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/Skills/Skills.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skills } from './Skills.jsx';

describe('Skills', () => {
  it('그룹명과 기술 항목을 렌더한다', () => {
    render(<Skills />);
    expect(screen.getByText('Frontend')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Skills/Skills.test.jsx`
Expected: FAIL

- [ ] **Step 3: Skills 구현**

`src/components/Skills/Skills.jsx`:
```jsx
import { skills } from '../../data/skills.js';
import { Section } from '../ui/Section.jsx';
import { Chip } from '../ui/Chip.jsx';
import styles from './Skills.module.css';

export function Skills() {
  return (
    <Section id="skills" title="Skills" alt>
      <div className={styles.groups}>
        {skills.map((g) => (
          <div key={g.group} className={styles.group}>
            <h3 className={`${styles.groupTitle} type-label-md`}>{g.group}</h3>
            <div className={styles.chips}>
              {g.items.map((it) => <Chip key={it}>{it}</Chip>)}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
```

`src/components/Skills/Skills.module.css`:
```css
.groups { display: grid; gap: var(--space-lg); grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.groupTitle { color: var(--color-text-muted); margin-bottom: var(--space-md); }
.chips { display: flex; flex-wrap: wrap; gap: var(--space-sm); }
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/Skills/Skills.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/Skills
git commit -m "feat: Skills section"
```

---

### Task 11: Career

**Files:**
- Create: `src/components/Career/Career.jsx`, `src/components/Career/Career.module.css`
- Test: `src/components/Career/Career.test.jsx`

**Interfaces:**
- Consumes: `career` (Task 4), `Section`.
- Produces: `Career()` — 타임라인.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/Career/Career.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Career } from './Career.jsx';
import { career } from '../../data/career.js';

describe('Career', () => {
  it('경력 기간과 소속을 렌더한다', () => {
    render(<Career />);
    expect(screen.getByText(career[0].period)).toBeInTheDocument();
    expect(screen.getByText(career[0].org)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Career/Career.test.jsx`
Expected: FAIL

- [ ] **Step 3: Career 구현**

`src/components/Career/Career.jsx`:
```jsx
import { career } from '../../data/career.js';
import { Section } from '../ui/Section.jsx';
import styles from './Career.module.css';

export function Career() {
  return (
    <Section id="career" title="Career">
      <ol className={styles.timeline}>
        {career.map((item, i) => (
          <li key={i} className={styles.item}>
            <span className={`${styles.period} type-label-mono`}>{item.period}</span>
            <div>
              <h3 className={`${styles.role} type-headline-sm`}>{item.role}</h3>
              <p className={`${styles.org} type-label-md`}>{item.org}</p>
              <p className={`${styles.desc} type-body-md`}>{item.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
```

`src/components/Career/Career.module.css`:
```css
.timeline { display: flex; flex-direction: column; gap: var(--space-lg); border-left: 1px solid var(--color-border); padding-left: var(--space-lg); }
.item { display: grid; grid-template-columns: minmax(120px, 160px) 1fr; gap: var(--space-md); position: relative; }
.item::before {
  content: ''; position: absolute; left: calc(var(--space-lg) * -1 - 4px); top: 6px;
  width: 8px; height: 8px; border-radius: var(--radius-full); background: var(--color-tertiary);
}
.period { color: var(--color-text-subtle); padding-top: 4px; }
.org { color: var(--color-text-muted); margin: var(--space-xs) 0 var(--space-sm); }
.desc { color: var(--color-primary); }
@media (max-width: 640px) {
  .item { grid-template-columns: 1fr; gap: var(--space-xs); }
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/Career/Career.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/Career
git commit -m "feat: Career timeline section"
```

---

### Task 12: Projects + ProjectCard

**Files:**
- Create: `src/components/Projects/Projects.jsx`, `src/components/Projects/Projects.module.css`, `src/components/Projects/ProjectCard.jsx`, `src/components/Projects/ProjectCard.module.css`
- Test: `src/components/Projects/Projects.test.jsx`

**Interfaces:**
- Consumes: `projects` (Task 4), `Section`, `Chip`.
- Produces: `Projects()`, `ProjectCard({ project })`.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/Projects/Projects.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Projects } from './Projects.jsx';
import { projects } from '../../data/projects.js';

describe('Projects', () => {
  it('프로젝트 제목과 GitHub 링크를 렌더한다', () => {
    render(<Projects />);
    expect(screen.getByText(projects[0].title)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /GitHub/ })[0]).toHaveAttribute('href', projects[0].github);
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Projects/Projects.test.jsx`
Expected: FAIL

- [ ] **Step 3: Projects + ProjectCard 구현**

`src/components/Projects/ProjectCard.jsx`:
```jsx
import { Chip } from '../ui/Chip.jsx';
import styles from './ProjectCard.module.css';

export function ProjectCard({ project }) {
  return (
    <article className={styles.card}>
      {project.thumbnail && <img className={styles.thumb} src={project.thumbnail} alt={`${project.title} 미리보기`} />}
      <h3 className={`${styles.title} type-headline-sm`}>{project.title}</h3>
      <p className={`${styles.summary} type-body-md`}>{project.summary}</p>
      <p className={`${styles.desc} type-body-sm`}>{project.description}</p>
      <div className={styles.tech}>
        {project.tech.map((t) => <Chip key={t}>{t}</Chip>)}
      </div>
      <div className={styles.links}>
        {project.github && (
          <a className="type-label-md" href={project.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        )}
        {project.demo && (
          <a className="type-label-md" href={project.demo} target="_blank" rel="noreferrer">Demo ↗</a>
        )}
      </div>
    </article>
  );
}
```

`src/components/Projects/ProjectCard.module.css`:
```css
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-gutter);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}
.card:hover {
  border-color: var(--color-tertiary);
  box-shadow: 0 4px 16px rgba(17, 24, 39, 0.08);
  transform: translateY(-2px);
}
.thumb { border-radius: var(--radius-sm); margin-bottom: var(--space-sm); }
.summary { color: var(--color-text-muted); }
.desc { color: var(--color-primary); }
.tech { display: flex; flex-wrap: wrap; gap: var(--space-xs); margin-top: var(--space-sm); }
.links { display: flex; gap: var(--space-md); margin-top: var(--space-sm); }
.links a { color: var(--color-tertiary); }
```

`src/components/Projects/Projects.jsx`:
```jsx
import { projects } from '../../data/projects.js';
import { Section } from '../ui/Section.jsx';
import { ProjectCard } from './ProjectCard.jsx';
import styles from './Projects.module.css';

export function Projects() {
  return (
    <Section id="projects" title="Projects" alt>
      <div className={styles.grid}>
        {projects.map((p) => <ProjectCard key={p.title} project={p} />)}
      </div>
    </Section>
  );
}
```

`src/components/Projects/Projects.module.css`:
```css
.grid { display: grid; gap: var(--space-gutter); grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/Projects/Projects.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/Projects
git commit -m "feat: Projects grid and ProjectCard"
```

---

### Task 13: Contact

**Files:**
- Create: `src/components/Contact/Contact.jsx`, `src/components/Contact/Contact.module.css`
- Test: `src/components/Contact/Contact.test.jsx`

**Interfaces:**
- Consumes: `profile` (Task 4), `Section`, `Button`.
- Produces: `Contact()` — mailto·GitHub·(선택)이력서 링크.

- [ ] **Step 1: 실패 테스트 작성**

`src/components/Contact/Contact.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Contact } from './Contact.jsx';
import { profile } from '../../data/profile.js';

describe('Contact', () => {
  it('이메일 mailto 링크를 렌더한다', () => {
    render(<Contact />);
    const mail = screen.getByRole('link', { name: new RegExp(profile.email) });
    expect(mail).toHaveAttribute('href', `mailto:${profile.email}`);
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/components/Contact/Contact.test.jsx`
Expected: FAIL

- [ ] **Step 3: Contact 구현**

`src/components/Contact/Contact.jsx`:
```jsx
import { profile } from '../../data/profile.js';
import { Section } from '../ui/Section.jsx';
import { Button } from '../ui/Button.jsx';
import styles from './Contact.module.css';

export function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className={`${styles.lead} type-body-lg`}>제안이나 협업 문의는 언제든 환영합니다.</p>
      <div className={styles.links}>
        <a className={`${styles.mail} type-headline-sm`} href={`mailto:${profile.email}`}>{profile.email}</a>
        <div className={styles.actions}>
          <Button as="a" href={profile.github} target="_blank" rel="noreferrer">GitHub</Button>
          {profile.resumeUrl && (
            <Button as="a" href={profile.resumeUrl} variant="secondary" target="_blank" rel="noreferrer">
              이력서 PDF
            </Button>
          )}
        </div>
      </div>
    </Section>
  );
}
```

`src/components/Contact/Contact.module.css`:
```css
.lead { color: var(--color-text-muted); margin-bottom: var(--space-lg); }
.links { display: flex; flex-direction: column; gap: var(--space-lg); }
.mail { color: var(--color-tertiary); }
.actions { display: flex; gap: var(--space-md); flex-wrap: wrap; }
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `npx vitest run src/components/Contact/Contact.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/Contact
git commit -m "feat: Contact section"
```

---

### Task 14: Footer + App 조립

**Files:**
- Create: `src/components/Footer/Footer.jsx`, `src/components/Footer/Footer.module.css`
- Modify: `src/App.jsx`
- Test: `src/App.test.jsx`

**Interfaces:**
- Consumes: 모든 섹션 컴포넌트.
- Produces: 완성된 단일 페이지.

- [ ] **Step 1: 실패 테스트 작성**

`src/App.test.jsx`:
```jsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App.jsx';

describe('App', () => {
  it('주요 섹션이 모두 렌더된다', () => {
    render(<App />);
    for (const id of ['about', 'skills', 'career', 'projects', 'contact']) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `npx vitest run src/App.test.jsx`
Expected: FAIL

- [ ] **Step 3: Footer 구현 + App 조립**

`src/components/Footer/Footer.jsx`:
```jsx
import { profile } from '../../data/profile.js';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className="type-body-sm">© {new Date().getFullYear()} {profile.name}</span>
        <a href="#top" className="type-body-sm">맨 위로 ↑</a>
      </div>
    </footer>
  );
}
```

`src/components/Footer/Footer.module.css`:
```css
.footer { border-top: 1px solid var(--color-border); padding-block: var(--space-lg); }
.inner {
  max-width: var(--space-container); margin-inline: auto;
  padding-inline: clamp(var(--space-md), 5vw, var(--space-lg));
  display: flex; justify-content: space-between; color: var(--color-text-muted);
}
```

`src/App.jsx` (전체 교체):
```jsx
import { Navbar } from './components/Navbar/Navbar.jsx';
import { Hero } from './components/Hero/Hero.jsx';
import { About } from './components/About/About.jsx';
import { Skills } from './components/Skills/Skills.jsx';
import { Career } from './components/Career/Career.jsx';
import { Projects } from './components/Projects/Projects.jsx';
import { Contact } from './components/Contact/Contact.jsx';
import { Footer } from './components/Footer/Footer.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Career />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 4: 테스트 통과 + 전체 스위트 + 빌드 확인**

Run: `npm test && npm run lint:css && npm run build`
Expected: 모든 테스트 PASS, lint 통과, `dist/` 빌드 성공.

- [ ] **Step 5: Commit**

```bash
git add src/components/Footer src/App.jsx src/App.test.jsx
git commit -m "feat: Footer and full page assembly"
```

---

### Task 15: GitHub Actions 자동 배포

**Files:**
- Create: `.github/workflows/deploy.yml`

**Interfaces:**
- Consumes: `npm run build` → `dist/`.
- Produces: `main` push 시 GitHub Pages 배포.

- [ ] **Step 1: 워크플로 작성**

`.github/workflows/deploy.yml`:
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 2: 로컬 빌드로 워크플로 명령 검증**

Run: `npm ci && npm test && npm run build`
Expected: 전부 성공(워크플로가 CI에서 하는 것과 동일 명령).

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/deploy.yml
git commit -m "ci: deploy to GitHub Pages on push to main"
```

- [ ] **Step 4: 배포 활성화 (수동, 최초 1회)**

`Winstring08.github.io` 레포를 생성하고 remote 연결 후 push. GitHub 저장소 **Settings → Pages → Build and deployment → Source: GitHub Actions** 로 설정.
```bash
git remote add origin https://github.com/Winstring08/Winstring08.github.io.git
git push -u origin main
```
Expected: Actions 탭에서 워크플로 성공 → `https://Winstring08.github.io` 접속 확인.

---

## Self-Review

**1. Spec coverage:**
- 목적/성공기준 → 전 태스크 + Task 9(접근성 focus/semantic), Task 15(자동배포). ✓
- 섹션(Hero~Footer) → Task 7~14. ✓
- 토큰 파이프라인(생성/차단/임포트) → Task 2(생성), Task 3(차단), 임포트 체인은 기존 커밋. ✓
- 데이터 분리 → Task 4. ✓
- 반응형/모션 → Section·컴포넌트 CSS + Task 5 useReveal + global.css reduced-motion. ✓
- 배포(base '/', Actions) → Task 1(vite base), Task 15. ✓

**2. Placeholder scan:** 콘텐츠 문구는 의도된 자리표시(사용자가 `src/data`에서 교체) — 코드/테스트에는 실제 구현만 존재, "TODO"식 미완성 단계 없음. ✓

**3. Type consistency:** `Button({as,variant,href})`, `Chip({children})`, `Section({id,title,alt,children})`, `ProjectCard({project})`, `useReveal()→{ref,visible}`, 데이터 export 이름(`profile/skills/career/projects`)이 소비처와 전부 일치. 타이포 유틸 클래스명(`type-display/headline-lg/headline-sm/body-lg/body-md/body-sm/label-md/label-mono`)은 DESIGN.md의 typography 레벨명과 1:1. ✓
```
