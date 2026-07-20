import { profile } from '../../data/profile.js';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className="type-body-sm">© {new Date().getFullYear()} {profile.name}</span>
        <a href="#top" className="type-body-sm">맨 위로 ↑</a>
      </div>
    </footer>
  );
}
