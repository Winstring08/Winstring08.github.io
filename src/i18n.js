import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ko from './locales/ko.json';
import en from './locales/en.json';
import { DEFAULT_LANG, detectLang } from './lang.js';
import { installDocumentMeta } from './documentMeta.js';

// 이 모듈의 목적은 하나다: i18next 초기화.
// 언어 정책(지원 목록·정규화·감지)은 src/lang.js가 소유한다.

i18n.use(initReactI18next).init({
  resources: {
    ko: { translation: ko },
    en: { translation: en },
  },
  lng: detectLang(),
  fallbackLng: DEFAULT_LANG,
  interpolation: { escapeValue: false },
});

// 언어의 소유자가 i18next이므로, 언어에 딸린 문서 부수효과도 여기서 한 번만 설치한다.
// 이 모듈을 import하는 모든 진입점(main.jsx·테스트)이 자동으로 같은 계약을 얻는다.
installDocumentMeta(i18n);

export default i18n;
