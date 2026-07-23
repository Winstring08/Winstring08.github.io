# CONTEXT — 구조 용어

이 저장소의 구조를 읽는 데 필요한 최소 용어. (도메인/아키텍처 seam에 이름을 붙인다.)

## sections registry (`src/sections.js`)

페이지의 앵커 섹션(About · Skills · Career · Projects · Contact)에 대한 **단일 출처(single source of truth)**.
각 항목은 `{ id, label, alt, Body }`:

- `id` — 앵커 겸 DOM id (`#skills` 등)
- `label` — Navbar 링크 텍스트이자 `<Section>`의 `<h2>` 제목
- `alt` — neutral 교차 배경 여부
- `Body` — 섹션 본문을 렌더하는 컴포넌트 (`<Section>` 래퍼 없이 콘텐츠만)

`Navbar`의 링크와 `App`의 렌더 목록은 **모두 이 배열에서 파생**된다. 섹션 추가·재정렬은
여기 한 곳만 고친다. `src/App.test.jsx`의 anti-drift 테스트가 "모든 Navbar 링크는 실제
렌더된 섹션 id를 가리킨다"를 보장하므로 broken anchor가 구조적으로 불가능하다.

Hero(`#top`)와 Footer는 앵커 섹션이 아니므로 레지스트리 밖, `App`에서 직접 렌더한다.

## lang policy (`src/lang.js`)

이 사이트의 **언어 정책 단일 출처**: `SUPPORTED_LANGS` · `DEFAULT_LANG` · `LANG_STORAGE_KEY` ·
`normalizeLang()` · `detectLang()`. 의존성이 없다 — i18next도 React도 모른다.

`i18n.js`가 이 정책을 소유하지 않는 이유: `i18n.js`는 import만으로 i18next를 초기화하는 무거운
부수효과를 갖는다. `content.js`가 그걸 끌어오지 않으려다 정규화 규칙을 재구현했고, 두 곳이
우연히 일치할 뿐 서로를 모르는 상태가 됐다. 정책을 의존성 없는 모듈로 내리면 `i18n.js` ·
`content.js` · `documentMeta.js` · `useLanguage` · `LanguageToggle`이 모두 같은 출처를 본다.

**언어 추가는 `SUPPORTED_LANGS`에 한 줄이고, 나머지가 빠진 곳에서 fail-fast한다** —
`content.js`가 이 목록을 순회하며 검증하므로 `src/data/<lang>/`을 빠뜨리면 모듈 로드 시점에
`ContentError`로 즉시 실패한다. `i18n.js`는 목적이 하나로 좁혀졌다: i18next 초기화.

## content seam (`src/content.js`)

콘텐츠의 **단일 검증 interface**. `src/data/*.js`의 원본 리터럴을 import해 shape를
검증·정규화한 뒤 `profile · skills · career · projects · education`을 re-export한다. 컴포넌트는
raw data가 아니라 **이 검증된 모델만 소비**한다 → shape 지식이 이 한 곳으로 모인다(locality).

- 손편집으로 필수 필드가 빠지거나 타입이 틀리면 이 파일을 import하는 순간(dev/build/test)
  `ContentError`로 **즉시 실패**하고 어느 필드가 문제인지 경로를 알려준다(fail-fast).
- 선택 필드(`phone` · `location` · `resumeUrl` · 프로젝트 `thumbnail`)는 비어 있으면 `null`로
  정규화되어, 컴포넌트가 shape 전체를 신뢰할 수 있다. 프로젝트 링크는 `{ label, url }` 배열이라
  프로젝트마다 라벨(예: '서비스' · 'GitHub')을 직접 지정한다.
- 검증 대상 언어는 `src/lang.js`의 `SUPPORTED_LANGS`에서 온다. 언어별 원본은 파일 상단의
  `raw` 맵에 정적 import로 연결하며, 목록에 있는 언어가 맵에 없으면 즉시 실패한다.
