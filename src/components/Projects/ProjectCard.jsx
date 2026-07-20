import React from 'react';
import { Chip } from '../ui/Chip.jsx';
import styles from './ProjectCard.module.css';

export function ProjectCard({ project }) {
  return (
    <article className={styles.card}>
      {project.thumbnail && <img className={styles.thumb} src={project.thumbnail} alt={`${project.title} 미리보기`} />}
      <h3 className={`${styles.title} type-headline-sm`}>{project.title}</h3>
      <p className={`${styles.summary} type-body-md`}>{project.summary}</p>
      <p className={`${styles.desc} type-body-sm`}>{project.description}</p>
      <div className={styles.tech}>
        {project.tech.map((t) => <Chip key={t}>{t}</Chip>)}
      </div>
      <div className={styles.links}>
        {project.github && (
          <a className="type-label-md" href={project.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        )}
        {project.demo && (
          <a className="type-label-md" href={project.demo} target="_blank" rel="noreferrer">Demo ↗</a>
        )}
      </div>
    </article>
  );
}
