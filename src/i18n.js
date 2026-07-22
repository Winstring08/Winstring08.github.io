import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ko from './locales/ko.json';
import en from './locales/en.json';

export const SUPPORTED_LANGS = ['ko', 'en'];
export const DEFAULT_LANG = 'ko';
const STORAGE_KEY = 'lang';

// i18next는 'en-US' 같은 지역 코드를 그대로 넘겨줄 수 있다.
// 콘텐츠 조회 키는 항상 2글자로 좁힌다.
export function normalizeLang(raw) {
  const short = typeof raw === 'string' ? raw.slice(0, 2).toLowerCase() : '';
  return SUPPORTED_LANGS.includes(short) ? short : DEFAULT_LANG;
}

// 우선순위: ?lang= → localStorage → 브라우저 언어 → ko
// localStorage는 시크릿 모드나 저장소 차단 환경에서 접근만으로 예외를 던진다.
export function detectLang() {
  if (typeof window === 'undefined') return DEFAULT_LANG;

  const query = new URLSearchParams(window.location.search).get(STORAGE_KEY);
  if (SUPPORTED_LANGS.includes(query)) return query;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // 저장소 접근 불가 — 다음 단계로 넘어간다.
  }

  const nav = window.navigator?.language;
  const short = typeof nav === 'string' ? nav.slice(0, 2).toLowerCase() : '';
  if (SUPPORTED_LANGS.includes(short)) return short;

  return DEFAULT_LANG;
}

i18n.use(initReactI18next).init({
  resources: {
    ko: { translation: ko },
    en: { translation: en },
  },
  lng: detectLang(),
  fallbackLng: DEFAULT_LANG,
  interpolation: { escapeValue: false },
});

export default i18n;
