const STORAGE_KEY = 'lang';

// 언어 전환에 딸린 문서 수준 부수효과(html lang · title · meta description · URL · 저장소).
//
// 이 코드는 React 트리 밖에 산다. 문서 메타데이터는 렌더 결과가 아니라 "현재 언어"의
// 부수효과이고, 어떤 컴포넌트가 화면에 떠 있느냐에 따라 정확성이 달라져선 안 된다.
// 이전에는 useLanguage()의 effect로 존재해 LanguageToggle이 마운트돼 있을 때만
// 동작했고, 모바일 메뉴가 열리면 토글이 두 벌 마운트돼 같은 effect가 두 번 돌았다.
//
// normalizeLang을 import하지 않고 주입받는다 — i18n.js가 이 모듈을 설치하므로
// 반대 방향 import는 순환이 된다.
export function installDocumentMeta({ i18n, normalizeLang }) {
  const apply = () => {
    const lang = normalizeLang(i18n.language);

    document.documentElement.lang = lang;
    document.title = i18n.t('meta.title');

    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', i18n.t('meta.description'));

    // pushState가 아닌 replaceState를 쓴다. 뒤로 가기가 언어 전환 이력으로 채워지면 안 된다.
    const url = new URL(window.location.href);
    url.searchParams.set(STORAGE_KEY, lang);
    window.history.replaceState(null, '', url);

    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // 저장소 접근 불가 — 이번 세션에서만 언어가 유지된다.
    }
  };

  i18n.on('languageChanged', apply);
  apply();
  return apply;
}
