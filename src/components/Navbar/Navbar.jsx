import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sections, sectionIds } from '../../sections.js';
import { useActiveSection } from '../../hooks/useActiveSection.js';
import styles from './Navbar.module.css';

export function Navbar() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);

  // active는 스크롤에 따라 자주 바뀌므로 Navbar도 자주 리렌더된다.
  // 링크마다 새 클로저를 만들지 않도록 핸들러를 안정적으로 유지한다.
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label="주요 메뉴">
        <a href="#top" className={`${styles.brand} type-label-md`}>권승현</a>
        <button
          className={`${styles.toggle} type-body-lg`}
          aria-expanded={open}
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={toggle}
        >
          ☰
        </button>
        <ul className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
          {sections.map(({ id, labelKey }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`type-label-md ${active === id ? styles.active : ''}`}
                aria-current={active === id ? 'true' : undefined}
                onClick={close}
              >
                {t(labelKey)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
