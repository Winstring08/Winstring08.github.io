import { describe, it, expect } from 'vitest';
import { tokensToCss } from './build-tokens.mjs';

describe('tokensToCss', () => {
  it('colors를 --color-* 변수로 변환한다', () => {
    const css = tokensToCss({ colors: { tertiary: '#2563EB', primary: '#111827' } });
    expect(css).toContain('--color-tertiary: #2563EB;');
    expect(css).toContain('--color-primary: #111827;');
  });

  it('spacing과 rounded를 각각 --space-*, --radius-*로 변환한다', () => {
    const css = tokensToCss({ spacing: { lg: '32px' }, rounded: { md: '10px' } });
    expect(css).toContain('--space-lg: 32px;');
    expect(css).toContain('--radius-md: 10px;');
  });

  it('{colors.x} 참조를 원시값으로 치환한다', () => {
    const css = tokensToCss({
      colors: { tertiary: '#2563EB' },
      components: { 'button-primary': { backgroundColor: '{colors.tertiary}' } },
    });
    expect(css).not.toContain('{colors.tertiary}');
  });

  it('{colors.x} 색상 참조를 실제 원시값으로 치환한다', () => {
    const css = tokensToCss({ colors: { primary: '#111827', accent: '{colors.primary}' } });
    expect(css).toContain('--color-accent: #111827;');
  });

  it('typography level을 .type-* 유틸 클래스로 변환한다', () => {
    const css = tokensToCss({
      typography: { 'body-md': { fontFamily: 'Pretendard', fontSize: '16px', fontWeight: 400, lineHeight: 1.6 } },
    });
    expect(css).toContain('.type-body-md {');
    expect(css).toContain('font-size: 16px;');
    expect(css).toContain('font-family: Pretendard;');
  });

  it('--font-sans와 --font-mono를 도출한다', () => {
    const css = tokensToCss({
      typography: {
        'body-md': { fontFamily: 'Pretendard', fontSize: '16px' },
        'label-mono': { fontFamily: 'JetBrains Mono', fontSize: '12px' },
      },
    });
    expect(css).toContain('--font-sans: Pretendard');
    expect(css).toContain('--font-mono: JetBrains Mono');
  });
});
