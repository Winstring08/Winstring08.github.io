import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import styles from './Footer.module.css';

// 렌더마다 Date를 새로 만들 이유가 없다. 세션 중 연도가 바뀌는 경우는 무시한다.
const YEAR = new Date().getFullYear();

export function Footer() {
  const { t } = useTranslation();
  const { profile } = useContent();
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className="type-body-sm">© {YEAR} {profile.name}</span>
        <a href="#top" className="type-body-sm">{t('footer.toTop')}</a>
      </div>
    </footer>
  );
}