- 검증 로직의 test surface는 `src/content.test.js` 하나다. `locales/*.json`의 키 대칭성도
  같은 파일이 검증한다(UI 문자열은 content seam을 거치지 않으므로 이 테스트가 유일한 가드다).

원본 콘텐츠는 여전히 `src/data/*.js`에서 손으로 편집한다. `src/content.js`는 그 위의 검증 계층.

## theme store (`src/theme.js`)

테마 상태의 **단일 소유자**. React 밖 모듈 스코프에 상태를 한 벌 두고 구독자에게 알린다.
`useTheme()`(`src/hooks/useTheme.js`)은 `useSyncExternalStore`로 이 store를 구독하는 **얇은
어댑터**일 뿐, 상태를 들고 있지 않다 → 테마 토글을 화면 어디에 몇 개를 놓든 항상 한 값이다.

- 정책: 저장값이 없으면 시스템 설정을 실시간으로 따르고, 한 번이라도 토글하면 고정(`pinned`).
  `prefers-color-scheme` 리스너도 store가 소유하므로 컴포넌트 마운트/언마운트와 무관하다.
- `index.html`의 FOUC 방지 인라인 스크립트는 번들보다 먼저 실행돼야 해서 이 모듈을 import할 수
  없다 — 초기 판정이 두 곳에 복제될 수밖에 없다. **중복은 남기되 "두 판정이 같다"는 계약을
  `src/theme.test.js`가 검증**한다(과거 두 번 어긋난 이력이 있다).

## document meta (`src/documentMeta.js`)

언어 전환에 딸린 **문서 수준 부수효과**(`html lang` · `title` · `meta description` · URL `?lang=` ·
저장소). React 트리 밖에 살며 `i18n.js`가 `installDocumentMeta({ i18n, normalizeLang })`으로 한 번
설치한다. 문서 메타데이터는 렌더 결과가 아니라 "현재 언어"의 부수효과이므로, **어떤 컴포넌트가
화면에 떠 있느냐에 따라 정확성이 달라져선 안 된다.**

- `normalizeLang`은 import가 아니라 **주입**받는다. `i18n.js`가 이 모듈을 설치하므로 반대 방향
  import는 순환이 된다.
- `useLanguage()`는 `{ lang, setLang }`만 노출하는 **순수 제어**다. 부수효과가 없으므로
  `LanguageToggle`이 데스크톱·모바일 메뉴에 두 벌 마운트돼도 무해하다.
- test surface는 `src/documentMeta.test.js` 하나이고, **컴포넌트를 하나도 렌더하지 않는다.**

## Section (`src/components/ui/Section.jsx`)

제네릭 섹션 래퍼(deep module): `id` · `title`(h2) · `alt` 배경 · 스크롤 등장(`reveal`)과 함께
**전면 섹션 레이아웃 정책**(`min-height: 100svh` · 세로 중앙 · 컨테이너 최대폭 · 좌우 `clamp` 여백 ·
`height < 700px`에서 해제)을 소유한다. 앵커 섹션의 Body 컴포넌트는 이 래퍼를 몰라도 되고,
순수 콘텐츠만 반환한다.

**Hero도 예외가 아니다.** 레지스트리 밖(앵커 섹션이 아님)이라 `App`이 아니라 자기 자신이
`<Section id="top" reveal={false}>`을 렌더하지만, 레이아웃 정책은 똑같이 Section에서 온다.
이전에는 `Hero.module.css`가 같은 정책(100svh · 중앙 정렬 · 컨테이너 폭 · `699.98px` 해제)을
통째로 복제하고 있어서, 브레이크포인트를 고칠 때 두 파일을 함께 고쳐야 한다는 사실이
코드 어디에도 적혀 있지 않았다.

`reveal={false}`는 첫 화면 전용이다. 이미 뷰포트 안에 있는 섹션까지 페이드인시키면 등장
연출이 아니라 로드 직후의 깜빡임이 된다.
