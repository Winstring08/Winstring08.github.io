import { beforeEach } from 'vitest';
import '@testing-library/jest-dom';

// jsdom의 navigator.language는 'en-US'다. 고정하지 않으면 detectLang()이
// 영어를 골라 모든 한국어 문자열 검증이 깨진다.
// setupFiles는 테스트 모듈 그래프보다 먼저 실행되므로, 여기서 저장값을 심으면
// i18n.js가 초기화될 때 이 값을 읽는다.
window.localStorage.setItem('lang', 'ko');

const i18n = (await import('../i18n.js')).default;

// localStorage를 비우는 테스트가 있으므로 매 테스트 전에 언어를 되돌린다.
beforeEach(async () => {
  await i18n.changeLanguage('ko');
});
