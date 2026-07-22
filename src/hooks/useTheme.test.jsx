import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme.js';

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

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('저장값이 없으면 시스템 설정을 따른다', () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('저장값이 있으면 시스템 설정보다 우선한다', () => {
    mockMatchMedia(true);
    localStorage.setItem('theme', 'light');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
  });

  it('토글하면 테마가 뒤집히고 저장된다', () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');

    act(() => result.current.toggle());

    expect(result.current.theme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('저장값이 없는 동안에는 시스템 설정 변화를 따라간다', () => {
    const mq = mockMatchMedia(false);
    const { result } = renderHook(() => useTheme());

    act(() => mq.emit(true));

    expect(result.current.theme).toBe('dark');
  });

  it('토글로 고정한 뒤에는 시스템 설정 변화를 무시한다', () => {
    const mq = mockMatchMedia(false);
    const { result } = renderHook(() => useTheme());

    act(() => result.current.toggle());
    act(() => mq.emit(false));

    expect(result.current.theme).toBe('dark');
  });

  it('저장값이 dark/light가 아니면(예: auto) 시스템 설정을 따르고 고정되지 않는다', () => {
    const mq = mockMatchMedia(true);
    localStorage.setItem('theme', 'auto');
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('dark');

    act(() => mq.emit(false));

    expect(result.current.theme).toBe('light');
  });

  it('localStorage 접근이 막혀도 라이트로 동작한다', () => {
    mockMatchMedia(false);
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    spy.mockRestore();
  });
});
