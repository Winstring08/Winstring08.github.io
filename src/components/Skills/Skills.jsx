import { useContent } from '../../hooks/useContent.js';
import { Chip } from '../ui/Chip.jsx';
import styles from './Skills.module.css';

export function Skills() {
  const { skills } = useContent();
  return (
    <div className={styles.groups}>
      {skills.map((g) => (
        <div key={g.group} className={styles.group}>
          <h3 className={`${styles.groupTitle} type-headline-sm`}>{g.group}</h3>
          <div className={styles.chips}>
            {g.items.map((it) => <Chip key={it}>{it}</Chip>)}
          </div>
        </div>
      ))}
    </div>
  );
}
