import { useTranslation } from 'react-i18next';
import styles from './ProblemSolution.module.css';

// ProjectDetail과 CareerDetail이 공유한다. 제목('이슈 & 해결')은 호출부가 렌더한다.
export function ProblemSolution({ items }) {
  const { t } = useTranslation();

  return (
    <div className={styles.problems}>
      {items.map((pr) => (
        <div key={pr.problem} className={styles.problem}>
          <p className={styles.row}>
            <span className={`${styles.tagProblem} type-label-mono`}>{t('block.problem')}</span>
            <span className="type-body-md">{pr.problem}</span>
          </p>
          <p className={styles.row}>
            <span className={`${styles.tagSolution} type-label-mono`}>{t('block.solution')}</span>
            <span className="type-body-md">{pr.solution}</span>
          </p>
        </div>
      ))}
    </div>
  );
}
