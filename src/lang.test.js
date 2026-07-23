import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DEFAULT_LANG, SUPPORTED_LANGS, detectLang, normalizeLang } from './lang.js';

// lang.js는 의존성이 없다 — i18next도 React도 로드하지 않고 정책만 검증한다.
describe('normalizeLang', () => {
  it('지역 코드를 2글자로 좁힌다', () => {
    expect(normalizeLang('en-US')).toBe('en');
    expect(normalizeLang('ko-KR')).toBe('ko');
  });

  it('대소문자를 가리지 않는다', () => {
    expect(normalizeLang('EN')).toBe('en');
  });

  it('지원하지 않는 값은 기본 언어로 떨어진다', () => {
    expect(normalizeLang('fr')).toBe(DEFAULT_LANG);
    expect(normalizeLang(undefined)).toBe(DEFAULT_LANG);
    expect(normalizeLang(null)).toBe(DEFAULT_LANG);
    expect(normalizeLang(42)).toBe(DEFAULT_LANG);
  });

  it('기본 언어는 지원 목록 안에 있다', () => {
    expect(SUPPORTED_LANGS).toContain(DEFAULT_LANG);
  });
});

describe('detectLang — ?lang= → localStorage → 브라우저 언어 → ko', () => {
  const originalHref = window.location.href;
  let savedLang;

  function setQuery(search) {
    window.history.replaceState(null, '', search);
  }

  function setNavigatorLanguage(value) {
    Object.defineProperty(window.navigator, 'language', { value, configurable: true });
  }

  beforeEach(() => {
    savedLang = localStorage.getItem('lang');
    localStorage.removeItem('lang');
    setQuery('/');
    setNavigatorLanguage('fr-FR');
  });

  afterEach(() => {
    if (savedLang === null) localStorage.removeItem('lang');
    else localStorage.setItem('lang', savedLang);
    window.history.replaceState(null, '', originalHref);
    vi.restoreAllMocks();
  });

  it('?lang= 이 저장값보다 우선한다', () => {
    localStorage.setItem('lang', 'ko');
    setQuery('/?lang=en');
    expect(detectLang()).toBe('en');
  });

  it('?lang= 이 없으면 저장값을 쓴다', () => {
    localStorage.setItem('lang', 'en');
    expect(detectLang()).toBe('en');
  });

  it('둘 다 없으면 브라우저 언어를 쓴다', () => {
    setNavigatorLanguage('en-GB');
    expect(detectLang()).toBe('en');
  });

  it('전부 지원하지 않는 값이면 기본 언어로 떨어진다', () => {
    setQuery('/?lang=de');
    localStorage.setItem('lang', 'de');
    expect(detectLang()).toBe(DEFAULT_LANG);
  });

  it('저장소 접근이 막혀도 다음 단계로 넘어간다', () => {
    setNavigatorLanguage('en-US');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(detectLang()).toBe('en');
  });
});
