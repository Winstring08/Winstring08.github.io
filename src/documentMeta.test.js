import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import i18n from './i18n.js';

// jsdom의 기본 문서에는 index.html의 <meta name="description">가 없다.
// 실제 페이지에는 있으므로 검증 전에 심어준다.
function ensureDescriptionMeta() {
  if (document.querySelector('meta[name="description"]')) return;
  const meta = document.createElement('meta');
  meta.setAttribute('name', 'description');
  document.head.appendChild(meta);
}

// 문서 부수효과는 React 트리 밖에 있으므로, 이 테스트는 컴포넌트를 하나도 렌더하지 않는다.
// 예전처럼 useLanguage()의 effect였다면 Navbar를 통째로 렌더해야만 검증할 수 있었다.
describe('documentMeta', () => {
  beforeEach(ensureDescriptionMeta);

  afterEach(async () => {
    await i18n.changeLanguage('ko');
  });

  it('언어를 바꾸면 html lang과 title·description이 따라간다', async () => {
    await i18n.changeLanguage('en');

    const en = i18n.getFixedT('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.title).toBe(en('meta.title'));
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content'))
      .toBe(en('meta.description'));
  });

  it('URL의 ?lang= 과 저장소를 갱신한다', async () => {
    await i18n.changeLanguage('en');

    expect(new URL(window.location.href).searchParams.get('lang')).toBe('en');
    expect(localStorage.getItem('lang')).toBe('en');
  });

  it('지역 코드(en-US)도 2글자로 정규화해 반영한다', async () => {
    await i18n.changeLanguage('en-US');

    expect(document.documentElement.lang).toBe('en');
    expect(new URL(window.location.href).searchParams.get('lang')).toBe('en');
  });

  it('언어 컨트롤을 렌더하지 않아도 문서 메타가 유지된다', async () => {
    await i18n.changeLanguage('ko');

    const ko = i18n.getFixedT('ko');
    expect(document.documentElement.lang).toBe('ko');
    expect(document.title).toBe(ko('meta.title'));
  });
});
