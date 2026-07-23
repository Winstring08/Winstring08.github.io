---
version: alpha
name: Quiet Precision
description: 풀스택(웹+백엔드) 개발자 이력서용 포트폴리오. 미니멀/클린 — 흰 여백, 절제된 무채색, 단일 딥 블루 액센트.
colors:
  primary: "#111827"
  secondary: "#6B7280"
  tertiary: "#2563EB"
  tertiary-hover: "#1D4ED8"
  tertiary-soft: "#EFF4FE"
  neutral: "#F7F8FA"
  surface: "#FFFFFF"
  on-surface: "#111827"
  on-primary: "#FFFFFF"
  border: "#E5E7EB"
  border-strong: "#D1D5DB"
  text-muted: "#6B7280"
  text-subtle: "#9CA3AF"
  error: "#DC2626"
colorsDark:
  primary: "#E8EAED"
  secondary: "#9BA1AC"
  tertiary: "#3B82F6"
  tertiary-hover: "#60A5FA"
  tertiary-soft: "#121B2C"
  neutral: "#16181D"
  surface: "#0F1115"
  on-surface: "#E8EAED"
  on-primary: "#0F1115"
  border: "#2A2E37"
  border-strong: "#3A3F4A"
  text-muted: "#9BA1AC"
  text-subtle: "#7C8391"
  error: "#F87171"
typography:
  display:
    fontFamily: Pretendard
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Pretendard
    fontSize: "clamp(1.75rem, 5vw, 2.4375rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Pretendard
    fontSize: 31px
    fontWeight: 600
    lineHeight: 1.25
  headline-sm:
    fontFamily: Pretendard
    fontSize: 25px
    fontWeight: 600
    lineHeight: 1.3
  body-lg:
    fontFamily: Pretendard
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: Pretendard
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: Pretendard
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
  label-md:
    fontFamily: Pretendard
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4
  label-mono:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0.02em
spacing:
  base: 16px
  xs: 4px
  sm: 8px
  control: 12px
  md: 16px
  lg: 32px
  xl: 64px
  gutter: 24px
  margin: 32px
  section: 96px
  container: 1080px
  screen: 100svh
rounded:
  sm: 6px
  md: 10px
  full: 9999px
components:
  navbar:
    backgroundColor: "{colors.surface}"
    height: 64px
    brandSize: 20px
    linkSize: 16px
  button-primary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px 24px
  button-primary-hover:
    backgroundColor: "{colors.tertiary-hover}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px 24px
  button-secondary-hover:
    backgroundColor: "{colors.neutral}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    border: "1px solid {colors.border-strong}"
    typography: "{typography.label-mono}"
    rounded: "{rounded.sm}"
    padding: 4px 12px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 24px
  card-hover:
    backgroundColor: "{colors.surface}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 12px 16px
---

# Quiet Precision — 포트폴리오 디자인 시스템

## Overview

풀스택(웹 + 백엔드) 개발자의 이력서 제출용 개인 포트폴리오다. 목표는 단 하나: **이력서 검토자가 30초 안에 "누구·무엇·어떻게"를 파악하게 만드는 것.**

톤은 **차분하고 정밀한(Quiet Precision)** 인상이다. 흰 배경과 넉넉한 여백을 기반으로 무채색 텍스트가 콘텐츠 위계를 이끌고, 단 하나의 딥 블루 액센트가 "이 사람은 절제할 줄 안다"는 신호를 준다. 화려한 애니메이션이나 다채로운 컬러 대신, 타이포와 간격의 정확함으로 개발자의 꼼꼼함을 증명한다. 감정적으로는 **신뢰·정돈·집중**을 지향하고, 산만함·과장·트렌디한 장식은 배제한다.

대상 환경은 React + Vite 단일 페이지, GitHub Pages 정적 배포다.

## Colors

팔레트는 고대비 무채색 위에 단 하나의 액센트를 얹는 구조다.

