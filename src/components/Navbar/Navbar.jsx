import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sections, sectionIds } from '../../sections.js';
import { useActiveSection } from '../../hooks/useActiveSection.js';
import { useContent } from '../../hooks/useContent.js';
import { LanguageToggle } from './LanguageToggle.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import styles from './Navbar.module.css';

export function Navbar() {
  const { t } = useTranslation();
  const { profile } = useContent();
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);

  // active는 스크롤에 따라 자주 바뀌므로 Navbar도 자주 리렌더된다.
  // 링크마다 새 클로저를 만들지 않도록 핸들러를 안정적으로 유지한다.
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label={t('nav.label')}>
        <a href="#top" className={`${styles.brand} type-body-lg`}>{profile.name}</a>

        <div className={styles.right}>
          <ul className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
            {sections.map(({ id, labelKey }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`type-body-md ${active === id ? styles.active : ''}`}
                  aria-current={active === id ? 'true' : undefined}
                  onClick={close}
                >
                  {t(labelKey)}
                </a>
              </li>
            ))}
            {/* 모바일 메뉴 안의 언어 토글. 열렸을 때만 렌더한다 —
                CSS로 숨기기만 하면 DOM에 두 벌이 남아 getByRole이 중복 매칭된다. */}
            {open ? (
              <li className={styles.langInMenu}>
                <LanguageToggle />
              </li>
            ) : null}
          </ul>

          <div className={styles.controls}>
            <div className={styles.langOnDesktop}>
              <LanguageToggle />
            </div>
            <ThemeToggle />
          </div>

          <button
            className={`${styles.toggle} type-body-lg`}
            aria-expanded={open}
            aria-label={open ? t('nav.menuClose') : t('nav.menuOpen')}
            onClick={toggle}
          >
            ☰
          </button>
        </div>
      </nav>
    </header>
  );
}
