import { useState } from 'react';
import { sections } from '../../sections.js';
import { useActiveSection } from '../../hooks/useActiveSection.js';
import styles from './Navbar.module.css';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sections.map((s) => s.id));
  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label="주요 메뉴">
        <a href="#top" className={`${styles.brand} type-label-md`}>권승현</a>
        <button
          className={`${styles.toggle} type-body-lg`}
          aria-expanded={open}
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen((v) => !v)}
        >
          ☰
        </button>
        <ul className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`type-label-md ${active === id ? styles.active : ''}`}
                aria-current={active === id ? 'true' : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
