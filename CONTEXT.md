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

## content seam (`src/content.js`)

콘텐츠의 **단일 검증 interface**. `src/data/*.js`의 원본 리터럴을 import해 shape를
검증·정규화한 뒤 `profile · skills · career · projects · education`을 re-export한다. 컴포넌트는
raw data가 아니라 **이 검증된 모델만 소비**한다 → shape 지식이 이 한 곳으로 모인다(locality).

- 손편집으로 필수 필드가 빠지거나 타입이 틀리면 이 파일을 import하는 순간(dev/build/test)
  `ContentError`로 **즉시 실패**하고 어느 필드가 문제인지 경로를 알려준다(fail-fast).
- 선택 필드(`phone` · `location` · `resumeUrl` · 프로젝트 `thumbnail`)는 비어 있으면 `null`로
  정규화되어, 컴포넌트가 shape 전체를 신뢰할 수 있다. 프로젝트 링크는 `{ label, url }` 배열이라
  프로젝트마다 라벨(예: '서비스' · 'GitHub')을 직접 지정한다.
- 검증 로직의 test surface는 `src/content.test.js` 하나다.

원본 콘텐츠는 여전히 `src/data/*.js`에서 손으로 편집한다. `src/content.js`는 그 위의 검증 계층.

## Section (`src/components/ui/Section.jsx`)

제네릭 섹션 래퍼(deep module): `id` · `title`(h2) · `alt` 배경 · 스크롤 등장(`useReveal`)을
담당한다. 섹션 Body 컴포넌트는 이 래퍼를 몰라도 되고, 순수 콘텐츠만 반환한다.
