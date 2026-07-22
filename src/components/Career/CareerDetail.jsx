import { useTranslation } from 'react-i18next';
import { TechStack } from '../ui/TechStack.jsx';
import { ProblemSolution } from '../ui/ProblemSolution.jsx';
import styles from './CareerDetail.module.css';

export function CareerDetail({ item }) {
  const { t } = useTranslation();
  const meta = [item.period, item.durationLabel].filter(Boolean).join(' · ');

  return (
    <article className={styles.career}>
      <header className={styles.header}>
        <div>
          <h3 className={`${styles.org} type-headline-sm`}>{item.org}</h3>
          <p className={`${styles.meta} type-label-mono`}>{meta}</p>
        </div>
        <p className={`${styles.role} type-label-md`}>{item.role}</p>
      </header>

      <section className={styles.block}>
        <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.stack')}</h4>
        <TechStack groups={item.stack} />
      </section>

      <section className={styles.block}>
        <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.duties')}</h4>
        <div className={styles.duties}>
          {item.duties.map((d) => (
            <div key={d.title} className={styles.duty}>
              <h5 className={`${styles.dutyTitle} type-label-md`}>{d.title}</h5>
              <ul className={styles.dutyItems}>
                {d.items.map((line) => (
                  <li key={line} className="type-body-md">{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {item.problems.length > 0 ? (
        <section className={styles.block}>
          <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.issues')}</h4>
          <ProblemSolution items={item.problems} />
        </section>
      ) : null}
    </article>
  );
}
