import { Chip } from '../ui/Chip.jsx';
import styles from './ProjectDetail.module.css';

export function ProjectDetail({ project }) {
  const meta = [project.period, project.team, project.role].filter(Boolean).join(' · ');

  return (
    <article className={styles.project}>
      <header className={styles.header}>
        <div>
          <h3 className={`${styles.title} type-headline-sm`}>{project.title}</h3>
          {meta && <p className={`${styles.meta} type-label-mono`}>{meta}</p>}
        </div>
        {(project.links.demo || project.links.github) && (
          <div className={styles.links}>
            {project.links.demo && (
              <a className="type-label-md" href={project.links.demo} target="_blank" rel="noreferrer">Demo ↗</a>
            )}
            {project.links.github && (
              <a className="type-label-md" href={project.links.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            )}
          </div>
        )}
      </header>

      <p className={`${styles.summary} type-body-lg`}>{project.summary}</p>

      <section className={styles.block}>
        <h4 className={`${styles.blockTitle} type-label-md`}>기술 스택</h4>
        <dl className={styles.stack}>
          {project.stack.map((g) => (
            <div key={g.group} className={styles.stackRow}>
              <dt className={`${styles.stackGroup} type-label-md`}>{g.group}</dt>
              <dd className={styles.stackItems}>
                {g.items.map((it) => <Chip key={it}>{it}</Chip>)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {project.highlights.length > 0 && (
        <section className={styles.block}>
          <h4 className={`${styles.blockTitle} type-label-md`}>구현</h4>
          <ul className={styles.highlights}>
            {project.highlights.map((h, i) => (
              <li key={i} className="type-body-md">{h}</li>
            ))}
          </ul>
        </section>
      )}

      {project.problems.length > 0 && (
        <section className={styles.block}>
          <h4 className={`${styles.blockTitle} type-label-md`}>이슈 &amp; 해결</h4>
          <div className={styles.problems}>
            {project.problems.map((pr, i) => (
              <div key={i} className={styles.problem}>
                <p className={styles.problemRow}>
                  <span className={`${styles.tagProblem} type-label-mono`}>문제</span>
                  <span className="type-body-md">{pr.problem}</span>
                </p>
                <p className={styles.problemRow}>
                  <span className={`${styles.tagSolution} type-label-mono`}>해결</span>
                  <span className="type-body-md">{pr.solution}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
