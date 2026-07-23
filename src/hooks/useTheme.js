import { useSyncExternalStore } from 'react';
import { getSnapshot, subscribe, toggleTheme } from '../theme.js';

// 테마 상태의 소유자는 src/theme.js store다. 이 훅은 그것을 구독하는 React 어댑터일 뿐이다.
// 훅이 상태를 들고 있지 않으므로, 테마 토글을 화면에 몇 개를 놓든 항상 한 값을 본다.
export function useTheme() {
  const { theme } = useSyncExternalStore(subscribe, getSnapshot);
  return { theme, toggle: toggleTheme };
}
