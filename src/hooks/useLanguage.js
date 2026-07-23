import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { normalizeLang } from '../i18n.js';

// 언어 상태의 소유자는 i18next다. 이 훅은 현재 언어와 전환 함수만 노출하는 순수 제어다.
// 전환에 딸려오는 문서 수준 부수효과는 src/documentMeta.js가 React 밖에서 담당한다 —
// 그래야 이 훅을 쓰는 컨트롤이 몇 개든, 어디에 놓이든 문서가 정확하다.
export function useLanguage() {
  const { i18n } = useTranslation();
  const lang = normalizeLang(i18n.language);

  const setLang = useCallback(
    (next) => {
      i18n.changeLanguage(next);
    },
    [i18n],
  );

  return { lang, setLang };
}
