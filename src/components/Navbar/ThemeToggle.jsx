import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme.js';
import styles from './ThemeToggle.module.css';

export function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={isDark ? t('nav.themeToLight') : t('nav.themeToDark')}
      onClick={toggle}
    >
      <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
    </button>
  );
}
