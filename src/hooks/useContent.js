import { useTranslation } from 'react-i18next';
import { getContent } from '../content.js';

// 현재 언어의 검증된 이력서 콘텐츠를 반환한다.
// UI 문자열은 이 훅이 아니라 useTranslation()의 t()를 쓴다.
export function useContent() {
  const { i18n } = useTranslation();
  return getContent(i18n.language);
}
