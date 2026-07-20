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

## Section (`src/components/ui/Section.jsx`)

제네릭 섹션 래퍼(deep module): `id` · `title`(h2) · `alt` 배경 · 스크롤 등장(`useReveal`)을
담당한다. 섹션 Body 컴포넌트는 이 래퍼를 몰라도 되고, 순수 콘텐츠만 반환한다.
