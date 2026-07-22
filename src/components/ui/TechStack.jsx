import { Chip } from './Chip.jsx';
import styles from './TechStack.module.css';

// ProjectDetail과 CareerDetail이 공유한다. 제목('기술 스택')은 호출부가 렌더한다.
export function TechStack({ groups, tone = 'default' }) {
  return (
    <dl className={styles.stack}>
      {groups.map((g) => (
        <div key={g.group} className={styles.row}>
          <dt className={`${styles.group} type-label-md`}>{g.group}</dt>
          <dd className={styles.items}>
            {g.items.map((it) => <Chip key={it} tone={tone}>{it}</Chip>)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
