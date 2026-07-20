import React, { useState } from 'react';
import styles from './Navbar.module.css';

const LINKS = [
  ['About', '#about'],
  ['Skills', '#skills'],
  ['Career', '#career'],
  ['Projects', '#projects'],
  ['Contact', '#contact'],
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className={styles.navbar}>
      <nav className={styles.inner} aria-label="주요 메뉴">
        <a href="#top" className={`${styles.brand} type-label-md`}>Winstring</a>
        <button
          className={`${styles.toggle} type-body-lg`}
          aria-expanded={open}
          aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
          onClick={() => setOpen((v) => !v)}
        >
          ☰
        </button>
        <ul className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
          {LINKS.map(([label, href]) => (
            <li key={href}>
              <a href={href} className="type-label-md" onClick={() => setOpen(false)}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