- **Primary (#111827):** 거의 검정에 가까운 잉크. 제목과 본문 등 핵심 텍스트에 사용해 최대 가독성과 무게감을 준다.
- **Secondary (#6B7280):** 절제된 슬레이트 그레이. 보조 설명, 캡션, 메타데이터, 경계선 톤에 쓴다.
- **Tertiary (#2563EB):** 유일한 액센트인 딥 블루. 인터랙션의 단일 동인으로, 링크·주요 버튼·활성 상태·강조에만 소량 사용한다. `tertiary-hover`(#1D4ED8)는 호버, `tertiary-soft`(#EFF4FE)는 옅은 배경 틴트다.
- **Neutral (#F7F8FA):** 섹션 교차 배경. 순백 `surface`(#FFFFFF)와 번갈아 써서 스크롤 리듬을 만든다.
- **Border (#E5E7EB):** 카드·구분선의 얇은 경계.
- **Border-strong (#D1D5DB):** 칩처럼 배경과 한 단계 차이만으로는 형태가 드러나지 않는 요소의 테두리.

다크 모드는 `colorsDark` 블록이 담당한다. 짙은 차콜(`surface` #0F1115, `neutral` #16181D)을 기반으로 라이트의 무채색 구조를 반전한다. 순수 검정을 쓰지 않는 이유는 흰 텍스트와의 대비가 과해 장문 가독성이 떨어지고 간격으로 만든 여백감이 사라지기 때문이다. 액센트는 어두운 배경에서 대비가 부족한 #2563EB 대신 #3B82F6을 쓴다. 테마 전환은 `<html data-theme="dark">` 속성으로 이뤄지며, 컴포넌트 CSS는 토큰 변수만 참조하므로 수정 대상이 아니다.

액센트 컬러를 바꾸려면 프런트매터의 `tertiary` 계열 3개만 수정하면 전체가 교체된다.

## Typography

본문·UI는 **Pretendard**로 통일한다. 한글과 라틴 모두 정돈된 무료 폰트로, 국내 개발자 포트폴리오의 사실상 표준이다. 기술 뱃지·기간 등 메타 정보에는 **JetBrains Mono**를 소량 섞어 개발자 느낌을 더한다.

- **Display / Headline:** Pretendard Bold~Semi-Bold. Hero 이름은 `display`(48px), 섹션 대제목은 `headline-lg`(39px). 제목은 `line-height 1.2`, 음수 자간으로 밀도를 준다.
- **Body:** Pretendard Regular 16px(`body-md`)를 기준으로 `line-height 1.6`을 유지해 장문 가독성을 확보한다. 리드 문장은 `body-lg`(20px).
- **Label(mono):** JetBrains Mono 12px(`label-mono`). 기술 스택 칩과 프로젝트/Career 메타(기간·인원·역할 등) 표기에 쓴다. 기하학적 형태가 "정밀함"의 시각적 은유가 된다.

한 화면에 폰트 웨이트는 최대 4종(400/500/600/700)까지만 쓴다. 라벨(`label-md`)과 모노 라벨(`label-mono`)이 500을 쓴다. 모바일에서 `display`·`headline-lg`는 `clamp()`로 축소한다 (예: `clamp(2.25rem, 6vw, 3rem)`).

## Layout

데스크톱은 **최대폭 고정 그리드**(max 1080px), 모바일은 **플루이드**로 흐른다. 좌우 안전 여백은 `clamp(16px, 5vw, 32px)`.

간격은 **8px 스케일**(4px 반 단계 허용)을 엄격히 지켜 리듬을 유지한다. 세로 섹션 여백은 `section`(96px, 모바일에선 축소)을 기준으로 한다. Skills 그리드는 고정 2열(`repeat(2, 1fr)`)로 그룹을 2×2 덩어리로 묶고, 640px 이하에서 1열로 붕괴한다. **Projects는 상세 정보를 담기 위해 카드 그리드 대신 전체 폭 상세 블록을 세로로 쌓는다.**

브레이크포인트: 모바일 `~640px`, 태블릿 `641~1024px`, 데스크톱 `1025px~`.

모든 섹션은 `min-height: 100svh`(토큰 `spacing.screen`)로 최소 화면 높이를 차지하고 내용을 세로 중앙에 둔다. 내용이 화면보다 길면 자연스럽게 넘어가며, 섹션 내부 스크롤은 만들지 않는다. `vh`가 아니라 `svh`를 쓰는 이유는 모바일에서 주소창 접힘에 따라 높이가 튀기 때문이다. `height < 700px`에서는 이 정책을 풀고 `spacing.xl` 여백으로 돌아간다.

섹션 순서: Navbar(고정) → Hero → About → Skills → Career(학력 포함) → Projects → Footer.

## Elevation & Depth

깊이는 무거운 그림자가 아니라 **톤 레이어**로 표현한다. 배경은 `neutral`(#F7F8FA)과 `surface`(#FFFFFF)의 교차, 카드 구분은 그림자 대신 얇은 `border`(#E5E7EB)를 우선한다.

그림자는 쓰지 않는다. 카드는 호버 상태에서도 상승하거나 그림자가 붙지 않는 정적 블록이며, 깊이감은 오직 배경 톤 전환과 얇은 `border`만으로 전달한다.

## Shapes

형태 언어는 **부드러운 미니멀리즘**이다. 버튼·카드·입력은 `rounded.md`(10px)로 살짝 둥글려 현대적이되 딱딱하지 않게 한다. 기술 칩은 `rounded.sm`(6px)로 카드보다 한 단계 각지게 하여 텍스트 태그임을 명확히 한다. 반경은 이 두 단계만 쓰고, 화면에 임의의 다른 반경 값을 추가하지 않는다.

## Components

- **Navbar:** 상단 고정, 높이 64px, 반투명 `surface` 배경 + 하단 `border`. 이름(20px/700)과 섹션 앵커 링크(16px/500), 우측에 세로 구분선으로 나뉜 `KO/EN` 세그먼트와 테마 토글. 현재 섹션 링크는 `tertiary`로 강조. 모바일은 햄버거 → 드롭다운이며, 테마 토글만 햄버거 밖에 남긴다.
- **Button (Primary):** `tertiary` 배경 + `on-primary` 텍스트, `rounded.md`, 패딩 12/24px. 호버 시 `tertiary-hover` + `translateY(-1px)`. 화면당 가장 중요한 액션 하나에만 쓴다.
- **Button (Secondary / ghost):** 투명 배경 + `1px solid border`, `primary` 텍스트. 호버 시 `neutral` 배경.
- **Chip (기술 뱃지):** `surface` 배경 + `primary` 텍스트 + `1px solid border-strong`, `label-mono` 타이포, `rounded.sm`(6px). 캡슐 형태는 쓰지 않는다. 규칙은 하나다 — **칩 배경은 자기 부모 배경과 한 단계 차이가 나야 한다.** `neutral` 섹션 위에서는 기본(surface), `surface` 카드 안에서는 `tone="soft"`(neutral)를 쓴다.
- **Project detail (프로젝트 상세):** 프로젝트는 이 사이트의 핵심이라 카드가 아닌 **전체 폭 상세 블록**으로 렌더한다. `surface` 배경 + `1px solid border`, `rounded.md`, 넉넉한 패딩. 구성: 헤더(`headline-sm` 제목 · `label-mono` 메타[기간·인원·역할] · 라벨 링크[예: 서비스·GitHub]) → 한 줄 요약(`body-lg`) → **기술 스택**(그룹 라벨 + 버전 포함 칩) → **구현**(불릿 목록) → **이슈 & 해결**(문제/해결 쌍, 좌측 `border`, '해결' 라벨에 `tertiary` 강조). 정적 블록이므로 호버 상승·그림자는 쓰지 않는다.
- **Career 상세:** 항목이 하나뿐이라 타임라인 대신 전체 폭 상세 블록을 쓴다. Career 섹션이 `surface` 배경이므로 카드는 `neutral` + `1px solid border`로 반전한다(Project 상세의 반대). 구성: 헤더(회사 · 기간·기간길이 · 역할) → 기술 스택 → 담당 업무(대분류 + 불릿) → 이슈 & 해결. 하단에 구분선과 학력 2행.

모션: 섹션은 뷰포트 진입 시 `opacity 0→1` + `translateY(16px→0)`을 IntersectionObserver로 1회만 재생. 호버 트랜지션은 0.18s. `prefers-reduced-motion: reduce`에서는 모든 모션을 제거한다.

## Do's and Don'ts

- **Do** 액센트(`tertiary`)는 화면당 가장 중요한 액션 하나에만 쓴다.
- **Don't** 넓은 면적을 액센트로 채우지 않는다 (Hero 배경 등은 무채색 유지).
- **Do** 본문 대비 4.5:1, 큰 텍스트 3:1(WCAG AA) 이상을 유지한다.
- **Don't** 칩(`rounded.sm`)·카드/버튼(`rounded.md`) 외의 모서리 반경 값을 새로 만들지 않는다.
- **Don't** 한 화면에 폰트 웨이트를 4종(400/500/600/700) 넘게 쓰지 않는다.
- **Do** 간격·색·폰트 크기는 위 토큰만 사용한다. 새 값이 필요하면 임의 값 대신 토큰을 먼저 추가한다.
- **Do** 모든 인터랙션 요소에 `:focus-visible` 아웃라인(액센트 계열)을 제공하고 키보드 내비게이션을 보장한다.
