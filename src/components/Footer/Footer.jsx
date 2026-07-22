import { useTranslation } from 'react-i18next';
import { useContent } from '../../hooks/useContent.js';
import styles from './Footer.module.css';

export function Footer() {
  const { t } = useTranslation();
  const { profile } = useContent();
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className="type-body-sm">© {new Date().getFullYear()} {profile.name}</span>
        <a href="#top" className="type-body-sm">{t('footer.toTop')}</a>
      </div>
    </footer>
  );
}
