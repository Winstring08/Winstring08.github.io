import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { __resetThemeStore, getSnapshot } from './theme.js';

// index.html의 FOUC 방지 인라인 스크립트는 번들보다 먼저 실행돼야 해서 이 모듈을
// import할 수 없다 — 초기 테마 판정이 두 곳에 복제될 수밖에 없다.
// 실제로 두 번 어긋난 적이 있다(커밋 bf5ed44, fb08c4a). 중복은 못 없애더라도
// "두 판정이 같다"는 계약은 여기서 못박는다. 어긋나면 이 테스트가 깨진다.
// jsdom 환경에서는 import.meta.url이 file 스킴이 아니므로 vitest root(=프로젝트 루트)를 쓴다.
const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const bootstrap = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];

function mockMatchMedia(matches) {
  window.matchMedia = vi.fn(() => ({
    matches,
    media: '(prefers-color-scheme: dark)',
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

describe('초기 테마 판정 — index.html 부트스트랩과 store의 계약', () => {
  beforeEach(() => {
    localStorage.removeItem('theme');
    delete document.documentElement.dataset.theme;
  });

  it('index.html에서 인라인 부트스트랩 스크립트를 찾을 수 있다', () => {
    expect(bootstrap).toBeTruthy();
    expect(bootstrap).toContain('dataset.theme');
  });

  const cases = [
    { saved: null, systemDark: false, expected: 'light' },
    { saved: null, systemDark: true, expected: 'dark' },
    { saved: 'light', systemDark: true, expected: 'light' },
    { saved: 'dark', systemDark: false, expected: 'dark' },
    // 저장소에 쓰레기 값이 들어간 경우 양쪽 모두 시스템 설정으로 떨어져야 한다.
    { saved: 'auto', systemDark: true, expected: 'dark' },
  ];

  it.each(cases)(
    '저장값=$saved · 시스템다크=$systemDark → 양쪽 모두 $expected',
    ({ saved, systemDark, expected }) => {
      if (saved === null) localStorage.removeItem('theme');
      else localStorage.setItem('theme', saved);
      mockMatchMedia(systemDark);

      // 1) 인라인 스크립트가 정하는 값
      new Function(bootstrap)();
      const fromBootstrap = document.documentElement.dataset.theme;

      // 2) store가 정하는 값
      __resetThemeStore();
      const fromStore = getSnapshot().theme;

      expect(fromBootstrap).toBe(expected);
      expect(fromStore).toBe(fromBootstrap);
    },
  );
});
