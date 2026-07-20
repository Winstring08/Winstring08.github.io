import { skills } from '../../data/skills.js';
import { Chip } from '../ui/Chip.jsx';
import styles from './Skills.module.css';

export function Skills() {
  return (
    <div className={styles.groups}>
      {skills.map((g) => (
        <div key={g.group} className={styles.group}>
          <h3 className={`${styles.groupTitle} type-label-md`}>{g.group}</h3>
          <div className={styles.chips}>
            {g.items.map((it) => <Chip key={it}>{it}</Chip>)}
          </div>
        </div>
      ))}
    </div>
  );
}
