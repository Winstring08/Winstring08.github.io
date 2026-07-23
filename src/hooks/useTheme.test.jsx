import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme.js';
import { __resetThemeStore } from '../theme.js';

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

// 테마 상태는 모듈 스코프 store가 소유하므로 테스트 간에 살아남는다.
// localStorage·matchMedia를 바꾼 뒤에는 반드시 store를 리셋해 초기 판정을 다시 돌린다.
function mount() {
  __resetThemeStore();
  return renderHook(() => useTheme());
}

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.removeItem('theme');
    delete document.documentElement.dataset.theme;
  });

  it('저장값이 없으면 시스템 설정을 따른다', () => {
    mockMatchMedia(true);
    const { result } = mount();
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('저장값이 있으면 시스템 설정보다 우선한다', () => {
    mockMatchMedia(true);
    localStorage.setItem('theme', 'light');
    const { result } = mount();
    expect(result.current.theme).toBe('light');
  });

  it('토글하면 테마가 뒤집히고 저장된다', () => {
    mockMatchMedia(false);
    const { result } = mount();
    expect(result.current.theme).toBe('light');

    act(() => result.current.toggle());

    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('저장값이 없는 동안에는 시스템 설정 변화를 따라간다', () => {
    const mq = mockMatchMedia(false);
    const { result } = mount();

    act(() => mq.emit(true));

    expect(result.current.theme).toBe('dark');
  });

  it('토글로 고정한 뒤에는 시스템 설정 변화를 무시한다', () => {
    const mq = mockMatchMedia(false);
    const { result } = mount();

    act(() => result.current.toggle());
    act(() => mq.emit(false));

    expect(result.current.theme).toBe('dark');
  });

  it('저장값이 dark/light가 아니면(예: auto) 시스템 설정을 따르고 고정되지 않는다', () => {
    const mq = mockMatchMedia(true);
    localStorage.setItem('theme', 'auto');
    const { result } = mount();
    expect(result.current.theme).toBe('dark');

    act(() => mq.emit(false));

    expect(result.current.theme).toBe('light');
  });

  it('localStorage 접근이 막혀도 라이트로 동작한다', () => {
    mockMatchMedia(false);
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { result } = mount();
    expect(result.current.theme).toBe('light');
    spy.mockRestore();
  });

  // 상태를 훅이 소유하던 시절에는 이 테스트가 실패했다.
  // 토글이 하나뿐이라 안전했던 것이지, 구조가 안전했던 게 아니다.
  it('훅을 여러 번 호출해도 모두 같은 테마를 본다', () => {
    mockMatchMedia(false);
    __resetThemeStore();
    const a = renderHook(() => useTheme());
    const b = renderHook(() => useTheme());

    expect(a.result.current.theme).toBe('light');
    expect(b.result.current.theme).toBe('light');

    act(() => a.result.current.toggle());

    expect(a.result.current.theme).toBe('dark');
    expect(b.result.current.theme).toBe('dark');
  });
});
