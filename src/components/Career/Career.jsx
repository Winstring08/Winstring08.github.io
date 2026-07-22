import { useContent } from '../../hooks/useContent.js';
import styles from './Career.module.css';

export function Career() {
  const { career } = useContent();
  return (
    <ol className={styles.timeline}>
      {career.map((item, i) => (
        <li key={i} className={styles.item}>
          <span className={`${styles.period} type-label-mono`}>{item.period}</span>
          <div>
            <h3 className={`${styles.role} type-headline-sm`}>{item.role}</h3>
            <p className={`${styles.org} type-label-md`}>{item.org}</p>
            <p className={`${styles.desc} type-body-md`}>{item.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
