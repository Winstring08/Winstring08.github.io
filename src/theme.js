// 테마 상태의 단일 소유자. React 밖에 산다.
//
// 이전에는 useTheme() 훅이 useState로 상태를 들고 있었다. 그러면 훅을 호출하는
// 컴포넌트 인스턴스마다 자기 테마를 갖게 되어, 테마 토글을 두 곳(예: Footer,
// 모바일 메뉴)에 놓는 순간 두 값이 갈라진다. 지금 동작하는 건 ThemeToggle이
// 우연히 하나뿐이기 때문이었다.
//
// 여기서는 모듈 스코프에 상태를 한 벌 두고 구독자에게 알린다. 훅은
// src/hooks/useTheme.js가 useSyncExternalStore로 이 store를 구독하는 얇은
// 어댑터일 뿐이다 → 토글이 몇 개든 항상 한 값이다.
//
// 정책: 저장값이 없으면 시스템 설정을 실시간으로 따라가고, 사용자가 한 번이라도
// 토글하면 그 선택을 고정한다(pinned). 3상태(system/light/dark) UI는 만들지 않는다.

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

// { theme, pinned }. useSyncExternalStore는 getSnapshot()이 매번 새 객체를 반환하면
// 무한 리렌더로 판단한다. 그래서 값이 실제로 바뀔 때만 참조를 교체한다.
let state;
let mediaQuery = null;
let onSystemChange = null;
const subscribers = new Set();

function applyToDocument() {
  document.documentElement.dataset.theme = state.theme;
}

function setState(next) {
  if (next.theme === state.theme && next.pinned === state.pinned) return;
  state = next;
  applyToDocument();
  subscribers.forEach((notify) => notify());
}

// pinned가 아닐 때만 시스템 설정 변화를 따라간다.
// 리스너는 store가 소유한다 — 컴포넌트 마운트/언마운트와 무관해야 하기 때문이다.
function watchSystem() {
  if (mediaQuery && onSystemChange) mediaQuery.removeEventListener('change', onSystemChange);
  mediaQuery = null;
  onSystemChange = null;
  if (state.pinned) return;

  const mq = window.matchMedia?.(QUERY);
  if (!mq?.addEventListener) return;
  onSystemChange = (e) => setState({ theme: e.matches ? 'dark' : 'light', pinned: false });
  mq.addEventListener('change', onSystemChange);
  mediaQuery = mq;
}

// index.html의 FOUC 방지 인라인 스크립트가 이미 같은 규칙으로 data-theme을 정해 둔다.
// 여기서 다시 계산해 덮어쓰는 값은 그것과 같아야 한다(src/theme.test.js가 계약을 검증한다).
function init() {
  const stored = readStored();
  state = { theme: stored ?? systemTheme(), pinned: stored !== null };
  applyToDocument();
  watchSystem();
}

init();

export function subscribe(notify) {
  subscribers.add(notify);
  return () => subscribers.delete(notify);
}

export function getSnapshot() {
  return state;
}

export function toggleTheme() {
  const next = state.theme === 'dark' ? 'light' : 'dark';
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // 저장 실패 — 이번 세션에서만 유지된다.
  }
  setState({ theme: next, pinned: true });
  watchSystem(); // pinned가 됐으니 시스템 구독을 끊는다.
}

// 테스트 전용. 모듈 스코프 store는 테스트 간에 살아남으므로,
// localStorage·matchMedia를 바꾼 뒤 이 함수로 초기 판정을 다시 돌려야 한다.
export function __resetThemeStore() {
  subscribers.clear();
  init();
}
