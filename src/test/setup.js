import { beforeEach } from 'vitest';
import '@testing-library/jest-dom';

// jsdom의 navigator.language는 'en-US'다. 고정하지 않으면 detectLang()이
// 영어를 골라 모든 한국어 문자열 검증이 깨진다.
window.localStorage.setItem('lang', 'ko');

// jsdom에는 matchMedia가 없다. useTheme·useReveal이 이 API를 쓰므로 최소 스텁을 심는다.
// 기본값은 라이트(matches: false). 다크를 테스트할 때는 개별 테스트에서 덮어쓴다.
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}

const i18n = (await import('../i18n.js')).default;

beforeEach(async () => {
  await i18n.changeLanguage('ko');
});
