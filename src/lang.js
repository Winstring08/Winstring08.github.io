// 이 사이트의 언어 정책 단일 출처. 의존성이 없다(i18next도, React도 모른다).
//
// 이전에는 지원 언어 목록과 정규화 규칙이 i18n.js에 있고, content.js가 같은 규칙을
// 따로 재구현했다(slice(0,2) + ko 폴백). 두 곳이 우연히 일치했을 뿐 서로를 몰랐고,
// content의 언어 키 집합과 SUPPORTED_LANGS가 어긋나도 조용히 한국어로 폴백됐다.
//
// i18n.js가 이 정책을 소유하지 않는 이유: i18n.js는 import만으로 i18next를 초기화하는
// 무거운 부수효과를 갖는다. content.js가 그걸 끌어오지 않으려다 재구현이 생겼다.

export const SUPPORTED_LANGS = ['ko', 'en'];
export const DEFAULT_LANG = 'ko';

// ?lang= 쿼리와 localStorage가 공유하는 키.
export const LANG_STORAGE_KEY = 'lang';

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

  const query = new URLSearchParams(window.location.search).get(LANG_STORAGE_KEY);
  if (SUPPORTED_LANGS.includes(query)) return query;

  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // 저장소 접근 불가 — 다음 단계로 넘어간다.
  }

  const nav = window.navigator?.language;
  const short = typeof nav === 'string' ? nav.slice(0, 2).toLowerCase() : '';
  if (SUPPORTED_LANGS.includes(short)) return short;

  return DEFAULT_LANG;
}
