import { describe, it, expect } from 'vitest';
import { tokensToCss, parseDesignTokens } from './build-tokens.mjs';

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

describe('다크 테마 토큰', () => {
  const tokens = {
    colors: { surface: '#FFFFFF', primary: '#111827' },
    colorsDark: { surface: '#0F1115', primary: '#E8EAED' },
    spacing: { md: '16px' },
    rounded: { sm: '6px' },
  };

  it('colorsDark를 [data-theme="dark"] 블록으로 내보낸다', () => {
    const css = tokensToCss(tokens);
    expect(css).toContain('[data-theme="dark"] {');
    expect(css).toContain('--color-surface: #0F1115;');
    expect(css).toContain('--color-primary: #E8EAED;');
  });

  it('라이트 값은 :root에 그대로 남는다', () => {
    const css = tokensToCss(tokens);
    const root = css.slice(css.indexOf(':root {'), css.indexOf('[data-theme="dark"] {'));
    expect(root).toContain('--color-surface: #FFFFFF;');
  });

  it('spacing과 rounded는 다크 블록에 중복되지 않는다', () => {
    const css = tokensToCss(tokens);
    const dark = css.slice(css.indexOf('[data-theme="dark"] {'));
    expect(dark).not.toContain('--space-md');
    expect(dark).not.toContain('--radius-sm');
  });

  it('colorsDark가 없으면 다크 블록을 만들지 않는다', () => {
    const css = tokensToCss({ colors: { surface: '#FFFFFF' } });
    expect(css).not.toContain('[data-theme="dark"]');
  });
});

describe('parseDesignTokens', () => {
  const body = ['---', 'colors:', '  primary: "#111827"', '---', '', '# 문서'].join('\n');

  it('LF 개행의 frontmatter를 파싱한다', () => {
    expect(parseDesignTokens(body).colors.primary).toBe('#111827');
  });

  it('CRLF 개행의 frontmatter도 파싱한다', () => {
    // git이 Windows에서 체크아웃하며 CRLF로 바꿔 쓴다. 이걸 못 읽으면
    // 새로 clone한 Windows 환경에서 npm run build가 바로 깨진다.
    expect(parseDesignTokens(body.replace(/\n/g, '\r\n')).colors.primary).toBe('#111827');
  });
});
