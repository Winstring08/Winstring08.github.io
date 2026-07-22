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
