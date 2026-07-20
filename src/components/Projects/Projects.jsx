import { projects } from '../../data/projects.js';
import { ProjectCard } from './ProjectCard.jsx';
import styles from './Projects.module.css';

export function Projects() {
  return (
    <div className={styles.grid}>
      {projects.map((p) => <ProjectCard key={p.title} project={p} />)}
    </div>
  );
}
