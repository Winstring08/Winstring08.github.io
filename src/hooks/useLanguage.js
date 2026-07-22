import { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { normalizeLang } from '../i18n.js';

const STORAGE_KEY = 'lang';

// 언어 상태의 소유자는 i18next다. 이 훅은 전환 함수와,
// 전환에 딸려와야 하는 문서 수준 부수효과(html lang·title·description·URL·저장소)를 담당한다.
export function useLanguage() {
  const { i18n, t } = useTranslation();
  const lang = normalizeLang(i18n.language);

  const setLang = useCallback(
    (next) => {
      i18n.changeLanguage(next);
    },
    [i18n],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t('meta.title');

    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('meta.description'));

    // pushState가 아닌 replaceState를 쓴다. 뒤로 가기가 언어 전환 이력으로 채워지면 안 된다.
    const url = new URL(window.location.href);
    url.searchParams.set(STORAGE_KEY, lang);
    window.history.replaceState(null, '', url);

    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // 저장소 접근 불가 — 이번 세션에서만 언어가 유지된다.
    }
  }, [lang, t]);

  return { lang, setLang };
}
