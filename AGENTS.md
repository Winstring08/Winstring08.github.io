# 작업 규약 (AGENTS)

이 저장소에서 코드를 작성·수정하는 모든 에이전트/개발자는 아래 규약을 따른다.

## 디자인 시스템 (필수)

UI를 구현하거나 수정할 때는 **반드시 `DESIGN.md`의 디자인 토큰만 사용한다.**

- 색·간격·폰트 크기·모서리 값을 컴포넌트에 직접 적지 않는다. `DESIGN.md` frontmatter에 정의된 토큰(또는 그것으로 생성된 CSS 변수)만 참조한다.
- 새로운 색·간격·타이포 값이 필요하면, 컴포넌트에 임의 값을 넣지 말고 **먼저 `DESIGN.md`에 토큰을 추가**한 뒤 그 토큰을 쓴다.
- 컬러 액센트는 화면당 가장 중요한 액션 하나에만 쓰고, `DESIGN.md`의 "Do's and Don'ts"를 지킨다.

디자인 시스템 전문은 다음과 같다.

@DESIGN.md

## 기술 스택

- React 18 + Vite
- CSS Modules + CSS 변수(디자인 토큰)
- 프로젝트/스킬/경력 콘텐츠는 `src/data/`의 데이터 파일로 분리
- 외부 UI 라이브러리 없이 직접 구현 (다국어는 예외: `i18next` + `react-i18next`)
- 다국어: UI 문자열은 `src/locales/{ko,en}.json`, 이력서 콘텐츠는 `src/data/{ko,en}/*.js`
- 배포: GitHub Actions → GitHub Pages (`base: '/'`)

## 원칙

- 한 컴포넌트는 하나의 목적만 갖는다. 파일이 커지면 분리 신호로 본다.
- 시맨틱 태그(`header`/`nav`/`main`/`section`/`footer`)와 접근성(대비 4.5:1, `:focus-visible`, 키보드 내비게이션)을 지킨다.
- 사이트 언어는 한국어.
