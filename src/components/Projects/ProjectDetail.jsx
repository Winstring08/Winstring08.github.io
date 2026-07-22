import { useTranslation } from 'react-i18next';
import { TechStack } from '../ui/TechStack.jsx';
import { ProblemSolution } from '../ui/ProblemSolution.jsx';
import styles from './ProjectDetail.module.css';

export function ProjectDetail({ project }) {
  const { t } = useTranslation();
  const meta = [project.period, project.team, project.role].filter(Boolean).join(' · ');

  return (
    <article className={styles.project}>
      <header className={styles.header}>
        <div>
          <h3 className={`${styles.title} type-headline-sm`}>{project.title}</h3>
          {meta ? <p className={`${styles.meta} type-label-mono`}>{meta}</p> : null}
        </div>
        {project.links.length > 0 ? (
          <div className={styles.links}>
            {project.links.map((l) => (
              <a key={l.url} className="type-label-md" href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>
            ))}
          </div>
        ) : null}
      </header>

      <p className={`${styles.summary} type-body-lg`}>{project.summary}</p>

      <section className={styles.block}>
        <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.stack')}</h4>
        <TechStack groups={project.stack} tone="soft" />
      </section>

      {project.highlights.length > 0 ? (
        <section className={styles.block}>
          <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.highlights')}</h4>
          <ul className={styles.highlights}>
            {project.highlights.map((h) => (
              <li key={h} className="type-body-md">{h}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {project.problems.length > 0 ? (
        <section className={styles.block}>
          <h4 className={`${styles.blockTitle} type-label-md`}>{t('block.issues')}</h4>
          <ProblemSolution items={project.problems} />
        </section>
      ) : null}
    </article>
  );
}
