import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../hooks/useLanguage.js';
import { SUPPORTED_LANGS } from '../../i18n.js';
import styles from './LanguageToggle.module.css';

export function LanguageToggle() {
  const { t } = useTranslation();
  const { lang, setLang } = useLanguage();

  return (
    <div className={styles.group} role="group" aria-label={t('nav.language')}>
      {SUPPORTED_LANGS.map((code) => (
        <button
          key={code}
          type="button"
          className={`${styles.item} type-label-mono ${lang === code ? styles.active : ''}`}
          aria-current={lang === code ? 'true' : undefined}
          onClick={() => setLang(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
