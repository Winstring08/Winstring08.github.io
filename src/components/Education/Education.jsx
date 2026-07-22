import { useContent } from '../../hooks/useContent.js';
import styles from './Education.module.css';

export function Education() {
  const { education } = useContent();
  return (
    <ul className={styles.list}>
      {education.map((item, i) => (
        <li key={i} className={styles.item}>
          <span className={`${styles.period} type-label-mono`}>{item.period}</span>
          <div>
            <h4 className={`${styles.name} type-label-md`}>{item.name}</h4>
            <p className={`${styles.desc} type-body-md`}>{item.desc}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
